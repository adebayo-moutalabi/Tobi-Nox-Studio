// Voix de remplacement, silencieuses mais à la bonne durée (environ 3 mots par seconde, comme les vraies) : les contrôles mesurent le vrai rythme sans dépenser de crédits ElevenLabs.
// S'il y a déjà de vraies voix, on les garde. Renvoie une fonction qui remet tout comme avant.
window.voixMuettes = (texte) => {
  const s = window.__perso.story, avant = s.voices; if (avant?.length) return () => {};
  const vit = Number((/^VITESSE\s+([\d.,]+)/m.exec(texte)?.[1] || '1').replace(',', '.')) || 1;
  s.voices = texte.split(/\r?\n/).map((l) => /^\w+ dit (?:\([^)]*\))?\s*(.*)$/.exec(l.trim())).filter(Boolean).map((m) => {
    const mots = m[1].split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length, d = Math.max(0.55, 0.25 + mots / 3.1 / vit);
    return { buffer: new AudioBuffer({ length: Math.round(d * 24000), sampleRate: 24000, numberOfChannels: 1 }) };
  });
  return () => { s.voices = avant; };
};
