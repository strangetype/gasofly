import { createStateMachine } from '../gasoflyDC';

const { createState, linkState } = createStateMachine<{
	start: 'ready';
	level: 'win' | 'lose';
	result: 'restart' | 'start' | 'next';
}>();

linkState('start', 'ready', 'level');
linkState('level', 'win', 'result');
linkState('result', 'start', 'start');
linkState('result', 'next', 'start');

export { createState };
