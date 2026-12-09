import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

interface LabyrinthData {
	labyrinth: number[][];
	wallSize: number;
	style?: string;
}

export const Labyrinth = View<
	{ container: WebGPUHost; render: () => void },
	LabyrinthData,
	WebGPUHost
>(createWebgpuViewCreator(sceneRenderer), (_canvas, data) => {
	const { labyrinth = [], wallSize = 128 } = data ?? {};
	const render = () => {
		for (let y = 0; y < labyrinth.length; y++) {
			for (let x = 0; x < labyrinth[y].length; x++) {
				if (labyrinth[y][x] === 1) {
					sceneRenderer.drawRect(
						x * wallSize + wallSize / 2,
						y * wallSize + wallSize / 2,
						wallSize,
						wallSize,
						COLORS.brown
					);
				}
			}
		}
	};
	render();
	return {
		container: sceneRenderer.canvas,
		render,
	};
});
