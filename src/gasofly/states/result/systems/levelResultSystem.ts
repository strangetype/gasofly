import { createResultSystem } from '../resultState';

export default createResultSystem((data) => {
	data.common.modelState = 'result';
	if (data.isCubeAssembled) {
		data.level++;
	}
});
