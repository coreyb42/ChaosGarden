"use client"

import type { VisualizationType } from "@/types/visualizer"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface PresetSelectorProps {
  visualizationType: VisualizationType
  onSelect: (config: any) => void
}

export default function PresetSelector({ visualizationType, onSelect }: PresetSelectorProps) {
  // Sample presets for each visualization type
  const presets: Record<VisualizationType, any[]> = {
    fractalExplorer: [
      {
        name: "Deep Zoom",
        description: "Zoomed in Mandelbrot with vibrant colors",
        thumbnail: "🌈",
        config: {
          type: "mandelbrot",
          iterations: 300,
          zoom: 5,
          centerX: -0.743644786,
          centerY: 0.1318259043,
          colorPalette: "rainbow",
          animationSpeed: 0.2,
          rotationSpeed: 0.005,
        },
      },
      {
        name: "Burning Ship",
        description: "Explore the Burning Ship fractal",
        thumbnail: "🔥",
        config: {
          type: "burningShip",
          iterations: 200,
          zoom: 1.5,
          centerX: -0.5,
          centerY: -0.5,
          colorPalette: "sunset",
          animationSpeed: 0.3,
          rotationSpeed: 0.01,
        },
      },
      {
        name: "Julia Swirl",
        description: "Animated Julia set with rotation",
        thumbnail: "🌀",
        config: {
          type: "julia",
          iterations: 150,
          zoom: 2,
          centerX: 0,
          centerY: 0,
          colorPalette: "psychedelic",
          animationSpeed: 0.5,
          rotationSpeed: 0.02,
        },
      },
    ],
    audioReactiveWaveforms: [
      {
        name: "Bass Circles",
        description: "Circular waveform with bass emphasis",
        thumbnail: "🔊",
        config: {
          sensitivity: 0.7,
          smoothing: 0.6,
          colorMode: "spectrum",
          waveformType: "circular",
          bassIntensity: 0.9,
          trebleIntensity: 0.3,
          particleCount: 2000,
        },
      },
      {
        name: "Frequency Bars",
        description: "Classic frequency analyzer with psychedelic colors",
        thumbnail: "📊",
        config: {
          sensitivity: 0.5,
          smoothing: 0.3,
          colorMode: "frequency",
          waveformType: "bars",
          bassIntensity: 0.6,
          trebleIntensity: 0.7,
          particleCount: 128,
        },
      },
    ],
    proceduralGalaxies: [
      {
        name: "Cosmic Nebula",
        description: "Colorful nebula with dense star clusters",
        thumbnail: "🌌",
        config: {
          starCount: 20000,
          galaxySize: 10,
          rotationSpeed: 0.05,
          colorScheme: "nebula",
          cameraSpeed: 0.3,
          dustDensity: 0.8,
          nebulaIntensity: 0.9,
        },
      },
      {
        name: "Spiral Galaxy",
        description: "Classic spiral galaxy with arms",
        thumbnail: "🌠",
        config: {
          starCount: 15000,
          galaxySize: 8,
          rotationSpeed: 0.1,
          colorScheme: "cosmic",
          cameraSpeed: 0.2,
          dustDensity: 0.5,
          nebulaIntensity: 0.4,
        },
      },
    ],
    infiniteKaleidoscope: [
      {
        name: "Hypnotic",
        description: "Fast-moving kaleidoscope with high symmetry",
        thumbnail: "🔮",
        config: {
          symmetry: 12,
          speed: 1.2,
          zoom: 1.5,
          colorShift: 0.7,
          feedbackIntensity: 0.8,
          patternComplexity: 0.6,
          rotationEnabled: true,
        },
      },
      {
        name: "Gentle Flow",
        description: "Slow, mesmerizing patterns",
        thumbnail: "✨",
        config: {
          symmetry: 6,
          speed: 0.3,
          zoom: 2.0,
          colorShift: 0.4,
          feedbackIntensity: 0.5,
          patternComplexity: 0.3,
          rotationEnabled: true,
        },
      },
    ],
    fluidSimulation: [
      {
        name: "Psychedelic Ink",
        description: "Vibrant colors with high diffusion",
        thumbnail: "🎨",
        config: {
          viscosity: 0.3,
          diffusion: 0.95,
          colorBlending: 0.9,
          flowSpeed: 0.5,
          interactionStrength: 1.2,
          resolution: 256,
          decayRate: 0.005,
        },
      },
      {
        name: "Lava Lamp",
        description: "Slow-moving fluid with high viscosity",
        thumbnail: "🔥",
        config: {
          viscosity: 0.8,
          diffusion: 0.6,
          colorBlending: 0.7,
          flowSpeed: 0.2,
          interactionStrength: 0.6,
          resolution: 256,
          decayRate: 0.002,
        },
      },
    ],
    cellularAutomata: [
      {
        name: "Psychedelic Life",
        description: "Conway's Game of Life with trippy colors",
        thumbnail: "🧬",
        config: {
          rule: "conway",
          cellSize: 4,
          updateRate: 0.1,
          colorMapping: "psychedelic",
          initialDensity: 0.3,
          wrapEdges: true,
          trailEffect: 0.7,
        },
      },
      {
        name: "Brain Patterns",
        description: "Brian's Brain with age-based coloring",
        thumbnail: "🧠",
        config: {
          rule: "briansBrain",
          cellSize: 3,
          updateRate: 0.15,
          colorMapping: "age",
          initialDensity: 0.2,
          wrapEdges: true,
          trailEffect: 0.5,
        },
      },
    ],
    particleSystems: [
      {
        name: "Cosmic Dust",
        description: "Swirling particles with trails",
        thumbnail: "💫",
        config: {
          particleCount: 10000,
          particleSize: 0.05,
          gravity: 0.02,
          trailLength: 0.8,
          interactionForce: 0.5,
          colorMode: "velocity",
          turbulence: 0.4,
        },
      },
      {
        name: "Gravity Wells",
        description: "Particles attracted to invisible points",
        thumbnail: "🕳️",
        config: {
          particleCount: 8000,
          particleSize: 0.08,
          gravity: 0.15,
          trailLength: 0.3,
          interactionForce: 1.2,
          colorMode: "position",
          turbulence: 0.2,
        },
      },
    ],
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-400">Select a preset for {visualizationType}</div>

      <div className="grid grid-cols-1 gap-2">
        {presets[visualizationType].map((preset, index) => (
          <Card key={index} className="bg-black/20 border-gray-700 hover:bg-black/30 cursor-pointer transition-colors">
            <CardContent className="p-3" onClick={() => onSelect(preset.config)}>
              <div className="flex items-center gap-3">
                <div className="text-3xl">{preset.thumbnail}</div>
                <div>
                  <div className="font-medium">{preset.name}</div>
                  <div className="text-xs text-gray-400">{preset.description}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button variant="outline" className="w-full mt-2">
        Browse Community Presets
      </Button>
    </div>
  )
}
