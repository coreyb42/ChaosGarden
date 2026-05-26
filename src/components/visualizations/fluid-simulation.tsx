"use client"

import { useRef, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { FluidSimulationConfig } from "@/types/visualizer"
import * as THREE from "three"

interface FluidSimulationProps {
  config: FluidSimulationConfig
}

export default function FluidSimulation({ config }: FluidSimulationProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { size, gl, scene, camera } = useThree()

  // Create render targets for ping-pong rendering
  const renderTargetsRef = useRef<{
    velocity: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget]
    density: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget]
    current: {
      velocity: number
      density: number
    }
  } | null>(null)

  // Mouse position for interaction
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0))
  const prevMouseRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0))

  // Initialize render targets
  useEffect(() => {
    const resolution = config.resolution

    const createRenderTarget = () =>
      new THREE.WebGLRenderTarget(resolution, resolution, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
        stencilBuffer: false,
        depthBuffer: false,
      })

    renderTargetsRef.current = {
      velocity: [createRenderTarget(), createRenderTarget()],
      density: [createRenderTarget(), createRenderTarget()],
      current: {
        velocity: 0,
        density: 0,
      },
    }

    // Mouse event handlers
    const handleMouseMove = (e: MouseEvent) => {
      prevMouseRef.current.copy(mouseRef.current)
      mouseRef.current.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight)
    }

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)

      if (renderTargetsRef.current) {
        renderTargetsRef.current.velocity[0].dispose()
        renderTargetsRef.current.velocity[1].dispose()
        renderTargetsRef.current.density[0].dispose()
        renderTargetsRef.current.density[1].dispose()
      }
    }
  }, [config.resolution])

  // Shader for advection step
  const advectionShader = {
    uniforms: {
      uVelocity: { value: null },
      uSource: { value: null },
      uDeltaTime: { value: 0 },
      uDissipation: { value: 0 },
      uTexelSize: { value: new THREE.Vector2() },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uVelocity;
      uniform sampler2D uSource;
      uniform float uDeltaTime;
      uniform float uDissipation;
      uniform vec2 uTexelSize;
      varying vec2 vUv;
      
      void main() {
        vec2 coord = vUv - uDeltaTime * texture2D(uVelocity, vUv).xy * uTexelSize;
        gl_FragColor = uDissipation * texture2D(uSource, coord);
      }
    `,
  }

  // Shader for divergence calculation
  const divergenceShader = {
    uniforms: {
      uVelocity: { value: null },
      uTexelSize: { value: new THREE.Vector2() },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uVelocity;
      uniform vec2 uTexelSize;
      varying vec2 vUv;
      
      void main() {
        float x0 = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
        float x1 = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
        float y0 = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
        float y1 = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
        
        float divergence = 0.5 * (x1 - x0 + y1 - y0);
        gl_FragColor = vec4(divergence, 0.0, 0.0, 1.0);
      }
    `,
  }

  // Shader for adding force
  const addForceShader = {
    uniforms: {
      uSource: { value: null },
      uPoint: { value: new THREE.Vector2() },
      uPrevPoint: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Vector3() },
      uRadius: { value: 0 },
      uStrength: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uSource;
      uniform vec2 uPoint;
      uniform vec2 uPrevPoint;
      uniform vec3 uColor;
      uniform float uRadius;
      uniform float uStrength;
      varying vec2 vUv;
      
      void main() {
        vec2 p = vUv - uPoint;
        vec2 prevP = vUv - uPrevPoint;
        vec2 velocity = vec2(0.0);
        
        if (length(p) < uRadius) {
          velocity = normalize(p) * uStrength * (1.0 - length(p) / uRadius);
        }
        
        vec4 base = texture2D(uSource, vUv);
        gl_FragColor = base + vec4(velocity, uColor * (1.0 - length(p) / uRadius) * 0.5, 1.0);
      }
    `,
  }

  // Shader for display
  const displayShader = {
    uniforms: {
      uDensity: { value: null },
      uVelocity: { value: null },
      uBlending: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uDensity;
      uniform sampler2D uVelocity;
      uniform float uBlending;
      varying vec2 vUv;
      
      vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }
      
      void main() {
        vec4 density = texture2D(uDensity, vUv);
        vec2 velocity = texture2D(uVelocity, vUv).xy;
        
        float speed = length(velocity);
        float angle = atan(velocity.y, velocity.x);
        
        vec3 velocityColor = hsv2rgb(vec3(
          mod(angle / (2.0 * 3.14159) + 0.5, 1.0),
          min(1.0, speed * 5.0),
          min(1.0, speed * 3.0)
        ));
        
        vec3 finalColor = mix(density.rgb, velocityColor, uBlending);
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  }

  // Create materials
  const advectionMaterial = new THREE.ShaderMaterial(advectionShader)
  const divergenceMaterial = new THREE.ShaderMaterial(divergenceShader)
  const addForceMaterial = new THREE.ShaderMaterial(addForceShader)
  const displayMaterial = new THREE.ShaderMaterial(displayShader)

  // Simulation step
  useFrame((state, delta) => {
    if (!renderTargetsRef.current || !meshRef.current) return

    const rt = renderTargetsRef.current
    const texelSize = new THREE.Vector2(1.0 / config.resolution, 1.0 / config.resolution)

    // Update advection material
    advectionMaterial.uniforms.uTexelSize.value = texelSize
    advectionMaterial.uniforms.uDeltaTime.value = delta * config.flowSpeed

    // Advect velocity
    advectionMaterial.uniforms.uVelocity.value = rt.velocity[rt.current.velocity].texture
    advectionMaterial.uniforms.uSource.value = rt.velocity[rt.current.velocity].texture
    advectionMaterial.uniforms.uDissipation.value = 1.0 - config.viscosity * 0.01

    meshRef.current.material = advectionMaterial
    gl.setRenderTarget(rt.velocity[1 - rt.current.velocity])
    gl.render(scene, camera)
    rt.current.velocity = 1 - rt.current.velocity

    // Advect density
    advectionMaterial.uniforms.uVelocity.value = rt.velocity[rt.current.velocity].texture
    advectionMaterial.uniforms.uSource.value = rt.density[rt.current.density].texture
    advectionMaterial.uniforms.uDissipation.value = 1.0 - config.decayRate

    gl.setRenderTarget(rt.density[1 - rt.current.density])
    gl.render(scene, camera)
    rt.current.density = 1 - rt.current.density

    // Add force from mouse
    if (mouseRef.current.x !== prevMouseRef.current.x || mouseRef.current.y !== prevMouseRef.current.y) {
      addForceMaterial.uniforms.uSource.value = rt.velocity[rt.current.velocity].texture
      addForceMaterial.uniforms.uPoint.value = mouseRef.current
      addForceMaterial.uniforms.uPrevPoint.value = prevMouseRef.current
      addForceMaterial.uniforms.uRadius.value = 0.1
      addForceMaterial.uniforms.uStrength.value = config.interactionStrength
      addForceMaterial.uniforms.uColor.value = new THREE.Vector3(
        Math.sin(state.clock.elapsedTime * 0.5) * 0.5 + 0.5,
        Math.sin(state.clock.elapsedTime * 0.3) * 0.5 + 0.5,
        Math.sin(state.clock.elapsedTime * 0.7) * 0.5 + 0.5,
      )

      meshRef.current.material = addForceMaterial
      gl.setRenderTarget(rt.velocity[1 - rt.current.velocity])
      gl.render(scene, camera)
      rt.current.velocity = 1 - rt.current.velocity

      gl.setRenderTarget(rt.density[1 - rt.current.density])
      gl.render(scene, camera)
      rt.current.density = 1 - rt.current.density
    }

    // Display
    displayMaterial.uniforms.uDensity.value = rt.density[rt.current.density].texture
    displayMaterial.uniforms.uVelocity.value = rt.velocity[rt.current.velocity].texture
    displayMaterial.uniforms.uBlending.value = config.colorBlending

    meshRef.current.material = displayMaterial
    gl.setRenderTarget(null)
    gl.render(scene, camera)
  })

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <meshBasicMaterial />
    </mesh>
  )
}
