import { ViewCreator } from '@/common/View';
import { WebGPURenderer } from './webgpuRenderer';

/**
 * Хост WebGPU-представления — контейнер/элемент. Все компоненты рисуют в
 * ОДИН общий канвас сцены, поэтому host — это его канвас.
 */
export type WebGPUHost = HTMLElement;

/**
 * Стратегия создания WebGPU-представления для базовой фабрики View.
 * Все компоненты используют общий канвас сцены (переданный рендерер):
 * mount/append просто отдают его как host, не создавая собственных канвасов.
 */
export function createWebgpuViewCreator(renderer: WebGPURenderer): ViewCreator<WebGPUHost> {
	return {
		mount(container) {
			// Первый mount (обычно Screen) вкладывает общий канвас в контейнер
			if (!renderer.canvas.parentElement) {
				container.appendChild(renderer.canvas);
			}
			return {
				host: renderer.canvas,
				destroy: () => {},
			};
		},
		append() {
			return {
				host: renderer.canvas,
				destroy: () => {},
			};
		},
	};
}
