import * as net from './net.js';
import * as web from './web.js';
import * as sec from './security.js';
import * as cloud from './cloud.js';
import { terminal } from './terminal.js';
// id -> { title, group, desc (card text), how (instructions), mount(root) -> optional cleanup }
export const TOOLS = { ...net, ...web, ...sec, ...cloud, terminal };
