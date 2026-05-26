"use client"

import { useRef, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { InfiniteKaleidoscopeConfig } from "@/types/visualizer"
import * as THREE from "three"

interface InfiniteKaleidoscopeProps {
  config: InfiniteKaleidoscopeConfig
}

export default function InfiniteKaleidoscope({ config }: InfiniteKaleidoscopeProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const renderTargetRef = useRef<THREE.WebGLRenderTarget | null>(null)
  const { gl, size } = useThree()

  // Create render target for feedback effect
  useEffect(() => {
    renderTargetRef.current = new THREE.WebGLRenderTarget(size.width, size.height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      stencilBuffer: false,
      depthBuffer: false,
    })

    return () => {
      if (renderTargetRef.current) {
        renderTargetRef.current.dispose()
      }
    }
  }, [size])

  // Kaleidoscope shader
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uTime;
    uniform sampler2D uPrevFrame;
    uniform float uSymmetry;
    uniform float uSpeed;
    uniform float uZoom;
    uniform float uColorShift;
    uniform float uFeedbackIntensity;
    uniform float uPatternComplexity;
    uniform bool uRotationEnabled;
    varying vec2 vUv;
    
    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }
    
    void main() {
      // Center coordinates
      vec2 uv = vUv * 2.0 - 1.0;
      uv /= uZoom;
      
      // Polar coordinates
      float radius = length(uv);
      float angle = atan(uv.y, uv.x);
      
      // Apply rotation if enabled
      if (uRotationEnabled) {
        angle += uTime * uSpeed * 0.2;
      }
      
      // Kaleidoscope effect
      float symmetry = max(2.0, uSymmetry);
      angle = mod(angle, 2.0 * 3.14159 / symmetry);
      angle = abs(angle - 3.14159 / symmetry);
      
      // Convert back to Cartesian
      uv = radius * vec2(cos(angle), sin(angle));
      
      // Add time-based distortion
      float distortion = sin(radius * 10.0 * uPatternComplexity + uTime * uSpeed) * 0.1;
      uv += distortion * vec2(cos(angle + uTime), sin(angle + uTime));
      
      // Map back to texture coordinates
      uv = uv * 0.5 + 0.5;
      
      // Sample previous frame for feedback
      vec2 feedbackUv = uv + vec2(
        sin(uTime * uSpeed * 0.5) * 0.01,
        cos(uTime * uSpeed * 0.5) * 0.01
      );
      vec3 feedbackColor = texture2D(uPrevFrame, feedbackUv).rgb;
      
      // Generate new color
      float hue = mod(angle / (2.0 * 3.14159) + uTime * uSpeed * 0.1 + radius * uColorShift, 1.0);
      float sat = 0.8;
      float val = 0.9 - radius * 0.5;
      vec3 newColor = hsv2rgb(vec3(hue, sat, val));
      
      // Blend with feedback
      vec3 finalColor = mix(newColor, feedbackColor, uFeedbackIntensity);
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `

  // Render loop
  useFrame((state) => {
    if (!renderTargetRef.current || !materialRef.current || !meshRef.current) return

    // Update uniforms
    materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    materialRef.current.uniforms.uSymmetry.value = config.symmetry
    materialRef.current.uniforms.uSpeed.value = config.speed
    materialRef.current.uniforms.uZoom.value = config.zoom
    materialRef.current.uniforms.uColorShift.value = config.colorShift
    materialRef.current.uniforms.uFeedbackIntensity.value = config.feedbackIntensity
    materialRef.current.uniforms.uPatternComplexity.value = config.patternComplexity
    materialRef.current.uniforms.uRotationEnabled.value = config.rotationEnabled

    // Render to texture for feedback
    const currentRenderTarget = gl.getRenderTarget()
    gl.setRenderTarget(renderTargetRef.current)
    gl.render(state.scene, state.camera)
    gl.setRenderTarget(currentRenderTarget)

    // Update texture uniform
    materialRef.current.uniforms.uPrevFrame.value = renderTargetRef.current.texture
  })

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uPrevFrame: { value: null },
          uSymmetry: { value: config.symmetry },
          uSpeed: { value: config.speed },
          uZoom: { value: config.zoom },
          uColorShift: { value: config.colorShift },
          uFeedbackIntensity: { value: config.feedbackIntensity },
          uPatternComplexity: { value: config.patternComplexity },
          uRotationEnabled: { value: config.rotationEnabled },
        }}
      />
    </mesh>
  )
}
