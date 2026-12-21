// Projection de Nox : un faisceau part de son antenne et une image flotte au-dessus de lui, dans la chambre.
// Rien ne s'affiche en plein écran : on voit Nox, sa lumière et le texte dans le même plan, et il le lit à voix haute.
import * as THREE from 'three';
const W = 0.56, H = 0.42;
export function createProjection(scene) {
  const g = new THREE.Group(); g.name = 'projection'; g.visible = false; scene.add(g);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const light = (o) => { o.userData.lumiere = true; o.renderOrder = 5; g.add(o); return o; };
  const panel = light(new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })));
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  beamGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0.55, 0.95, 1, 0.05, 0.16, 0.2, 0.05, 0.16, 0.2]), 3));
  const beam = light(new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })));
  beam.frustumCulled = false;
  const glow = new THREE.PointLight('#6fe3ff', 0, 1.6, 1.6); g.add(glow);
  const S = { on: false, t: 0, titre: '', gros: '', bas: '', num: null, who: null, vu: '', courbe: false, mur: false };
  const fit = (txt, size, weight, max) => { let k = size; do { x.font = `${weight} ${k}px Inter, "Segoe UI", Arial, sans-serif`; k -= 4; } while (k > 34 && x.measureText(txt).width > max); };
  function draw(gros) {
    const w = cv.width, h = cv.height, bad = /^[-−]/.test(S.gros);
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(5, 22, 34, 0.92)'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(143, 234, 255, 0.05)'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 3); // lignes de balayage
    x.strokeStyle = '#8feaff'; x.lineWidth = 7; const c = 70;
    for (const [px, py, sx, sy] of [[12, 12, 1, 1], [w - 12, 12, -1, 1], [12, h - 12, 1, -1], [w - 12, h - 12, -1, -1]]) { x.beginPath(); x.moveTo(px + sx * c, py); x.lineTo(px, py); x.lineTo(px, py + sy * c); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (S.courbe) { // NOX projette courbe | 14,20 € | légende : le solde qui plonge
      const k = Math.min(1, S.t / 1.1), pts = [[70, 130], [210, 170], [330, 150], [440, 260], [560, 300], [650, 470], [740, 520], [930, 655]];
      x.strokeStyle = 'rgba(143,234,255,.35)'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 70); x.lineTo(60, 690); x.lineTo(970, 690); x.stroke();
      x.strokeStyle = '#ff4a3d'; x.lineWidth = 22; x.lineJoin = x.lineCap = 'round'; x.beginPath();
      const n = k * (pts.length - 1); let fin = pts[0]; x.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) { const f = Math.min(1, n - i + 1); if (f <= 0) break; const [p, q] = [pts[i - 1], pts[i]]; fin = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; x.lineTo(...fin); }
      x.stroke(); x.fillStyle = '#ff4a3d'; x.beginPath(); x.arc(fin[0], fin[1], 26, 0, 7); x.fill(); x.lineCap = 'butt';
      x.textAlign = 'right'; x.fillStyle = '#ffffff'; fit(S.gros, 190, 800, 600); x.fillText(S.gros, 975, 170);
      x.textAlign = 'left'; x.fillStyle = '#a8e6f5'; fit(S.bas, 62, 600, 560); x.fillText(S.bas, 90, 620); tex.needsUpdate = true; return;
    }
    x.fillStyle = '#dff8ff'; fit(S.titre, 92, 700, w - 110); x.fillText(S.titre, w / 2, 150);
    x.fillStyle = bad ? '#ff8a78' : '#ffd24a'; fit(S.gros, 300, 800, w - 130); x.fillText(gros, w / 2, h / 2 + 20);
    x.fillStyle = '#a8e6f5'; fit(S.bas, 70, 600, w - 110); x.fillText(S.bas, w / 2, h - 120);
    tex.needsUpdate = true;
  }
  const head = new THREE.Vector3(), dir = new THREE.Vector3(), a = new THREE.Vector3();
  function pose() { // devant lui et au-dessus, tournée comme lui
    S.who.hero.bones.head.getWorldPosition(head);
    dir.set(0, 0, 1).applyQuaternion(S.who.hero.root.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
    if (S.mur) dir.set(-1, 0, 0); // posé sur le bureau : l'image se plaque au mur, derrière lui
    panel.position.copy(head).addScaledVector(dir, S.mur ? -0.2 : 0.24); panel.position.y = head.y + (S.mur ? 0.5 : 0.56);
    panel.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
    glow.position.copy(head).addScaledVector(dir, 0.3); glow.position.y += 0.25;
  }
  return {
    get on() { return S.on; },
    show(who, [titre = '', gros = '', bas = '']) {
      const m = /^([^\d]*)([\d\s]+)(.*)$/.exec(gros);
      Object.assign(S, { on: true, t: 0, who, titre, gros, bas, vu: null, courbe: /^courbe$/i.test(titre), mur: who.hero.root.position.x > 0.8 && who.hero.root.position.y > 0.5, num: m ? { a: m[1], n: Number(m[2].replace(/\s/g, '')), b: m[3] } : null });
      g.visible = true; pose(); this.update(0);
    },
    stop() { S.on = false; g.visible = false; glow.intensity = 0; },
    cadre() { // Nox en bas, son image au-dessus
      if (!S.who) return null;
      pose(); const c = panel.position.clone(); c.y = (panel.position.y + H / 2 + head.y - 0.22) / 2;
      const side = new THREE.Vector3(dir.z, 0, -dir.x);
      const pos = c.clone().addScaledVector(dir, 1.18).addScaledVector(side, 0.12); pos.y += 0.03;
      return { pos, cible: c, who: S.who };
    },
    update(dt) {
      if (!S.on) return;
      S.t += dt; pose();
      const e = 1 - (1 - Math.min(1, S.t / 0.35)) ** 3, k = S.num ? Math.round(S.num.n * (1 - (1 - Math.min(1, S.t / 0.9)) ** 3)) : 0;
      const gros = S.num ? `${S.num.a}${k >= 1000 ? `${Math.floor(k / 1000)} ${String(k % 1000).padStart(3, '0')}` : k}${S.num.b}` : S.gros;
      if (gros !== S.vu || (S.courbe && S.t < 1.2)) { S.vu = gros; draw(gros); }
      const f = 0.94 + 0.05 * Math.sin(S.t * 31) * Math.sin(S.t * 7.3); // la lumière tremble un peu
      panel.scale.set(1, Math.max(0.02, e), 1); panel.material.opacity = f * Math.min(1, e * 1.3); beam.material.opacity = 0.5 * f * e; glow.intensity = 0.7 * f * e;
      const p = beamGeo.attributes.position, half = W / 2, r = new THREE.Vector3(dir.z, 0, -dir.x);
      a.copy(head).addScaledVector(dir, 0.02); a.y += 0.235; // la boule de l'antenne sert de projecteur : son visage reste net
      p.setXYZ(0, a.x, a.y, a.z);
      for (const [i, s] of [[1, -1], [2, 1]]) { a.copy(panel.position).addScaledVector(r, s * half); a.y -= (H / 2) * e; p.setXYZ(i, a.x, a.y, a.z); }
      p.needsUpdate = true;
    },
  };
}
