import {PARTS as isolationParts, LABS as isolationLabs} from './extended-isolation.js';
import {PARTS as storageParts, LABS as storageLabs} from './extended-storage.js';
import {PARTS as networkingParts, LABS as networkingLabs} from './extended-networking.js';
import {PARTS as workflowParts, LABS as workflowLabs} from './extended-workflows.js';
import {PARTS as systemParts, LABS as systemLabs} from './extended-system.js';
import {PARTS as opsParts, LABS as opsLabs} from './extended-ops.js';
export const EXTENDED_PARTS = { ...opsParts, ...systemParts, ...networkingParts, ...workflowParts, ...storageParts, ...isolationParts };
export const EXTENDED_LABS = { ...opsLabs, ...systemLabs, ...networkingLabs, ...workflowLabs, ...storageLabs, ...isolationLabs };
