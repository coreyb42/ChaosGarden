"use client"

import { useRef, useEffect, useMemo } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { CellularAutomataConfig } from "@/types/visualizer"
import * as THREE from "three"

interface CellularAutomataProps {
  config: CellularAutomataConfig
}

export default function CellularAutomata({ config }: CellularAutomataProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { size, gl } = useThree()
  const timeRef = useRef<number>(0)
  const lastUpdateRef = useRef<number>(0)

  // Create render targets for ping-pong rendering
  const renderTargetsRef = useRef<{
    targets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget]
    current: number
  } | null>(null)

  // Calculate grid dimensions - but make sure we have a reasonable number of cells
  const gridSize = useMemo(() => {
    const cellSize = Math.max(1, config.cellSize)
    // Use a fixed number of cells relative to screen size for better performance
    const maxDimension = Math.max(size.width, size.height)
    const baseSize = Math.min(512, maxDimension / cellSize) 
    const width = Math.floor(baseSize * (size.width / maxDimension))
    const height = Math.floor(baseSize * (size.height / maxDimension))
    return { width, height }
  }, [size, config.cellSize])

  // Initialize render targets and data
  useEffect(() => {
    const { width, height } = gridSize

    const createRenderTarget = () =>
      new THREE.WebGLRenderTarget(width, height, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
        stencilBuffer: false,
        depthBuffer: false,
      })

    renderTargetsRef.current = {
      targets: [createRenderTarget(), createRenderTarget()],
      current: 0,
    }

    // Initialize with random data based on density
    const data = new Float32Array(width * height * 4)
    for (let i = 0; i < width * height; i++) {
      const state = Math.random() < config.initialDensity ? 1 : 0
      data[i * 4] = state     // Cell state (R)
      data[i * 4 + 1] = 0     // Cell age (G)
      data[i * 4 + 2] = 0     // Previous state (B)
      data[i * 4 + 3] = 1     // Alpha (A)
    }

    const texture = new THREE.DataTexture(
      data, 
      width, 
      height, 
      THREE.RGBAFormat, 
      THREE.FloatType
    )
    texture.needsUpdate = true

    // Set initial state using a separate renderer
    const tempRenderer = new THREE.WebGLRenderer()
    tempRenderer.setSize(width, height)
    const tempScene = new THREE.Scene()
    const tempCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    
    const tempMaterial = new THREE.MeshBasicMaterial({ map: texture })
    const tempMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tempMaterial)
    tempScene.add(tempMesh)

    tempRenderer.setRenderTarget(renderTargetsRef.current.targets[0])
    tempRenderer.render(tempScene, tempCamera)
    
    // Reset render target
    tempRenderer.setRenderTarget(null)
    
    return () => {
      if (renderTargetsRef.current) {
        renderTargetsRef.current.targets[0].dispose()
        renderTargetsRef.current.targets[1].dispose()
      }
      tempRenderer.dispose()
    }
  }, [gridSize, config.initialDensity, gl])

  // Cellular automata update shader
  const updateShader = {
    uniforms: {
      uState: { value: null },
      uResolution: { value: new THREE.Vector2() },
      uRule: { value: 0 },
      uWrapEdges: { value: true },
      uTrailEffect: { value: 0 },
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
      uniform sampler2D uState;
      uniform vec2 uResolution;
      uniform int uRule;
      uniform bool uWrapEdges;
      uniform float uTrailEffect;
      varying vec2 vUv;
      
      float getState(vec2 offset) {
        vec2 uv = vUv + offset / uResolution;
        
        // Handle edge wrapping
        if (uWrapEdges) {
          uv = fract(uv);
        } else {
          if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
            return 0.0;
          }
        }
        
        return texture2D(uState, uv).r;
      }
      
      void main() {
        float currentState = getState(vec2(0.0));
        float currentAge = texture2D(uState, vUv).g;
        float previousState = texture2D(uState, vUv).b;
        
        // Count live neighbors
        float neighbors = 0.0;
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            if (x == 0 && y == 0) continue;
            neighbors += getState(vec2(float(x), float(y)));
          }
        }
        
        // Apply rules
        float newState = currentState;
        
        // Conway's Game of Life
        if (uRule == 0) {
          if (currentState > 0.5) {
            // Live cell
            newState = (neighbors < 2.0 || neighbors > 3.0) ? 0.0 : 1.0;
          } else {
            // Dead cell
            newState = (neighbors == 3.0) ? 1.0 : 0.0;
          }
        }
        // Brian's Brain
        else if (uRule == 1) {
          if (currentState > 0.9) {
            // On state -> Dying state
            newState = 0.5;
          } else if (currentState > 0.4) {
            // Dying state -> Off state
            newState = 0.0;
          } else {
            // Off state -> On state if exactly 2 neighbors are on
            float onNeighbors = 0.0;
            for (int y = -1; y <= 1; y++) {
              for (int x = -1; x <= 1; x++) {
                if (x == 0 && y == 0) continue;
                if (getState(vec2(float(x), float(y))) > 0.9) onNeighbors += 1.0;
              }
            }
            newState = (onNeighbors == 2.0) ? 1.0 : 0.0;
          }
        }
        // Seeds
        else if (uRule == 2) {
          if (currentState > 0.5) {
            // Live cell always dies
            newState = 0.0;
          } else {
            // Dead cell becomes alive if exactly 2 neighbors
            newState = (neighbors == 2.0) ? 1.0 : 0.0;
          }
        }
        // Day & Night
        else if (uRule == 3) {
          if (currentState > 0.5) {
            // Live cell stays alive with 3, 4, 6, 7, 8 neighbors
            newState = (neighbors == 3.0 || neighbors == 4.0 || neighbors == 6.0 || 
                        neighbors == 7.0 || neighbors == 8.0) ? 1.0 : 0.0;
          } else {
            // Dead cell becomes alive with 3, 6, 7, 8 neighbors
            newState = (neighbors == 3.0 || neighbors == 6.0 || 
                        neighbors == 7.0 || neighbors == 8.0) ? 1.0 : 0.0;
          }
        }
        
        // Update age
        float newAge = (newState > 0.5) ? min(currentAge + 0.01, 1.0) : 0.0;
        
        // Apply trail effect
        if (uTrailEffect > 0.0 && currentState > 0.5 && newState < 0.5) {
          newState = max(0.0, currentState - (1.0 - uTrailEffect));
        }
        
        gl_FragColor = vec4(newState, newAge, currentState, 1.0);
      }
    `,
  }

  // Display shader
  const displayShader = {
    uniforms: {
      uState: { value: null },
      uResolution: { value: new THREE.Vector2() },
      uCellSize: { value: 1 },
      uColorMapping: { value: 0 },
      uTime: { value: 0 },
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
      uniform sampler2D uState;
      uniform vec2 uResolution;
      uniform float uCellSize;
      uniform int uColorMapping;
      uniform float uTime;
      varying vec2 vUv;
      
      vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }
      
      void main() {
        // Calculate grid cell
        vec2 cell = floor(vUv * uResolution);
        vec2 cellUv = cell / uResolution;
        
        // Sample state
        vec4 stateData = texture2D(uState, cellUv);
        float state = stateData.r;
        float age = stateData.g;
        float prevState = stateData.b;
        
        // Count neighbors for color variation
        float neighbors = 0.0;
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            if (x == 0 && y == 0) continue;
            vec2 offset = vec2(float(x), float(y)) / uResolution;
            vec2 neighborUv = cellUv + offset;
            if (neighborUv.x >= 0.0 && neighborUv.x <= 1.0 && neighborUv.y >= 0.0 && neighborUv.y <= 1.0) {
              neighbors += texture2D(uState, neighborUv).r;
            }
          }
        }
        
        // Color mapping
        vec3 color;
        
        // Cell Age
        if (uColorMapping == 0) {
          if (state > 0.5) {
            color = mix(vec3(1.0, 0.5, 0.0), vec3(0.0, 0.5, 1.0), age);
          } else {
            color = vec3(0.0);
          }
        }
        // Cell State
        else if (uColorMapping == 1) {
          color = vec3(state);
        }
        // Neighbor Count
        else if (uColorMapping == 2) {
          if (state > 0.5) {
            color = hsv2rgb(vec3(neighbors / 8.0, 0.8, 1.0));
          } else {
            color = vec3(0.0);
          }
        }
        // Psychedelic
        else if (uColorMapping == 3) {
          if (state > 0.5) {
            float hue = mod(cell.x / uResolution.x + cell.y / uResolution.y + uTime * 0.1, 1.0);
            color = hsv2rgb(vec3(hue, 0.8, 1.0));
          } else if (state > 0.0) {
            // For trail effect
            float hue = mod(cell.x / uResolution.x + cell.y / uResolution.y + uTime * 0.1, 1.0);
            color = hsv2rgb(vec3(hue, 0.8, state));
          } else {
            color = vec3(0.0);
          }
        }
        
        // Cell border
        vec2 gridPos = fract(vUv * uResolution);
        float border = max(
          smoothstep(0.95, 1.0, gridPos.x) - smoothstep(0.0, 0.05, gridPos.x),
          smoothstep(0.95, 1.0, gridPos.y) - smoothstep(0.0, 0.05, gridPos.y)
        );
        
        // Add subtle border if cell size is large enough
        if (uCellSize > 4.0) {
          color = mix(color, vec3(0.2), border * 0.5);
        }
        
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  }

  // Create materials
  const updateMaterial = new THREE.ShaderMaterial(updateShader)
  const displayMaterial = new THREE.ShaderMaterial(displayShader)

  // Reset the simulation
  const resetSimulation = () => {
    if (!renderTargetsRef.current) return
    
    const { width, height } = gridSize
    
    // Create new random data
    const data = new Float32Array(width * height * 4)
    for (let i = 0; i < width * height; i++) {
      const state = Math.random() < config.initialDensity ? 1 : 0
      data[i * 4] = state
      data[i * 4 + 1] = 0
      data[i * 4 + 2] = 0
      data[i * 4 + 3] = 1
    }
    
    const texture = new THREE.DataTexture(
      data, 
      width, 
      height, 
      THREE.RGBAFormat, 
      THREE.FloatType
    )
    texture.needsUpdate = true
    
    // Update both render targets with the new data
    const tempRenderer = new THREE.WebGLRenderer()
    tempRenderer.setSize(width, height)
    const tempScene = new THREE.Scene()
    const tempCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    
    const tempMaterial = new THREE.MeshBasicMaterial({ map: texture })
    const tempMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tempMaterial)
    tempScene.add(tempMesh)
    
    tempRenderer.setRenderTarget(renderTargetsRef.current.targets[0])
    tempRenderer.render(tempScene, tempCamera)
    tempRenderer.setRenderTarget(null)
    tempRenderer.dispose()
  }

  // Effect to reset the simulation when important config parameters change
  useEffect(() => {
    resetSimulation()
  }, [config.rule, config.initialDensity])

  // Update the simulation
  useFrame((state) => {
    if (!renderTargetsRef.current || !materialRef.current) return
    
    timeRef.current += state.clock.getDelta()
    
    // Only update at the specified rate
    if (timeRef.current - lastUpdateRef.current < 1.0 - config.updateRate) return
    lastUpdateRef.current = timeRef.current
    
    const currentTarget = renderTargetsRef.current.targets[renderTargetsRef.current.current]
    const nextTarget = renderTargetsRef.current.targets[1 - renderTargetsRef.current.current]
    
    // Update uniforms
    materialRef.current.uniforms.uState.value = currentTarget.texture
    materialRef.current.uniforms.uResolution.value.set(gridSize.width, gridSize.height)
    
    const ruleMap: Record<string, number> = {
      conway: 0,
      briansBrain: 1,
      seeds: 2,
      dayAndNight: 3,
      custom: 4,
    }
    
    materialRef.current.uniforms.uRule.value = ruleMap[config.rule] || 0
    materialRef.current.uniforms.uWrapEdges.value = config.wrapEdges
    materialRef.current.uniforms.uTrailEffect.value = config.trailEffect
    
    // Render to the next target
    state.gl.setRenderTarget(nextTarget)
    state.gl.render(state.scene, state.camera)
    state.gl.setRenderTarget(null)
    
    // Swap targets
    renderTargetsRef.current.current = 1 - renderTargetsRef.current.current
  })

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (meshRef.current) {
        const aspect = size.width / size.height
        if (aspect > 1) {
          meshRef.current.scale.set(aspect, 1, 1)
        } else {
          meshRef.current.scale.set(1, 1/aspect, 1)
        }
      }
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [size])

  return (
    <>
      {/* Update plane - for cellular automata computation */}
      <mesh
        visible={false}
        renderOrder={-1}
      >
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={updateShader.uniforms}
          vertexShader={updateShader.vertexShader}
          fragmentShader={updateShader.fragmentShader}
        />
      </mesh>
      
      {/* Display plane - for rendering the result */}
      <mesh ref={meshRef}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          uniforms={{
            uState: { value: null },
            uColorMapping: { value: 0 },
            uTime: { value: 0 },
          }}
          vertexShader={`
            varying vec2 vUv;
            
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            precision highp float;
            
            uniform sampler2D uState;
            uniform int uColorMapping;
            uniform float uTime;
            
            varying vec2 vUv;
            
            vec3 hsv2rgb(vec3 c) {
              vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
              vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
              return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
            }
            
            void main() {
              vec4 data = texture2D(uState, vUv);
              float state = data.r;
              float age = data.g;
              
              vec3 color;
              
              // Different color mappings
              if (uColorMapping == 0) { // Cell Age
                float hue = age * 0.3 + 0.6; // Blue to purple
                color = hsv2rgb(vec3(hue, 0.8, state));
              }
              else if (uColorMapping == 1) { // Cell State
                color = vec3(state);
              }
              else if (uColorMapping == 2) { // Neighbor Count
                // A rough approximation of neighbor count from the state value
                float hue = state * 0.7; // Red through yellow to green
                color = hsv2rgb(vec3(hue, 0.8, step(0.01, state)));
              }
              else if (uColorMapping == 3) { // Psychedelic
                float hue = fract(age + vUv.x * 0.1 + vUv.y * 0.2 + uTime * 0.05);
                color = hsv2rgb(vec3(hue, 0.7, state * 0.8 + 0.2));
              }
              
              gl_FragColor = vec4(color, 1.0);
            }
          `}
          onBeforeCompile={(shader) => {
            // Set the state texture in the display shader
            if (renderTargetsRef.current) {
              shader.uniforms.uState.value = 
                renderTargetsRef.current.targets[renderTargetsRef.current.current].texture;
              
              const colorMappingMap: Record<string, number> = {
                age: 0,
                state: 1,
                neighbors: 2,
                psychedelic: 3,
              };
              
              shader.uniforms.uColorMapping.value = colorMappingMap[config.colorMapping] || 0;
            }
          }}
        />
      </mesh>
    </>
  )
}
