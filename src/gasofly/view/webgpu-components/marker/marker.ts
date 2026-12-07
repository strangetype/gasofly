import { View } from '@/common/View';
import { webgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer, COLORS } from '../../webgpu/webgpuRenderer';

interface MarkerData {
	size: number;
	schemeSize: number;
}

export const Marker = View<{ setPosition: (x: number, y: number) => void }, MarkerData, WebGPUHost>(
	webgpuViewCreator,
	(_canvas, data) => {
		const size = data?.size ?? 16;
		return {
			setPosition: (x, y) => {
				sceneRenderer.drawRect(x, y, size, size, COLORS.marker);
			},
		};
	}
);
