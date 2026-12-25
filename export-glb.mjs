// Exporte un personnage riggé et animé en GLB (Blender, Unity, Unreal, Godot, three.js…)
// Usage : node export-glb.mjs [tobi|nox|objets|chambre]
// Le code est d'abord assemblé comme pour le Studio (build.mjs), sans les gestes Mixamo : ils ne doivent jamais partir dans un fichier public.
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { build } from 'esbuild';

const sansMixamo = { name: 'sans-mixamo', setup(b) {
  b.onResolve({ filter: /mocap-mixamo\.json$/ }, (a) => ({ path: a.path, namespace: 'sans-mixamo' }));
  b.onLoad({ filter: /.*/, namespace: 'sans-mixamo' }, () => ({ contents: '{"clips":{}}', loader: 'json' }));
} };
const entree = `export { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'; export * as THREE from 'three';
export { createRoom } from './src/room.js'; export { createProp } from './src/props.js'; export { createNox } from './src/nox.js'; export { createCharacter } from './src/character.js';`;

class FR {
  readAsArrayBuffer(b) { b.arrayBuffer().then((a) => { this.result = a; this.onloadend?.(); this.onload?.(); }); }
  readAsDataURL(b) { b.arrayBuffer().then((a) => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(a).toString('base64'); this.onloadend?.(); this.onload?.(); }); }
}
globalThis.FileReader = FR;
const paquet = new URL('./.export-glb.bundle.mjs', import.meta.url);
await build({ stdin: { contents: entree, resolveDir: process.cwd() }, bundle: true, format: 'esm', platform: 'node', outfile: '.export-glb.bundle.mjs', loader: { '.txt': 'text', '.md': 'text' }, plugins: [sansMixamo], logLevel: 'error' });
let M; try { M = await import(paquet); } finally { unlinkSync(paquet); }
const { GLTFExporter, THREE, createRoom, createProp, createNox, createCharacter } = M;

const which = process.argv[2] || 'tobi';
let hero;
if (which === 'chambre') {
  const room = createRoom();
  room.lamp.removeFromParent();
  const b = await new GLTFExporter().parseAsync(room.group, { binary: true });
  writeFileSync('chambre.glb', Buffer.from(b));
  console.log('chambre.glb', (b.byteLength / 1024).toFixed(0) + ' Ko');
  process.exit(0);
}
if (which === 'objets') {
  const root = new THREE.Group(); root.name = 'objets';
  ['paper', 'book', 'bottle', 'mug', 'phone', 'bag', 'chair', 'stool'].forEach((n, i) => { const o = createProp(n, { straps: false }); o.position.x = i * 0.5; root.add(o); });
  const b = await new GLTFExporter().parseAsync(root, { binary: true });
  writeFileSync('objets.glb', Buffer.from(b));
  console.log('objets.glb', (b.byteLength / 1024).toFixed(0) + ' Ko');
  process.exit(0);
}
if (which === 'nox') {
  hero = createNox();
  hero.hideForExport(); // les halos additifs n'existent pas en glTF
} else {
  hero = createCharacter();
}
hero.root.updateMatrixWorld(true);
hero.mixer.stopAllAction();
hero.skeleton.pose();
const buf = await new GLTFExporter().parseAsync(hero.root, { binary: true, animations: hero.clips, onlyVisible: true });
const file = `${which}.glb`;
writeFileSync(file, Buffer.from(buf));
const b = readFileSync(file);
const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
console.log({ file, Mo: (b.length / 1048576).toFixed(2), joints: j.skins?.[0]?.joints.length, animations: j.animations?.length, morphs: Math.max(...j.meshes.map((m) => m.primitives[0].targets?.length || 0)) });
