import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

interface MarkerData {
	size: number;
	schemeSize: number;
}

export const Marker = View<{ setPosition: (x: number, y: number) => void }, MarkerData, WebGPUHost>(
	createWebgpuViewCreator(sceneRenderer),
	(_canvas, data) => {
		const size = data?.size ?? 16;
		return {
			setPosition: (x, y) => {
				sceneRenderer.drawRect(x, y, size, size, COLORS.marker);
			},
		};
	}
);
