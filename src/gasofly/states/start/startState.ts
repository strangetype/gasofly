import '../level/addLevelSystems';
import { createState } from '../gasolfyStateMachine';

const startState = createState(
	'start',
	'level',
	(entities) => {
		return (callback) => {
			const int = entities.Timer.interval(() => {
				callback();
				entities.data.level.common.loading++;
				console.log('loading: ', entities.data.level.common.loading);
			}, 16);
			return () => clearInterval(int);
		};
	},
	(entities) => {
		if (entities.data.level.common.loading > 100) {
			entities.data.level.common.loading = 0;
			return 'ready';
		}
		return null;
	}
);

const runStartState = startState.runState;

export default runStartState;
