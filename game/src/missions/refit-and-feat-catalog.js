// 20 hangar refits, 24 pilot medals & live turnaround action applicator.

export const REFITS = [
  ['twin-tank', 'Twin Aux Tanks', 'fuel', '+18% range'], ['lift-foil', 'Ridge Winglet', 'lift', '+14% climb'],
  ['bush-prop', '4-Blade Prop', 'power', '+12% thrust'], ['kevlar-float', 'Kevlar Floats', 'hull', 'water safe'],
  ['trim-servo', 'Trim Servo', 'ctrl', '−35% pull'], ['scoop-chute', 'Scoop Chute', 'fire', '+40% fill'],
  ['ash-filter', 'Ash Filter', 'eng', 'blocks ash'], ['papi-hud', 'Glide Coupler', 'nav', 'wider gate'],
  ['lean-mix', 'Auto-Lean Mix', 'fuel', '−12% burn'], ['carbon-spar', 'Carbon Spar', 'hull', '+25% G'],
  ['vortex-gen', 'Vortex Gens', 'lift', '−5KT stall'], ['turbo-cool', 'Oil Cooler', 'eng', '−14°C CHT'],
  ['de-ice', 'Edge Heater', 'wx', 'less drift'], ['flare-rack', 'Flare Rack', 'nav', '+20% bonus'],
  ['wide-brake', 'Float Brakes', 'ctrl', '+35% stop'], ['dual-mag', 'Twin Magneto', 'eng', 'storm guard'],
  ['foam-nozzle', 'Foam Bar', 'fire', '+22% drop'], ['night-lamp', 'Xenon Lamp', 'wx', 'night boost'],
  ['mail-winch', 'Drop Winch', 'nav', '+18% drop'], ['bungee-gear', 'Tundra Gear', 'hull', 'soft sink'],
].map(([id, name, group, effect]) => ({ id, name, group, effect }));

export const FEATS = [
  'GREASED IT', 'RIDGE SURFER', 'ZERO BINGO', 'FIREBOSS', 'WALL RUNNER', 'CENTRELINE', 'ON RAILS X8', 'FLAP SAVIOR',
  'ASH PILOT', 'SCOOP MASTER', 'ONE-TANK HERO', 'NIGHT OWL', 'DEAD-STICK', 'WIND TAMER', 'NO SCRATCH', 'BRIDGE DROP',
  'PAR BREAKER', 'CLOUD PUNCH', 'FULL LOGBOOK', 'GOLD STREAK', 'DUAL ENGINE', 'LOW PASS', 'CALDERA ACE', 'RW-4 LEGEND',
];

export function buildTurnaroundChoices(s) {
  const add = Math.max(0, 140 - Math.round(s.fuelTotal));
  return [
    { id: 'refuel', title: 'REFUEL', tone: 'teal', delta: `${Math.round(s.fuelTotal)} → 140 KG (+${add} KG)`,
      desc: 'Fill L/R wing tanks to max capacity for +14.8 NM safe reserve.', cost: '−8 MIN ON RAMP' },
    { id: 'repair', title: 'REPAIR', tone: 'crimson', delta: `AIRFRAME ${s.airframePct}% → 100%`,
      desc: `Patch split L Flap (${s.damage.leftFlap}%) & flush engine intake (${s.damage.engine}%).`, cost: '−11 MIN ON RAMP' },
    { id: 'refit', title: 'REFIT', tone: 'gold', delta: '−12% FUEL BURN · +22% DROP',
      desc: 'Fit Auto-Lean Mixer & Foam Spray Bar from 20 hangar upgrades.', cost: '−5 MIN ON RAMP' },
  ];
}

export function applyTurnaroundChoice(s) {
  if (s.selectedRefit === 'refuel') { s.fuelL = 70; s.fuelR = 70; s.wallEtaSec = Math.max(90, s.wallEtaSec - 48); }
  else if (s.selectedRefit === 'repair') {
    Object.assign(s.damage, { engine: 100, leftFlap: 100, floats: 100, tail: 100 });
    s.wallEtaSec = Math.max(90, s.wallEtaSec - 66);
  } else if (s.selectedRefit === 'refit') {
    for (const id of ['lean-mix', 'foam-nozzle']) if (!s.refitsInstalled.includes(id)) s.refitsInstalled.push(id);
    s.wallEtaSec = Math.max(90, s.wallEtaSec - 30);
  }
}
