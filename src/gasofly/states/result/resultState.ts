import { createState } from '../gasolfyStateMachine';

const resultState = createState(
	'result',
	'level',
	(entities) => {
		return (callback) => {
			entities.Timer.timeout(callback, 1);
			return () => {};
		};
	},
	(entities) => {
		if (entities.data.level.isCubeAssembled) {
			return 'next';
		} else return 'start';
	}
);

export const createResultSystem = resultState.createSystem;
export const addResultSystem = resultState.addSystem;
