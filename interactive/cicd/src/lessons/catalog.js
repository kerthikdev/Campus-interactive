import foundations from './ch01-foundations.js';
import tools from './ch02-tools.js';
import quality from './ch03-quality.js';
import buildOutputs from './ch04-build-outputs.js';
import delivery from './ch05-delivery.js';
import operations from './ch06-operate.js';

export const AUTHORED = { ...foundations, ...tools, ...quality, ...buildOutputs, ...delivery, ...operations };
