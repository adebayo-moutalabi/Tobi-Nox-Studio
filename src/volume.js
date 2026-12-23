// Volume final des vidéos : -14 LUFS, le niveau de référence de YouTube et TikTok, sans jamais saturer (-1 dB au plus).
// La mesure suit la norme UIT-R BS.1770 : filtre qui imite l'oreille, blocs de 0,4 s, silences ignorés. Coefficients pour 48 kHz.
const F1 = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const F2 = { b: [1, -2, 1], a: [-1.99004745483398, 0.99007225036621] };
function filtre(x, { b, a }) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
export function sonie(L, R, rate = 48000) { // en LUFS ; -Infinity si tout est silencieux
  const l = filtre(filtre(L, F1), F2), r = filtre(filtre(R, F1), F2), n = Math.round(rate * 0.4), pas = Math.round(rate * 0.1), blocs = [];
  for (let d = 0; d + n <= l.length; d += pas) { let s = 0; for (let i = d; i < d + n; i++) s += l[i] * l[i] + r[i] * r[i]; blocs.push(s / n); }
  const db = (e) => -0.691 + 10 * Math.log10(e), moy = (t) => t.reduce((p, c) => p + c, 0) / t.length;
  const forts = blocs.filter((e) => e > 0 && db(e) > -70); if (!forts.length) return -Infinity;
  const seuil = db(moy(forts)) - 10; return db(moy(forts.filter((e) => db(e) > seuil)));
}
// Change L et R sur place. Les pics sont retenus 5 ms à l'avance puis relâchés en douceur : on n'entend pas le réglage.
export function regleVolume(L, R, rate = 48000, { cible = -14, plafond = -1, max = 12 } = {}) {
  const avant = sonie(L, R, rate); if (!Number.isFinite(avant)) return { avant, apres: avant };
  const g = 10 ** (Math.min(max, cible - avant) / 20), haut = 10 ** (plafond / 20) * 0.97, B = 48, N = Math.ceil(L.length / B), k = new Float32Array(N + 1).fill(1);
  for (let b = 0; b < N; b++) { let m = 0; for (let i = b * B, f = Math.min(L.length, i + B); i < f; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); k[b] = Math.min(1, haut / (m * g || 1)); }
  const vue = Math.ceil((0.005 * rate) / B), lache = 1 - Math.exp(-B / (0.08 * rate)), s = new Float32Array(N + 1); let c = 1;
  for (let b = 0; b < N; b++) { let m = 1; for (let j = Math.max(0, b - 1); j <= Math.min(N - 1, b + vue); j++) m = Math.min(m, k[j]); c = m < c ? m : c + (m - c) * lache; s[b] = c; } s[N] = c;
  for (let i = 0; i < L.length; i++) { const b = (i / B) | 0, t = (i % B) / B, v = g * (s[b] + (s[Math.min(N, b + 1)] - s[b]) * t); L[i] *= v; R[i] *= v; }
  return { avant, apres: sonie(L, R, rate) };
}
