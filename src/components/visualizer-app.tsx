"use client"

import { useState, useEffect } from "react"
import { Canvas } from "@react-three/fiber"
import { Perf } from "r3f-perf"
import ControlPanel from "./control-panel"
import FractalExplorer from "./visualizations/fractal-explorer"
import AudioReactiveWaveforms from "./visualizations/audio-reactive-waveforms"
import ProceduralGalaxies from "./visualizations/procedural-galaxies"
import InfiniteKaleidoscope from "./visualizations/infinite-kaleidoscope"
import FluidSimulation from "./visualizations/fluid-simulation"
import CellularAutomata from "./visualizations/cellular-automata"
import ParticleSystems from "./visualizations/particle-systems"
import FractalDiagnostic from "./debug/fractal-diagnostic"
import type { VisualizationType, VisualizerConfig } from "@/types/visualizer"

export default function VisualizerApp() {
  const [activeVisualization, setActiveVisualization] = useState<VisualizationType>("fractalExplorer")
  const [showControls, setShowControls] = useState(true)
  const [showPerformance, setShowPerformance] = useState(false)
  const [showDiagnostics, setShowDiagnostics] = useState(false)
  const [mountKey, setMountKey] = useState(Date.now())
  const [fractalState, setFractalState] = useState({ zoom: 0.25, centerX: 0, centerY: 0 })
  const [config, setConfig] = useState<VisualizerConfig>({
    fractalExplorer: {
      type: "mandelbrot",
      iterations: 100,
      zoom: 1,
      centerX: 0,
      centerY: 0,
      colorPalette: "rainbow",
      animationSpeed: 0.5,
      rotationSpeed: 0.01,
    },
    audioReactiveWaveforms: {
      sensitivity: 0.5,
      smoothing: 0.5,
      colorMode: "spectrum",
      waveformType: "circular",
      bassIntensity: 0.7,
      trebleIntensity: 0.5,
      particleCount: 1000,
    },
    proceduralGalaxies: {
      starCount: 10000,
      galaxySize: 5,
      rotationSpeed: 0.1,
      colorScheme: "cosmic",
      cameraSpeed: 0.5,
      dustDensity: 0.6,
      nebulaIntensity: 0.7,
    },
    infiniteKaleidoscope: {
      symmetry: 8,
      speed: 0.5,
      zoom: 1.0,
      colorShift: 0.3,
      feedbackIntensity: 0.6,
      patternComplexity: 0.5,
      rotationEnabled: true,
    },
    fluidSimulation: {
      viscosity: 0.5,
      diffusion: 0.9,
      colorBlending: 0.7,
      flowSpeed: 0.4,
      interactionStrength: 0.8,
      resolution: 256,
      decayRate: 0.01,
    },
    cellularAutomata: {
      rule: "conway",
      cellSize: 5,
      updateRate: 0.2,
      colorMapping: "age",
      initialDensity: 0.3,
      wrapEdges: true,
      trailEffect: 0.5,
    },
    particleSystems: {
      particleCount: 5000,
      particleSize: 0.1,
      gravity: 0.1,
      trailLength: 0.5,
      interactionForce: 0.7,
      colorMode: "velocity",
      turbulence: 0.3,
    },
  })

  const updateConfig = (visualizationType: VisualizationType, newConfig: any) => {
    setConfig((prevConfig) => ({
      ...prevConfig,
      [visualizationType]: {
        ...prevConfig[visualizationType],
        ...newConfig,
      },
    }))
  }

  const toggleControls = () => setShowControls((prev) => !prev)
  
  // Function to switch visualizations with clean unmount/remount
  const switchVisualization = (type: VisualizationType) => {
    setActiveVisualization(type)
    setMountKey(Date.now())
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle controls with 'c'
      if (e.key === "c") toggleControls()

      // Toggle performance monitor with 'p'
      if (e.key === "p") setShowPerformance((prev) => !prev)
      
      // Toggle diagnostics with '`' (backtick)
      if (e.key === "`") setShowDiagnostics((prev) => !prev)

      // Switch visualizations with number keys
      const visualizationMap: Record<string, VisualizationType> = {
        "1": "fractalExplorer",
        "2": "audioReactiveWaveforms",
        "3": "proceduralGalaxies",
        "4": "infiniteKaleidoscope",
        "5": "fluidSimulation",
        "6": "cellularAutomata",
        "7": "particleSystems",
      }

      if (visualizationMap[e.key]) {
        switchVisualization(visualizationMap[e.key])
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Render the active visualization component
  const renderVisualization = () => {
    switch (activeVisualization) {
      case "fractalExplorer":
        return <FractalExplorer key={`fractalExplorer-${mountKey}`} config={config.fractalExplorer} fractalState={fractalState} setFractalState={setFractalState} />
      case "audioReactiveWaveforms":
        return <AudioReactiveWaveforms key={`audioReactiveWaveforms-${mountKey}`} config={config.audioReactiveWaveforms} />
      case "proceduralGalaxies":
        return <ProceduralGalaxies key={`proceduralGalaxies-${mountKey}`} config={config.proceduralGalaxies} />
      case "infiniteKaleidoscope":
        return <InfiniteKaleidoscope key={`infiniteKaleidoscope-${mountKey}`} config={config.infiniteKaleidoscope} />
      case "fluidSimulation":
        return <FluidSimulation key={`fluidSimulation-${mountKey}`} config={config.fluidSimulation} />
      case "cellularAutomata":
        return <CellularAutomata key={`cellularAutomata-${mountKey}`} config={config.cellularAutomata} />
      case "particleSystems":
        return <ParticleSystems key={`particleSystems-${mountKey}`} config={config.particleSystems} />
      default:
        return <FractalExplorer key={`fractalExplorer-${mountKey}`} config={config.fractalExplorer} fractalState={fractalState} setFractalState={setFractalState} />
    }
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <Canvas
        gl={{ antialias: true, alpha: false }}
        orthographic
        camera={{ 
          position: [0, 0, 1],
          zoom: 1,
          near: 0.01,
          far: 1000
        }}
      >
        {renderVisualization()}
        {showPerformance && <Perf position="top-left" />}
      </Canvas>

      {showControls && (
        <ControlPanel
          activeVisualization={activeVisualization}
          setActiveVisualization={switchVisualization}
          config={config[activeVisualization]}
          updateConfig={(newConfig) => updateConfig(activeVisualization, newConfig)}
          toggleControls={toggleControls}
          showPerformance={showPerformance}
          setShowPerformance={setShowPerformance}
          showDiagnostics={showDiagnostics}
          setShowDiagnostics={setShowDiagnostics}
        />
      )}

      {!showControls && (
        <button className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full" onClick={toggleControls}>
          Show Controls
        </button>
      )}
      
      {/* Add debug information overlay */}
      {showDiagnostics && (
        <>
          <div className="absolute bottom-2 left-2 bg-black/70 text-white p-2 text-xs rounded">
            <div>Visualization: {activeVisualization}</div>
            <div>Press 1-7 to switch visualizations</div>
            <div>Press 'c' to toggle controls</div>
            <div>Press 'p' to toggle performance monitor</div>
            <div>Press '`' to toggle diagnostics</div>
          </div>
          {activeVisualization === "fractalExplorer" && (
            <FractalDiagnostic
              zoom={fractalState.zoom}
              centerX={fractalState.centerX}
              centerY={fractalState.centerY}
              updateZoom={z => setFractalState(s => ({ ...s, zoom: z }))}
              updateCenter={(x, y) => setFractalState(s => ({ ...s, centerX: x, centerY: y }))}
            />
          )}
        </>
      )}
    </div>
  )
}
