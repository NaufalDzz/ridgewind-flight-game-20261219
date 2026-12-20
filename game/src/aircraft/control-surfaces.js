// Animates twin spinning props, ailerons, flaps, elevator, twin rudders, and nav strobes.

export function updateControlSurfaces(rig, s, inp, dt) {
  const spin = 18 + s.throttle * 48;
  rig.propGroups.forEach((p, i) => { p.rotation.z += (i === 0 ? 1 : -1) * spin * dt; });
  rig.aileronL.rotation.x = inp.roll * 0.42;
  rig.aileronR.rotation.x = -inp.roll * 0.42;

  const fa = s.flaps * 0.24;
  rig.flapL.rotation.x = s.damage.leftFlap < 65 ? 0.38 : fa;
  rig.flapR.rotation.x = fa;
  rig.elevator.rotation.x = -inp.pitch * 0.38;
  rig.rudderL.rotation.y = rig.rudderR.rotation.y = inp.yaw * 0.4;

  const on = Math.sin(s.elapsed * 9.5) > 0.2;
  rig.beacon.visible = on;
  const sc = on ? 1.35 : 1;
  rig.navPort.scale.setScalar(sc);
  rig.navStbd.scale.setScalar(sc);
}
