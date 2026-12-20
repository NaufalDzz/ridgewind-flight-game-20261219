// 6DOF-inspired flight physics: lift, drag, AoA stall, coordinated banking & ridge lift.

import { AIRCRAFT, KT_PER_MS, MS_PER_KT, clamp, radToDeg } from './constants.js';
import { computeControlAuthority, shapeStickInput, smoothThrottleResponse, updateSlipBall } from './throttle-and-turn-feel.js';
import { computeDamageEffects } from './airframe-damage.js';
import { syncDerivedTelemetry } from './game-state.js';

export function stepFlightPhysics(s, inp, dt) {
  const stallKt = AIRCRAFT.stallSpeedKt - s.flaps * 4.2, auth = computeControlAuthority(s.speedKt, stallKt, s.flaps, s.damage);
  const dmg = computeDamageEffects(s.damage, s.flaps);
  s.throttleTarget = clamp(s.throttleTarget + inp.throttleDelta * dt * 0.65, 0, 1);
  s.throttle = smoothThrottleResponse(s.throttle, s.throttleTarget, s.damage.engine, dt).value;

  const pIn = shapeStickInput(inp.pitch), rIn = shapeStickInput(inp.roll), yIn = shapeStickInput(inp.yaw);
  const pRate = pIn * 1.15 * auth.pitchAuth * dmg.pitchLag - s.pitch * 0.42;
  const rRate = rIn * 1.75 * auth.rollAuth + dmg.rollPull - s.roll * 0.55;
  s.pitch = clamp(s.pitch + pRate * dt, -0.58, 0.58);
  s.roll = clamp(s.roll + rRate * dt, -1.08, 1.08);
  s.yaw += (Math.sin(s.roll) * (0.58 + clamp(s.speedKt / 110, 0.3, 1.2) * 0.35) + yIn * 0.68 * auth.yawAuth) * dt;
  updateSlipBall(s, dt, yIn);

  const spdMs = Math.max(8, s.speedKt * MS_PER_KT), thrAcc = s.throttle * 17.5 * dmg.maxThrustFactor * (s.fuelTotal > 0 ? 1 : 0);
  const drag = 0.0042 * spdMs * spdMs * (1 + (s.gearDown ? 0.14 : 0) + s.flaps * 0.16 + dmg.dragPenalty);
  const brk = inp.brakes && s.onGround ? 18 : 0;
  const nextMs = clamp(spdMs + (thrAcc - drag - Math.sin(s.pitch) * 8.4 - brk) * dt, s.onGround ? 0 : 19, AIRCRAFT.maxSpeedKt * MS_PER_KT);
  s.speedKt = nextMs * KT_PER_MS;

  const tgtAoa = radToDeg(s.pitch) + s.flaps * 2.5 + clamp((stallKt + 18 - s.speedKt) * 0.45, 0, 14);
  s.aoaDeg = clamp(s.aoaDeg + (tgtAoa - s.aoaDeg) * Math.min(1, dt * 5), -8, 22);
  s.stalling = !s.onGround && (s.speedKt < stallKt || s.aoaDeg > 16.5);

  const agl = Math.max(0, s.pos.y - s.groundY), gEff = agl < 18 ? (1 - agl / 18) * 1.4 : 0;
  const liftD = ((s.speedKt - stallKt) / 28) * 2.1 + s.flaps * 0.75 + gEff;
  const turb = (Math.sin(s.elapsed * 5.2) * 0.4 + Math.cos(s.elapsed * 3.1) * 0.6) * s.turbulence * 0.85;
  const tgtVy = Math.sin(s.pitch) * nextMs * 0.68 + clamp(liftD, -3.5, 4.2) + s.ridgeLiftMs + (s.stalling ? -6.8 : 0) + turb;
  s.velY += (tgtVy - s.velY) * Math.min(1, dt * 3.6);

  const wRad = (s.windDirDeg * Math.PI) / 180;
  s.pos.x += (-Math.sin(s.yaw) * nextMs - Math.sin(wRad) * s.windKt * MS_PER_KT * 0.24) * dt;
  s.pos.z += (-Math.cos(s.yaw) * nextMs - Math.cos(wRad) * s.windKt * MS_PER_KT * 0.24) * dt;
  s.pos.y = Math.max(s.groundY + 1.8, s.pos.y + s.velY * dt);

  s.gLoad = +(1 + Math.abs(Math.sin(s.roll)) * 0.65 + Math.abs(pRate) * 0.85 + s.turbulence * 0.12).toFixed(2);
  s.rpm = Math.round(850 + s.throttle * 1850 * dmg.maxThrustFactor);
  s.engTempC += (74 + s.throttle * 34 + (s.damage.engine < 76 ? 18 : 0) - s.engTempC) * Math.min(1, dt * 0.8);
  syncDerivedTelemetry(s);
}
