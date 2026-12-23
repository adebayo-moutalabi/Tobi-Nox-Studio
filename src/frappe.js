// Taper au clavier : chaque frappe est faite par un doigt qui descend sur la vraie touche, l'autre main attend posée.
// Règles relevées sur de vraies personnes (étude « How We Type », Aalto, 30 personnes filmées) : environ six doigts servent, le même doigt fait toujours la même lettre,
// les mains bougent peu, le doigt suivant se prépare avant son tour. Entre deux phrases, on s'arrête et on relit.
import * as THREE from 'three';

const PAS = 0.0234, HAUT = 0.0222; // écart entre deux touches, dessus d'une touche (repère de l'ordinateur)
const MAISON = { L: [4, 3, 2, 1], R: [7, 8, 9, 10] }; // colonnes de repos, de l'index à l'auriculaire
const colX = (c) => (c - 6) * PAS, rangZ = (r) => -0.08 + r * PAS;
const TEXTE = 'bonjour je vous envoie le document demain merci de votre retour il manque juste la derniere partie du rapport je relis et je corrige tout ce soir ';

const LIBRES = /^(ciel|facepalm|cheer|poing|doigt|moi|supplie|shrug|stop|point|thumb|count|scratch|think|menton|frotte|tempes|wave|col|montre|clap|come)$/; // ces gestes demandent ses mains : il lâche le clavier, puis y revient

const SERT = new Map(); // un geste d'une seule main laisse l'autre posée sur les touches : on regarde quel bras bouge vraiment dans l'animation
const sert = (clip, n) => {
  let r = SERT.get(clip); if (r) return r[n]; r = {}; SERT.set(clip, r);
  for (const c of ['L', 'R']) { r[c] = false; for (const os of ['arm', 'forearm']) { const q = clip.tracks.find((k) => k.name === `${os}_${c}.quaternion`)?.values; if (q) for (let i = 4; i < q.length; i += 4) if (Math.abs(q[0] * q[i] + q[1] * q[i + 1] + q[2] * q[i + 2] + q[3] * q[i + 3]) < 0.985) r[c] = true; } }
  return r[n];
};

export function createFrappe(v) {
  const pc = v.room.laptop, G = pc.group, tobi = v.actors.find((a) => a.id === 'tobi'); if (!tobi?.hero.mains || !G) return { update() {}, touche() {} };
  const main = () => ({ dx: 0, dz: 0, evs: [], doigts: [0, 1, 2, 3].map(() => ({ x: 0, z: 0, h: 0.02 })), pouce: { x: 0, z: 0, h: 0.02 }, bas: 0 });
  const M = { L: main(), R: main() }, C = {}; let t = 0, lu = 0, suite = 0.6, mots = 0, actif = false, texte = 0;
  const inv = new THREE.Vector3();
  const monde = (out, x, y, z) => out.set(x, y, z).applyMatrix4(G.matrixWorld);
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const m = M[n];
    C[n] = {
      doigts: [1, 0, 0], pouce: [0, 0, 1], courbe: 0.5, penche: 0.35, coude: [0.42, -1, -0.45],
      p: (out) => monde(out, s * 0.071 + m.dx + (n === 'R' ? -0.012 : 0), 0.071 - m.bas * 0.004, 0.0905 + m.dz),
      bouts: (i, out) => { const d = m.doigts[i]; monde(out, d.x, HAUT + d.h, d.z); return true; },
      pouceBout: (out) => { const d = m.pouce; monde(out, d.x, HAUT + d.h, d.z); return true; }, poucePole: [0, 0.2, 1],
    };
  }
  const quiTape = (k) => { // quel doigt pour quelle touche : l'index et le majeur font l'essentiel
    if (k >= 52) return { n: 'R', i: -1, x: 0.012, z: rangZ(4) }; const r = Math.floor(k / 13), c = k % 13, x = colX(c) + (r % 2) * 0.004, z = rangZ(r);
    return c <= 5 ? { n: 'L', i: c >= 4 ? 0 : c === 3 ? 1 : 2, x, z } : { n: 'R', i: c <= 7 ? 0 : c === 8 ? 1 : 2, x, z };
  };
  const pousse = (k, quand) => { const e = quiTape(k), m = M[e.n]; if (m.evs.length && quand - m.evs[m.evs.length - 1].t < 0.075) return false; m.evs.push({ ...e, t: quand, k }); return true; };
  return {
    get actif() { return actif; },
    touche(k) { if (!actif) return; texte = t + 0.5; pousse(k, t + 0.05); }, // une lettre du script (TOBI tape)
    update(dt) {
      t += dt; const h = tobi.hero, on = h.seat === 'chair' && h.motion.pose === 'type' && !h.gesture && G.visible, geste = on && LIBRES.test(h.motion.bras || '') ? h.motion.brasClip : null, pris = { L: !!geste && sert(geste, 'L'), R: !!geste && sert(geste, 'R') };
      for (const n of ['L', 'R']) { const tient = h.mains.prise(n); const la = on && !pris[n]; if (la && !tient) h.mains.pose(n, C[n]); else if (!la && tient === C[n]) h.mains.pose(n, null); }
      if (geste) suite = Math.max(suite, t + 0.35); // une main en l'air : il ne tape pas de l'autre
      if (!on || pris.L && pris.R) { actif = false; M.L.evs.length = M.R.evs.length = 0; suite = t + 0.35; return; }
      actif = true; G.updateMatrixWorld(true);
      const parle = v.actors.some((a) => a.hero.root.visible && a.hero.talking);
      if (t > texte && t >= suite) { // sans texte du script, il écrit quand même, par petites phrases
        if (h.talking) suite = t + 0.4; else {
          const ch = TEXTE[lu++ % TEXTE.length], k = pc.toucheDe ? pc.toucheDe(ch) : 30; if (h.mains.prise('R') === C.R || quiTape(k).n === 'L') { pousse(k, t + 0.1); pc.presse?.(k, 0.1); }
          suite = t + (ch === ' ' ? 0.16 : 0.115) + Math.random() * 0.095; if (ch === ' ' && ++mots >= 2 + Math.random() * 4) { mots = 0; suite = t + (parle ? 1.5 : 0.7) + Math.random() * 1.1; } // il relit
        }
      }
      for (const [n, s] of [['L', -1], ['R', 1]]) {
        const m = M[n]; while (m.evs.length && t > m.evs[0].t + 0.13) m.evs.shift(); const ev = m.evs[0];
        let bx = 0, bz = 0; if (ev && ev.i >= 0) { bx = (ev.x - colX(MAISON[n][ev.i])) * 0.6; bz = (ev.z - rangZ(2)) * 0.55; } // la main accompagne un peu, le doigt fait le reste
        const k = 1 - Math.exp(-dt * 15); m.dx += (bx - m.dx) * k; m.dz += (bz - m.dz) * k;
        let choc = 0; const vise = (d, i, x, z, repos) => {
          let hh = repos, tx = x, tz = z; for (const e of m.evs) if (e.i === i) { const u = (t - e.t + 0.095) / 0.095; if (u > 0) { tx = e.x; tz = e.z; hh = u < 1 ? repos + 0.015 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.8) * (1 - u ** 4) : t - e.t < 0.05 ? -0.002 : repos * Math.min(1, (t - e.t - 0.05) / 0.06); if (u >= 1 && t - e.t < 0.05) choc = 1; } }
          const kk = 1 - Math.exp(-dt * 48); d.x += (tx - d.x) * kk; d.z += (tz - d.z) * kk; d.h += (hh - d.h) * (1 - Math.exp(-dt * 70));
        };
        m.doigts.forEach((d, i) => vise(d, i, colX(MAISON[n][i]) + m.dx, rangZ(2) + m.dz + [0.001, -0.004, -0.001, 0.008][i], 0.004 + 0.0016 * Math.sin(t * 1.3 + i * 2 + s)));
        vise(m.pouce, -1, s * 0.03 + (n === 'R' ? -0.008 : 0) + m.dx, rangZ(4) + m.dz * 0.4, 0.007);
        m.bas += (choc - m.bas) * (1 - Math.exp(-dt * 40));
        C[n].doigts[0] = 1; C[n].doigts[1] = -0.03; C[n].doigts[2] = -s * 0.13; // les mains convergent un peu, les poignets restent droits
        C[n].pouce[0] = 0; C[n].pouce[1] = -0.14; C[n].pouce[2] = -s;
      }
      void inv;
    },
  };
}
