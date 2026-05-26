import React from 'react';
import { Canvas } from '@react-three/fiber';
import FractalExplorer from '../components/visualizations/fractal-explorer';
import { FractalExplorerConfig } from '@/types/visualizer';

const TestPage: React.FC = () => {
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

  const [fractalState, setFractalState] = React.useState({
    zoom: 1,
    centerX: 0,
    centerY: 0,
  });

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas>
        <FractalExplorer
          config={defaultConfig}
          fractalState={fractalState}
          setFractalState={setFractalState}
        />
      </Canvas>
    </div>
  );
};

export default TestPage; 