import '../level/addViewLevelSystems';
import { createViewState } from '../gasoflyViewStateMachine';

const startState = createViewState(
	'start',
	'level',
	(entities) => {
		return entities.animationTicker;
	},
	(ents) => {
		if (ents.data.common.modelState === 'level' && ents.data.common.levelHasBuilt)
			return 'ready';
		return null;
	}
);

export default startState.runState;
