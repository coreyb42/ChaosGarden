"use client"

import { useState, useEffect } from 'react'
import { useThree } from '@react-three/fiber'

interface FractalDiagnosticProps {
  zoom: number
  centerX: number
  centerY: number
  updateZoom: (zoom: number) => void
  updateCenter: (x: number, y: number) => void
}

export default function FractalDiagnostic({
  zoom,
  centerX,
  centerY,
  updateZoom,
  updateCenter
}: FractalDiagnosticProps) {
  const { size, gl, camera } = useThree()
  const [showFullDebug, setShowFullDebug] = useState(false)
  const [displayStats, setDisplayStats] = useState({
    fps: 0,
    triangles: 0,
    calls: 0
  })

  // Update stats periodically
  useEffect(() => {
    let frameCount = 0
    let lastTime = performance.now()
    
    const updateStats = () => {
      const now = performance.now()
      const elapsed = now - lastTime
      
      if (elapsed >= 1000) {
        const fps = Math.round((frameCount * 1000) / elapsed)
        const info = gl.info
        
        setDisplayStats({
          fps,
          triangles: info.render?.triangles || 0,
          calls: info.render?.calls || 0
        })
        
        frameCount = 0
        lastTime = now
      }
      
      frameCount++
      requestAnimationFrame(updateStats)
    }
    
    const statsId = requestAnimationFrame(updateStats)
    return () => cancelAnimationFrame(statsId)
  }, [gl])

  // Generate test patterns to help with validation
  const generateTestPattern = (type: string) => {
    switch (type) {
      case 'grid':
        updateZoom(1)
        updateCenter(0, 0)
        break
      case 'zoomIn':
        updateZoom(zoom * 2)
        break
      case 'zoomOut':
        updateZoom(zoom / 2)
        break
      case 'extremeZoom':
        updateZoom(100)
        break
      default:
        break
    }
  }

  return (
    <div className="fixed top-0 left-0 bg-black/50 text-white p-4 m-2 rounded-lg font-mono text-sm z-50">
      <div className="flex justify-between items-center">
        <h3 className="font-bold">Fractal Diagnostic</h3>
        <button 
          onClick={() => setShowFullDebug(!showFullDebug)}
          className="px-2 bg-blue-500 rounded"
        >
          {showFullDebug ? 'Hide' : 'More'}
        </button>
      </div>
      
      <div className="mt-2">
        <div>Zoom: {zoom.toFixed(2)}</div>
        <div>Center: ({centerX.toFixed(2)}, {centerY.toFixed(2)})</div>
        <div>FPS: {displayStats.fps}</div>
      </div>
      
      {showFullDebug && (
        <div className="mt-4">
          <div>Viewport: {size.width}x{size.height}</div>
          <div>Triangles: {displayStats.triangles}</div>
          <div>Draw calls: {displayStats.calls}</div>
          <div>Camera position: ({camera.position.x.toFixed(2)}, {camera.position.y.toFixed(2)}, {camera.position.z.toFixed(2)})</div>
          
          <div className="mt-2 flex flex-col gap-1">
            <button 
              onClick={() => generateTestPattern('grid')}
              className="px-2 py-1 bg-gray-700 rounded text-xs"
            >
              Reset View
            </button>
            <button 
              onClick={() => generateTestPattern('zoomIn')}
              className="px-2 py-1 bg-gray-700 rounded text-xs"
            >
              2x Zoom
            </button>
            <button 
              onClick={() => generateTestPattern('zoomOut')}
              className="px-2 py-1 bg-gray-700 rounded text-xs"
            >
              0.5x Zoom
            </button>
            <button 
              onClick={() => generateTestPattern('extremeZoom')}
              className="px-2 py-1 bg-gray-700 rounded text-xs"
            >
              Extreme Zoom (100x)
            </button>
            <button 
              onClick={() => console.log({ camera, size, gl })}
              className="px-2 py-1 bg-gray-700 rounded text-xs"
            >
              Log Debug to Console
            </button>
          </div>
        </div>
      )}
    </div>
  )
} 