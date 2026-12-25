import { createRequire } from 'module'; import path from 'path';
const pide = createRequire(path.join(process.env.PUPPETEER || process.cwd(), 'x.js'));
export const abreNavegador = (args = []) => pide('puppeteer-core').launch({ executablePath: process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, protocolTimeout: 600000, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--force_high_performance_gpu', ...args] });
