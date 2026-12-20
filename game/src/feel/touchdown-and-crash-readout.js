// Touchdown sink-rate verdicts, centerline precision ratings, and crash readouts.

export function evaluateTouchdown(sinkFpm, offsetM, rollRad, gearDown) {
  const absSink = Math.abs(sinkFpm), bankDeg = Math.abs((rollRad * 180) / Math.PI);
  if (!gearDown) return { grade: 'CRASH', label: 'GEAR UP BELLY LAND', bonus: 0, sinkFpm, offsetM };
  if (absSink > 620 || bankDeg > 24 || offsetM > 14) {
    return { grade: 'CRASH', label: `HARD IMPACT · ${sinkFpm} FPM`, bonus: 0, sinkFpm, offsetM };
  }
  if (absSink <= 190 && offsetM <= 3.5) return { grade: 'GREASED', label: `GREASED IT · ${sinkFpm} FPM`, bonus: 15000, sinkFpm, offsetM };
  if (absSink <= 340 && offsetM <= 7) return { grade: 'SMOOTH', label: `SMOOTH · ${sinkFpm} FPM`, bonus: 9500, sinkFpm, offsetM };
  if (absSink <= 490) return { grade: 'FIRM', label: `FIRM TOUCH · ${sinkFpm} FPM`, bonus: 5000, sinkFpm, offsetM };
  return { grade: 'HARD', label: `HARD BOUNCE · ${sinkFpm} FPM`, bonus: 1200, sinkFpm, offsetM };
}

export function computeSortieLetterGrade(s) {
  if (s.touchdownVerdict && s.touchdownVerdict.grade === 'CRASH') return 'C';
  if (s.score >= 210000 && s.airframePct >= 75) return 'S';
  if (s.score >= 150000) return 'A';
  return s.score >= 95000 ? 'B' : 'C';
}
