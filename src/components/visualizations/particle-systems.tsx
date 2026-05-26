"use client"

import { useRef, useMemo } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { ParticleSystemsConfig } from "@/types/visualizer"
import * as THREE from "three"

interface ParticleSystemsProps {
  config: ParticleSystemsConfig
}

export default function ParticleSystems({ config }: ParticleSystemsProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const { size } = useThree()

  // Create particle system
  const { positions, velocities, colors, sizes } = useMemo(() => {
    const positions = new Float32Array(config.particleCount * 3)
    const velocities = new Float32Array(config.particleCount * 3)
    const colors = new Float32Array(config.particleCount * 3)
    const sizes = new Float32Array(config.particleCount)

    for (let i = 0; i < config.particleCount; i++) {
      // Random position in a sphere
      const radius = Math.random() * 5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = radius * Math.cos(phi)

      // Random velocity
      velocities[i * 3] = (Math.random() - 0.5) * 0.02
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02

      // Initial color based on position
      colors[i * 3] = 0.5 + positions[i * 3] / 10
      colors[i * 3 + 1] = 0.5 + positions[i * 3 + 1] / 10
      colors[i * 3 + 2] = 0.5 + positions[i * 3 + 2] / 10

      // Random size
      sizes[i] = Math.random() * config.particleSize + config.particleSize * 0.5
    }

    return { positions, velocities, colors, sizes }
  }, [config.particleCount, config.particleSize])

  // Mouse position for interaction
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0))

  // Update mouse position
  useFrame((state) => {
    const { mouse } = state
    mouseRef.current.set(mouse.x, mouse.y)
  })

  // Update particles
  useFrame((state, delta) => {
    if (!pointsRef.current) return

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array
    const velocities = pointsRef.current.geometry.attributes.velocity.array as Float32Array
    const colors = pointsRef.current.geometry.attributes.color.array as Float32Array

    const time = state.clock.getElapsedTime()

    // Create gravity wells
    const gravityWells = [
      {
        position: new THREE.Vector3(Math.sin(time * 0.5) * 3, Math.cos(time * 0.3) * 2, Math.sin(time * 0.7) * 2),
        strength: 0.02 * config.gravity,
      },
      {
        position: new THREE.Vector3(
          Math.sin(time * 0.3 + 2) * 4,
          Math.cos(time * 0.5 + 1) * 3,
          Math.sin(time * 0.2 + 3) * 3,
        ),
        strength: -0.015 * config.gravity,
      },
    ]

    // Mouse interaction
    const mouseStrength = 0.03 * config.interactionForce
    const mousePos = new THREE.Vector3(mouseRef.current.x * 10, mouseRef.current.y * 5, 0)

    // Update each particle
    for (let i = 0; i < config.particleCount; i++) {
      const i3 = i * 3

      // Current position
      const x = positions[i3]
      const y = positions[i3 + 1]
      const z = positions[i3 + 2]
      const pos = new THREE.Vector3(x, y, z)

      // Apply gravity from wells
      for (const well of gravityWells) {
        const direction = new THREE.Vector3().subVectors(well.position, pos)
        const distance = direction.length()

        if (distance > 0.1) {
          direction.normalize()
          const force = well.strength / (distance * distance)
          velocities[i3] += direction.x * force
          velocities[i3 + 1] += direction.y * force
          velocities[i3 + 2] += direction.z * force
        }
      }

      // Apply mouse interaction
      const mouseDirection = new THREE.Vector3().subVectors(mousePos, pos)
      const mouseDistance = mouseDirection.length()

      if (mouseDistance > 0.1 && mouseDistance < 5) {
        mouseDirection.normalize()
        const mouseForce = mouseStrength / (mouseDistance * mouseDistance)
        velocities[i3] += mouseDirection.x * mouseForce
        velocities[i3 + 1] += mouseDirection.y * mouseForce
        velocities[i3 + 2] += mouseDirection.z * mouseForce
      }

      // Apply turbulence
      if (config.turbulence > 0) {
        const turbulence = config.turbulence * 0.01
        velocities[i3] += (Math.random() - 0.5) * turbulence
        velocities[i3 + 1] += (Math.random() - 0.5) * turbulence
        velocities[i3 + 2] += (Math.random() - 0.5) * turbulence
      }

      // Update position
      positions[i3] += velocities[i3]
      positions[i3 + 1] += velocities[i3 + 1]
      positions[i3 + 2] += velocities[i3 + 2]

      // Apply damping
      velocities[i3] *= 0.99
      velocities[i3 + 1] *= 0.99
      velocities[i3 + 2] *= 0.99

      // Boundary conditions - wrap around
      const bound = 10
      if (positions[i3] > bound) positions[i3] = -bound
      if (positions[i3] < -bound) positions[i3] = bound
      if (positions[i3 + 1] > bound) positions[i3 + 1] = -bound
      if (positions[i3 + 1] < -bound) positions[i3 + 1] = bound
      if (positions[i3 + 2] > bound) positions[i3 + 2] = -bound
      if (positions[i3 + 2] < -bound) positions[i3 + 2] = bound

      // Update color based on mode
      const colorMode = config.colorMode

      if (colorMode === "velocity") {
        // Color based on velocity
        const speed = Math.sqrt(
          velocities[i3] * velocities[i3] +
            velocities[i3 + 1] * velocities[i3 + 1] +
            velocities[i3 + 2] * velocities[i3 + 2],
        )

        const hue = (speed * 10) % 1
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5)

        colors[i3] = color.r
        colors[i3 + 1] = color.g
        colors[i3 + 2] = color.b
      } else if (colorMode === "position") {
        // Color based on position
        const distance = Math.sqrt(x * x + y * y + z * z)
        const hue = (distance * 0.1) % 1
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5)

        colors[i3] = color.r
        colors[i3 + 1] = color.g
        colors[i3 + 2] = color.b
      } else if (colorMode === "rainbow") {
        // Rainbow color cycling
        const hue = (time * 0.1 + i / config.particleCount) % 1
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5)

        colors[i3] = color.r
        colors[i3 + 1] = color.g
        colors[i3 + 2] = color.b
      }
    }

    // Update geometry
    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.geometry.attributes.velocity.needsUpdate = true
    pointsRef.current.geometry.attributes.color.needsUpdate = true
  })

  // Create particle material
  const particleMaterial = useMemo(() => {
    return new THREE.PointsMaterial({
      size: config.particleSize,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  }, [config.particleSize])

  // Create trail effect
  const trailRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (!trailRef.current) return

    // Update trail opacity based on config
    trailRef.current.material.opacity = 1.0 - (1.0 - config.trailLength) * 0.99
  })

  return (
    <>
      {/* Particle system */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-velocity" count={velocities.length / 3} array={velocities} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={sizes.length} array={sizes} itemSize={1} />
        </bufferGeometry>
        <primitive object={particleMaterial} />
      </points>

      {/* Trail effect */}
      {config.trailLength > 0 && (
        <mesh ref={trailRef}>
          <planeGeometry args={[size.width * 2, size.height * 2]} />
          <meshBasicMaterial color="black" transparent opacity={0.05} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
