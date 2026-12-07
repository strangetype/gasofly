import { createViewLevelSystem } from '../levelViewState';

export default createViewLevelSystem(({ components, data }) => {
	const ropeView = components.view.rope;
	if (!ropeView) return;
	const segments = data.rope.segments;
	ropeView.updateTransform((i, setPosition) => {
		const segment = segments[i];
		if (!segment) return;
		setPosition(segment.position.x, segment.position.y);
	});
});
