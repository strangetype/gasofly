import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

interface RopeSegment {
	radius: number;
	x?: number;
	y?: number;
}

interface RopeData {
	segments: RopeSegment[];
}

export const Rope = View<
	{
		updateTransform: (
			callback: (i: number, setPosition: (x: number, y: number) => void) => void
		) => void;
	},
	RopeData,
	WebGPUHost
>(createWebgpuViewCreator(sceneRenderer), (_canvas, data) => {
	const segments = data?.segments ?? [];
	return {
		container: sceneRenderer.canvas,
		updateTransform: (callback) => {
			const positions: { x: number; y: number }[] = [];
			for (let i = 0; i < segments.length; i++) {
				callback(i, (x, y) => {
					positions[i] = { x, y };
				});
			}
			for (let i = 0; i < positions.length - 1; i++) {
				const a = positions[i];
				const b = positions[i + 1];
				if (!a || !b) continue;
				sceneRenderer.drawLine(a.x, a.y, b.x, b.y, COLORS.rope);
			}
		},
	};
});
