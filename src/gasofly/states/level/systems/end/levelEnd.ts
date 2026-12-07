import { createLevelSystem } from '../../levelState';

export default createLevelSystem((data, { Matter }) => {
	// Останавливаем runner физики
	if (data.runner) {
		Matter.Runner.stop(data.runner);
		data.runner = null;
	}

	// Очищаем мир и движок
	if (data.engine) {
		Matter.Composite.clear(data.engine.world, false);
		Matter.Engine.clear(data.engine);
		data.engine = null;
	}

	// Сбрасываем сущности уровня.
	// ВАЖНО: isCubeAssembled НЕ сбрасываем здесь — она нужна состоянию result
	// для решения «следующий уровень» (сброс происходит в startLevelSystem).
	data.cubes = [];
	data.rope.segments = [];
	data.rope.constraints = [];
	data.ball.RigidBody = null;
	data.catchedCube = false;

	data.common.modelState = 'result';
	data.common.levelHasBuilt = false;
});
