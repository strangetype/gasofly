import { createViewStateMachine } from '../gasoflyViewDC';

const viewStateMachine = createViewStateMachine<{ start: 'ready'; level: 'end' }>();
viewStateMachine.linkState('start', 'ready', 'level');
viewStateMachine.linkState('level', 'end', 'start');

export const createViewState = viewStateMachine.createState;
