import { WebGPURenderer } from '../webgpu/webgpuRenderer';

/**
 * Общий рендерер сцены — один канвас, куда рисуют все webgpu-компоненты.
 * Камера и фон сцены тоже общие. Это конкретизация универсального
 * WebGPURenderer на уровне проекта.
 */
export const sceneRenderer = new WebGPURenderer(document.createElement('canvas'));
sceneRenderer.canvas.width = 800;
sceneRenderer.canvas.height = 600;
