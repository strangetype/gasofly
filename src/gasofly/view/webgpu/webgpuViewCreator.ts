import { ViewCreator } from '@/common/View';
import { sceneRenderer } from './webgpuRenderer';

/**
 * Хост WebGPU-представления — контейнер/элемент. Все компоненты рисуют в
 * ОДИН общий канвас сцены (sceneRenderer), поэтому host — это его канвас.
 */
export type WebGPUHost = HTMLElement;

/**
 * Стратегия создания WebGPU-представления для базовой фабрики View.
 * Все компоненты используют общий канвас сцены: mount/append просто отдают
 * его как host, не создавая собственных канвасов.
 */
export const webgpuViewCreator: ViewCreator<WebGPUHost> = {
	mount(container) {
		// Первый mount (обычно Screen) вкладывает общий канвас в контейнер
		if (!sceneRenderer.canvas.parentElement) {
			container.appendChild(sceneRenderer.canvas);
		}
		return {
			host: sceneRenderer.canvas,
			destroy: () => {},
		};
	},
	append() {
		return {
			host: sceneRenderer.canvas,
			destroy: () => {},
		};
	},
};
