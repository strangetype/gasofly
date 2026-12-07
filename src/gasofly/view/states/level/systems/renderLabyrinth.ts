import { createViewLevelSystem } from '../levelViewState';

// Перерисовывает стены лабиринта каждый кадр (с учётом камеры)
export default createViewLevelSystem(({ components }) => {
	components.view.labyrinth?.render?.();
});
