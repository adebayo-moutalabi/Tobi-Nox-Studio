// node tools/pack/lancer.mjs dossier-des-fbx [mesure]
import { build } from 'esbuild'; import { spawnSync } from 'node:child_process';
await build({ entryPoints: ['tools/pack/convertir.mjs'], bundle: true, format: 'esm', platform: 'node', outfile: 'tools/.mocap.bundle.mjs', loader: { '.json': 'json' }, external: ['three', 'three/addons/*'], logLevel: 'error' });
process.exit(spawnSync(process.execPath, ['tools/.mocap.bundle.mjs', ...process.argv.slice(2)], { stdio: 'inherit' }).status);
