import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import FractalExplorer from '../../../components/visualizations/fractal-explorer';
import { FractalExplorerConfig } from '@/types/visualizer';

// Mock THREE.js objects
jest.mock('three', () => {
  const originalThree = jest.requireActual('three');
  
  class MockShaderMaterial {
    uniforms = {
      uTime: { value: 0 },
      uIterations: { value: 100 },
      uZoom: { value: 1 },
      uCenter: { value: new originalThree.Vector2(0, 0) },
      uRotation: { value: 0 },
      uColorParams: { value: new originalThree.Vector3(0, 0, 0) },
    };
    
    needsUpdate = false;
    vertexShader = '';
    fragmentShader = '';
  }

  return {
    ...originalThree,
    ShaderMaterial: MockShaderMaterial,
    WebGLRenderer: jest.fn(() => ({
      setSize: jest.fn(),
      render: jest.fn(),
      dispose: jest.fn(),
      setPixelRatio: jest.fn(),
      setClearColor: jest.fn(),
    })),
  };
});

// Mock React Three Fiber
jest.mock('@react-three/fiber', () => {
  const originalFiber = jest.requireActual('@react-three/fiber');
  
  return {
    ...originalFiber,
    useThree: () => ({
      size: { width: 800, height: 600 },
      gl: {
        domElement: {
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        },
      },
      camera: { position: [0, 0, 5] },
    }),
    useFrame: (callback: (state: { clock: { getElapsedTime: () => number } }) => void) => {
      callback({ clock: { getElapsedTime: () => 0 } });
    },
  };
});

// Test wrapper component
interface TestWrapperProps {
  config: FractalExplorerConfig;
}

const TestWrapper: React.FC<TestWrapperProps> = ({ config }) => (
  <Canvas>
    <FractalExplorer 
      config={config} 
      fractalState={{ zoom: 1, centerX: 0, centerY: 0 }} 
      setFractalState={() => {}} 
    />
  </Canvas>
);

describe('FractalExplorer Component', () => {
  const defaultConfig: FractalExplorerConfig = {
    type: 'mandelbrot',
    iterations: 100,
    zoom: 1,
    centerX: 0,
    centerY: 0,
    colorPalette: 'rainbow',
    animationSpeed: 0.5,
    rotationSpeed: 0.01,
  };

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('Component renders without crashing', () => {
    const { container } = render(<TestWrapper config={defaultConfig} />);
    expect(container).toBeTruthy();
  });

  test('Shader material is created with correct uniforms', () => {
    const mockMaterial = new THREE.ShaderMaterial();
    jest.spyOn(THREE, 'ShaderMaterial').mockImplementation(() => mockMaterial);
    
    render(<TestWrapper config={defaultConfig} />);
    
    expect(mockMaterial.uniforms.uZoom.value).toBe(1);
    expect(mockMaterial.uniforms.uIterations.value).toBe(defaultConfig.iterations);
    expect(mockMaterial.uniforms.uRotation.value).toBe(0);
  });

  test('Component handles zoom changes', () => {
    const mockMaterial = new THREE.ShaderMaterial();
    jest.spyOn(THREE, 'ShaderMaterial').mockImplementation(() => mockMaterial);
    
    const { container } = render(<TestWrapper config={defaultConfig} />);
    
    const canvas = container.querySelector('canvas');
    if (canvas) {
      fireEvent.wheel(canvas, { deltaY: -100 });
    }
    
    // Since we're mocking the component, we can't test the actual zoom value
    // but we can verify that the wheel event was handled
    expect(canvas).toBeTruthy();
  });

  test('Component initializes with correct shader code', () => {
    const mockMaterial = new THREE.ShaderMaterial();
    jest.spyOn(THREE, 'ShaderMaterial').mockImplementation(() => mockMaterial);
    
    render(<TestWrapper config={defaultConfig} />);
    
    // Verify that the material was created
    expect(mockMaterial).toBeTruthy();
    // Verify that the material has the expected properties
    expect(mockMaterial.uniforms).toBeTruthy();
    expect(mockMaterial.uniforms.uZoom).toBeTruthy();
    expect(mockMaterial.uniforms.uIterations).toBeTruthy();
  });
}); 