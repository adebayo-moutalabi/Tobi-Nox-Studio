// Deux petites lumières de nuit. LAMPE bureau : la lampe verte du bureau, seule allumée. CODEX luit : un Aîné s'allume doucement.
import * as THREE from 'three';
export function createLueurs(v) {
  const lampe = new THREE.PointLight('#ffb468', 0, 2.6, 1.5), halo = new THREE.PointLight('#b9b2ff', 0, 0.9, 1.6); lampe.visible = halo.visible = false; lampe.name = 'lampe_bureau'; halo.name = 'halo';
  lampe.position.set(1.12, 1.06, -0.3); v.scene.add(lampe, halo); let qui = null, t = 0;
  return {
    bureau(on) { lampe.visible = on; lampe.intensity = on ? 0.72 : 0; v.room?.lampe?.(on); },
    luit(a) { qui = a; t = 0; halo.visible = !!a; halo.intensity = 0; },
    range() { lampe.visible = halo.visible = false; lampe.intensity = halo.intensity = 0; qui = null; },
    update(dt) { if (!qui) return; t += dt; const k = Math.min(1, t / 0.9); qui.hero.root.getWorldPosition(halo.position); const y = qui.hero.root.rotation.y; halo.position.x += 0.17 * Math.sin(y); halo.position.z += 0.17 * Math.cos(y); halo.position.y += 0.24; halo.intensity = 0.2 * k * k * (3 - 2 * k); },
  };
}
