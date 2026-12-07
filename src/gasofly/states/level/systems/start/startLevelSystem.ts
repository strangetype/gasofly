import { createLevelSystem } from '../../levelState';

export default createLevelSystem((data) => {
	data.isCubeAssembled = false;
	data.common.modelState = 'level';
});
