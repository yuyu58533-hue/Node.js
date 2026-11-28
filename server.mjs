// Server entry the platform boots. It listens on the service's port on every
// interface, serves the subscription the app generates, and runs the original
// tunnel program ("1. Argo XHTTP+TUIC/index.js") with the values the service
// receives, so its behavior is unchanged.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import tunnel from './service.mjs';

const port = tunnel.port();
const input = tunnel.input();

// Values only the operator has, arriving through the service's input.
const argoDomain = typeof input.argoDomain === 'string' ? input.argoDomain.trim() : '';
const argoAuthBox = input.argoAuth;
const argoAuth = argoAuthBox ? argoAuthBox.expose().trim() : '';

// Scratch directory for the tunnel program's binaries, config and subscription.
// It lives inside the build output, where the running service may write.
const artifactDir = path.dirname(fileURLToPath(import.meta.url));
const stateDir = path.join(artifactDir, '.tmp');
fs.mkdirSync(stateDir, { recursive: true });
const subFile = path.join(stateDir, 'sub.txt');

// Run the original program with the input values in its environment.
const appEntry = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'index.js');
const childEnv = {
  PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
  HOME: process.env.HOME || '/tmp',
  TMPDIR: stateDir,
  FILE_PATH: stateDir,
  URL_FILE_PATH: subFile,
};
if (argoDomain) childEnv.ARGO_DOMAIN = argoDomain;
if (argoAuth) childEnv.ARGO_AUTH = argoAuth;

let child = null;
let shuttingDown = false;

function startApp() {
  if (shuttingDown) return;
  child = spawn(process.execPath, [appEntry], { env: childEnv, stdio: ['ignore', 'inherit', 'inherit'] });
  child.on('error', () => {});
  child.on('exit', (code) => {
    if (shuttingDown) return;
    console.log(`[tunnel] 程序退出 (code: ${code})，5秒后重启`);
    setTimeout(startApp, 5000);
  });
}

startApp();

function subscriptionBody() {
  try {
    return fs.readFileSync(subFile, 'utf-8');
  } catch {
    return '订阅尚未生成 / subscription not generated yet\n';
  }
}

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/' || url === '/sub.txt') {
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`Argo+TUIC easyshare\n\n${subscriptionBody()}`);
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('not found\n');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`[server] listening on 0.0.0.0:${port}`);
});

function shutdown() {
  shuttingDown = true;
  try { if (child) child.kill('SIGKILL'); } catch {}
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
