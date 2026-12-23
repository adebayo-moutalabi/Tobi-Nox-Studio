// TOBI blemit : il perd ses couleurs d'un coup. Seule la peau pâlit (visage, cou, mains), pas les cheveux ni le sweat.
import * as THREE from 'three';

export function createPaleur(hero) {
  const M = [hero.meshes.body, hero.meshes.head].map((m) => { // la peau se reconnaît à sa teinte : assez de rouge par rapport au bleu, sans être l'orange du sweat
    const C = m.geometry.attributes.color, base = C.array.slice(), qui = []; for (let i = 0; i < C.count; i++) { const r = C.getX(i), b = C.getZ(i); if (r / b > 2.2 && r / b < 4.6) qui.push(i); } return { C, base, qui };
  });
  const pale = new THREE.Color('#b3a79c'), S = { k: 0, but: 0 };
  return {
    met(on) { S.but = on ? 1 : 0; },
    range() { if (S.k) { S.k = S.but = 0; this.peint(); } S.but = 0; },
    peint() { for (const { C, base, qui } of M) { for (const i of qui) for (const [j, c] of [['0', pale.r], ['1', pale.g], ['2', pale.b]]) { const p = i * C.itemSize + Number(j); C.array[p] = base[p] + (c * (0.55 + 1.6 * base[p]) - base[p]) * 0.62 * S.k; } C.needsUpdate = true; } },
    update(dt) { if (Math.abs(S.but - S.k) < 0.004) return; S.k += (S.but - S.k) * (1 - Math.exp(-dt * 3.4)); this.peint(); },
  };
}
