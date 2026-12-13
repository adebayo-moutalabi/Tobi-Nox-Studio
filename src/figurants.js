// Figurants : des étudiants simples qui font la queue dans le couloir (FOULE 5), vus par la porte ouverte.
// Ils ne parlent pas : ils servent à montrer ce qui se passe derrière la porte (une file, des voisins curieux).
import * as THREE from 'three';

const PEAUX = ['#8d5a3b', '#c68863', '#e9b991', '#5e3a26', '#d9a273', '#a86b45'];
const HAUTS = ['#3b6fb6', '#2f8f6f', '#c0392b', '#7a5aa8', '#e0a224', '#4a4f5a', '#d35d8a'];
const BAS = ['#2c3340', '#3d3a36', '#24364f', '#55504a'];
const CHEVEUX = ['#1d1612', '#3a2618', '#6b4a2b', '#121212'];

function mat(color) { return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0 }); }

// Un étudiant de 1,55 à 1,75 m, tourné vers +z au départ.
function etudiant(i, agent) {
  const g = new THREE.Group(), k = agent ? 1.06 : 0.92 + ((i * 37) % 11) / 60;
  const peau = mat(PEAUX[i % PEAUX.length]), haut = mat(agent ? '#1f2a44' : HAUTS[(i * 3) % HAUTS.length]), bas = mat(BAS[i % BAS.length]);
  const jambe = new THREE.CapsuleGeometry(0.065, 0.62, 4, 8);
  for (const s of [-1, 1]) { const j = new THREE.Mesh(jambe, bas); j.position.set(0.085 * s, 0.4, 0); g.add(j); }
  const torse = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.34, 6, 12), haut); torse.position.y = 1.02; torse.scale.set(1, 1, 0.72); g.add(torse);
  const bras = new THREE.CapsuleGeometry(0.05, 0.46, 4, 8);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(bras, haut); b.position.set(0.22 * s, 0.98, 0); b.rotation.z = 0.08 * s; g.add(b); }
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), peau); tete.position.y = 1.43; tete.scale.set(1, 1.08, 1); g.add(tete);
  const cheveux = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.1), mat(CHEVEUX[i % CHEVEUX.length]));
  cheveux.position.y = 1.45; g.add(cheveux);
  const yeux = mat('#151515');
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), yeux); o.position.set(0.045 * s, 1.45, 0.118); g.add(o); }
  if (agent) { // agent de sécurité incendie : gilet jaune, extincteur rouge tenu devant lui
    const gilet = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.3, 6, 12), mat('#f2d21b')); gilet.position.y = 1.04; gilet.scale.set(1.02, 0.9, 0.76); g.add(gilet);
    const ext = new THREE.Group(); ext.position.set(0.12, 0.78, 0.17); g.add(ext);
    const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 16), mat('#c81e1e')); ext.add(corps);
    const tete = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.07, 10), mat('#1b1b1b')); tete.position.y = 0.24; ext.add(tete);
    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), mat('#1b1b1b')); lance.position.set(0.06, 0.2, 0.03); lance.rotation.z = -0.9; ext.add(lance);
    const etiquette = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.1, 16), mat('#f4f1ec')); etiquette.position.y = 0.02; ext.add(etiquette);
    for (const s of [-1, 1]) { const b = g.children.find((m) => m.geometry?.type === 'CapsuleGeometry' && Math.abs(m.position.x - 0.22 * s) < 0.01); if (b) { b.rotation.x = -0.7; b.position.z = 0.1; b.position.y = 1.0; } }
  }
  g.scale.setScalar(k);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.tete = tete;
  return g;
}

export function createFoule(scene) {
  const group = new THREE.Group(); group.name = 'foule'; scene.add(group);
  let gens = [], t = 0;
  return {
    // n étudiants en file dans le couloir, le premier juste derrière la porte, les suivants en biais pour qu'on les voie tous.
    set(n, o = {}) {
      for (const g of gens) group.remove(g);
      gens = [];
      for (let i = 0; i < n; i++) {
        const g = etudiant(i, o.extincteur && i === 0);
        g.position.set(-0.05 + (i % 2 ? 0.3 : -0.14) + i * 0.04, 0, 3.35 + i * 0.4);
        g.rotation.y = Math.PI + (i % 2 ? -0.25 : 0.2); // tournés vers la chambre
        g.userData.phase = i * 1.7;
        group.add(g); gens.push(g);
      }
    },
    get count() { return gens.length; },
    update(dt) { // ils piétinent : petit balancement, la tête qui se penche pour voir
      t += dt;
      for (const g of gens) {
        const ph = t * 1.6 + g.userData.phase;
        g.position.y = Math.abs(Math.sin(ph)) * 0.012;
        g.rotation.z = Math.sin(ph * 0.5) * 0.025;
        g.userData.tete.rotation.y = Math.sin(ph * 0.3) * 0.35;
      }
    },
  };
}
