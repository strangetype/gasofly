import { View } from '@/common/View';
import { createWebgpuViewCreator, WebGPUHost } from '../../webgpu/webgpuViewCreator';
import { sceneRenderer } from '../sceneRenderer';
import { COLORS } from '../palette';

export const VectorControl = View<
	{ vector: [number, number]; control: WebGPUHost; render: () => void },
	undefined,
	WebGPUHost
>(
	createWebgpuViewCreator(sceneRenderer),
	() => {
		const canvas = sceneRenderer.canvas;
		const vector: [number, number] = [0, 0];
		const center = { x: canvas.width / 2, y: canvas.height - 90 };
		const radius = 60;

		const render = () => {
			sceneRenderer.drawCircle(center.x, center.y, radius, COLORS.vectorControl, true);
			sceneRenderer.drawLine(
				center.x,
				center.y,
				center.x + vector[0] * radius,
				center.y + vector[1] * radius,
				COLORS.vectorIndicator,
				4,
				true
			);
		};
		render();

		function calculateVector(clientX: number, clientY: number) {
			const rect = canvas.getBoundingClientRect();
			const x = clientX - rect.left;
			const y = clientY - rect.top;
			const dx = x - center.x;
			const dy = y - center.y;
			const len = Math.sqrt(dx * dx + dy * dy) || 1;
			const nl = Math.min(len, radius) / radius;
			vector[0] = (dx / len) * nl;
			vector[1] = (dy / len) * nl;
		}

		// Обновляем вектор только когда нажали на круг управления
		function handlePointerDown(event: PointerEvent) {
			const rect = canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;
			if (Math.sqrt((x - center.x) ** 2 + (y - center.y) ** 2) <= radius) {
				event.preventDefault();
				calculateVector(event.clientX, event.clientY);
				canvas.setPointerCapture(event.pointerId);
			}
		}

		// При зажатом указателе (drag) — продолжаем обновлять вектор
		function handlePointerMove(event: PointerEvent) {
			if (canvas.hasPointerCapture(event.pointerId)) {
				event.preventDefault();
				calculateVector(event.clientX, event.clientY);
			}
		}

		// При отпускании — сбрасываем вектор
		function handlePointerUp(event: PointerEvent) {
			if (canvas.hasPointerCapture(event.pointerId)) {
				event.preventDefault();
				canvas.releasePointerCapture(event.pointerId);
				vector[0] = 0;
				vector[1] = 0;
			}
		}

		// Управление стрелками
		const keysPressed = { ArrowUp: 0, ArrowLeft: 0, ArrowRight: 0 };

		function normalizeVector() {
			const x = vector[0];
			const y = vector[1];
			const l = Math.sqrt(x * x + y * y);
			if (l <= 0) {
				vector[0] = 0;
				vector[1] = 0;
			} else {
				vector[0] = x / l;
				vector[1] = y / l;
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			switch (event.key) {
				case 'ArrowUp':
					keysPressed.ArrowUp = -1;
					break;
				case 'ArrowLeft':
					keysPressed.ArrowLeft = -1;
					break;
				case 'ArrowRight':
					keysPressed.ArrowRight = 1;
					break;
				default:
					return;
			}
			event.preventDefault();
			vector[0] = keysPressed.ArrowLeft + keysPressed.ArrowRight;
			vector[1] = keysPressed.ArrowUp;
			normalizeVector();
		}

		function handleKeyUp(event: KeyboardEvent) {
			switch (event.key) {
				case 'ArrowUp':
					keysPressed.ArrowUp = 0;
					break;
				case 'ArrowLeft':
					keysPressed.ArrowLeft = 0;
					break;
				case 'ArrowRight':
					keysPressed.ArrowRight = 0;
					break;
				default:
					return;
			}
			vector[0] = keysPressed.ArrowLeft + keysPressed.ArrowRight;
			vector[1] = keysPressed.ArrowUp;
			normalizeVector();
		}

		canvas.addEventListener('pointerdown', handlePointerDown);
		canvas.addEventListener('pointermove', handlePointerMove);
		canvas.addEventListener('pointerup', handlePointerUp);
		window.addEventListener('keydown', handleKeyDown);
		window.addEventListener('keyup', handleKeyUp);

		(canvas as any)._vectorPointer = { handlePointerDown, handlePointerMove, handlePointerUp };
		(canvas as any)._vectorKeys = { handleKeyDown, handleKeyUp };

		return { vector, control: canvas, render };
	},
	(canvas) => {
		const p = (canvas as any)._vectorPointer;
		if (p) {
			canvas.removeEventListener('pointerdown', p.handlePointerDown);
			canvas.removeEventListener('pointermove', p.handlePointerMove);
			canvas.removeEventListener('pointerup', p.handlePointerUp);
			delete (canvas as any)._vectorPointer;
		}
		const k = (canvas as any)._vectorKeys;
		if (k) {
			window.removeEventListener('keydown', k.handleKeyDown);
			window.removeEventListener('keyup', k.handleKeyUp);
			delete (canvas as any)._vectorKeys;
		}
	}
);
