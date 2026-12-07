/**
 * Стратегия создания «представления» (host) — абстрагирует способ отрисовки
 * (HTML, canvas, SVG и т.д.). Конкретная реализация предоставляет:
 *  - `mount` — создать представление прямо в переданном контейнере;
 *  - `append` — создать новый контейнер с представлением и вложить его в parent.
 * Обе возвращают `host` (для `build`) и `destroy` (для очистки представления).
 */
export type ViewCreator<Host> = {
	mount: (container: Host, data?: unknown) => { host: Host; destroy: () => void };
	append: (parent: Host, data?: unknown) => { host: Host; destroy: () => void };
};

/**
 * Базовая фабрика представлений. Не зависит от способа отрисовки — конкретный
 * способ задаётся через `creator` (ViewCreator). Интерфейс одинаковый для всех
 * реализаций: `{ mount, append }` → `{ unmount, ...component }`.
 */
export function View<Component, Data, Host>(
	creator: ViewCreator<Host>,
	build: (host: Host, data?: Data) => Component,
	unmount: (host: Host) => void = () => undefined
) {
	function mount(root: Host, data?: Data) {
		const { host, destroy } = creator.mount(root, data);
		const component = build(host, data);
		function _unmount() {
			unmount(host);
			destroy();
		}
		return {
			unmount: _unmount,
			...component,
		};
	}

	function append(root: Host, data?: Data) {
		const { host, destroy } = creator.append(root, data);
		const component = build(host, data);
		function _unmount() {
			unmount(host);
			destroy();
		}
		return {
			unmount: _unmount,
			...component,
		};
	}

	return {
		append,
		mount,
	};
}

/**
 * HTML-реализация `View`: создаёт представление через innerHTML (DOM).
 * Производная от базового `View` — использует ту же фабрику с HTML-стратегией.
 */
export function HTMLView<Component, Data>(
	html: string,
	build: (root: HTMLElement, data?: Data) => Component,
	unmount: (root: HTMLElement) => void = () => undefined
) {
	const creator: ViewCreator<HTMLElement> = {
		mount(container) {
			container.innerHTML = html;
			return {
				host: container,
				destroy: () => {
					container.innerHTML = '';
				},
			};
		},
		append(parent) {
			const element = document.createElement('div');
			element.innerHTML = html;
			parent.appendChild(element);
			return {
				host: element,
				destroy: () => {
					element.innerHTML = '';
					element.remove();
				},
			};
		},
	};

	return View(creator, build, unmount);
}
