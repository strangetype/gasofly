import { View } from '@/common/View';
import { webgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer, COLORS, sceneCamera } from '../../webgpu/webgpuRenderer';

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
>(webgpuViewCreator, (_canvas) => {
	sceneRenderer.setBackground(COLORS.lightBlue);
	return {
		content: sceneRenderer.canvas,
		camera: sceneRenderer.canvas,
		ui: sceneRenderer.canvas,
		setCameraPoint: (x, y) => {
			sceneCamera.x = x;
			sceneCamera.y = y;
		},
		setCameraZoom: (zoom) => {
			sceneCamera.zoom = zoom;
		},
		updateCameraFrame: () => {
			// Кадр камеры применяется при следующем flush (в buildVertices)
		},
	};
});
