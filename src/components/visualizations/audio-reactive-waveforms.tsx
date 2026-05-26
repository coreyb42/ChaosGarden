"use client"

import { useRef, useState, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { AudioReactiveWaveformsConfig } from "@/types/visualizer"
import * as THREE from "three"

interface AudioReactiveWaveformsProps {
  config: AudioReactiveWaveformsConfig
}

export default function AudioReactiveWaveforms({ config }: AudioReactiveWaveformsProps) {
  const { size, gl } = useThree()
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const audioDataRef = useRef<Float32Array>(new Float32Array(128).fill(0))
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null)
  const [analyzer, setAnalyzer] = useState<AnalyserNode | null>(null)
  const [audioConnected, setAudioConnected] = useState(false)
  const audioTextureRef = useRef<THREE.DataTexture | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Initialize audio
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    
    const initAudio = async () => {
      try {
        // Resume audio context if needed (autoplay policy)
        const context = new (window.AudioContext || (window as any).webkitAudioContext)()
        if (context.state === 'suspended') {
          await context.resume();
        }
        
        const analyzerNode = context.createAnalyser()
        analyzerNode.fftSize = 256
        analyzerNode.smoothingTimeConstant = config.smoothing

        // Try to get audio input
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        const source = context.createMediaStreamSource(stream)
        source.connect(analyzerNode)

        setAudioContext(context)
        setAnalyzer(analyzerNode)
        setAudioConnected(true)
        
        // Create audio data texture initially
        const dataArray = new Uint8Array(analyzerNode.frequencyBinCount)
        analyzerNode.getByteFrequencyData(dataArray)

        // Generate some initial data
        const initialData = new Float32Array(analyzerNode.frequencyBinCount)
        for (let i = 0; i < initialData.length; i++) {
          initialData[i] = 0.5 + 0.5 * Math.sin(i * 0.1)
        }
        audioDataRef.current = initialData
        
        // Create cleanup function
        cleanup = () => {
          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }
          context.close();
          stream.getTracks().forEach(track => track.stop());
        }
      } catch (error) {
        console.error("Error accessing audio:", error)
        // Create fallback audio for demo purposes
        const context = new (window.AudioContext || (window as any).webkitAudioContext)()
        const analyzerNode = context.createAnalyser()
        analyzerNode.fftSize = 256

        // Create oscillator for demo
        const oscillator = context.createOscillator()
        oscillator.type = "sine"
        oscillator.frequency.setValueAtTime(440, context.currentTime)

        const gain = context.createGain()
        gain.gain.setValueAtTime(0.5, context.currentTime)

        oscillator.connect(gain)
        gain.connect(analyzerNode)
        oscillator.start()

        setAudioContext(context)
        setAnalyzer(analyzerNode)
        setAudioConnected(true)
        
        // Create cleanup function
        cleanup = () => {
          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }
          oscillator.stop();
          context.close();
        }
      }
    }

    initAudio()

    // Create audio data texture
    const data = new Float32Array(128 * 1 * 4)
    for (let i = 0; i < 128; i++) {
      // Add some initial animation data
      data[i * 4] = 0.5 * Math.sin(i * 0.1) + 0.5; // R
      data[i * 4 + 1] = 0;                         // G
      data[i * 4 + 2] = 0;                         // B
      data[i * 4 + 3] = 1;                         // A
    }
    
    const texture = new THREE.DataTexture(
      data,
      128,
      1,
      THREE.RGBAFormat,
      THREE.FloatType
    )
    texture.needsUpdate = true
    audioTextureRef.current = texture

    return () => {
      if (cleanup) {
        cleanup();
      }
    }
  }, [])

  // Update analyzer smoothing when config changes
  useEffect(() => {
    if (analyzer) {
      analyzer.smoothingTimeConstant = config.smoothing
    }
  }, [config.smoothing, analyzer])

  // Function to manually update audio data
  const updateAudioData = () => {
    if (!analyzer) return;
    
    const dataArray = new Uint8Array(analyzer.frequencyBinCount);
    analyzer.getByteFrequencyData(dataArray);
    
    // Convert to normalized float array
    for (let i = 0; i < dataArray.length; i++) {
      audioDataRef.current[i] = (dataArray[i] / 255.0) * config.sensitivity;
    }
    
    // Update material if available
    if (materialRef.current && audioDataRef.current) {
      const audioTexture = new THREE.DataTexture(
        audioDataRef.current,
        audioDataRef.current.length,
        1,
        THREE.RedFormat,
        THREE.FloatType
      );
      audioTexture.needsUpdate = true;
      materialRef.current.uniforms.uAudioData.value = audioTexture;
      
      // Update other uniforms
      materialRef.current.uniforms.uTime.value += 0.01;
      materialRef.current.uniforms.uSensitivity.value = config.sensitivity;
      materialRef.current.uniforms.uBassIntensity.value = config.bassIntensity;
      materialRef.current.uniforms.uTrebleIntensity.value = config.trebleIntensity;

      // Waveform type
      const waveformTypeMap: Record<string, number> = {
        circular: 0,
        linear: 1,
        spiral: 2,
        bars: 3,
      };
      materialRef.current.uniforms.uWaveformType.value = waveformTypeMap[config.waveformType] || 0;

      // Color mode
      const colorModeMap: Record<string, number> = {
        spectrum: 0,
        amplitude: 1,
        frequency: 2,
      };
      materialRef.current.uniforms.uColorMode.value = colorModeMap[config.colorMode] || 0;
    }
    
    // Request next frame
    animationFrameRef.current = requestAnimationFrame(updateAudioData);
  };

  // Start animation loop
  useEffect(() => {
    updateAudioData();
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyzer, config]);

  // Audio reactive shader
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uTime;
    uniform sampler2D uAudioData;
    uniform float uSensitivity;
    uniform float uBassIntensity;
    uniform float uTrebleIntensity;
    uniform int uWaveformType;
    uniform int uColorMode;
    varying vec2 vUv;
    
    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }
    
    float getAudioData(float index) {
      return texture2D(uAudioData, vec2(index, 0.0)).r;
    }
    
    void main() {
      vec2 uv = vUv * 2.0 - 1.0;
      vec3 finalColor = vec3(0.0);
      float intensity = 0.0;
      
      // Different waveform types
      if (uWaveformType == 0) { // Circular
        float angle = atan(uv.y, uv.x);
        float radius = length(uv);
        float index = (angle + 3.14159) / (2.0 * 3.14159);
        
        float audioValue = getAudioData(index) * uSensitivity;
        float bassValue = getAudioData(0.1) * uBassIntensity;
        float trebleValue = getAudioData(0.9) * uTrebleIntensity;
        
        float waveRadius = 0.5 + audioValue * 0.5;
        intensity = smoothstep(0.02, 0.0, abs(radius - waveRadius));
        
        // Add bass pulse
        intensity += smoothstep(0.02, 0.0, abs(radius - (0.2 + bassValue * 0.3)));
        
        // Add treble highlights
        if (radius < 0.8) {
          float trebleRing = smoothstep(0.02, 0.0, abs(radius - (0.7 + trebleValue * 0.2)));
          intensity += trebleRing * 0.5;
        }
      } 
      else if (uWaveformType == 1) { // Linear
        float xPos = (uv.x + 1.0) * 0.5;
        float audioValue = getAudioData(xPos) * uSensitivity;
        
        intensity = smoothstep(0.02, 0.0, abs(uv.y - audioValue * 0.8));
        
        // Add thickness to the line
        intensity += smoothstep(0.05, 0.0, abs(uv.y - audioValue * 0.8)) * 0.5;
      }
      else if (uWaveformType == 2) { // Spiral
        float angle = atan(uv.y, uv.x);
        float radius = length(uv);
        float index = (angle + 3.14159) / (2.0 * 3.14159);
        
        float audioValue = getAudioData(index) * uSensitivity;
        float spiral = fract(radius * 3.0 - angle / 3.14159 + uTime * 0.2);
        
        intensity = smoothstep(0.1, 0.0, abs(spiral - 0.5)) * (1.0 - radius) * 2.0;
        intensity *= (0.5 + audioValue);
      }
      else if (uWaveformType == 3) { // Bars
        float xPos = (uv.x + 1.0) * 0.5;
        float audioValue = getAudioData(xPos) * uSensitivity;
        
        // Create bars
        float barWidth = 0.02;
        float barSpacing = 0.005;
        float barIndex = floor(xPos / (barWidth + barSpacing));
        float barX = barIndex * (barWidth + barSpacing);
        
        if (abs(xPos - barX - barWidth * 0.5) < barWidth * 0.5 && uv.y < audioValue * 1.5 - 0.5) {
          intensity = 1.0;
        }
      }
      
      // Color modes
      if (uColorMode == 0) { // Spectrum
        float hue = vUv.x;
        float sat = 0.8;
        float val = intensity;
        finalColor = hsv2rgb(vec3(hue, sat, val));
      }
      else if (uColorMode == 1) { // Amplitude
        float audioSum = 0.0;
        for (float i = 0.0; i < 1.0; i += 0.1) {
          audioSum += getAudioData(i);
        }
        audioSum /= 10.0;
        
        float hue = audioSum * 0.5 + uTime * 0.05;
        float sat = 0.8;
        float val = intensity;
        finalColor = hsv2rgb(vec3(hue, sat, val));
      }
      else if (uColorMode == 2) { // Frequency
        float bassValue = getAudioData(0.1);
        float midValue = getAudioData(0.5);
        float trebleValue = getAudioData(0.9);
        
        vec3 bassColor = vec3(0.8, 0.1, 0.2) * bassValue * 2.0;
        vec3 midColor = vec3(0.1, 0.8, 0.2) * midValue * 2.0;
        vec3 trebleColor = vec3(0.2, 0.1, 0.8) * trebleValue * 2.0;
        
        finalColor = (bassColor + midColor + trebleColor) * intensity;
      }
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `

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
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uAudioData: {
            value: new THREE.DataTexture(
              audioDataRef.current,
              audioDataRef.current.length,
              1,
              THREE.RedFormat,
              THREE.FloatType,
            ),
          },
          uSensitivity: { value: config.sensitivity },
          uBassIntensity: { value: config.bassIntensity },
          uTrebleIntensity: { value: config.trebleIntensity },
          uWaveformType: { value: 0 },
          uColorMode: { value: 0 },
        }}
      />
    </mesh>
  )
}
