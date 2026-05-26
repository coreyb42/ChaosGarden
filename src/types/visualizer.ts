// Visualization Types
export type VisualizationType =
  | "fractalExplorer"
  | "audioReactiveWaveforms"
  | "proceduralGalaxies"
  | "infiniteKaleidoscope"
  | "fluidSimulation"
  | "cellularAutomata"
  | "particleSystems"

// Fractal Explorer Config
export interface FractalExplorerConfig {
  type: "mandelbrot" | "julia" | "burningShip"
  iterations: number
  zoom: number
  centerX: number
  centerY: number
  colorPalette: string
  animationSpeed: number
  rotationSpeed: number
}

// Audio Reactive Waveforms Config
export interface AudioReactiveWaveformsConfig {
  sensitivity: number
  smoothing: number
  colorMode: string
  waveformType: string
  bassIntensity: number
  trebleIntensity: number
  particleCount: number
}

// Procedural Galaxies Config
export interface ProceduralGalaxiesConfig {
  starCount: number
  galaxySize: number
  rotationSpeed: number
  colorScheme: string
  cameraSpeed: number
  dustDensity: number
  nebulaIntensity: number
}

// Infinite Kaleidoscope Config
export interface InfiniteKaleidoscopeConfig {
  symmetry: number
  speed: number
  zoom: number
  colorShift: number
  feedbackIntensity: number
  patternComplexity: number
  rotationEnabled: boolean
}

// Fluid Simulation Config
export interface FluidSimulationConfig {
  viscosity: number
  diffusion: number
  colorBlending: number
  flowSpeed: number
  interactionStrength: number
  resolution: number
  decayRate: number
}

// Cellular Automata Config
export interface CellularAutomataConfig {
  rule: string
  cellSize: number
  updateRate: number
  colorMapping: string
  initialDensity: number
  wrapEdges: boolean
  trailEffect: number
}

// Particle Systems Config
export interface ParticleSystemsConfig {
  particleCount: number
  particleSize: number
  gravity: number
  trailLength: number
  interactionForce: number
  colorMode: string
  turbulence: number
}

// Combined Config Type
export interface VisualizerConfig {
  fractalExplorer: FractalExplorerConfig
  audioReactiveWaveforms: AudioReactiveWaveformsConfig
  proceduralGalaxies: ProceduralGalaxiesConfig
  infiniteKaleidoscope: InfiniteKaleidoscopeConfig
  fluidSimulation: FluidSimulationConfig
  cellularAutomata: CellularAutomataConfig
  particleSystems: ParticleSystemsConfig
}

// Control Types
export type ControlType =
  | "slider"
  | "colorPicker"
  | "dropdown"
  | "toggle"
  | "button"
  | "numberInput"
  | "rangeSlider"
  | "audioInput"
  | "presetSelector"
  | "randomizer"
  | "vector2d"
  | "waveformSelector"
