// Cálculo del peso real estimado. L: [{t: ms, kg, ayu}]
const Calc = (() => {
  const DIA = 864e5;
  const num = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA); // día local
  // Un valor por día: promedio de las lecturas en ayunas; si no hay, de todas.
  function porDia(L) {
    const m = new Map();
    for (const r of L) { const k = num(new Date(r.t)); (m.get(k) || m.set(k, []).get(k)).push(r); }
    return [...m].sort((a, b) => a[0] - b[0]).map(([d, rs]) => {
      const a = rs.filter(r => r.ayu), u = a.length ? a : rs;
      return { d, kg: u.reduce((s, r) => s + r.kg, 0) / u.length };
    });
  }
  // Recta por mínimos cuadrados ponderados, centrada en el día x0
  function recta(P, x0, w) {
    let W = 0, X = 0, Y = 0;
    P.forEach(p => { const q = w(x0 - p.d); W += q; X += q * (p.d - x0); Y += q * p.kg; });
    X /= W; Y /= W;
    let xx = 0, xy = 0;
    P.forEach(p => { const q = w(x0 - p.d), x = p.d - x0 - X; xx += q * x * x; xy += q * x * (p.kg - Y); });
    const b = xx ? xy / xx : 0;
    let e = 0, v = 0, vb = 0;
    P.forEach(p => { const q = w(x0 - p.d), x = p.d - x0 - X; e += (p.kg - (Y + b * x)) ** 2; v += (q / W - (xx ? X * q * x / xx : 0)) ** 2; vb += xx ? (q * x / xx) ** 2 : 0; });
    const s = P.length > 2 ? e / (P.length - 2) : 0;
    return { y: Y - b * X, b, ee: Math.sqrt(s * v), eb: Math.sqrt(s * vb) };
  }
  // Estimación al día x0 con los 21 días previos
  function estima(P, x0) {
    const V = P.filter(p => p.d <= x0 && p.d > x0 - 21);
    if (!V.length) return null;
    const w = a => 0.9 ** a;
    if (V.length >= 5 && V[V.length - 1].d - V[0].d >= 6) { const r = recta(V, x0, w); return { kg: r.y, ee: r.ee, lin: true }; }
    let W = 0, Y = 0; V.forEach(p => { const q = w(x0 - p.d); W += q; Y += q * p.kg; });
    return { kg: Y / W, ee: null, lin: false };
  }
  // Ritmo en kg por semana (negativo = bajando)
  function ritmo(P) {
    if (!P.length) return null;
    const f = P[P.length - 1].d, V = P.filter(p => p.d > f - 28);
    if (V.length < 7 || f - V[0].d < 10) return null;
    const r = recta(V, f, () => 1);
    return { sem: r.b * 7, ee: r.eb * 7 };
  }
  return { num, porDia, estima, ritmo };
})();
if (typeof module !== 'undefined') module.exports = Calc;
