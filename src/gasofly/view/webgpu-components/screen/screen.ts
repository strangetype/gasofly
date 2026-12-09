import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

export const Screen = View<
	{
		content: WebGPUHost;
		camera: WebGPUHost;
		ui: WebGPUHost;
		setCameraPoint: (x: number, y: number) => void;
		setCameraZoom: (zoom: number) => void;
		updateCameraFrame: () => void;
	},
	undefined,
	WebGPUHost
>(createWebgpuViewCreator(sceneRenderer), (_canvas) => {
	sceneRenderer.setBackground(COLORS.lightBlue);
	return {
		content: sceneRenderer.canvas,
		camera: sceneRenderer.canvas,
		ui: sceneRenderer.canvas,
		setCameraPoint: (x, y) => {
			sceneRenderer.setCameraPoint(x, y);
		},
		setCameraZoom: (zoom) => {
			sceneRenderer.setCameraZoom(zoom);
		},
		updateCameraFrame: () => {
			// Кадр камеры применяется при следующем flush (в buildVertices)
		},
	};
});
