import { createViewLevelSystem } from '../levelViewState';

// Перерисовывает UI-контролы (панель, круг управления, кнопка) каждый кадр
export default createViewLevelSystem(({ components }) => {
	components.view.ui?.render?.();
	components.view.vectorControl?.render?.();
	components.view.tapControl?.render?.();
});
