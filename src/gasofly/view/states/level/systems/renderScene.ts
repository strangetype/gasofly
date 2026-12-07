import { createViewLevelSystem } from '../levelViewState';
import { sceneRenderer } from '../../../webgpu/webgpuRenderer';

// Отрисовывает накопленные фигуры сцены в общий канвас (один кадр)
export default createViewLevelSystem(() => {
	sceneRenderer.flush();
});
