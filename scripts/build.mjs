// Build script: assembles the build output the deploy ships.
// The app runs as its source, so the build copies the entry, the service
// declaration and the tunnel program into dist/ verbatim.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

cpSync(path.join(root, 'server.mjs'), path.join(dist, 'server.mjs'));
cpSync(path.join(root, 'service.mjs'), path.join(dist, 'service.mjs'));
mkdirSync(path.join(dist, 'app'), { recursive: true });
cpSync(path.join(root, '1. Argo XHTTP+TUIC', 'index.js'), path.join(dist, 'app', 'index.js'));

console.log('[build] wrote dist/server.mjs, dist/service.mjs, dist/app/index.js');
