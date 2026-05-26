import React from 'react';
import { Page } from 'puppeteer';
import { FractalExplorerConfig } from '@/types/visualizer';

declare const page: Page;

jest.setTimeout(30000); // Increase timeout to 30 seconds

describe('FractalExplorer E2E Tests', () => {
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

  beforeAll(async () => {
    try {
      // Navigate to the test page before all tests
      await page.goto('http://localhost:3000/test', {
        waitUntil: 'networkidle0',
        timeout: 10000,
      });
    } catch (error) {
      console.error('Failed to load test page:', error);
      throw new Error(
        'Failed to load test page. Make sure your development server is running on http://localhost:3000'
      );
    }
  });

  beforeEach(async () => {
    try {
      // Wait for the canvas to be ready before each test
      await page.waitForSelector('[data-testid="fractal-canvas"]', {
        timeout: 5000,
      });
    } catch (error) {
      console.error('Failed to find fractal canvas:', error);
      throw new Error('Could not find fractal canvas element on the page');
    }
  });

  test('Component renders with initial state', async () => {
    const canvas = await page.$('[data-testid="fractal-canvas"]');
    expect(canvas).not.toBeNull();

    // Check initial values
    const zoom = await canvas?.evaluate(el => el.getAttribute('data-zoom'));
    const centerX = await canvas?.evaluate(el => el.getAttribute('data-center-x'));
    const centerY = await canvas?.evaluate(el => el.getAttribute('data-center-y'));
    const iterations = await canvas?.evaluate(el => el.getAttribute('data-iterations'));

    expect(parseFloat(zoom!)).toBe(1);
    expect(parseFloat(centerX!)).toBe(0);
    expect(parseFloat(centerY!)).toBe(0);
    expect(parseInt(iterations!)).toBe(defaultConfig.iterations);
  });

  test('Zoom interaction updates state', async () => {
    const canvas = await page.$('[data-testid="fractal-canvas"]');
    expect(canvas).not.toBeNull();
    
    // Get initial zoom value
    const initialZoom = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-zoom') || '1')
    );

    // Simulate wheel event for zooming in
    await page.mouse.move(400, 300); // Move to center of canvas
    await page.mouse.wheel({ deltaY: -100 }); // Zoom in

    // Wait for the zoom to update
    await page.waitForFunction(
      (initialZoom) => {
        const canvas = document.querySelector('[data-testid="fractal-canvas"]');
        const currentZoom = parseFloat(canvas?.getAttribute('data-zoom') || '1');
        return currentZoom !== initialZoom;
      },
      { timeout: 5000 },
      initialZoom!
    );

    // Get new zoom value
    const newZoom = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-zoom') || '1')
    );

    expect(newZoom).toBeGreaterThan(initialZoom!);
  });

  test('Pan interaction updates center position', async () => {
    const canvas = await page.$('[data-testid="fractal-canvas"]');
    expect(canvas).not.toBeNull();
    
    // Get initial center position
    const initialCenterX = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-center-x') || '0')
    );
    const initialCenterY = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-center-y') || '0')
    );

    // Simulate drag operation
    await page.mouse.move(400, 300);
    await page.mouse.down();
    await page.mouse.move(500, 300, { steps: 5 }); // Move right by 100px
    await page.mouse.up();

    // Wait for the center position to update
    await page.waitForFunction(
      (initialCenterX) => {
        const canvas = document.querySelector('[data-testid="fractal-canvas"]');
        const currentCenterX = parseFloat(canvas?.getAttribute('data-center-x') || '0');
        return currentCenterX !== initialCenterX;
      },
      { timeout: 5000 },
      initialCenterX!
    );

    // Get new center position
    const newCenterX = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-center-x') || '0')
    );
    const newCenterY = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-center-y') || '0')
    );

    expect(newCenterX).not.toBe(initialCenterX);
    expect(newCenterY).toBe(initialCenterY); // Y should not change for horizontal movement
  });

  test('Animation updates time value', async () => {
    const canvas = await page.$('[data-testid="fractal-canvas"]');
    expect(canvas).not.toBeNull();
    
    // Get initial time value
    const initialTime = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-time') || '0')
    );

    // Wait for a frame
    await page.waitForFunction(
      (initialTime) => {
        const canvas = document.querySelector('[data-testid="fractal-canvas"]');
        const currentTime = parseFloat(canvas?.getAttribute('data-time') || '0');
        return currentTime > initialTime;
      },
      { timeout: 5000 },
      initialTime!
    );

    // Get new time value
    const newTime = await canvas?.evaluate(el => 
      parseFloat(el.getAttribute('data-time') || '0')
    );

    expect(newTime).toBeGreaterThan(initialTime!);
  });
}); 