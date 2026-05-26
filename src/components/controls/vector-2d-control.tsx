"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"

interface Vector2DControlProps {
  x: number
  y: number
  onChange: (x: number, y: number) => void
  min?: number
  max?: number
}

export default function Vector2DControl({ x, y, onChange, min = -2, max = 2 }: Vector2DControlProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Convert world coordinates to canvas coordinates
  const worldToCanvas = (wx: number, wy: number, canvas: HTMLCanvasElement) => {
    const width = canvas.width
    const height = canvas.height
    const cx = ((wx - min) / (max - min)) * width
    const cy = ((max - wy) / (max - min)) * height
    return { x: cx, y: cy }
  }

  // Convert canvas coordinates to world coordinates
  const canvasToWorld = (cx: number, cy: number, canvas: HTMLCanvasElement) => {
    const width = canvas.width
    const height = canvas.height
    const wx = min + (cx / width) * (max - min)
    const wy = max - (cy / height) * (max - min)
    return { x: wx, y: wy }
  }

  // Draw the control
  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)"
    ctx.lineWidth = 1

    // Vertical lines
    for (let wx = min; wx <= max; wx += 0.5) {
      const { x } = worldToCanvas(wx, 0, canvas)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }

    // Horizontal lines
    for (let wy = min; wy <= max; wy += 0.5) {
      const { y } = worldToCanvas(0, wy, canvas)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }

    // Draw axes
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"
    ctx.lineWidth = 2

    // X axis
    const yAxis = worldToCanvas(0, 0, canvas)
    ctx.beginPath()
    ctx.moveTo(yAxis.x, 0)
    ctx.lineTo(yAxis.x, canvas.height)
    ctx.stroke()

    // Y axis
    const xAxis = worldToCanvas(0, 0, canvas)
    ctx.beginPath()
    ctx.moveTo(0, xAxis.y)
    ctx.lineTo(canvas.width, xAxis.y)
    ctx.stroke()

    // Draw point
    const point = worldToCanvas(x, y, canvas)

    // Draw point shadow
    ctx.fillStyle = "rgba(255, 105, 180, 0.3)"
    ctx.beginPath()
    ctx.arc(point.x, point.y, 10, 0, Math.PI * 2)
    ctx.fill()

    // Draw point
    ctx.fillStyle = "rgb(255, 105, 180)"
    ctx.beginPath()
    ctx.arc(point.x, point.y, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Handle mouse events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true)
    updatePosition(e)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return
    updatePosition(e)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const updatePosition = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top

    const world = canvasToWorld(cx, cy, canvas)
    onChange(world.x, world.y)
  }

  // Initialize and update canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Set canvas size
    canvas.width = canvas.clientWidth
    canvas.height = canvas.clientHeight

    draw()

    // Handle window resize
    const handleResize = () => {
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
      draw()
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [x, y])

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>X: {x.toFixed(2)}</span>
        <span>Y: {y.toFixed(2)}</span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-32 bg-black/20 border border-gray-700 rounded-md cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  )
}
