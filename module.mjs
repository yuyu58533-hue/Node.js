// Composer app root for the Argo+TUIC easyshare app.
import { appRoot } from '@prisma/composer';
import { variable } from '@prisma/composer-prisma-cloud';
import tunnel from './service.mjs';

export default appRoot('nodes', ({ provision }) => {
  // Domain of the fixed Cloudflare tunnel the app serves through.
  const argoDomain = provision(variable({ name: 'ARGO_DOMAIN' }));
  // Token that authenticates the fixed Cloudflare tunnel.
  const argoAuth = provision(variable.secret({ name: 'ARGO_AUTH' }));

  provision(tunnel, { input: { argoDomain, argoAuth } });
});
