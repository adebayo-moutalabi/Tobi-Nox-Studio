// Souplesse façon dessin animé, commune à tous les personnages.
// 1. Ressorts : le buste part, le bras suit, la main arrive en dernier, dépasse un peu et se pose (au lieu de s'arrêter net avec la pose).
// 2. Écrasement : le corps se tasse quand il se reçoit, s'étire quand il saute, et reprend sa forme. Le volume reste le même.
// Tout est calculé par petits pas fixes : même mouvement à 15, 30 ou 60 images par seconde.
import * as THREE from 'three';
import { NATURAL } from './config.js';

const PAS = 1 / 120, TAU = Math.PI * 2, borne = (v, a, b) => Math.min(b, Math.max(a, v));
const e = new THREE.Vector3(), d = new THREE.Quaternion(), c = new THREE.Quaternion();
function versVecteur(q, out) { // rotation → axe × angle, par le chemin le plus court
  const s = q.w < 0 ? -1 : 1, n = Math.hypot(q.x, q.y, q.z); if (n < 1e-7) return out.set(0, 0, 0);
  const k = (s * 2 * Math.atan2(n, Math.abs(q.w))) / n; return out.set(q.x * k, q.y * k, q.z * k);
}
function versRotation(v, h, out) { const a = v.length() * h; if (a < 1e-9) return out.identity(); const k = Math.sin(a / 2) / (a / h); return out.set(v.x * k, v.y * k, v.z * k, Math.cos(a / 2)); }

// reglage : { os: [fréquence en Hz, amortissement, écart maximal en radians] }. Moins d'amortissement = plus de rebond.
export function createRessorts(bones, reglage) {
  const L = Object.entries(reglage).filter(([n]) => bones[n]).map(([n, [f, z, max]]) => ({ os: bones[n], w: TAU * f, z, max, q: new THREE.Quaternion(), v: new THREE.Vector3(), but: new THREE.Quaternion(), vb: new THREE.Vector3(), pret: false }));
  return {
    pose() { for (const r of L) r.pret = false; }, // changement de plan ou de place : on repart de la pose, sans élan
    update(dt) {
      if (!NATURAL.souple || dt <= 0) return;
      const n = Math.max(1, Math.ceil(dt / PAS)), h = dt / n;
      for (const r of L) {
        const T = r.os.quaternion;
        if (!r.pret) { r.q.copy(T); r.but.copy(T); r.v.set(0, 0, 0); r.pret = true; continue; }
        versVecteur(d.copy(r.but).invert().multiply(T), r.vb);
        if (r.vb.length() > 0.6) r.vb.set(0, 0, 0); else r.vb.multiplyScalar(1 / dt); // un saut dans le geste enregistré n'est pas un élan
        for (let i = 1; i <= n; i++) {
          c.copy(r.but).slerp(T, i / n); versVecteur(d.copy(r.q).invert().multiply(c), e);
          const loin = e.length(); if (loin > 0.55) e.multiplyScalar(0.55 / loin); // grand écart : il accélère sans claquer
          const k = r.w * r.w, a = 2 * r.z * r.w;
          r.v.x += (k * e.x - a * (r.v.x - 0.6 * r.vb.x)) * h; r.v.y += (k * e.y - a * (r.v.y - 0.6 * r.vb.y)) * h; r.v.z += (k * e.z - a * (r.v.z - 0.6 * r.vb.z)) * h;
          r.q.multiply(versRotation(r.v, h, d)).normalize();
        }
        const ecart = r.q.angleTo(T); if (ecart > r.max) r.q.slerp(T, (1 - r.max / ecart) * (1 - Math.exp(-dt * 3))); // il ne traîne pas loin de la pose : la main ne passe pas à travers le corps
        r.but.copy(T); T.copy(r.q);
      }
    },
  };
}

// force : 1 pour Nox et les logos (jouets), environ 0,2 pour Tobi (un corps).
export function createEcrase(root, { force = 1, hz = 4.6, amorti = 0.34, max = 0.15 } = {}) {
  const base = root.scale.x, S = { x: 0, v: 0, y: null, vy: 0 }, w = TAU * hz;
  return {
    get valeur() { return S.x; },
    elan(k) { if (NATURAL.souple) S.v += k * force; }, // négatif : il se tasse puis s'étire (surprise, colère, idée)
    update(dt, hauteur, but = 0) { // hauteur du bassin dans la pièce, en mètres
      if (!NATURAL.souple || dt <= 0) return;
      const saut = S.y === null || Math.abs(hauteur - S.y) > 0.2, vy = saut ? 0 : (hauteur - S.y) / dt; // posé ailleurs d'un coup : pas de choc
      const choc = saut ? 0 : borne(vy - S.vy, -1.4, 1.4); S.y = hauteur; S.vy = vy;
      const n = Math.max(1, Math.ceil(dt / PAS)), h = dt / n;
      for (let i = 0; i < n; i++) { S.v += (w * w * (but * force - S.x) - 2 * amorti * w * S.v - (4.4 * force * choc) / dt) * h; S.x += S.v * h; }
      if (Math.abs(S.x) > max) { S.x = Math.sign(S.x) * max; S.v *= 0.3; }
      const sy = Math.exp(S.x), sx = Math.exp(-S.x / 2); root.scale.set(base * sx, base * sy, base * sx);
    },
    range() { S.x = S.v = 0; S.y = null; root.scale.setScalar(base); },
  };
}

// Se tourner : on part doucement, on tourne, on se pose. m garde l'élan entre deux images.
export function tourne(m, de, vers, hz, dt, amorti = 0.88) {
  const w = TAU * hz, n = Math.max(1, Math.ceil(dt / PAS)), h = dt / n; let y = de;
  for (let i = 0; i < n; i++) { const r = Math.atan2(Math.sin(vers - y), Math.cos(vers - y)); m.vTour = borne((m.vTour || 0) + (w * w * r - 2 * amorti * w * (m.vTour || 0)) * h, -9, 9); y += m.vTour * h; }
  return y;
}
