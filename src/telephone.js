// Le téléphone de Tobi posé sur le bureau : écran allumé, messages lisibles, appel entrant, vibration sur le bois.
import * as THREE from 'three';
import { plaque, MAT } from './objets.js';
const W = 512, H = 1040, F = '"Inter", "Segoe UI", sans-serif';
export function createTelephone(scene, rendu) {
  const g = new THREE.Group(); g.name = 'telephone_bureau'; g.visible = false; g.position.set(0.77, 0.754, -0.4); scene.add(g);
  const corps = new THREE.Mesh(plaque(0.08, 0.162, 0.012, 0.012, 0.0032), MAT.sombre); corps.castShadow = true;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(0.074, 0.15), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); ecran.rotation.x = -Math.PI / 2; ecran.position.y = 0.0066; corps.position.y = -0.006;
  const bloc = new THREE.Group(); bloc.rotation.y = -Math.PI / 2; bloc.add(corps, ecran); g.add(bloc); // le haut du téléphone vers le mur : Tobi le lit depuis sa chaise
  // TELEPHONE miroir : la caméra avant filme vraiment Tobi. L'image est petite et calculée seulement quand on voit le téléphone.
  const vue = rendu ? new THREE.WebGLRenderTarget(296, 600, { type: THREE.HalfFloatType, samples: 4 }) : null, cam = new THREE.PerspectiveCamera(50, 0.074 / 0.15, 0.02, 12);
  if (vue) { vue.texture.wrapS = THREE.RepeatWrapping; vue.texture.repeat.x = -1; vue.texture.offset.x = 1; } // comme un miroir
  const direct = new THREE.Mesh(ecran.geometry, new THREE.MeshBasicMaterial({ map: vue?.texture ?? null, toneMapped: false, color: new THREE.Color(1.9, 1.85, 1.8) })); direct.rotation.x = -Math.PI / 2; direct.position.y = 0.0063; direct.visible = false; bloc.add(direct);
  const S = { nom: '', lignes: [], appel: false, t: 9, tours: 0, miroir: null }, POSE = g.position.clone(), vers = new THREE.Vector3(), devant = new THREE.Vector3(), mien = new THREE.Vector3();
  function filme() {
    const r = rendu(), avant = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; g.visible = false; g.getWorldPosition(mien); S.miroir(vers, devant, cam.up); mien.sub(vers).normalize().lerp(devant, 0.45).normalize(); cam.position.copy(vers).addScaledVector(mien, 0.62); cam.lookAt(vers); // entre le téléphone et son visage : cadré comme un selfie
    r.shadowMap.autoUpdate = false; r.setRenderTarget(vue); r.clear(); r.render(scene, cam); r.setRenderTarget(avant); r.shadowMap.autoUpdate = auto; g.visible = true;
  }
  function appareil() { // les commandes de l'appareil photo, par-dessus l'image
    x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(8,9,12,.86)'; x.fillRect(0, 0, W, 86); x.fillRect(0, H - 236, W, 236); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd24a'; x.font = `700 36px ${F}`; x.fillText('Photo', W / 2, H - 196);
    x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(W / 2, H - 96, 62, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, H - 96, 47, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(W - 92, H - 96, 38, 0, 7); x.fill(); x.beginPath(); x.roundRect(54, H - 132, 72, 72, 16); x.fill(); tex.needsUpdate = true;
  }
  const coupe = (txt, max) => { const out = []; let l = ''; for (const m of txt.split(' ')) { if (l && x.measureText(`${l} ${m}`).width > max) { out.push(l); l = m; } else l = l ? `${l} ${m}` : m; } out.push(l); return out; };
  function dessine() {
    x.textBaseline = 'middle'; x.textAlign = 'left';
    if (S.appel) { // appel entrant : le nom en grand, les deux boutons
      const d = x.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#33415f'); d.addColorStop(1, '#141a28'); x.fillStyle = d; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.fillStyle = '#fff';
      x.font = `800 92px ${F}`; x.fillText(S.nom, W / 2, 250); x.font = `500 44px ${F}`; x.fillText('Appel entrant…', W / 2, 340);
      for (const [cx, c, a] of [[130, '#e5383b', 2.35], [W - 130, '#2fb35a', 0]]) { x.fillStyle = c; x.beginPath(); x.arc(cx, 850, 74, 0, 7); x.fill(); x.save(); x.translate(cx, 850); x.rotate(a); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-36, -8, 72, 22, 11); x.fill(); x.fillRect(-36, -4, 20, 30); x.fillRect(16, -4, 20, 30); x.restore(); }
      tex.needsUpdate = true; return;
    }
    x.fillStyle = '#efe7dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1d7a68'; x.fillRect(0, 0, W, 150); x.fillStyle = '#d9a27e'; x.beginPath(); x.arc(80, 88, 40, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = `800 52px ${F}`; x.fillText(S.nom, 144, 74); x.font = `500 28px ${F}`; x.fillText('en ligne', 144, 118); let y = 190;
    for (const l of S.lignes) {
      const moi = l.startsWith('>'), txt = l.replace(/^>\s*/, ''); x.font = `700 66px ${F}`; const L = coupe(txt, 400), w = Math.max(...L.map((q) => x.measureText(q).width)) + 56, h = L.length * 80 + 44, X = moi ? W - w - 20 : 20;
      x.fillStyle = moi ? '#d8f5c8' : '#ffffff'; x.beginPath(); x.roundRect(X, y, w, h, 26); x.fill(); x.fillStyle = '#17191f'; L.forEach((q, i) => x.fillText(q, X + 28, y + 62 + i * 80)); y += h + 22;
    }
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(20, H - 100, W - 40, 76, 38); x.fill(); x.fillStyle = '#9a9ea9'; x.font = `500 32px ${F}`; x.fillText('Message', 56, H - 61); tex.needsUpdate = true;
  }
  return {
    get visible() { return g.visible; },
    place(p) { g.position.copy(p || POSE); }, regard: (o) => g.getWorldPosition(o),
    miroir(visage) { S.miroir = visage; ecran.material.transparent = true; ecran.material.needsUpdate = true; direct.visible = true; g.visible = true; appareil(); },
    messages(nom, lignes) { Object.assign(S, { nom, lignes, appel: false }); g.visible = true; dessine(); },
    appel(nom) { Object.assign(S, { nom, appel: true }); g.visible = true; dessine(); },
    vibre(tours) { g.visible = true; S.t = 0; S.tours = tours; },
    range() { g.visible = false; S.tours = 0; S.miroir = null; direct.visible = false; g.position.copy(POSE); ecran.material.transparent = false; ecran.material.needsUpdate = true; bloc.position.set(0, 0, 0); },
    update(dt) { // il tremble et glisse un peu à chaque secousse
      if (!g.visible) return; if (S.miroir && vue && (!S.voit || S.voit())) filme(); S.t += dt; const k = Math.floor(S.t / 0.42), on = k < S.tours && S.t - k * 0.42 < 0.26;
      bloc.position.x = on ? Math.sin(S.t * 190) * 0.0016 : 0; bloc.rotation.y = -Math.PI / 2 + (on ? Math.sin(S.t * 151) * 0.03 : 0);
    },
  };
}
