import { addResultSystem } from './resultState';
import levelResultSystem from './systems/levelResultSystem';

addResultSystem('start', levelResultSystem);
