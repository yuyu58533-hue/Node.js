// Composer service declaration for the tunnel app.
import { compute } from '@prisma/composer-prisma-cloud';
import nodeBuild from '@prisma/composer/node';
import { type } from 'arktype';
import { field, secretString } from '@prisma/composer/arktype';

export default compute({
  name: 'tunnel',
  deps: {},
  input: type({
    'argoDomain?': field(type('string')),
    'argoAuth?': secretString(),
  }),
  build: nodeBuild({
    module: import.meta.url,
    dir: './dist',
    entry: './server.mjs',
    dependencies: 'external',
  }),
});
