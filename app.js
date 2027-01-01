{
const $ = i => document.getElementById(i), K = 'control-peso.v1', T = [0, 1, 2, 3, 4, 5, 6], LT = 'DLMMJVS';
const p2 = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const fe = k => { const [a, b, c] = k.split('-'); return new Date(a, b - 1, c); }, mas = (k, n) => { const d = fe(k); d.setDate(d.getDate() + n); return key(d); }, hoy = () => key(new Date());
const num = v => { const s = String(v).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? +s : null; }, f1 = n => n.toFixed(1), fk = n => String(+n.toFixed(2)).includes('.') ? String(+n.toFixed(2)) : n.toFixed(1);
const fd = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('es-MX', o);
const dDia = n => { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const BASE = [['peso', 'Pesarme', ['07:30'], T], ['agua', 'Tomar agua', ['10:00', '12:00', '16:00', '18:00'], T], ['gym', 'Gimnasio', ['18:00'], [1, 2, 4, 5]], ['pasos', '10,000 pasos', ['19:30'], T], ['comer', 'Comer mejor', ['13:30', '19:00'], T], ['refresco', 'Sin refresco', ['12:30'], T], ['dormir', 'Dormir temprano', ['22:30'], T],
  ['nota', 'Notita del día', ['08:00'], T], ['luces', 'Bajar las luces', ['20:30'], T], ['copia', 'Guardar mi copia', ['11:00'], [0]]];
const AV = ['nota', 'luces', 'copia']; // solo avisan, no se marcan
const aH = a => a.map(([id, n, hs, d]) => ({ id, n, hs: [...hs], d: [...d] }));
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const limpio = o => { // valida datos de una copia o del enlace
  const r = { v: 2, agua: 2000, inicio: null, meta: null, alt: null, pesos: [], dias: {}, hab: aH(BASE), copia: null }, ok = (n, a, b) => typeof n === 'number' && n >= a && n <= b;
  if (ok(o.inicio, 30, 300)) r.inicio = o.inicio; if (ok(o.meta, 30, 300)) r.meta = o.meta; if (ok(o.alt, 120, 230)) r.alt = o.alt; if (ok(o.agua, 500, 5000)) r.agua = o.agua; if (ok(o.copia, 0, 1e14)) r.copia = o.copia;
  for (const p of Array.isArray(o.pesos) ? o.pesos : []) if (p && ok(p.t, 1e12, 1e13) && (ok(p.kg, 30, 300) || ok(p.cin, 40, 250))) { const q = { t: p.t, ayu: !!p.ayu }; if (ok(p.kg, 30, 300)) q.kg = p.kg; if (ok(p.cin, 40, 250)) q.cin = p.cin; r.pesos.push(q); }
  for (const [k, v] of Object.entries(o.dias || {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && v) { r.dias[k] = {}; for (const [a, b] of Object.entries(v)) if (/^[a-z0-9]+$/.test(a) && (typeof b === 'boolean' || ok(b, 0, 2e5))) r.dias[k][a] = b; }
  const h = (Array.isArray(o.hab) ? o.hab : []).filter(h => h && /^[a-z0-9]+$/.test(h.id) && typeof h.n === 'string' && Array.isArray(h.d)).map(h => ({ id: h.id, n: h.n.slice(0, 28), hs: [...new Set((Array.isArray(h.hs) ? h.hs : [h.h]).filter(x => HORA.test(x)))].sort(), d: T.filter(x => h.d.includes(x)) })).filter(h => h.hs.length);
  if (h.length) { r.hab = h; if (!(o.v >= 2)) { const c = h.find(x => x.id === 'comer'); if (c && c.hs.join() === '13:30') c.hs.push('19:00'); for (const b of aH(BASE)) if ([...AV, 'agua'].includes(b.id) && !h.some(x => x.id === b.id)) h.splice(b.id === 'agua' ? 1 : h.length, 0, b); } } r.pesos.sort((a, b) => a.t - b.t); return r; };
const b64 = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), a64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
let S, edit = null, todos = false, rango = 30, dia = hoy(), firma = '', sucia = false;
// Copias automáticas: el estado con que empezó cada uno de los últimos 7 días de uso
const autos = () => { try { const a = JSON.parse(localStorage.getItem(K + '.auto')); return a && typeof a === 'object' ? a : {}; } catch { return {}; } };
const abreTxt = s => { const o = JSON.parse(s); if (!o || !Array.isArray(o.pesos)) throw Error('formato'); return o; };
let rescate = '';
const lee = () => { const s = localStorage.getItem(K); if (!s) return null; try { return limpio(abreTxt(s)); } catch { }
  try { localStorage.setItem(K + '.danado', s); } catch { } // nunca se pisa lo que no se pudo leer
  for (const [f, c] of Object.entries(autos()).sort().reverse()) try { const o = limpio(abreTxt(c)); rescate = 'Tus datos no se pudieron leer y recuperé la copia automática del ' + fd(fe(f)) + '.'; return o; } catch { }
  rescate = 'Tus datos no se pudieron leer. Recupera tu copia en Ajustes.'; return null; };
const respalda = () => { const s = localStorage.getItem(K), a = autos(); if (!s || a[hoy()]) return; try { abreTxt(s); } catch { return; } a[hoy()] = s; for (const k of Object.keys(a).sort().slice(0, -7)) delete a[k]; try { localStorage.setItem(K + '.auto', JSON.stringify(a)); } catch { } };
const guarda = () => { try { respalda(); localStorage.setItem(K, JSON.stringify(S)); pinta(); return true; } catch { di('No se pudo guardar. Revisa el espacio de tu celular.'); return false; } };
const di = (t, b, f) => { $('msg').textContent = t + ' '; if (b) { const x = el('button', '', b); x.onclick = f; $('msg').append(x); } };

// Peso
const conKg = () => S.pesos.filter(r => r.kg);
function pintaPeso() {
  $('nota').textContent = MSJ.nota[Calc.num(new Date()) % 28];
  const pend = S.pesos.length > 2 && Date.now() - (S.copia || S.pesos[0].t) > 7 * 864e5; $('pc').hidden = !pend;
  const L = conKg(), P = Calc.porDia(L), u = L[L.length - 1], h = Calc.num(new Date()), x = P.length ? Math.min(h, P[P.length - 1].d) : 0, e = u && Calc.estima(P, x), firme = P.length >= 3;
  $('ini').hidden = !!(u || S.meta);
  $('et').textContent = firme ? 'Tu peso real estimado' : 'Tu última lectura';
  $('big').textContent = u ? (firme ? f1(e.kg) : fk(u.kg)) : '–'; if (u) $('big').append(el('small', '', ' kg'));
  $('sub').textContent = !u ? 'Anota tu primer peso' : firme ? (e.ee != null ? 'Margen de ±' + f1(Math.max(.1, 2 * e.ee)) + ' kg. ' : '') + 'Última lectura: ' + fk(u.kg) + ' kg, ' + fd(new Date(u.t)) : fd(new Date(u.t)) + '. Con 3 días de registro empieza el cálculo.';
  const kv = $('kv'), m = (a, b) => { const d = el('div', '', b); d.prepend(el('b', '', a)); kv.append(d); }; kv.replaceChildren();
  const r = Calc.ritmo(P), av = $('aviso'); av.hidden = true;
  if (u) {
    const act = firme ? e.kg : u.kg;
    if (S.inicio) { const d = S.inicio - act; m(f1(Math.abs(d)) + ' kg', d >= 0 ? 'bajados desde el inicio' : 'arriba del inicio'); }
    if (S.meta) m(act > S.meta ? f1(act - S.meta) + ' kg' : 'Meta', act > S.meta ? 'para llegar a ' + f1(S.meta) : 'alcanzada');
    m(r ? (r.sem > 0 ? '+' : '−') + Math.abs(r.sem).toFixed(2) + ' kg' : 'Aún no', r ? 'por semana (±' + (2 * r.ee).toFixed(2) + ')' : 'ritmo: faltan pesadas, 7 en 10 días');
    if (S.meta && act > S.meta) {
      const q = act - S.meta, en = s => fd(new Date(Date.now() + q / s * 7 * 864e5), { day: 'numeric', month: 'short', year: 'numeric' });
      if (r && r.sem < -.1 && r.sem + 2 * r.ee < 0) m(en(-r.sem), 'llegas a tu meta a este ritmo'); else m(Math.ceil(q / .9) + ' a ' + Math.ceil(q / .5), 'semanas a un ritmo sano');
    }
    if (r && P[P.length - 1].d - P[0].d > 21 && -r.sem > act * .01) { av.hidden = false; av.textContent = 'Estás bajando más de 1 % de tu peso por semana. Come un poco más y consulta a tu médico si continúa.'; }
    $('prog').hidden = !(S.inicio > S.meta && S.meta);
    if (!$('prog').hidden) { $('pb').style.width = Math.max(0, Math.min(100, (S.inicio - act) / (S.inicio - S.meta) * 100)) + '%'; $('p0').textContent = f1(S.inicio) + ' kg'; $('p1').textContent = 'Meta ' + f1(S.meta) + ' kg'; }
  } else $('prog').hidden = true;
  const A = [...S.pesos].reverse(); $('mas').hidden = todos || A.length <= 10;
  $('hist').replaceChildren(...(A.length ? (todos ? A : A.slice(0, 10)).map(q => {
    const d = el('div', 'reg'), a = el('div'), t = new Date(q.t); a.append(el('b', '', [q.kg && fk(q.kg) + ' kg', q.cin && f1(q.cin) + ' cm de cintura'].filter(Boolean).join(', ')), el('small', '', fd(t) + ', ' + t.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) + (q.kg && !q.ayu ? ', no en ayunas' : '')));
    const b = el('button', '', 'Editar'), c = el('button', '', 'Borrar');
    b.onclick = () => { edit = q; $('peso').value = q.kg ?? ''; $('cin').value = q.cin ?? ''; $('ayu').checked = q.ayu; $('cuando').value = key(t) + 'T' + p2(t.getHours()) + ':' + p2(t.getMinutes()); $('otra').open = true; $('bg').textContent = 'Guardar cambio'; di('Editando un registro.', 'Cancelar', () => { limpia(); di(''); }); scrollTo(0, 0); };
    c.onclick = () => { S.pesos = S.pesos.filter(z => z !== q); if (edit === q) limpia(); if (guarda()) { di('Registro borrado.', 'Deshacer', () => { S.pesos.push(q); S.pesos.sort((x, y) => x.t - y.t); guarda(); di('Registro recuperado.'); }); scrollTo(0, 0); } };
    d.append(a, b, c); return d; }) : [el('p', 'nota', 'Aquí aparecerán tus pesadas.')]));
  graf(P);
}
function limpia() { edit = null; $('f').reset(); $('otra').open = false; $('bg').textContent = 'Guardar'; }
function graf(P) {
  const s = $('g'), W = s.clientWidth || 340, H = 270, l = 38, r = 10, t = 12, b = 26;
  document.querySelectorAll('#rango button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === rango));
  if (!P.length) { s.innerHTML = '<text x="8" y="40">La gráfica empieza con tu primer peso.</text>'; return; }
  const fin = Calc.num(new Date()), x0 = rango ? fin - rango + 1 : Math.min(P[0].d, fin - 13), V = P.filter(p => p.d >= x0), E = P.length > 2 ? P.map(p => ({ d: p.d, kg: Calc.estima(P, p.d).kg })).filter(p => p.d >= x0) : [];
  const ys = V.concat(E).map(p => p.kg); if (!ys.length) { s.innerHTML = '<text x="8" y="40">No hay pesadas en este periodo.</text>'; return; }
  let lo = Math.floor(Math.min(...ys) - .5), hi = Math.ceil(Math.max(...ys) + .5); if (S.meta && S.meta > lo - 2 && S.meta < lo) lo = Math.floor(S.meta);
  const X = d => l + (W - l - r) * (d - x0) / Math.max(1, fin - x0), Y = k => t + (H - t - b) * (hi - k) / (hi - lo), st = Math.max(1, Math.ceil((hi - lo) / 6)); let o = '';
  for (let k = lo; k <= hi; k += st) o += `<line x1="${l}" x2="${W - r}" y1="${Y(k)}" y2="${Y(k)}" stroke="var(--soft)"/><text x="2" y="${Y(k) + 4}">${k}</text>`;
  if (S.meta >= lo && S.meta <= hi) o += `<line x1="${l}" x2="${W - r}" y1="${Y(S.meta)}" y2="${Y(S.meta)}" stroke="#e0559f" stroke-width="2" stroke-dasharray="6 5"/><text x="${W - r}" y="${Y(S.meta) - 5}" text-anchor="end">Meta</text>`;
  [0, .5, 1].forEach((q, i) => o += `<text x="${X(x0 + (fin - x0) * q)}" y="${H - 5}" text-anchor="${['start', 'middle', 'end'][i]}">${fd(dDia(Math.round(x0 + (fin - x0) * q)), { day: 'numeric', month: 'short' })}</text>`);
  V.forEach(p => o += `<circle cx="${X(p.d)}" cy="${Y(p.kg)}" r="${V.length > 60 ? 2.5 : 4}" fill="var(--mid)"/>`);
  if (E.length > 1) o += `<polyline fill="none" stroke="var(--hoja)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="${E.map(p => X(p.d) + ',' + Y(p.kg)).join(' ')}"/>`;
  s.innerHTML = o;
}
let confirma = null;
$('f').onsubmit = ev => {
  ev.preventDefault(); const kg = $('peso').value.trim() ? num($('peso').value) : undefined, cin = $('cin').value.trim() ? num($('cin').value) : undefined;
  if (kg === undefined && cin === undefined) return di('Escribe tu peso.');
  if (kg === null || kg < 30 || kg > 300) return di('Revisa el peso. Escríbelo en kilos, por ejemplo 82.4.'); if (cin === null || cin < 40 || cin > 250) return di('Revisa la cintura. Escríbela en centímetros.');
  const t = $('cuando').value ? new Date($('cuando').value).getTime() : Date.now(); if (!(t <= Date.now() + 6e4)) return di('Esa fecha aún no llega.');
  if (kg) { const c = conKg().filter(r => r !== edit).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; const clave = kg + '|' + $('cuando').value;
    if (c && Math.abs(c.t - t) < 10 * 864e5 && Math.abs(c.kg - kg) > 3 && confirma !== clave) { confirma = clave; return di('Son ' + f1(Math.abs(c.kg - kg)) + ' kg de diferencia con tu registro de ' + fk(c.kg) + '. Si es correcto, toca Guardar otra vez.'); } }
  confirma = null; const q = { t, ayu: $('ayu').checked }; if (kg) q.kg = Math.round(kg * 100) / 100; if (cin) q.cin = Math.round(cin * 10) / 10;
  S.pesos = S.pesos.filter(r => r !== edit).concat(q).sort((a, b) => a.t - b.t); if (S.inicio == null && kg) S.inicio = q.kg;
  if (guarda()) { limpia(); $('peso').blur(); di('Guardado.'); navigator.storage?.persist?.(); }
};
$('mas').onclick = () => { todos = true; pinta(); };
document.querySelectorAll('#rango button').forEach(b => b.onclick = () => { rango = +b.dataset.n; graf(Calc.porDia(conKg())); });

// Propósitos
const hecho = (h, k) => h.id === 'pasos' ? (S.dias[k]?.pasos || 0) >= 1e4 : h.id === 'agua' ? (S.dias[k]?.agua || 0) >= S.agua : h.id === 'peso' ? conKg().some(r => key(new Date(r.t)) === k) : !!S.dias[k]?.[h.id], toca = (h, k) => h.d.includes(fe(k).getDay());
const racha = h => { let k = hoy(), r = 0; if (!hecho(h, k)) k = mas(k, -1); for (let i = 0; i < 800; i++, k = mas(k, -1)) { if (hecho(h, k)) r++; else if (toca(h, k)) break; } return r; };
const litros = n => +(n / 1000).toFixed(2) + ' L';
function pintaProp() {
  const H = S.hab.filter(h => !AV.includes(h.id)), f = JSON.stringify(S.hab.map(h => [h.id, h.n, h.hs.length]));
  if (f !== firma) { firma = f; const filas = []; let n = H.length, w = 3; while (n > 0) { filas.push(Math.min(w, n)); n -= w; w = 5 - w; } let i = 0;
    $('racimo').replaceChildren(...filas.map(w => { const r = el('div', 'rf'); for (let j = 0; j < w; j++) { const h = H[i++], b = el('button', 'uva'); b.id = 'u-' + h.id; b.append(el('span', '', h.n), el('small')); b.onclick = () => { if (h.id === 'pasos') $('pasos').focus(); else if (h.id === 'peso') ver('peso'); else if (h.id === 'agua') $('agua').scrollIntoView({ block: 'center' }); else { (S.dias[dia] ||= {})[h.id] = !hecho(h, dia); guarda(); } }; r.append(b); } return r; })); pintaHabs(); }
  $('fecha').textContent = (dia === hoy() ? 'Hoy, ' : '') + fd(fe(dia), dia === hoy() ? { day: 'numeric', month: 'long' } : { weekday: 'long', day: 'numeric', month: 'short' }); $('sig').disabled = dia >= hoy();
  for (const h of H) { const b = $('u-' + h.id), s = hecho(h, dia), r = racha(h); b.setAttribute('aria-pressed', s); b.classList.toggle('no', !toca(h, dia)); b.lastChild.textContent = h.id === 'agua' && !s ? litros(S.dias[dia]?.agua || 0) : h.id === 'pasos' && !s ? (S.dias[dia]?.pasos || 0).toLocaleString('es-MX') : r > 1 ? 'racha: ' + r : s ? 'hecho' : toca(h, dia) ? '' : 'opcional'; }
  const q = H.filter(h => toca(h, dia)), c = q.filter(h => hecho(h, dia)).length, p = S.dias[dia]?.pasos || 0; $('cuenta').textContent = q.length && c === q.length ? 'Racimo completo. Cumpliste todo el día.' : c + ' de ' + q.length + ' cumplidos';
  const ag = S.dias[dia]?.agua || 0; $('ag').textContent = litros(ag) + ' de ' + litros(S.agua); $('ab').style.width = Math.min(100, ag / S.agua * 100) + '%'; $('am').disabled = !ag;
  if (document.activeElement !== $('pasos')) $('pasos').value = p || ''; $('pt').textContent = p >= 1e4 ? 'Meta de 10,000 cumplida.' : 'Te faltan ' + (1e4 - p).toLocaleString('es-MX') + ' pasos.';
  const lu = mas(dia, -((fe(dia).getDay() + 6) % 7)), D = T.map(i => mas(lu, i)), tr = el('tr'); tr.append(el('th'));
  D.forEach(k => { const th = el('th'), b = el('button', '', LT[fe(k).getDay()] + ' ' + fe(k).getDate()); b.setAttribute('aria-pressed', k === dia); b.disabled = k > hoy(); b.onclick = () => { dia = k; pinta(); }; th.append(b); tr.append(th); });
  $('sem').replaceChildren(tr, ...H.map(h => { const r = el('tr'); r.append(el('th', '', h.n)); D.forEach(k => { const td = el('td'), s = hecho(h, k), i = el('i', s ? 'si' : toca(h, k) ? '' : 'no'); i.setAttribute('role', 'img'); i.setAttribute('aria-label', s ? 'cumplido' : 'sin marcar'); td.append(i); r.append(td); }); return r; }));
}
$('ant').onclick = () => { dia = mas(dia, -1); pinta(); }; $('sig').onclick = () => { if (dia < hoy()) dia = mas(dia, 1); pinta(); };
$('pf').onsubmit = e => { e.preventDefault(); const n = +$('pasos').value.replace(/\D/g, ''); if (n > 2e5) return $('pt').textContent = 'Revisa el número de pasos.'; $('pasos').blur(); (S.dias[dia] ||= {}).pasos = n; guarda(); };

const bebe = n => { const d = S.dias[dia] ||= {}; d.agua = Math.max(0, Math.min(1e4, (d.agua || 0) + n)); guarda(); };
$('a1').onclick = () => bebe(250); $('a2').onclick = () => bebe(500); $('am').onclick = () => bebe(-250);

// Ajustes
function pintaHabs() {
  $('habs').replaceChildren(...S.hab.map(h => { const de = () => S.hab.find(y => y.id === h.id), r = el('div', 'hab'), t = el('div', 'hs'); h.hs.forEach((x, i) => { const q = el('input'); q.type = 'time'; q.id = 'h-' + h.id + '-' + i; q.value = x; q.setAttribute('aria-label', 'Hora de ' + h.n); q.onchange = () => { const g = de(); if (!q.value) return q.value = g.hs[i]; g.hs[i] = q.value; guarda(); }; const par = el('span', 'par'); par.append(q); t.append(par);
      if (h.hs.length > 1) { const z = el('button', 'x', '×'); z.setAttribute('aria-label', 'Quitar las ' + x); z.onclick = () => { de().hs.splice(i, 1); guarda(); }; par.append(z); } });
    if (h.hs.length < 8) { const q = el('button', 'x', '+ hora'); q.onclick = () => { const g = de(), [a, b] = g.hs[g.hs.length - 1].split(':'); g.hs.push(p2(Math.min(23, +a + 2)) + ':' + (+a >= 22 ? '59' : b)); guarda(); }; t.append(q); }
    const d = el('div', 'dd'); T.forEach(i => { const n = (i + 1) % 7, b = el('button', '', LT[n]); b.id = 'd-' + h.id + '-' + n; b.setAttribute('aria-pressed', h.d.includes(n)); b.onclick = () => { const g = de(); g.d = g.d.includes(n) ? g.d.filter(y => y !== n) : [...g.d, n]; b.setAttribute('aria-pressed', g.d.includes(n)); guarda(); }; d.append(b); });
    if (S.hab.length > 1) { const x = el('button', 'x', 'Quitar'); let s = 0; x.onclick = () => { if (!s) { s = 1; x.textContent = '¿Seguro? Quitar'; setTimeout(() => { s = 0; x.textContent = 'Quitar'; }, 4000); return; } S.hab = S.hab.filter(y => y.id !== h.id); guarda(); }; d.append(x); }
    r.append(el('strong', '', h.n), t, d); return r; }));
}
function pintaAj() {
  if (!$('mf').contains(document.activeElement) && !sucia) { $('m0').value = S.inicio ?? ''; $('m1').value = S.meta ?? ''; $('m2').value = S.alt ?? ''; }
  if (document.activeElement !== $('ma')) $('ma').value = S.agua / 1000;
  const xd = T.map(d => S.hab.reduce((s, h) => s + (h.d.includes(d) ? h.hs.length : 0), 0)), mn = Math.min(...xd), mx = Math.max(...xd); $('na').textContent = 'Son ' + (mn === mx ? mx : 'de ' + mn + ' a ' + mx) + ' avisos al día. Si te parecen muchos, quita horas o días.';
  const A = Object.keys(autos()).sort().reverse(); $('au').replaceChildren(...A.map(k => { const b = el('button', '', fd(fe(k))); b.onclick = () => { try { cambia(limpio(abreTxt(autos()[k])), 'Volviste a como estabas al empezar el ' + fd(fe(k)) + '.'); } catch { $('cm').textContent = 'Esa copia no se pudo leer.'; } }; return b; })); $('aud').hidden = !A.length;
  $('uc').textContent = S.copia ? 'Última copia: ' + fd(new Date(S.copia)) + '.' : 'Aún no has guardado ninguna copia.';
  $('ics').href = (matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'x-safari-' : '') + location.href.split('#')[0] + '#a=' + a64(S.hab);
}
$('mf').oninput = () => sucia = true;
$('mf').onsubmit = e => { e.preventDefault(); const a = num($('m0').value), m = num($('m1').value), h = $('m2').value.trim() ? num($('m2').value) : undefined, say = t => $('mm').textContent = t;
  if (!a || !m || a < 30 || a > 300 || m < 30 || m > 300) return say('Escribe tu peso inicial y tu meta en kilos.'); if (h === null || h < 120 || h > 230) return say('Escribe la estatura en centímetros, por ejemplo 175.');
  if (h && m < 18.5 * (h / 100) ** 2) return say('Esa meta queda por debajo de un peso saludable para tu estatura. El mínimo es ' + f1(18.5 * (h / 100) ** 2) + ' kg.');
  S.inicio = a; S.meta = m; S.alt = h ?? null; sucia = false; if (guarda()) say('Meta guardada.'); };
$('nf').onsubmit = e => { e.preventDefault(); const n = $('nn').value.trim(); if (!n) return; S.hab.push({ id: 'x' + Date.now(), n, hs: ['20:00'], d: [...T] }); if (guarda()) $('nn').value = ''; };
async function saca(nom, tipo, txt) { const f = new File([txt], nom, { type: tipo });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = el('a'); a.href = URL.createObjectURL(f); a.download = nom; document.body.append(a); a.click(); a.remove(); return true; }
$('exp').onclick = async () => { const c = Date.now(); if (await saca('control-peso-' + hoy() + '.json', 'application/json', JSON.stringify({ ...S, copia: c }))) { S.copia = c; guarda(); $('cm').textContent = 'Copia lista. Guárdala en Archivos o iCloud.'; } };
const serie = (d, h) => ({ f: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 25569, e: 1 });
function libro() {
  const P = Calc.porDia(conKg()), M = S.hab.filter(h => !['peso', 'agua', 'pasos', ...AV].includes(h.id)), ks = [...new Set([...Object.keys(S.dias), ...S.pesos.map(r => key(new Date(r.t)))])].sort();
  return XLSX.crea([{ n: 'Peso', filas: [['Fecha', 'Hora', 'Peso (kg)', 'Cintura (cm)', 'En ayunas'], ...S.pesos.map(r => { const t = new Date(r.t); return [serie(t), { f: (t.getHours() * 60 + t.getMinutes()) / 1440, e: 2 }, r.kg, r.cin, r.ayu ? 'sí' : 'no']; })] },
    { n: 'Días', filas: [['Fecha', 'Peso real estimado (kg)', 'Agua (ml)', 'Pasos', ...M.map(h => h.n)], ...ks.map(k => { const d = fe(k), e = P.some(p => p.d === Calc.num(d)) ? Calc.estima(P, Calc.num(d)) : null, D = S.dias[k] || {}; return [serie(d), e ? +e.kg.toFixed(2) : null, D.agua, D.pasos, ...M.map(h => D[h.id] ? 'sí' : 'no')]; })] }]); }
$('csv').onclick = () => saca('control-peso-' + hoy() + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', libro());
// Cambia todos los datos y deja deshacerlo
function cambia(n, txt) { const antes = JSON.stringify(S); S = n; sucia = false; if (!guarda()) { S = JSON.parse(antes); return; } $('cm').textContent = txt + ' '; const b = el('button', '', 'Deshacer'); b.onclick = () => { S = limpio(JSON.parse(antes)); guarda(); $('cm').textContent = 'Se dejó como estaba.'; }; $('cm').append(b); }
// Une dos historiales sin perder nada; si un mismo dato difiere, gana el del celular
function une(a, b) { const r = limpio(JSON.parse(JSON.stringify(a))), m = new Map(b.pesos.concat(a.pesos).map(p => [p.t, p])); r.pesos = [...m.values()].sort((x, y) => x.t - y.t); for (const [k, v] of Object.entries(b.dias)) r.dias[k] = { ...v, ...r.dias[k] }; r.inicio ??= b.inicio; r.meta ??= b.meta; r.alt ??= b.alt; for (const h of b.hab) if (!r.hab.some(x => x.id === h.id)) r.hab.push(h); return r; }
$('imp').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const c = $('cm'); try {
  const o = abreTxt(await f.text()), n = limpio(o), mal = o.pesos.length - n.pesos.length; c.textContent = 'La copia trae ' + n.pesos.length + ' pesadas y ' + Object.keys(n.dias).length + ' días de propósitos. ' + (mal ? mal + ' registros dañados se omiten. ' : '');
  const a = el('button', 'pri', 'Unir con lo que tengo'), b = el('button', '', 'Reemplazar todo'); a.onclick = () => cambia(une(S, n), 'Listo, se unieron los dos historiales.'); b.onclick = () => cambia(n, 'Listo, se recuperó la copia completa.');
  if (S.pesos.length || Object.keys(S.dias).length) c.append(a, ' ', b); else cambia(n, 'Listo, se recuperó la copia completa.'); } catch { c.textContent = 'Ese archivo no es una copia de esta app. No se cambió nada.'; } };
$('ma').onchange = () => { const n = num($('ma').value); if (!n || n < .5 || n > 5) { $('ma').value = S.agua / 1000; return $('mm').textContent = 'La meta de agua va de 0.5 a 5 litros.'; } S.agua = Math.round(n * 1000); if (guarda()) $('mm').textContent = 'Meta de agua guardada.'; };

// Calendario
function calendario(hs) {
  const A = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], esc = s => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/[\r\n]+/g, ' '), ya = new Date(), z = ya.toISOString().replace(/[-:]|\.\d+/g, '');
  const o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Control de peso//ES', 'CALSCALE:GREGORIAN'];
  const pon = (id, k, h, regla, m) => o.push('BEGIN:VEVENT', 'UID:cp-' + id + '@control-peso', 'DTSTAMP:' + z, 'DTSTART:' + k.replace(/-/g, '') + 'T' + h.replace(':', '') + '00', 'DURATION:PT5M', 'RRULE:FREQ=WEEKLY;' + regla, 'SUMMARY:' + esc(m), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(m), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  const ahora = p2(ya.getHours()) + ':' + p2(ya.getMinutes());
  for (const h of hs) h.hs.forEach((hr, j) => { const M = MSJ[h.id] || [h.n], lar = h.id === 'nota' ? 28 : 7; // un evento por día del ciclo, cada uno con su texto
    for (let i = 0; i < lar; i++) { const k = mas(hoy(), i + (hr <= ahora ? 1 : 0)), f = fe(k); if (!h.d.includes(f.getDay())) continue;
      pon(h.id + '-' + j + '-' + i, k, hr, (lar === 28 ? 'INTERVAL=4;' : '') + 'BYDAY=' + A[f.getDay()], M[h.id === 'nota' ? Calc.num(f) % 28 : (f.getDay() + j * 7) % M.length]); } });
  return o.concat('END:VCALENDAR', '').join('\r\n'); }
async function verCal(c) { let h; try { h = limpio({ v: 2, hab: b64(c) }).hab; } catch { return ver('peso'); } ver('cal'); $('tabs').hidden = true;
  const t = calendario(h), u = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); $('ics2').href = $('ics3').href = u;
  try { const k = await caches.open('calendario'); await k.put('recordatorios.ics', new Response(t, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } })); await navigator.serviceWorker.ready; if (navigator.serviceWorker.controller) $('ics2').href = 'recordatorios.ics'; else navigator.serviceWorker.addEventListener('controllerchange', () => $('ics2').href = 'recordatorios.ics'); } catch { } }

const VS = ['peso', 'prop', 'aj', 'cal'];
function ver(v) { VS.forEach(x => $('v-' + x).hidden = x !== v); document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); scrollTo(0, 0); pinta(); }
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => ver(b.dataset.v));
function pinta() { pintaPeso(); pintaProp(); pintaAj(); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
S = lee(); const danado = !S && !!rescate;
const ini = location.hash.match(/^#i=([\w-]+)$/);
if (!S) { let o = {}; if (ini) try { o = b64(ini[1]); } catch { } S = limpio(o); if (ini && !danado) guarda(); }
const abre = () => { const c = location.hash.match(/^#a=([\w-]+)$/); if (c) verCal(c[1]); else { $('tabs').hidden = false; ver('peso'); } };
addEventListener('hashchange', abre); addEventListener('storage', e => { if (e.key === K) { S = lee() || S; pinta(); } });
let ult = hoy(); const nuevo = () => { if (hoy() !== ult) { if (dia === ult) dia = hoy(); ult = hoy(); pinta(); } }; setInterval(nuevo, 3e4); document.addEventListener('visibilitychange', nuevo);
const ro = new ResizeObserver(() => S && graf(Calc.porDia(conKg()))); ro.observe($('v-peso'));
$('pcb').onclick = () => { ver('aj'); $('exp').scrollIntoView({ block: 'center' }); };
abre(); if (rescate) di(rescate);
}
