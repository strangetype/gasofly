import { createViewLevelSystem } from '../levelViewState';

export default createViewLevelSystem(({ components, data }) => {
	const cubesView = components.view.cubes;
	if (!cubesView) return;
	const cubes = data.cubes;
	cubesView.updateTransform((i, setPosition) => {
		const cube = cubes[i];
		if (!cube) return;
		setPosition(cube.position.x, cube.position.y, cube.angle);
	});
});
