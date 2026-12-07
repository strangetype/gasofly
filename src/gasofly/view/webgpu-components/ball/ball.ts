import { View } from '@/common/View';
import { webgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer, COLORS } from '../../webgpu/webgpuRenderer';

interface BallData {
	radius: number;
}

export const Ball = View<
	{
		setPosition: (x: number, y: number, rotation: number) => void;
	},
	BallData,
	WebGPUHost
>(webgpuViewCreator, (_canvas, data) => {
	const radius = data?.radius ?? 32;
	return {
		setPosition: (x, y) => {
			sceneRenderer.drawCircle(x, y, radius, COLORS.green);
		},
	};
});
