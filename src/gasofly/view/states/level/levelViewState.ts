import { createViewState } from '../gasoflyViewStateMachine';

const levelState = createViewState(
	'level',
	'level',
	(entities) => {
		return entities.animationTicker;
	},
	(ents) => {
		// Выходим из level, как только модель сигнализирует о завершении уровня,
		// чтобы на следующем уровне сцена пересоздалась с актуальными данными.
		// (раньше проверяли 'start', который после первого запуска уже не наступает)
		if (ents.data.common.modelState === 'result') {
			return 'end';
		}
		return null;
	}
);

export const createViewLevelSystem = levelState.createSystem;
export const addViewLevelSystem = levelState.addSystem;
