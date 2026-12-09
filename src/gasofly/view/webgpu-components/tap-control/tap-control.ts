import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

export const TapControl = View<
	{ control: WebGPUHost; tapped: boolean[]; render: () => void },
	{ tapped: boolean[]; triggerKey?: string },
	WebGPUHost
>(
	createWebgpuViewCreator(sceneRenderer),
	(_canvas, data) => {
		const canvas = sceneRenderer.canvas;
		const { tapped = [false], triggerKey = ' ' } = data ?? {};
		const center = { x: canvas.width - 80, y: canvas.height - 80 };
		const size = 60;

		const render = () => {
			sceneRenderer.drawRect(center.x, center.y, size, size, COLORS.tapControl, 0, true);
		};
		render();

		function handlePointerDown(event: PointerEvent) {
			const rect = canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;
			if (Math.abs(x - center.x) <= size / 2 && Math.abs(y - center.y) <= size / 2) {
				event.preventDefault();
				if (tapped.length > 0) tapped[0] = true;
			}
		}

		// Пробел (или triggerKey) — выброс захвата
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === triggerKey) {
				event.preventDefault();
				if (tapped.length > 0) tapped[0] = true;
			}
		}

		canvas.addEventListener('pointerdown', handlePointerDown);
		window.addEventListener('keydown', handleKeyDown);
		(canvas as any)._tapPointer = handlePointerDown;
		(canvas as any)._tapKey = handleKeyDown;

		return { control: canvas, tapped, render };
	},
	(canvas) => {
		const handler = (canvas as any)._tapPointer;
		if (handler) {
			canvas.removeEventListener('pointerdown', handler);
			delete (canvas as any)._tapPointer;
		}
		const keyHandler = (canvas as any)._tapKey;
		if (keyHandler) {
			window.removeEventListener('keydown', keyHandler);
			delete (canvas as any)._tapKey;
		}
	}
);
