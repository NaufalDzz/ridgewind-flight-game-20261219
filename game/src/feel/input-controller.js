// Keyboard and optional mouse flight controls with clean action callbacks.

export function createInputController(cb) {
  const keys = new Set(), prevent = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
  const actions = {
    KeyV: () => cb.onFlaps(), KeyG: () => cb.onGear(), KeyC: () => cb.onCamera(), Space: () => cb.onDrop(),
    Digit1: () => cb.onDecide(1), Digit2: () => cb.onDecide(2), KeyP: () => cb.onPause(), Escape: () => cb.onPause(), KeyM: () => cb.onMute(),
  };
  let mP = 0, mR = 0, mOn = false;

  addEventListener('keydown', (e) => {
    if (prevent.has(e.code)) e.preventDefault();
    if (!e.repeat && actions[e.code]) actions[e.code]();
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => { keys.delete(e.code); });
  addEventListener('mousemove', (e) => {
    mOn = Boolean(e.buttons);
    if (!mOn) return;
    const cx = innerWidth * 0.5, cy = innerHeight * 0.5;
    mR = Math.max(-1, Math.min(1, (e.clientX - cx) / (cx * 0.7)));
    mP = Math.max(-1, Math.min(1, (e.clientY - cy) / (cy * 0.7)));
  });

  const has = (...c) => (c.some((k) => keys.has(k)) ? 1 : 0);
  return {
    sample() {
      let pitch = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp');
      let roll = has('KeyA', 'ArrowLeft') - has('KeyD', 'ArrowRight');
      const yaw = has('KeyQ') - has('KeyE'), throttleDelta = has('KeyR', 'ShiftLeft') - has('KeyF', 'ControlLeft');
      if (mOn && !pitch && !roll) { pitch = -mP * 0.85; roll = -mR * 0.85; }
      return { pitch, roll, yaw, throttleDelta, brakes: keys.has('KeyB') };
    },
  };
}
