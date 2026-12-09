import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

interface BallData {
	radius: number;
}

export const Ball = View<
	{
		setPosition: (x: number, y: number, rotation: number) => void;
	},
	BallData,
	WebGPUHost
>(createWebgpuViewCreator(sceneRenderer), (_canvas, data) => {
	const radius = data?.radius ?? 32;
	return {
		setPosition: (x, y) => {
			sceneRenderer.drawCircle(x, y, radius, COLORS.green);
		},
	};
});
