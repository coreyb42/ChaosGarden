"use client"

import { useState } from "react"
import type { VisualizationType } from "@/types/visualizer"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { ChevronLeft, ChevronRight, Shuffle, Save, Download, Mic, Volume2, Zap } from "lucide-react"
import ColorPicker from "./controls/color-picker"
import Vector2DControl from "./controls/vector-2d-control"
import WaveformSelector from "./controls/waveform-selector"
import PresetSelector from "./controls/preset-selector"

interface ControlPanelProps {
  activeVisualization: VisualizationType
  setActiveVisualization: (type: VisualizationType) => void
  config: any
  updateConfig: (newConfig: any) => void
  toggleControls: () => void
  showPerformance: boolean
  setShowPerformance: (show: boolean) => void
  showDiagnostics?: boolean
  setShowDiagnostics?: (show: boolean) => void
}

export default function ControlPanel({
  activeVisualization,
  setActiveVisualization,
  config,
  updateConfig,
  toggleControls,
  showPerformance,
  setShowPerformance,
  showDiagnostics = false,
  setShowDiagnostics,
}: ControlPanelProps) {
  const [expanded, setExpanded] = useState(true)
  const [activeTab, setActiveTab] = useState("general")

  const visualizationOptions = [
    { value: "fractalExplorer", label: "Fractal Explorer" },
    { value: "audioReactiveWaveforms", label: "Audio Reactive Waveforms" },
    { value: "proceduralGalaxies", label: "Procedural Galaxies" },
    { value: "infiniteKaleidoscope", label: "Infinite Kaleidoscope" },
    { value: "fluidSimulation", label: "Fluid Simulation" },
    { value: "cellularAutomata", label: "Cellular Automata" },
    { value: "particleSystems", label: "Particle Systems" },
  ]

  const randomizeConfig = () => {
    // Create a randomized version of the current config
    const randomized = { ...config }

    // Randomize each numeric property
    Object.keys(randomized).forEach((key) => {
      const value = randomized[key]
      if (typeof value === "number") {
        // Get the control definition to find min/max values
        const controlDef = getControlsForVisualization(activeVisualization).find((c) => c.key === key)

        if (controlDef && controlDef.type === "slider" && typeof controlDef.max === "number" && typeof controlDef.min === "number") {
          randomized[key] = Math.random() * (controlDef.max - controlDef.min) + controlDef.min
        }
      } else if (typeof value === "boolean") {
        randomized[key] = Math.random() > 0.5
      }
    })

    updateConfig(randomized)
  }

  const getControlsForVisualization = (type: VisualizationType) => {
    switch (type) {
      case "fractalExplorer":
        return [
          {
            key: "type",
            label: "Fractal Type",
            type: "dropdown",
            options: [
              { value: "mandelbrot", label: "Mandelbrot" },
              { value: "julia", label: "Julia" },
              { value: "burningShip", label: "Burning Ship" },
            ],
          },
          { key: "iterations", label: "Iterations", type: "slider", min: 10, max: 500, step: 10 },
          { key: "zoom", label: "Zoom", type: "slider", min: 0.1, max: 10, step: 0.1 },
          { key: "centerX", label: "Center X", type: "slider", min: -2, max: 2, step: 0.01 },
          { key: "centerY", label: "Center Y", type: "slider", min: -2, max: 2, step: 0.01 },
          { key: "colorPalette", label: "Color Palette", type: "colorPicker" },
          { key: "animationSpeed", label: "Animation Speed", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "rotationSpeed", label: "Rotation Speed", type: "slider", min: 0, max: 0.1, step: 0.001 },
        ]
      case "audioReactiveWaveforms":
        return [
          { key: "sensitivity", label: "Sensitivity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "smoothing", label: "Smoothing", type: "slider", min: 0, max: 1, step: 0.01 },
          {
            key: "colorMode",
            label: "Color Mode",
            type: "dropdown",
            options: [
              { value: "spectrum", label: "Spectrum" },
              { value: "amplitude", label: "Amplitude" },
              { value: "frequency", label: "Frequency" },
            ],
          },
          { key: "waveformType", label: "Waveform Type", type: "waveformSelector" },
          { key: "bassIntensity", label: "Bass Intensity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "trebleIntensity", label: "Treble Intensity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "particleCount", label: "Particle Count", type: "slider", min: 100, max: 5000, step: 100 },
        ]
      case "proceduralGalaxies":
        return [
          { key: "starCount", label: "Star Count", type: "slider", min: 1000, max: 50000, step: 1000 },
          { key: "galaxySize", label: "Galaxy Size", type: "slider", min: 1, max: 20, step: 0.5 },
          { key: "rotationSpeed", label: "Rotation Speed", type: "slider", min: 0, max: 1, step: 0.01 },
          {
            key: "colorScheme",
            label: "Color Scheme",
            type: "dropdown",
            options: [
              { value: "cosmic", label: "Cosmic" },
              { value: "nebula", label: "Nebula" },
              { value: "rainbow", label: "Rainbow" },
              { value: "fire", label: "Fire" },
              { value: "ice", label: "Ice" },
            ],
          },
          { key: "cameraSpeed", label: "Camera Speed", type: "slider", min: 0, max: 2, step: 0.1 },
          { key: "dustDensity", label: "Dust Density", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "nebulaIntensity", label: "Nebula Intensity", type: "slider", min: 0, max: 1, step: 0.01 },
        ]
      case "infiniteKaleidoscope":
        return [
          { key: "symmetry", label: "Symmetry", type: "slider", min: 2, max: 20, step: 1 },
          { key: "speed", label: "Speed", type: "slider", min: 0, max: 2, step: 0.01 },
          { key: "zoom", label: "Zoom", type: "slider", min: 0.1, max: 5, step: 0.1 },
          { key: "colorShift", label: "Color Shift", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "feedbackIntensity", label: "Feedback Intensity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "patternComplexity", label: "Pattern Complexity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "rotationEnabled", label: "Rotation Enabled", type: "toggle" },
        ]
      case "fluidSimulation":
        return [
          { key: "viscosity", label: "Viscosity", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "diffusion", label: "Diffusion", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "colorBlending", label: "Color Blending", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "flowSpeed", label: "Flow Speed", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "interactionStrength", label: "Interaction Strength", type: "slider", min: 0, max: 2, step: 0.01 },
          {
            key: "resolution",
            label: "Resolution",
            type: "dropdown",
            options: [
              { value: 128, label: "Low (128)" },
              { value: 256, label: "Medium (256)" },
              { value: 512, label: "High (512)" },
              { value: 1024, label: "Ultra (1024)" },
            ],
          },
          { key: "decayRate", label: "Decay Rate", type: "slider", min: 0, max: 0.1, step: 0.001 },
        ]
      case "cellularAutomata":
        return [
          {
            key: "rule",
            label: "Rule",
            type: "dropdown",
            options: [
              { value: "conway", label: "Conway's Game of Life" },
              { value: "briansBrain", label: "Brian's Brain" },
              { value: "seeds", label: "Seeds" },
              { value: "dayAndNight", label: "Day & Night" },
              { value: "custom", label: "Custom Rule" },
            ],
          },
          { key: "cellSize", label: "Cell Size", type: "slider", min: 1, max: 20, step: 1 },
          { key: "updateRate", label: "Update Rate", type: "slider", min: 0.01, max: 1, step: 0.01 },
          {
            key: "colorMapping",
            label: "Color Mapping",
            type: "dropdown",
            options: [
              { value: "age", label: "Cell Age" },
              { value: "state", label: "Cell State" },
              { value: "neighbors", label: "Neighbor Count" },
              { value: "psychedelic", label: "Psychedelic" },
            ],
          },
          { key: "initialDensity", label: "Initial Density", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "wrapEdges", label: "Wrap Edges", type: "toggle" },
          { key: "trailEffect", label: "Trail Effect", type: "slider", min: 0, max: 1, step: 0.01 },
        ]
      case "particleSystems":
        return [
          { key: "particleCount", label: "Particle Count", type: "slider", min: 100, max: 20000, step: 100 },
          { key: "particleSize", label: "Particle Size", type: "slider", min: 0.01, max: 1, step: 0.01 },
          { key: "gravity", label: "Gravity", type: "slider", min: -0.5, max: 0.5, step: 0.01 },
          { key: "trailLength", label: "Trail Length", type: "slider", min: 0, max: 1, step: 0.01 },
          { key: "interactionForce", label: "Interaction Force", type: "slider", min: 0, max: 2, step: 0.01 },
          {
            key: "colorMode",
            label: "Color Mode",
            type: "dropdown",
            options: [
              { value: "velocity", label: "Velocity" },
              { value: "position", label: "Position" },
              { value: "age", label: "Age" },
              { value: "rainbow", label: "Rainbow" },
            ],
          },
          { key: "turbulence", label: "Turbulence", type: "slider", min: 0, max: 1, step: 0.01 },
        ]
      default:
        return []
    }
  }

  const renderControl = (control: any) => {
    const { key, label, type } = control
    const value = config[key]

    switch (type) {
      case "slider":
        return (
          <div key={key} className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor={key}>{label}</Label>
              <span className="text-sm text-gray-400">{value.toFixed(2)}</span>
            </div>
            <Slider
              id={key}
              min={control.min}
              max={control.max}
              step={control.step}
              value={[value]}
              onValueChange={([newValue]) => updateConfig({ [key]: newValue })}
            />
          </div>
        )
      case "toggle":
        return (
          <div key={key} className="flex items-center justify-between">
            <Label htmlFor={key}>{label}</Label>
            <Switch id={key} checked={value} onCheckedChange={(checked) => updateConfig({ [key]: checked })} />
          </div>
        )
      case "dropdown":
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>{label}</Label>
            <Select
              value={value.toString()}
              onValueChange={(newValue) => {
                // Convert string to number if the original value is a number
                const parsedValue = !isNaN(Number(newValue)) ? Number(newValue) : newValue
                updateConfig({ [key]: parsedValue })
              }}
            >
              <SelectTrigger id={key}>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {control.options.map((option: any) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
      case "colorPicker":
        return (
          <div key={key} className="space-y-2">
            <Label>{label}</Label>
            <ColorPicker value={value} onChange={(newValue) => updateConfig({ [key]: newValue })} />
          </div>
        )
      case "waveformSelector":
        return (
          <div key={key} className="space-y-2">
            <Label>{label}</Label>
            <WaveformSelector value={value} onChange={(newValue) => updateConfig({ [key]: newValue })} />
          </div>
        )
      case "vector2d":
        return (
          <div key={key} className="space-y-2">
            <Label>{label}</Label>
            <Vector2DControl
              x={config.centerX}
              y={config.centerY}
              onChange={(x, y) => updateConfig({ centerX: x, centerY: y })}
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div
      className={`absolute right-0 top-0 bottom-0 bg-black/80 backdrop-blur-md text-white transition-all duration-300 ${expanded ? "w-80" : "w-12"}`}
    >
      <button
        className="absolute top-1/2 -left-4 transform -translate-y-1/2 bg-black/80 p-2 rounded-l-md"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {expanded && (
        <div className="p-4 h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Visualizer Controls</h2>
            <Button variant="ghost" size="icon" onClick={toggleControls}>
              <ChevronRight size={16} />
            </Button>
          </div>

          <div className="mb-4">
            <Label htmlFor="visualization-select">Visualization</Label>
            <Select
              value={activeVisualization}
              onValueChange={(value) => setActiveVisualization(value as VisualizationType)}
            >
              <SelectTrigger id="visualization-select">
                <SelectValue placeholder="Select visualization" />
              </SelectTrigger>
              <SelectContent>
                {visualizationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Tabs defaultValue="general" className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid grid-cols-3">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
              <TabsTrigger value="presets">Presets</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                {getControlsForVisualization(activeVisualization)
                  .filter((control) => !["vector2d", "waveformSelector"].includes(control.type))
                  .slice(0, 5)
                  .map(renderControl)}

                <div className="pt-2">
                  <Button
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    onClick={randomizeConfig}
                  >
                    <Shuffle size={16} />
                    Randomize
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                {getControlsForVisualization(activeVisualization).slice(5).map(renderControl)}

                {activeVisualization === "fractalExplorer" && (
                  <Vector2DControl
                    x={config.centerX}
                    y={config.centerY}
                    onChange={(x, y) => updateConfig({ centerX: x, centerY: y })}
                  />
                )}

                {activeVisualization === "audioReactiveWaveforms" && (
                  <div className="pt-2">
                    <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                      <Mic size={16} />
                      Connect Audio Input
                    </Button>
                  </div>
                )}

                {/* Performance Monitor */}
                <div className="flex items-center justify-between p-2">
                  <Label htmlFor="perf-toggle">Performance Monitor</Label>
                  <Switch
                    id="perf-toggle"
                    checked={showPerformance}
                    onCheckedChange={setShowPerformance}
                  />
                </div>

                {/* Diagnostics Toggle - add only if setShowDiagnostics is provided */}
                {setShowDiagnostics && (
                  <div className="flex items-center justify-between p-2">
                    <Label htmlFor="diag-toggle">Diagnostics</Label>
                    <Switch
                      id="diag-toggle"
                      checked={showDiagnostics}
                      onCheckedChange={setShowDiagnostics}
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="presets" className="flex-1 overflow-y-auto pr-2">
              <PresetSelector visualizationType={activeVisualization} onSelect={updateConfig} />

              <div className="space-y-2 mt-4">
                <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                  <Save size={16} />
                  Save Current as Preset
                </Button>

                <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                  <Download size={16} />
                  Export Settings
                </Button>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm">
                <Zap size={16} />
              </Button>
              <Button variant="outline" size="sm">
                <Volume2 size={16} />
              </Button>
              <Button variant="outline" size="sm">
                <Shuffle size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
