import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

interface CubeItem {
	width: number;
	height: number;
	x?: number;
	y?: number;
	rotation?: number;
}

interface CubesData {
	cubes: CubeItem[];
}

export const Cubes = View<
	{
		updateTransform: (
			callback: (
				i: number,
				setPosition: (x: number, y: number, rotation: number) => void
			) => void
		) => void;
	},
	CubesData,
	WebGPUHost
>(createWebgpuViewCreator(sceneRenderer), (_canvas, data) => {
	const cubes = data?.cubes ?? [];
	return {
		container: sceneRenderer.canvas,
		updateTransform: (callback) => {
			const positions: { x: number; y: number; rotation: number }[] = [];
			for (let i = 0; i < cubes.length; i++) {
				callback(i, (x, y, rotation) => {
					positions[i] = { x, y, rotation };
				});
			}
			for (let i = 0; i < positions.length; i++) {
				const p = positions[i];
				const cube = cubes[i];
				if (!p || !cube) continue;
				sceneRenderer.drawRect(p.x, p.y, cube.width, cube.height, COLORS.blue, p.rotation);
			}
		},
	};
});
