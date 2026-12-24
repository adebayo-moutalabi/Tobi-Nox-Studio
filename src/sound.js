// Son du film : bruitages synthétisés et musique de fond qui s'efface sous les voix.
const noises = new WeakMap();
function noise(ctx) {
  if (noises.has(ctx)) return noises.get(ctx);
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) % 4294967296; d[i] = s / 2147483648 - 1; }
  noises.set(ctx, b);
  return b;
}
function env(ctx, dest, t, peak, attack, release) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  g.connect(dest);
  return g;
}
function tone(ctx, dest, t, freq, peak, release, type = 'sine', to = 0) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + release);
  o.connect(env(ctx, dest, t, peak, 0.004, release));
  o.start(t); o.stop(t + release + 0.05);
}
function burst(ctx, dest, t, peak, release, filter, freq, q = 1, to = 0) {
  const s = ctx.createBufferSource(); s.buffer = noise(ctx);
  const f = ctx.createBiquadFilter(); f.type = filter; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + release);
  s.connect(f); f.connect(env(ctx, dest, t, peak, 0.002, release));
  s.start(t, (t * 7.31) % 0.8, release + 0.05);
}

// Petite cloche douce : la note, puis deux harmoniques qui s'éteignent vite, comme une lame de métal frappée avec une baguette en feutre.
function cloche(ctx, dest, t, freq, peak, release, brillance = 0.22) {
  for (const [k, p, r] of [[1, 1, 1], [2.756, brillance, 0.34], [5.404, brillance * 0.3, 0.14]]) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(freq * k, t);
    o.connect(env(ctx, dest, t, peak * p, 0.007, release * r)); o.start(t); o.stop(t + release * r + 0.06);
  }
}
// Sons doux d'apparition. « projecteur » (l'image qui sort de Nox) joue le premier.
const DOUX = {
  twing(ctx, dest, t) { cloche(ctx, dest, t, 1318.5, 0.12, 0.55); cloche(ctx, dest, t + 0.07, 1975.5, 0.11, 0.85); },
  kalimba(ctx, dest, t) { [523.25, 784, 1318.5].forEach((f, i) => cloche(ctx, dest, t + i * 0.06, f, 0.15 - i * 0.02, 0.6 + i * 0.12, 0.1)); },
  bulle(ctx, dest, t) { tone(ctx, dest, t, 520, 0.16, 0.11, 'sine', 1040); cloche(ctx, dest, t + 0.09, 1568, 0.09, 0.6, 0.12); },
};

// Une voix éteinte (Nox sans Wi-Fi) reste compréhensible, mais plus basse et étouffée.
export function voie(ctx, dest, faible) {
  if (!faible) return dest;
  if (faible === 'radio') { // la voix du clone sort du PC : sans graves ni aigus, un léger grain, un tout petit écho de haut-parleur
    const h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(), m = ctx.createBiquadFilter(), w = ctx.createWaveShaper(), g = ctx.createGain(), d = ctx.createDelay(0.05), e = ctx.createGain();
    h.type = 'highpass'; h.frequency.value = 320; l.type = 'lowpass'; l.frequency.value = 3600; m.type = 'peaking'; m.frequency.value = 1700; m.gain.value = 5; m.Q.value = 0.9;
    w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 1.9) / Math.tanh(1.9)); g.gain.value = 0.86; d.delayTime.value = 0.013; e.gain.value = 0.28;
    h.connect(l); l.connect(m); m.connect(w); w.connect(g); w.connect(d); d.connect(e); e.connect(g); g.connect(dest); return h;
  }
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 2100; g.gain.value = 0.447; /* -7 dB */
  f.connect(g); g.connect(dest); return f;
}

export function playSfx(ctx, dest, type, t) {
  const doux = DOUX[type === 'projecteur' ? 'twing' : type]; if (doux) { doux(ctx, dest, t); return; }
  // Bruits d'objets qu'on voit : discrets, irréguliers, sans note de musique.
  if (type === 'vibrecourt') for (let i = 0; i < 9; i++) burst(ctx, dest, t + i * 0.028, 1, 0.026, 'bandpass', 175, 1.6);
  if (type === 'tapote') { for (const d of [0, 0.21, 0.4]) burst(ctx, dest, t + d, 0.3, 0.012, 'bandpass', 1500, 1.4); burst(ctx, dest, t + 0.72, 0.1, 0.16, 'bandpass', 900, 1.1, 2400); } // trois appuis sur l'écran, puis l'envoi
  if (type === 'notif') { tone(ctx, dest, t, 990, 0.07, 0.09); tone(ctx, dest, t + 0.09, 1320, 0.05, 0.12); }
  if (type === 'pose') { burst(ctx, dest, t, 0.34, 0.022, 'bandpass', 1150, 1.6); burst(ctx, dest, t + 0.07, 0.14, 0.018, 'bandpass', 1500, 1.6); } // un feutre posé sur le rebord
  if (type === 'feutre') for (let i = 0; i < 9; i++) { const d = i * 0.17 + 0.05 * Math.sin(i * 4.1), l = 0.07 + 0.05 * Math.abs(Math.sin(i * 2.7)); burst(ctx, dest, t + d, 0.32, l, 'bandpass', 2300 + 500 * Math.sin(i * 3.3), 2.2, 3100 + 400 * Math.cos(i * 1.9)); burst(ctx, dest, t + d, 0.22, 0.02, 'lowpass', 420); }
  if (type === 'clic') { burst(ctx, dest, t, 0.5, 0.018, 'bandpass', 1900, 1.2); burst(ctx, dest, t + 0.035, 0.32, 0.03, 'lowpass', 420); } // un interrupteur sec
  if (type === 'moustique' || type === 'moustiquefin') { // un vrai petit vol : une note aiguë et fine qui s'approche, tremble et s'éloigne
    const fin = type === 'moustiquefin', d = fin ? 0.75 : 1.25, f0 = fin ? 610 : 560, k = fin ? 0.035 : 0.06, g = ctx.createGain(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.6; g.connect(dest); bp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(k, t + d * 0.45); g.gain.exponentialRampToValueAtTime(k * 0.55, t + d * 0.6); g.gain.exponentialRampToValueAtTime(k * 0.8, t + d * 0.72); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    for (const [m, p] of [[1, 1], [2.004, 0.5]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sawtooth'; a.gain.value = p; o.connect(a); a.connect(bp); for (let i = 0; i <= 24; i++) { const u = i / 24, f = f0 * m * (1 + 0.06 * Math.sin(u * 9) + 0.02 * Math.sin(u * 61) - 0.07 * u); i ? o.frequency.linearRampToValueAtTime(f, t + u * d) : o.frequency.setValueAtTime(f, t); } o.start(t); o.stop(t + d + 0.05); }
  }
  if (type === 'claque') { burst(ctx, dest, t, 0.95, 0.03, 'bandpass', 1250, 0.7); burst(ctx, dest, t, 0.5, 0.012, 'highpass', 3200); burst(ctx, dest, t + 0.004, 0.55, 0.055, 'lowpass', 520); } // une paume sur une joue : sec, sans écho
  if (type === 'bouchon') { burst(ctx, dest, t, 0.16, 0.05, 'bandpass', 3400, 1.4); burst(ctx, dest, t + 0.07, 0.6, 0.016, 'bandpass', 1500, 1.6); burst(ctx, dest, t + 0.075, 0.3, 0.035, 'lowpass', 600); } // le feutre qu'on débouche
  if (type === 'reconnexion') { tone(ctx, dest, t, 740, 0.09, 0.07); burst(ctx, dest, t, 0.2, 0.012, 'bandpass', 2600, 1.2); } // notification courte et sèche
  if (type === 'deconnexion') { cloche(ctx, dest, t, 880, 0.12, 0.2, 0.08); cloche(ctx, dest, t + 0.13, 587.3, 0.12, 0.34, 0.08); } // l'écouteur perd le téléphone : deux notes qui descendent
  if (type === 'raccroche') for (const d of [0, 0.5, 1]) { tone(ctx, dest, t + d, 440, 0.11, 0.26); tone(ctx, dest, t + d, 480, 0.05, 0.26); } // la tonalité : la ligne est coupée
  if (type === 'photo') { burst(ctx, dest, t, 0.42, 0.016, 'bandpass', 2300, 1.3); burst(ctx, dest, t + 0.07, 0.5, 0.03, 'bandpass', 1350, 1.1); burst(ctx, dest, t + 0.1, 0.16, 0.05, 'lowpass', 520); } // l'obturateur d'un téléphone
  if (type === 'dictee') cloche(ctx, dest, t, 698.5, 0.1, 0.22, 0.06); // le micro écoute
  if (type === 'trait') burst(ctx, dest, t, 0.3, 0.2, 'bandpass', 2300, 2.2, 3400);
  if (type === 'clicsouris') { burst(ctx, dest, t, 0.46, 0.012, 'bandpass', 2700, 1.3); burst(ctx, dest, t + 0.06, 0.24, 0.01, 'bandpass', 3300, 1.3); } // un seul clic de souris
  if (type === 'envoi') { burst(ctx, dest, t, 0.3, 0.012, 'bandpass', 1700, 1.4); burst(ctx, dest, t + 0.03, 0.2, 0.11, 'bandpass', 900, 1.2, 2900); } // message envoyé : sec et court
  if (type === 'craquement') { // un craquement de bois dans le couloir : de petits à-coups secs qui se serrent, puis un dernier, plus grave
    for (let i = 0, d = 0; i < 13; i++) { d += 0.052 - i * 0.0024 + 0.014 * Math.abs(Math.sin(i * 5.7)); burst(ctx, dest, t + d, 0.1 + 0.2 * Math.sin(((i + 1) / 14) * Math.PI), 0.011, 'bandpass', 640 + 34 * i + 130 * Math.sin(i * 3.1), 5.5); burst(ctx, dest, t + d, 0.16, 0.014, 'bandpass', 230 + 9 * i, 3.2); }
    burst(ctx, dest, t + 0.72, 0.4, 0.05, 'lowpass', 210); burst(ctx, dest, t + 0.725, 0.12, 0.016, 'bandpass', 520, 4);
  }
  if (type === 'gargouillis') { // un ventre vide : des bulles graves qui montent et redescendent, étouffées
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(dest);
    [[0, 92, 138, 0.2], [0.13, 128, 84, 0.17], [0.27, 96, 176, 0.15], [0.37, 168, 104, 0.2], [0.55, 88, 122, 0.24], [0.74, 132, 70, 0.3], [0.98, 78, 104, 0.16]].forEach(([d, a, b, l], i) => { tone(ctx, lp, t + d, a, 0.3 - 0.02 * i, l, 'triangle', b); burst(ctx, lp, t + d + 0.02, 0.34, l * 0.7, 'bandpass', a * 2.3, 6, b * 2.3); });
  }
  if (type === 'glisse') { burst(ctx, dest, t, 0.26, 0.5, 'bandpass', 1250, 0.8, 520); burst(ctx, dest, t + 0.03, 0.2, 0.44, 'lowpass', 340); burst(ctx, dest, t + 0.5, 0.26, 0.02, 'bandpass', 900, 1.4); } // la souris glisse sur le bureau, puis s'arrête
  if (type === 'souris') for (const d of [0, 0.34]) { burst(ctx, dest, t + d, 0.42, 0.012, 'bandpass', 2700, 1.3); burst(ctx, dest, t + d + 0.075, 0.24, 0.01, 'bandpass', 3300, 1.3); } // deux clics de souris
  if (type === 'chaise') { burst(ctx, dest, t, 0.34, 0.3, 'bandpass', 420, 2.4, 610); burst(ctx, dest, t + 0.05, 0.16, 0.22, 'bandpass', 1250, 3, 1500); burst(ctx, dest, t + 0.32, 0.3, 0.05, 'lowpass', 300); } // pieds de chaise sur le sol
  if (type === 'drap') { burst(ctx, dest, t, 0.22, 0.35, 'bandpass', 900, 0.7, 500); burst(ctx, dest, t + 0.16, 0.14, 0.3, 'bandpass', 1400, 0.8, 700); } // la couverture bouge
  if (type === 'drapsec') { burst(ctx, dest, t, 0.55, 0.16, 'bandpass', 700, 0.7, 2200); burst(ctx, dest, t + 0.12, 0.3, 0.07, 'lowpass', 500); } // elle s'envole
  if (type === 'pas') for (let i = 0; i < 4; i++) { burst(ctx, dest, t + i * 0.19, 0.5, 0.05, 'lowpass', 260 + 40 * (i % 2)); burst(ctx, dest, t + i * 0.19 + 0.01, 0.1, 0.03, 'bandpass', 1100, 1); } // pas rapides, en chaussettes
  if (type === 'vibre') for (const d of [0, 0.42]) for (let i = 0; i < 9; i++) burst(ctx, dest, t + d + i * 0.028, 1, 0.026, 'bandpass', 175, 1.6);
  if (type === 'key') { burst(ctx, dest, t, 0.16, 0.028, 'highpass', 2200); tone(ctx, dest, t, 190, 0.08, 0.03); }
  if (type === 'pop') { tone(ctx, dest, t, 420, 0.2, 0.09, 'sine', 900); burst(ctx, dest, t, 0.05, 0.05, 'highpass', 3000); }
  if (type === 'bip') { tone(ctx, dest, t, 880, 0.09, 0.45); tone(ctx, dest, t + 0.13, 1175, 0.11, 0.45); }
  if (type === 'ding') { tone(ctx, dest, t, 1320, 0.15, 0.6); tone(ctx, dest, t + 0.01, 1980, 0.08, 0.45); }
  if (type === 'marteau') { tone(ctx, dest, t, 140, 0.12, 0.9, 'triangle', 80); burst(ctx, dest, t, 0.04, 0.5, 'lowpass', 900); tone(ctx, dest, t + 0.28, 140, 0.12, 0.9, 'triangle', 80); burst(ctx, dest, t + 0.28, 0.04, 0.5, 'lowpass', 900); }
  if (type === 'alarme') for (let i = 0; i < 4; i++) { tone(ctx, dest, t + i * 0.25, i % 2 ? 660 : 880, 0.2, 0.35, 'square'); }
  if (type === 'sonnerie') for (let i = 0; i < 2; i++) { tone(ctx, dest, t + i * 0.45, 1046, 0.16, 0.4); tone(ctx, dest, t + i * 0.45 + 0.17, 1318, 0.16, 0.4); }
  if (type === 'toc') for (let i = 0; i < 3; i++) { tone(ctx, dest, t + i * 0.17, 180, 0.22, 0.12, 'triangle', 110); burst(ctx, dest, t + i * 0.17, 0.08, 0.07, 'lowpass', 1400); } // on frappe à la porte
  if (type === 'coupure') { tone(ctx, dest, t, 420, 0.2, 1.1, 'sawtooth', 38); tone(ctx, dest, t, 210, 0.14, 1.2, 'triangle', 30); burst(ctx, dest, t, 0.12, 0.06, 'lowpass', 900); } // le courant tombe
  if (type === 'disque') for (let i = 0; i < 16; i++) { const d = i * 0.085 + 0.03 * Math.sin(i * 5.3); burst(ctx, dest, t + d, 0.1, 0.03, 'bandpass', i % 3 ? 1500 : 850, 4); tone(ctx, dest, t + d, i % 4 ? 96 : 130, 0.07, 0.05, 'square'); } // vieux disque dur qui gratte
  if (type === 'fanfare') [[0, 523], [0.12, 523], [0.24, 659], [0.36, 784], [0.52, 1046]].forEach(([d, f], i) => { tone(ctx, dest, t + d, f, 0.13, i === 4 ? 0.7 : 0.14, 'sawtooth'); tone(ctx, dest, t + d, f / 2, 0.1, i === 4 ? 0.7 : 0.14, 'triangle'); });
  if (type === 'buzzer') { tone(ctx, dest, t, 150, 0.2, 0.55, 'sawtooth', 120); tone(ctx, dest, t, 158, 0.14, 0.55, 'square', 126); } // mauvaise réponse
  if (type === 'caisse') { burst(ctx, dest, t, 0.12, 0.05, 'highpass', 2500); tone(ctx, dest, t + 0.07, 2093, 0.14, 0.7); tone(ctx, dest, t + 0.07, 2637, 0.1, 0.6); } // caisse enregistreuse
  if (type === 'pschitt') burst(ctx, dest, t, 0.16, 0.75, 'highpass', 3800);
  if (type === 'larsen') { tone(ctx, dest, t, 1900, 0.12, 0.6, 'sine', 2350); tone(ctx, dest, t + 0.05, 2900, 0.05, 0.5); } // micro trop près du haut-parleur
  if (type === 'whoosh') burst(ctx, dest, t, 0.09, 0.24, 'bandpass', 500, 1.2, 2600);
}

// Boucle lo-fi discrète, jouée à partir d'accords : aucune licence à gérer.
const CHORDS = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [130.81, 196, 246.94, 329.63], [196, 246.94, 293.66, 440]];
function loFi(ctx, dest, seconds) {
  const beat = 60 / 86, bar = beat * 4;
  const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1400; soft.connect(dest);
  for (let t = 0, b = 0; t < seconds; t += bar, b++) {
    const c = CHORDS[b % 4];
    c.forEach((f, i) => { tone(ctx, soft, t + i * 0.018, f, 0.075, bar * 0.95, 'triangle'); tone(ctx, soft, t + beat * 2.5 + i * 0.018, f, 0.04, beat * 1.3, 'triangle'); });
    tone(ctx, soft, t, c[0] / 2, 0.2, beat * 1.7); tone(ctx, soft, t + beat * 2, c[0] / 2, 0.14, beat * 1.2);
    for (let k = 0; k < 8; k++) burst(ctx, dest, t + k * beat / 2, k % 2 ? 0.012 : 0.022, 0.035, 'highpass', 6500);
    for (const k of [1, 3]) burst(ctx, soft, t + k * beat, 0.05, 0.11, 'bandpass', 900, 0.7);
  }
}

// Baisse la musique pendant les voix, pour que les répliques restent devant.
export function addMusic(ctx, dest, seconds, clips, file, cuts = []) {
  const bus = ctx.createGain(), high = 0.3, low = 0.12;
  bus.gain.setValueAtTime(high, 0);
  for (const c of [...clips].sort((a, b) => a.start - b.start)) {
    bus.gain.setTargetAtTime(low, Math.max(0, c.start - 0.08), 0.03);
    bus.gain.setTargetAtTime(high, c.start + (c.dur || c.buffer.duration) + 0.05, 0.12);
  }
  bus.gain.setTargetAtTime(0, Math.max(0, seconds - 0.8), 0.2);
  const gate = ctx.createGain(); gate.gain.setValueAtTime(1, 0); gate.connect(dest); // MUSIQUE coupe : silence net
  for (const c of cuts) gate.gain.setTargetAtTime(c.on ? 1 : 0, Math.max(0, c.start), c.on ? 0.15 : 0.012);
  bus.connect(gate);
  if (file) { const s = ctx.createBufferSource(); s.buffer = file; s.loop = true; s.connect(bus); s.start(0); } else loFi(ctx, bus, seconds);
}
