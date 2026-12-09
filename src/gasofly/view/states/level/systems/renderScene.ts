import { createViewLevelSystem } from '../levelViewState';
import { sceneRenderer } from '../../../webgpu-components/sceneRenderer';

// Отрисовывает накопленные фигуры сцены в общий канвас (один кадр)
export default createViewLevelSystem(() => {
	sceneRenderer.flush();
});
