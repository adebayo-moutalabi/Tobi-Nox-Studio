// Relief de la chambre et des personnages : grain des murs, sol satiné, tapis à poils, et un liseré de lumière qui détache les personnages du fond.
import * as THREE from 'three';

const BRUIT = `
  float rH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(rH(i), rH(i+vec2(1,0)), f.x), mix(rH(i+vec2(0,1)), rH(i+vec2(1,1)), f.x), f.y); }`;
// Bosses calculées dans l'image : aucune texture à charger. hauteur() renvoie des mètres.
function bosses(mat, hauteur, extra = '') {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rP; varying vec3 rNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrP = position; rNo = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 rP; varying vec3 rNo;${BRUIT}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${extra}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 a = abs(rNo); vec2 g = a.y > .5 ? rP.xz : (a.x > a.z ? rP.zy : rP.xy);
        float h = ${hauteur}; float loin = clamp(1.6 - length(fwidth(g)) * 260., 0., 1.); // de loin, le grain disparaît au lieu de scintiller
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
        vec3 gr = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * loin; normal = normalize(abs(det) * normal - gr); }`);
  };
  return mat;
}
export const matMurs = () => bosses(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.FrontSide, shadowSide: THREE.DoubleSide, name: 'murs' }),
  'a.y > .5 ? 0. : (rN(g * 95.) * .6 + rN(g * 210.) * .4) * .0007', 'if (rNo.y > .5) roughnessFactor = .46 + .1 * rN(rP.xz * 9.);'); // peinture au rouleau, sol satiné
export const matTapis = (color) => bosses(new THREE.MeshStandardMaterial({ color, roughness: 1, name: 'objet_soigne' }),
  '(rN(g * vec2(420., 300.)) * .7 + rN(g * 90.) * .3) * .004', 'diffuseColor.rgb *= .86 + .28 * rN(rP.xz * vec2(380., 260.)); { float b = max(abs(rP.x) / .575, abs(rP.z) / .95); float m = min(.575 - abs(rP.x), .95 - abs(rP.z)); diffuseColor.rgb *= 1. + .3 * smoothstep(.028, .032, m) * (1. - smoothstep(.05, .054, m)); }');

// Liseré : le bord des personnages prend la lumière, comme dans un film d'animation. Il ne touche pas au décor.
export const LISERE = { force: { value: 0.2 }, teinte: { value: new THREE.Color('#fff1dc') } };
export function lisere(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m?.isMeshStandardMaterial || m.transparent || m.userData.lisere) continue;
      m.userData.lisere = true; const avant = m.onBeforeCompile, cle = m.customProgramCacheKey?.bind(m);
      m.onBeforeCompile = (sh, r) => {
        avant?.call(m, sh, r); sh.uniforms.lisF = LISERE.force; sh.uniforms.lisT = LISERE.teinte;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lisF; uniform vec3 lisT;')
          .replace('#include <opaque_fragment>', `{ float f = 1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.); vec3 haut = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
          outgoingLight += lisT * (diffuseColor.rgb * .75 + .25) * lisF * smoothstep(.45, 1., f) * (.45 + .55 * clamp(dot(normal, haut) + .35, 0., 1.)); }\n#include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => `${cle ? cle() : ''}|lisere`; m.needsUpdate = true;
    }
  });
}
