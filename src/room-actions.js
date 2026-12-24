// Ce que Tobi et Nox peuvent faire avec les meubles de la chambre.
import * as THREE from 'three';

const P = (x, z) => new THREE.Vector3(x, 0, z);
const LYING = 0.1; // couché, le corps repose sur le matelas
const AVANCE = 0.05, ROOM = 0.42, EAST = Math.PI / 2, WEST = -Math.PI / 2, NORTH = Math.PI;

export function roomActions(v, room) {
  const big = (a) => a.id === 'tobi';
  const arrive = async (a, p, yaw) => { await v.leave(a); await v.walkTo(a, p); a.faceYaw = yaw; await v.wait(0.45); };

  const other = (a) => v.actors.find((b) => b !== a);
  // Chaise pivotante : Tobi se tourne vers la pièce pour parler, comme sur un plateau de sitcom.
  function swivel(a, yaw, now) {
    const C = room.chair.position, set = (y) => {
      C.x = 0.42 + AVANCE * Math.max(0, Math.min(1, (Math.cos(y - EAST) - 0.5) / 0.5)); // face au bureau, il rapproche sa chaise ; tourné vers la pièce, il recule
      room.chair.rotation.y = y; a.hero.root.rotation.y = y;
      a.hero.root.position.set(C.x + 0.3 * Math.sin(y), 0, C.z + 0.3 * Math.cos(y));
    };
    const tour = Math.PI * 2, brut = a.hero.root.rotation.y, from = yaw - ((((yaw - brut + Math.PI) % tour) + tour) % tour - Math.PI); // toujours par le plus court : il faisait parfois plus d'un tour complet, à travers la chaise
    if (now) { set(yaw); return undefined; }
    return (async () => { const n = Math.max(5, Math.round(Math.abs(yaw - from) * 9)); for (let k = 1; k <= n; k++) { const u = k / n; set(from + (yaw - from) * u * u * (3 - 2 * u)); await v.wait(1 / 30); } })();
  }
  v.turn = turn;
  async function turn(a, toRoom) {
    if (big(a)) {
      if (toRoom) a.hero.motion.clearPose();
      await swivel(a, typeof toRoom === 'number' ? toRoom : toRoom ? ROOM : EAST);
      if (!toRoom) a.hero.motion.togglePose('type');
    } else a.hero.root.rotation.y = toRoom ? -1.75 : Math.atan2(0.06, -0.33);
  }
  async function tourneChaise(y) { // il la tire vers lui en arrivant ; hors champ, c'est immédiat
    const c = room.chair, d = Math.atan2(Math.sin(y - c.rotation.y), Math.cos(y - c.rotation.y)), y0 = y - d; if (Math.abs(d) < 0.02) { c.rotation.y = y; return; }
    for (let k = 1; k <= 12; k++) { const u = k / 12; c.rotation.y = y0 + d * u * u * (3 - 2 * u); await v.wait(1 / 30); }
  }
  async function desk(a, vers) { // vers : il reste tourné vers la chambre (true) ou vers un angle donné, sans passer par le clavier
    if (big(a)) {
      // Il arrive devant la chaise tournée vers lui, s'assoit, puis pivote vers le bureau : il ne traverse rien.
      tourneChaise(ROOM);
      await arrive(a, P(0.42 + 0.3 * Math.sin(ROOM), -1.05 + 0.3 * Math.cos(ROOM)), ROOM);
      a.spot = { exit: async () => { // il se lève, puis avance d'un pas : debout, ses jambes ne restent pas dans l'assise
        a.hero.motion.clearPose(); if (Math.abs(Math.sin((a.hero.root.rotation.y - ROOM) / 2)) > 0.05) await swivel(a, ROOM); else swivel(a, ROOM, true); // face au bureau, il pivote d'abord : plus de saut
        await v.stand(a);
        await v.glide(a, P(0.42, -0.46), ROOM, 0.45);
        room.chair.position.x = 0.42; // la chaise reste comme il l'a laissée : elle se retournait toute seule
      } };
      await v.sit(a, 'chair', true);
      if (vers) { if (typeof vers === 'number') await swivel(a, vers); return; }
      await swivel(a, EAST);
      a.hero.motion.togglePose('type');
    } else {
      await arrive(a, P(0.48, -0.28), EAST);
      const spot = new THREE.Vector3(0.92, 0.745, -0.7), o = v.pos(other(a)); // bien sur le plateau, dont le bord est à x = 0,78
      await v.hop(a, spot, Math.atan2(o.x - spot.x, o.z - spot.z));
      a.spot = { exit: async () => { await v.stand(a); await v.hop(a, P(0.48, -0.28), WEST); } };
      await v.sit(a, 'floor');
    }
  }
  async function bedEdge(a) {
    if (big(a)) {
      await arrive(a, P(-0.26, -0.2), EAST); // il s'arrête devant le lit, sans y entrer
      a.spot = { exit: async () => { a.hero.setLift(0); await v.stand(a); } };
      a.hero.setLift(0.15); // le matelas est plus haut qu'une chaise : il s'assoit dessus, pas dedans
      await v.sit(a, 'chair', true);
    } else {
      const z = 0.28; // Nox garde sa place : Tobi peut toujours s'asseoir à côté
      await arrive(a, P(-0.42, z), WEST);
      await v.hop(a, new THREE.Vector3(-0.72, 0.55, z), EAST);
      a.spot = { exit: async () => { await v.stand(a); await v.hop(a, P(-0.42, z), EAST); } };
      await v.sit(a, 'floor');
    }
  }
  async function sleep(a) {
    const out = big(a) ? P(-0.26, -0.05) : P(-0.42, -0.05);
    await arrive(a, out, EAST);
    const expr = a.hero.expression;
    if (big(a)) { // s'assoit au bord, puis s'allonge ; au réveil, le chemin inverse
      a.hero.setLift(0.15); // comme au bord du lit : sur le matelas, pas dedans
      await v.sit(a, 'chair', true);
      a.hero.setLift(LYING, true);
      v.wait(0.2).then(() => v.glide(a, new THREE.Vector3(-0.95, 0, -0.05), NORTH, 1.05)); // il lève les jambes, pivote sur les fesses, puis s'allonge une fois sur le matelas
      await a.hero.motion.transition('seat_to_lie', 'lying', 'lie');
      a.spot = { exit: async () => {
        a.hero.setExpression(expr);
        a.hero.setLift(0.21, true); v.wait(0.85).then(() => { if (a.hero.motion.gesture === 'lie_to_seat') a.hero.setLift(0.15); }); // il pousse sur ses bras, ses jambes passent au-dessus du matelas
        v.glide(a, out, EAST, 1.25); // il pivote et glisse vers le bord, puis ses mollets tombent
        await a.hero.motion.transition('lie_to_seat', 'sitting', 'chair');
        a.hero.setLift(0);
        await v.stand(a);
      } };
    } else {
      await v.hop(a, new THREE.Vector3(-0.95, 0.53, 0.25), NORTH);
      a.spot = { exit: async () => { a.hero.setExpression(expr); await v.stand(a); await v.hop(a, out, EAST); } };
      await v.sit(a, 'lie');
    }
    a.hero.setExpression('dort');
  }
  async function openFridge(a) {
    if (big(a)) {
      await arrive(a, P(0.42, 1.42), EAST);
      const d = a.hero.play('fridge_open');
      await v.wait(d * 0.34);
      await v.swing(room.fridgeDoor, -1.75, d * 0.34);
      await v.wait(d * 0.34);
      await v.glide(a, new THREE.Vector3(0.5, 0, 1.3), EAST, 0.6);
    } else {
      await arrive(a, P(0.5, 1.42), EAST);
      a.hero.play('reach_up'); await v.wait(0.6);
      await v.swing(room.fridgeDoor, -1.75, 0.6);
      await v.glide(a, new THREE.Vector3(0.62, 0, 1.24), EAST, 0.6);
    }
  }
  async function closeFridge(a) {
    await v.glide(a, new THREE.Vector3(big(a) ? 0.42 : 0.5, 0, 1.42), EAST, 0.6);
    if (big(a)) { a.hero.play('stop'); await v.wait(0.45); }
    await v.swing(room.fridgeDoor, 0, 0.6);
  }
  const SHELF = new THREE.Vector3(1.02, 0.52, 1.28);
  async function fridge(a) {
    const it = v.item('bottle');
    v.stash(a); v.putAt(it, SHELF, a);
    await openFridge(a);
    const e = a.hero.play(big(a) ? 'fridge_take' : 'pickup');
    await v.wait(e * 0.47); v.attach(a, it); await v.wait(e * 0.55);
    await closeFridge(a);
  }
  async function fridgeBack(a) { // remet la gourde au frais, sans rien laisser traîner
    const it = a.held;
    await openFridge(a);
    const e = a.hero.play(big(a) ? 'fridge_take' : 'pickup');
    await v.wait(e * 0.47);
    if (it) v.stash(a);
    await v.wait(e * 0.55);
    await closeFridge(a);
  }
  async function mirror(a) {
    await arrive(a, P(-0.42, -1.5), WEST);
    a.hero.setExpression('sourire');
    a.hero.play('wave');
  }
  async function windowView(a) {
    await arrive(a, P(0, -1.6), NORTH);
    a.hero.play('stretch');
  }
  return [
    ['desk', 'Travailler au bureau', desk],
    ['edge', "S'asseoir sur le lit", bedEdge],
    ['sleep', 'Dormir', sleep],
    ['fridge', 'Prendre au frigo', fridge],
    ['fridgeBack', 'Remettre au frigo', fridgeBack],
    ['mirror', 'Miroir', mirror],
    ['window', 'À la fenêtre', windowView],
  ];
}
