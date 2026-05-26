"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { FractalExplorerConfig } from "@/types/visualizer"
import * as THREE from "three"

interface FractalExplorerProps {
  config: FractalExplorerConfig
  fractalState: { zoom: number; centerX: number; centerY: number }
  setFractalState: React.Dispatch<React.SetStateAction<{ zoom: number; centerX: number; centerY: number }>>
}

export default function FractalExplorer({ config, fractalState, setFractalState }: FractalExplorerProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { size, gl, camera } = useThree()
  const [isDragging, setIsDragging] = useState(false)
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 })

  // Update center from config when config changes
  useEffect(() => {
    setFractalState(s => ({ ...s, centerX: config.centerX, centerY: config.centerY }))
  }, [config.centerX, config.centerY, setFractalState])

  // Fractal shader - simplified for clarity and testing
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uTime;
    uniform float uIterations;
    uniform float uZoom;
    uniform vec2 uCenter;
    uniform float uRotation;
    uniform vec3 uColorParams;
    varying vec2 vUv;
    
    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }
    
    void main() {
      float rangeX = 3.0;
      float rangeY = 3.0;
      vec2 uv = vUv * vec2(rangeX, rangeY) / uZoom - vec2(rangeX/2.0, rangeY/2.0);
      uv += uCenter;
      vec2 c = uv;
      vec2 z = vec2(0.0);
      float n = 0.0;
      for (int i = 0; i < 1000; i++) {
        if (float(i) >= uIterations) break;
        z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
        if (dot(z, z) > 4.0) break;
        n += 1.0;
      }
      float smoothed = n - log2(log2(dot(z, z))) + 4.0;
      float normalized = smoothed / uIterations;
      vec3 color;
      float hue = mod(normalized * uColorParams.x + uTime * uColorParams.y, 1.0);
      color = hsv2rgb(vec3(hue, 0.8, normalized < 1.0 ? 1.0 : 0.0));
      gl_FragColor = vec4(color, 1.0);
    }
  `

  // Update shader uniforms
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
      materialRef.current.uniforms.uIterations.value = config.iterations
      materialRef.current.uniforms.uZoom.value = fractalState.zoom
      materialRef.current.uniforms.uCenter.value = new THREE.Vector2(fractalState.centerX, fractalState.centerY)
      materialRef.current.uniforms.uRotation.value = config.rotationSpeed
      const fractalTypeMap = {
        mandelbrot: 0,
        julia: 1,
        burningShip: 2,
      }
      materialRef.current.uniforms.uColorParams.value = new THREE.Vector3(
        10.0,
        config.animationSpeed,
        fractalTypeMap[config.type] || 0,
      )
    }
  })

  // Mouse interaction handlers
  const handleWheel = (e: WheelEvent) => {
    e.preventDefault()
    const zoomFactor = 1.2
    const delta = e.deltaY > 0 ? 1 / zoomFactor : zoomFactor
    setFractalState(s => ({ ...s, zoom: s.zoom * delta }))
  }

  const handlePointerDown = (e: PointerEvent) => {
    setIsDragging(true)
    setLastMousePos({ x: e.clientX, y: e.clientY })
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (isDragging) {
      const dx = (e.clientX - lastMousePos.x) / (size.width * 0.5)
      const dy = (e.clientY - lastMousePos.y) / (size.height * 0.5)
      const moveScale = 0.5 / fractalState.zoom
      setFractalState(s => ({
        ...s,
        centerX: s.centerX - dx * moveScale,
        centerY: s.centerY + dy * moveScale,
      }))
      setLastMousePos({ x: e.clientX, y: e.clientY })
    }
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('wheel', handleWheel, { passive: false })
    canvas.addEventListener('pointerdown', handlePointerDown)
    canvas.addEventListener('pointermove', handlePointerMove)
    canvas.addEventListener('pointerup', handlePointerUp)
    canvas.addEventListener('pointerleave', handlePointerUp)
    return () => {
      canvas.removeEventListener('wheel', handleWheel)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointerleave', handlePointerUp)
    }
  }, [gl, isDragging, lastMousePos, fractalState.zoom, size])

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.scale.set(1, 1, 1)
    }
  }, [size])

  // Add a function to get the current time from the material
  const getCurrentTime = useCallback(() => {
    return materialRef.current?.uniforms.uTime.value || 0
  }, [])

  return (
    <group>
      <primitive 
        object={gl.domElement} 
        data-testid="fractal-canvas"
        data-zoom={fractalState.zoom.toFixed(4)}
        data-center-x={fractalState.centerX.toFixed(4)}
        data-center-y={fractalState.centerY.toFixed(4)}
        data-time={getCurrentTime().toFixed(4)}
        data-iterations={config.iterations}
      />
      <mesh ref={meshRef}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uIterations: { value: config.iterations },
            uZoom: { value: fractalState.zoom },
            uCenter: { value: new THREE.Vector2(fractalState.centerX, fractalState.centerY) },
            uRotation: { value: config.rotationSpeed },
            uColorParams: { value: new THREE.Vector3(10.0, config.animationSpeed, 0) },
          }}
        />
      </mesh>
    </group>
  )
}
