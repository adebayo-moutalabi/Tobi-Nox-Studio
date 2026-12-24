// Un ton de réplique pilote tout ensemble : la voix, le visage, le geste et la réaction de l'autre.
// Dans le script : NOX dit (sec) C'est une boulangerie, Tobi.
export const TONS = {
  neutre: { voix: '', visage: 'neutre' },
  calme: { voix: 'calmly', visage: 'neutre' },
  curieux: { voix: 'curious', visage: 'doute', ecoute: 'neutre' },
  fier: { voix: 'proudly, with energy', visage: 'joie', geste: 'montrer', ecoute: 'doute' },
  content: { voix: 'warmly, smiling', visage: 'sourire' },
  excite: { voix: 'very excited, fast', visage: 'joie', geste: 'montrer', ecoute: 'doute' },
  illumine: { voix: 'eureka, thrilled', visage: 'surprise', geste: 'montrer', ecoute: 'doute' },
  ironique: { voix: 'sarcastically', visage: 'doute', ecoute: 'sourire' },
  sec: { voix: 'deadpan', visage: 'neutre', geste: 'non', ecoute: 'doute' },
  constat: { voix: 'deadpan', visage: 'doute', geste: 'oui', ecoute: 'peur' },
  punchline: { voix: 'mischievously', visage: 'sourire', ecoute: 'tristesse' },
  gene: { voix: 'nervous laugh', visage: 'peur', geste: 'epaules', ecoute: 'doute' },
  mauvaisefoi: { voix: 'defensively', visage: 'sourire', geste: 'epaules', ecoute: 'doute' },
  resigne: { voix: 'sighs', visage: 'tristesse', geste: 'epaules', ecoute: 'surprise' },
  triste: { voix: 'sadly, quietly', visage: 'tristesse' },
  colere: { voix: 'frustrated, loud', visage: 'colere', ecoute: 'peur' },
  surpris: { voix: 'gasps, surprised', visage: 'surprise' },
  panique: { voix: 'panicking, breathless', visage: 'peur', ecoute: 'surprise' },
  plat: { voix: 'flat, monotone, emotionless', visage: 'vide', ecoute: 'surprise' }, // le sourire a disparu
  blase: { voix: 'bored, deadpan, slow', visage: 'blase', ecoute: 'doute' }, // yeux mi-clos
  espoir: { voix: 'hopeful, softly pleading', visage: 'espoir', ecoute: 'neutre' }, // il attend un mot gentil
  affole: { voix: 'frantic, wide awake, whisper-shouting', visage: 'fou', ecoute: 'surprise' }, // trois heures du matin, le regard fou
  guette: { voix: 'whispering, tense, holding breath', visage: 'guet', ecoute: 'neutre' }, // il chuchote sans bouger
  brise: { voix: 'voice breaking, almost crying, quiet', visage: 'tristesse', ecoute: 'neutre' }, // la voix brisée
  chuchote: { voix: 'whispers', visage: 'doute' },
  suave: { voix: 'low, smooth, seductive', visage: 'sourire', ecoute: 'doute' }, // il se croit irrésistible
  blanche: { voix: 'voice drained, barely audible, shocked', visage: 'peur', ecoute: 'neutre' }, // la voix blanche : il vient de comprendre
  fort: { voix: 'loud and clear', visage: 'neutre', ecoute: 'neutre' }, // toute la pièce l'entend
};

// Consigne envoyée à ElevenLabs. Un ton inconnu du tableau est transmis tel quel.
export const voiceTag = (tone) => (tone ? (TONS[tone] ? TONS[tone].voix : tone) : '');
