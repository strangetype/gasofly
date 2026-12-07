import { View } from '@/common/View';
import { webgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer, COLORS } from '../../webgpu/webgpuRenderer';

export const Ui = View<
	{
		header: WebGPUHost;
		leftPanel: WebGPUHost;
		vectorControl: WebGPUHost;
		catchControl: WebGPUHost;
		render: () => void;
	},
	undefined,
	WebGPUHost
>(webgpuViewCreator, () => {
	const w = sceneRenderer.canvas.width;
	const render = () => {
		// Верхняя панель (screen-space, без трансформации камеры)
		sceneRenderer.drawRect(w / 2, 40, w - 40, 80, COLORS.header, 0, true);
	};
	render();
	return {
		header: sceneRenderer.canvas,
		leftPanel: sceneRenderer.canvas,
		vectorControl: sceneRenderer.canvas,
		catchControl: sceneRenderer.canvas,
		render,
	};
});
