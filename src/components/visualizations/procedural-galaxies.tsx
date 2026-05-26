"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import type { ProceduralGalaxiesConfig } from "@/types/visualizer"
import * as THREE from "three"

interface ProceduralGalaxiesProps {
  config: ProceduralGalaxiesConfig
}

export default function ProceduralGalaxies({ config }: ProceduralGalaxiesProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const nebulaRef = useRef<THREE.Points>(null)
  const cameraRef = useRef<THREE.Group>(null)

  // Generate galaxy particles
  const { positions, colors, sizes, nebulaPositions, nebulaColors, nebulaSizes } = useMemo(() => {
    const positions = new Float32Array(config.starCount * 3)
    const colors = new Float32Array(config.starCount * 3)
    const sizes = new Float32Array(config.starCount)

    const nebulaCount = Math.floor(config.starCount * 0.1 * config.nebulaIntensity)
    const nebulaPositions = new Float32Array(nebulaCount * 3)
    const nebulaColors = new Float32Array(nebulaCount * 3)
    const nebulaSizes = new Float32Array(nebulaCount)

    // Color schemes
    const colorSchemes: Record<string, (t: number) => THREE.Color> = {
      cosmic: (t) => new THREE.Color(0.2 + 0.4 * t, 0.2, 0.5 + 0.5 * (1 - t)),
      nebula: (t) => new THREE.Color(0.8 * t, 0.2 + 0.4 * (1 - t), 0.8 - 0.4 * t),
      rainbow: (t) => new THREE.Color().setHSL(t, 0.7, 0.5),
      fire: (t) => new THREE.Color(1, 0.3 + 0.7 * t, 0.1 * t),
      ice: (t) => new THREE.Color(0.1 + 0.2 * t, 0.5 + 0.5 * t, 0.8 + 0.2 * t),
    }

    const colorFn = colorSchemes[config.colorScheme] || colorSchemes.cosmic

    // Generate stars
    for (let i = 0; i < config.starCount; i++) {
      // Spiral galaxy distribution
      const radius = Math.random() * config.galaxySize
      const spinAngle = radius * 2
      const branchAngle = (Math.PI * 2 * (i % 3)) / 3 // 3 spiral arms

      const randomAngle = Math.random() * Math.PI * 2
      const randomRadius = Math.random() * radius * 0.3

      const angle = branchAngle + spinAngle + randomAngle * 0.2

      const x = Math.cos(angle) * (radius + randomRadius)
      const y = (Math.random() - 0.5) * 0.5 * radius // Thickness of the galaxy
      const z = Math.sin(angle) * (radius + randomRadius)

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      // Color based on distance from center
      const distanceRatio = radius / config.galaxySize
      const color = colorFn(distanceRatio)

      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b

      // Size based on random distribution
      sizes[i] = Math.random() * 0.5 + 0.5
    }

    // Generate nebula particles
    for (let i = 0; i < nebulaCount; i++) {
      // Nebula distribution - more concentrated in spiral arms
      const radius = Math.random() * config.galaxySize * 0.8
      const spinAngle = radius * 2
      const branchAngle = (Math.PI * 2 * (i % 3)) / 3

      const randomAngle = Math.random() * Math.PI * 0.5
      const randomRadius = Math.random() * radius * 0.4

      const angle = branchAngle + spinAngle + randomAngle * 0.3

      const x = Math.cos(angle) * (radius + randomRadius)
      const y = (Math.random() - 0.5) * 0.8 * radius
      const z = Math.sin(angle) * (radius + randomRadius)

      nebulaPositions[i * 3] = x
      nebulaPositions[i * 3 + 1] = y
      nebulaPositions[i * 3 + 2] = z

      // Nebula colors - more vibrant
      const distanceRatio = radius / config.galaxySize
      const color = colorFn(1 - distanceRatio) // Inverse color for contrast

      nebulaColors[i * 3] = color.r
      nebulaColors[i * 3 + 1] = color.g
      nebulaColors[i * 3 + 2] = color.b

      // Larger sizes for nebula particles
      nebulaSizes[i] = Math.random() * 5 + 5
    }

    return { positions, colors, sizes, nebulaPositions, nebulaColors, nebulaSizes }
  }, [config.starCount, config.galaxySize, config.colorScheme, config.nebulaIntensity])

  // Animation
  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * config.rotationSpeed
    }

    if (nebulaRef.current) {
      nebulaRef.current.rotation.y += delta * config.rotationSpeed * 0.7
    }

    if (cameraRef.current) {
      // Orbit camera
      const time = state.clock.getElapsedTime()
      const radius = config.galaxySize * 1.5
      const speed = config.cameraSpeed * 0.1

      cameraRef.current.position.x = Math.sin(time * speed) * radius
      cameraRef.current.position.z = Math.cos(time * speed) * radius
      cameraRef.current.position.y = Math.sin(time * speed * 0.5) * radius * 0.3

      // Look at center
      cameraRef.current.lookAt(0, 0, 0)

      // Update actual camera
      state.camera.position.copy(cameraRef.current.position)
      state.camera.quaternion.copy(cameraRef.current.quaternion)
    }
  })

  return (
    <>
      <group ref={cameraRef} />

      {/* Stars */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={sizes.length} array={sizes} itemSize={1} />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Nebula */}
      {config.dustDensity > 0 && (
        <points ref={nebulaRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={nebulaPositions.length / 3}
              array={nebulaPositions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              count={nebulaColors.length / 3}
              array={nebulaColors}
              itemSize={3}
            />
            <bufferAttribute attach="attributes-size" count={nebulaSizes.length} array={nebulaSizes} itemSize={1} />
          </bufferGeometry>
          <pointsMaterial
            size={2}
            vertexColors
            transparent
            opacity={config.dustDensity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
          />
        </points>
      )}

      {/* Ambient light */}
      <ambientLight intensity={0.2} />
    </>
  )
}
