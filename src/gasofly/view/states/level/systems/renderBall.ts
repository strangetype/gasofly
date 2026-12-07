import { createViewLevelSystem } from '../levelViewState';

export default createViewLevelSystem(({ components, data }) => {
	const ball = components.view.ball;
	const rb = data.ball.RigidBody;
	if (!ball || !rb) return;
	const p = rb.position;
	ball.setPosition(p.x, p.y, rb.angle);
});
