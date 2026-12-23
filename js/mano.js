// Cuentas a mano. Parte una fórmula con números en los pasos que se hacen sin calculadora (los usa cada resultado de la página)
// y trae el entrenador de «Practicar». Los números se redondean como en papel: cuatro cifras en cada paso.
window.RA = window.RA || {};
{
  /* ---------- Números ---------- */
  const fija = x => { const e = Number(x.toPrecision(12)); for (let k = 1; k <= 5; k++) if (Number(e.toPrecision(k)) === e) return e; return Number(e.toPrecision(4)); };
  const escribe = x => { if (x === 0) return '0'; const d = Math.max(0, 5 - Math.floor(Math.log10(Math.abs(x)))), s = Math.abs(x).toFixed(Math.min(14, d)); return (x < 0 ? '−' : '') + (s.includes('.') ? s.replace(/\.?0+$/, '') : s).replace('.', ','); };
  const L = x => escribe(x).replace('−', '-').replace(',', '{,}'), LP = x => x < 0 ? `(${L(x)})` : L(x);
  const cifras = x => { const s = escribe(Math.abs(x)), i = s.indexOf(','); return [Number(s.replace(',', '')), i < 0 ? 0 : s.length - i - 1]; };
  const cuantas = x => String(cifras(x)[0]).replace(/0+$/, '').length || 1;
  const casi = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)), entero = x => casi(x, Math.round(x));
  const pot10 = x => { const l = Math.log10(Math.abs(x)); return Math.abs(l - Math.round(l)) < 1e-9; };
  const mcd = (a, b) => b ? mcd(b, a % b) : a, lug = k => `${k} ${k === 1 ? 'lugar' : 'lugares'}`, dcm = k => `${k} ${k === 1 ? 'decimal' : 'decimales'}`;

  /* ---------- Leer la fórmula ---------- */
  const lee = t => {
    const s = String(t).replace(/\{,\}/g, '.').replace(/(\d),(?=\d)/g, '$1.').replace(/−/g, '-').replace(/\\(?:left|right|displaystyle|[,;:! ])/g, '').replace(/\\cdot|\\times/g, '*').replace(/\\dfrac|\\tfrac/g, '\\frac').replace(/\s+/g, '');
    let i = 0; const no = () => { throw 0; };
    const arg = () => { if (s[i] === '{') { i++; const e = suma(); if (s[i++] !== '}') no(); return e; } if (/\d/.test(s[i] || '')) return { op: 'n', v: Number(s[i++]) }; no(); };
    const atomo = () => {
      const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); let e;
      if (m) { i += m[0].length; e = { op: 'n', v: Number(m[0]) }; if (s[i] === '!') { i++; e = { op: '!', a: e }; } }
      else if (s[i] === '(' || s[i] === '{') { const c = s[i] === '(' ? ')' : '}'; i++; e = suma(); if (s[i++] !== c) no(); }
      else if (s.startsWith('\\frac', i)) { i += 5; const a = arg(), b = arg(); e = { op: '/', a, b }; }
      else if (s.startsWith('\\sqrt', i)) { i += 5; if (s[i] === '[') no(); e = { op: 'r', a: arg() }; }
      else if (s.startsWith('\\binom', i)) { i += 6; const a = arg(), b = arg(); e = { op: 'c', a, b }; }
      else if (s[i] === 'e' && s[i + 1] === '^') { i += 2; const k = s[i] === '{' ? arg() : no(); return { op: 'e', a: k }; }
      else no();
      if (s[i] === '^') { i++; e = { op: '^', a: e, k: arg() }; }
      return e;
    };
    const factor = () => { if (s[i] === '-') { i++; const e = factor(); return { op: '-', a: e }; } return atomo(); };
    const prod = () => { let e = factor(); while (i < s.length) { if (s[i] === '*') { i++; const f = factor(); e = { op: '*', a: e, b: f }; } else if (s[i] === '/') { i++; const f = factor(); e = { op: '/', a: e, b: f }; } else if (/[\d({\\e]/.test(s[i])) { const f = atomo(); e = { op: '*', a: e, b: f }; } else break; } return e; };
    const suma = () => { const a = [prod()], g = [1]; while (s[i] === '+' || s[i] === '-') { g.push(s[i] === '+' ? 1 : -1); i++; a.push(prod()); } return a.length > 1 ? { op: '+', a, g } : a[0]; };
    try { const e = suma(); return i === s.length ? e : null; } catch (x) { return null; }
  };

  /* ---------- Cada cuenta, con su truco ---------- */
  // reparte un factor en trozos fáciles: 0,107 = 0,1 + 0,007 y 1,96 = 2 − 0,04
  const trozos = m => {
    const e = 10 ** Math.floor(Math.log10(m) + 1e-12), sube = Number((Math.ceil(m / e - 1e-9) * e).toPrecision(12)), dif = Number((sube - m).toPrecision(12));
    if (dif > 0 && cuantas(dif) === 1 && dif / m < .06) return [[sube, 1], [dif, -1]];
    const r = [], s = String(Number((m / e).toPrecision(5))).replace('.', ''); let p = e;
    for (const [k, c] of [...s].entries()) { if (c !== '0') { if (r.length === 2) { r[1][0] = Number((m - r[0][0]).toPrecision(5)); break; } r.push([Number((+c * p).toPrecision(5)), 1]); } p /= 10; }
    return r;
  };
  const H = {
    mult: (a, b) => {
      const v = fija(a * b), A = Math.abs(a), B = Math.abs(b); if (!a || !b || A === 1 || B === 1) return { v };
      const [g, m] = cuantas(A) >= cuantas(B) ? [A, B] : [B, A], [x, dx] = cifras(g), [y, dy] = cifras(m), f = `${LP(a)}\\cdot${LP(b)}=${L(v)}`; let t;
      if (pot10(A) || pot10(B)) t = 'solo corres la coma';
      else if (A === .5 || B === .5) t = 'por 0,5 es la mitad';
      else if (A === .25 || B === .25) t = 'por 0,25 es la mitad de la mitad';
      else if (x * y < 1e4 || cuantas(m) === 1) t = dx + dy ? `${x} · ${y} = ${x * y}, y cuentas ${dcm(dx + dy)}` : '';
      else { const T = trozos(m); if (T.length < 2) t = ''; else t = `${T.map(([q]) => `${escribe(g)} · ${escribe(q)} = ${escribe(fija(g * q))}`).join(' y ')}: ${T[1][1] < 0 ? 'restas' : 'sumas'}`; }
      return { v, f, t };
    },
    divi: (a, b) => {
      const v = fija(a / b), A = Math.abs(a), B = Math.abs(b), sg = a * b < 0 ? '-' : ''; if (B === 1 || !a) return { v };
      const F = (p, q) => `\\frac{${L(p)}}{${L(q)}}`, ini = (a < 0 || b < 0 ? sg : '') + F(A, B);
      if (pot10(B)) return { v, f: `${ini}=${L(v)}`, t: 'solo corres la coma' };
      const inv = 1 / B; if (B < 1 && entero(inv) && cuantas(Math.round(inv)) <= 2) return { v, f: `${ini}=${sg}${L(A)}\\cdot${L(Math.round(inv))}=${L(v)}`, t: `dividir entre ${escribe(B)} es multiplicar por ${escribe(Math.round(inv))}` };
      const F2 = { 2: 'la mitad', 4: 'la mitad de la mitad', 5: 'el doble, y corres la coma un lugar', 8: 'la mitad, tres veces' }, facil = F2[B]; if (facil && (!entero(A) || A > B)) return { v, f: `${ini}=${L(v)}`, t: facil };
      // entre 80, 300, 2000…: primero la cifra y después la coma
      if (B >= 10 && cuantas(B) === 1 && !entero(A)) { const e = 10 ** Math.floor(Math.log10(B) + 1e-9), d = Math.round(B / e), w = fija(d === 5 ? A * 2 : A / d), q = d === 5 ? e * 10 : e; return { v, f: `${ini}=${sg}${F(w, q)}=${L(v)}`, t: d === 5 ? 'por 2 arriba y abajo' : `entre ${d} arriba y abajo` }; }
      // sin decimales arriba ni abajo, y simplificado
      let k = Math.max(cifras(A)[1], cifras(B)[1]), p = Math.round(A * 10 ** k), q = Math.round(B * 10 ** k), g = mcd(p, q), dic = [], fr = [];
      const kb = cifras(B)[1], p1 = Number((A * 10 ** kb).toPrecision(12)), q1 = Math.round(B * 10 ** kb); let pp = p1, qq = q1;
      if (kb) { dic.push(`corres la coma ${lug(kb)} arriba y abajo`); fr.push(F(p1, q1)); }
      if (g > 1 && entero(p1) && q / g < 1e4 && p / g < 1e4 && (p / g < p1 || q / g < q1)) { pp = p / g; qq = q / g; if (qq === 1) return { v, f: `${ini}=${sg}${L(v)}`, t: 'sale exacta' }; const d = q1 / qq; dic.push(entero(d) && entero(p1) && (d <= 12 || [15, 20, 25, 50, 100].includes(Math.round(d))) ? `simplificas entre ${escribe(d)}` : 'simplificas'); fr.push(F(pp, qq)); if (pot10(qq)) return { v, f: `${ini}=${fr.map(x => sg + x).join('=')}=${L(v)}`, t: dic.join(', y ') }; }
      if (F2[qq] && (!entero(pp) || pp > qq * 20)) { dic.push(`${F2[qq]}`); return { v, f: `${ini}${fr.length ? '=' : ''}${fr.map(x => sg + x).join('=')}=${L(v)}`, t: dic.join('. Después, ') }; }
      for (const m of [2, 4, 5, 8, 20, 25, 50]) if (pot10(qq * m) && qq * m >= 10 && casi(fija(pp * m), pp * m)) { dic.push(`por ${m} arriba y abajo`); fr.push(F(fija(pp * m), qq * m)); return { v, f: `${ini}=${fr.map(x => sg + x).join('=')}=${L(v)}`, t: dic.join(', y ') }; }
      return { v, f: `${ini}${fr.length ? '=' : ''}${fr.map(x => sg + x).join('=')}=${L(v)}`, t: (dic.length ? dic.join(', y ') + '. ' : '') + `Comprueba: ${escribe(Math.abs(v))} · ${escribe(qq)} = ${escribe(fija(Math.abs(v) * qq))}`, larga: [pp, qq] };
    },
    cuad: a => { const v = fija(a * a), [x, dx] = cifras(a); if (Math.abs(a) === 1 || !a) return { v }; return { v, f: `${LP(a)}^2=${L(v)}`, t: x <= 999 ? (dx ? `${x}² = ${x * x}, y cuentas ${dcm(2 * dx)}` : '') : '' }; },
    raiz: x => {
      const v = fija(Math.sqrt(x)); if (x === 0 || x === 1) return { v };
      let k = 0, y = x; while (y < 1 - 1e-12) { y *= 100; k++; } while (y >= 100 - 1e-9) { y /= 100; k--; } y = Number(y.toPrecision(12));
      const r = Math.sqrt(y), n = Math.abs(k), ida = n ? `corre la coma ${lug(2 * n)} y queda ${escribe(fija(y))}; ` : '', vuelta = n ? `; regresas ${lug(n)}` : '', corr = n ? `${L(x)}\\to ${L(fija(y))}` : '';
      let t; if (casi(r, fija(r)) && cuantas(fija(r)) <= 2) t = `${ida}su raíz es ${escribe(fija(r))}, porque ${escribe(fija(r))}² = ${escribe(fija(y))}${vuelta}`;
      else { const lo = Math.floor(r * 10 + 1e-9) / 10, hi = Number((lo + .1).toFixed(1)), c = z => escribe(Number((z * z).toFixed(2))); t = `${ida}está entre ${escribe(lo)}² = ${c(lo)} y ${escribe(hi)}² = ${c(hi)}: ${escribe(Number(r.toPrecision(3)))}${vuelta}`; }
      return { v, f: `\\sqrt{${L(x)}}=${L(v)}`, t, y: fija(y), r: Number(r.toPrecision(4)), k: n, corr };
    },
  };
  // recorre la fórmula de adentro hacia afuera y anota cada cuenta
  const cuentas = e => {
    const P = []; const pon = o => { if (o.f) P.push(o); return o.v; };
    const ev = x => {
      if (x.op === 'n') return x.v;
      if (x.op === '-') return -ev(x.a);
      if (x.op === '+') { const a = x.a.map(ev), v = fija(a.reduce((s, q, i) => s + x.g[i] * q, 0)); return pon({ v, f: a.map((q, i) => (i ? (x.g[i] > 0 ? '+' : '-') : '') + (i ? LP(q) : L(q))).join('') + '=' + L(v), t: '', s: 1 }); }
      if (x.op === '*') { const a = ev(x.a), b = ev(x.b); return pon(H.mult(a, b)); }
      if (x.op === '/') { const a = ev(x.a), b = ev(x.b); if (!b) throw 0; return pon(H.divi(a, b)); }
      if (x.op === 'r') { const a = ev(x.a); if (a < 0) throw 0; return pon(H.raiz(a)); }
      if (x.op === '^') { const a = ev(x.a), k = ev(x.k); if (k === 1) return a; if (k === 0) return 1; if (!entero(k) || k < 0 || k > 60) throw 0; let r = null, b = a, q = k; while (q) { if (q % 2) r = r === null ? b : pon(H.mult(r, b)); q = Math.floor(q / 2); if (q) b = pon(H.cuad(b)); } return r; }
      if (x.op === '!') { const n = ev(x.a); let v = 1; for (let i = 2; i <= n; i++) v *= i; return pon(n > 2 ? { v, t: '', f: `${n}!=${Array.from({ length: n - 1 }, (_, i) => n - i).join('\\cdot')}=${L(v)}` } : { v }); }
      if (x.op === 'c') { const n = ev(x.a), k0 = ev(x.b), k = Math.min(k0, n - k0); let v = 1; for (let i = 1; i <= k; i++) v = v * (n - k + i) / i; v = Math.round(v); if (k < 1 || k > 6) return v; return pon({ v, f: `\\binom{${n}}{${k0}}=\\frac{${Array.from({ length: k }, (_, i) => n - i).join('\\cdot')}}{${Array.from({ length: k }, (_, i) => k - i).join('\\cdot')}}=${L(v)}`.replace(/\\frac\{(\d+)\}\{1\}=/, ''), t: k0 > k && k > 1 ? `es lo mismo elegir ${k0} que dejar fuera ${k}` : '' }); }
      if (x.op === 'e') { const k = ev(x.a), v = Number(Math.exp(k).toPrecision(3)); return pon({ v, f: `e^{${L(k)}}=${L(v)}`, t: k > -5.95 ? 'sale de la tabla de e⁻ˣ de tu guía, p. 96' : `no está en la tabla: eleva al cuadrado e elevado a ${escribe(k / 2)}` }); }
      throw 0;
    };
    try { const v = ev(e); return isFinite(v) ? { v, P } : null; } catch (x) { return null; }
  };
  // de «e = 1,96·√(…) = 0,041» toma los trozos que son solo números
  const deFormula = t => {
    const r = []; for (const q of String(t).split(/\\q?quad(?![a-zA-Z])/)) q.split(/=|<|>|\\leq?|\\geq?|\\neq?|\\approx|\\to|\\pm/).forEach((s, i, S) => {
      if (!/[+*/^-]|\\cdot|\\frac|\\sqrt|\\binom|\d!/.test(s)) return; const e = lee(s); if (!e || e.op === 'n' || (e.op === '-' && e.a.op === 'n')) return; const c = cuentas(e); if (!c || !c.P.length) return;
      const z = S[i + 1] === undefined ? null : lee(S[i + 1]), w = z && (z.op === 'n' ? z.v : z.op === '-' && z.a.op === 'n' ? -z.a.v : null); c.otro = w !== null && z ? Number(c.v.toPrecision(4)) !== Number(w.toPrecision(4)) && Math.abs(c.v - w) > 6e-4 * Math.abs(w) * .1 : false; r.push(c);
    });
    return r;
  };
  const linea = p => `<li><span class="q">${RA.tex(p.f)}</span>${p.t ? `<small>${p.t}</small>` : ''}</li>`;
  // lo que va debajo de cada fórmula de un resultado
  const bloque = t => {
    const C = deFormula(t), P = []; for (const c of C) for (const p of c.P) if (!P.some(q => q.f === p.f)) P.push(p);
    if (!P.length || P.every(p => p.s && !p.t)) return ''; const h = `<ul>${P.map(linea).join('')}</ul>${C.some(c => c.otro) ? '<p class="nota-m">Aquí se redondea en cada paso, como en papel: la última cifra puede cambiar.</p>' : ''}`;
    return P.length > 9 ? `<details class="amano"><summary>Ver las ${P.length} cuentas a mano</summary>${h}</details>` : `<div class="amano"><b>A mano</b>${h}</div>`;
  };
  // decidir sin sacar la raíz: compara el estadístico al cuadrado con el crítico al cuadrado
  const sinRaiz = ({ d, V, c, L: l, h }) => {
    if (!(V > 0) || !isFinite(d)) return ''; const al = (h === '>' && d <= 0) || (h === '<' && d >= 0);
    if (al) return `<div class="amano"><b>Sin calcular nada</b><p>La muestra apunta al lado contrario de H₁, así que no se puede rechazar H₀.</p></div>`;
    const V2 = Number(V.toPrecision(3)), q = Number((d * d / V).toPrecision(3)), k = Number((c * c).toPrecision(3)); if (Math.abs(q - k) / k < .02) return '';
    return `<div class="amano"><b>Sin sacar la raíz</b><p>Compara cuadrados: ${RA.tex(`${l}^2=\\frac{${LP(fija(d))}^2}{${L(V2)}}=${L(q)}`)} y el crítico al cuadrado, ${RA.tex(`${L(c)}^2=${L(k)}`)}. ${escribe(q)} es ${q > k ? 'mayor: pasa del crítico y se rechaza H₀' : 'menor: no llega al crítico y no se rechaza H₀'}.</p></div>`;
  };
  // división larga: cuántas veces cabe y cuánto sobra, cifra por cifra
  const larga = (a, b) => { let k = 0; while (!entero(a) && k < 6) { a = Number((a * 10).toPrecision(12)); k++; } a = Math.round(a); const D = String(a), R = []; let r = 0, q = '', punto = false; const ent = D.length - k; for (let i = 0; i < D.length + 7; i++) { if (i === ent && !punto) { q = (q || '0') + ','; punto = true; } r = r * 10 + (i < D.length ? +D[i] : 0); const c = Math.floor(r / b); if (c || q) { R.push([r, c, c * b, r - c * b]); q += c; } else if (punto) q += c; r -= c * b; if ((!r && i >= Math.max(D.length, ent) - 1) || q.replace(/^0?,?0*/, '').replace(',', '').length >= 4) break; } return { q: q.replace(/,$/, ''), R }; };
  RA.mano = { lee, cuentas, deFormula, bloque, sinRaiz, larga, H, escribe, fija };

  /* ---------- Mostrar u ocultar ---------- */
  const ver = () => RA.lee ? RA.lee('ra-amano', 1) : 1, dice = () => ver() ? 'Esconder las cuentas a mano' : 'Enseñar las cuentas a mano', aplica = () => { document.documentElement.dataset.amano = ver() ? 'si' : 'no'; for (const b of document.querySelectorAll('[data-vermano]')) b.textContent = dice(); };
  RA.botonMano = () => `<p class="vermano"><button type="button" class="bt mini" data-vermano>${dice()}</button></p>`;
  document.addEventListener('click', e => { if (e.target.closest('[data-vermano]')) { RA.guarda('ra-amano', ver() ? 0 : 1); aplica(); } });
  try { if (JSON.parse(localStorage.getItem('ra-amano')) === 0) document.documentElement.dataset.amano = 'no'; } catch (e) {}

  /* ---------- Entrenador ---------- */
  const az = a => a[Math.floor(Math.random() * a.length)], entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), N = escribe;
  const ZC = { 90: [1.645, .05], 95: [1.96, .025], 98: [2.33, .01], 99: [2.58, .005] }, cerca = (x, v, t = .012) => Math.abs(x - v) <= Math.max(t * Math.abs(v), 5e-7);
  const QUE = [['clientes están satisfechos', 'los satisfechos'], ['fotos se identificaron bien', 'las identificadas'], ['softwares pasaron la prueba', 'los que pasaron'], ['estudiantes usan la biblioteca', 'los que la usan'], ['laptops se repararon en un día', 'las reparadas en un día']];
  const lista = P => `<ul>${P.map(linea).join('')}</ul>`;
  const TIPOS = {
    d: { n: 'Dividir', haz: () => { const n = az([20, 25, 40, 50, 80, 125, 150, 200, 250, 400]), x = entre(Math.ceil(n * .12), Math.floor(n * .9)), [q, s] = az(QUE), pq = Math.random() < .35, p = x / n, v = pq ? 1 - p : p; if (x === n / 2) return TIPOS.d.haz();
      return { p: `De ${n}, ${x} ${q}. ¿Cuánto vale ${pq ? RA.tex('\\hat q') : RA.tex('\\hat p')}?`, v, mal: [[1 - v, pq ? `Ese es p̂, ${s}. q̂ es lo que falta para llegar a 1.` : 'Ese es q̂, los que no cumplen. Piden p̂.'], [v / 10, 'Tienes las cifras, pero la coma está corrida un lugar.'], [v * 10, 'Una proporción no puede pasar de 1: corre la coma.'], [n / x, 'La dividiste al revés: los que cumplen van arriba.']], s: () => lista([H.divi(x, n), ...(pq ? [{ f: `1-${L(fija(p))}=${L(fija(1 - p))}`, t: 'lo que falta para llegar a 1' }] : [])]) + tabLarga(x, n) }; } },
    r: { n: 'Raíces', haz: () => { let x = Math.random() < .7 ? (() => { const p = entre(2, 18) / 20, n = az([20, 25, 30, 40, 50, 80, 100, 150, 200, 400]); return Number((p * (1 - p) / n).toPrecision(3)); })() : az([.0225, .1486, .36, 2.5, 12, 30, 150, 200, 473, .0009, .012, .2275, .0018]); const v = Math.sqrt(x), o = H.raiz(x);
      return { p: `Saca la raíz: ${RA.tex(`\\sqrt{${L(x)}}`)}`, v, tol: .015, mal: [[x, 'Eso es lo que había dentro: falta sacar la raíz.'], [v / 10, 'La coma está corrida. Regrésala solo la mitad de los lugares.'], [v * 10, 'La coma está corrida. Regrésala la mitad de los lugares que la corriste.'], [x / 2, 'La raíz no es la mitad: busca qué número por sí mismo da ' + N(x) + '.'], [Math.sqrt(x * 10), 'Corriste la coma un número impar de lugares. Siempre va de dos en dos.'], [Math.sqrt(x / 10), 'Corriste la coma un número impar de lugares. Siempre va de dos en dos.']], s: () => saltos(o, x) + `<p>${o.t[0].toUpperCase() + o.t.slice(1)}.</p>` }; } },
    e: { n: 'El error', haz: () => { const p = az([.2, .3, .35, .4, .45, .6, .65, .7, .8, .9]), n = az([20, 25, 30, 40, 50, 80, 100, 200, 400]), c = az([90, 95, 98, 99]), [z] = ZC[c], q = Number((1 - p).toFixed(2)), V = p * q / n, v = z * Math.sqrt(V); if (n * Math.min(p, q) < 5) return TIPOS.e.haz(); const K = cuentas(lee(`${z}*\\sqrt{\\frac{${p}*${q}}{${n}}}`));
      return { p: `Intervalo del ${c} % para una proporción, con ${RA.tex(`\\hat p=${L(p)}`)} y ${RA.tex(`n=${n}`)}. ¿Cuánto vale el error máximo, ${RA.tex('E')}?`, v, tol: .015, mal: [...Object.entries(ZC).filter(x => +x[0] !== c).map(([k, [y]]) => [y * Math.sqrt(V), `Usaste ${N(y)}, que es de ${k} %. Para ${c} % va ${N(z)}.`]), [z * V, 'Te faltó sacar la raíz antes de multiplicar por z.'], [Math.sqrt(V), 'Ese es el error estándar. Falta multiplicarlo por z.'], [2 * v, 'Esa es la amplitud: el error es la mitad.'], [z * Math.sqrt(p * q), 'Falta dividir entre n dentro de la raíz.']], s: () => `<p>${RA.tex(`E=${L(z)}\\sqrt{\\frac{${L(p)}\\cdot${L(q)}}{${n}}}`)}, de adentro hacia afuera:</p>` + lista(K.P) }; } },
    t: { n: 'La tabla', haz: () => tablaPide() },
    h: { n: '¿Se rechaza?', haz: () => {
      const k = az(['z', 't', 'x']), al = az([.05, .01]), D = RA.dist;
      if (k === 'x') { const g = entre(9, 25), h = az(['<', '>']), c = D.xt(h === '<' ? 1 - al : al, g), si = Math.random() < .5, x = Number((c * (h === '<' ? (si ? az([.7, .85]) : az([1.2, 1.6])) : (si ? az([1.15, 1.4]) : az([.6, .85])))).toFixed(1)), r = h === '<' ? x < c : x > c; return { p: `${RA.tex(`H_1:\\sigma${h}\\sigma_0`)}, con α = ${N(al)} y ${g} grados de libertad. Te salió ${RA.tex(`\\chi^2=${L(x)}`)} y el valor crítico es ${RA.tex(L(c))}. ¿Se rechaza H₀?`, op: ['Sí, se rechaza', 'No se rechaza'], ok: r ? 0 : 1, s: () => `<p>Con ${RA.tex(`H_1:\\sigma${h}\\sigma_0`)} la zona de rechazo está a la ${h === '<' ? 'izquierda: se rechaza si χ² es <b>menor</b>' : 'derecha: se rechaza si χ² es <b>mayor</b>'} que ${N(c)}. ${N(x)} es ${x < c ? 'menor' : 'mayor'}.</p>` }; }
      const g = entre(6, 28), h = az(['<', '>', '\\ne']), c = k === 'z' ? { .05: h === '\\ne' ? 1.96 : 1.645, .01: h === '\\ne' ? 2.58 : 2.33 }[al] : D.tt(h === '\\ne' ? al / 2 : al, g), u = Math.random(), lado = h === '\\ne' ? (Math.random() < .5 ? 1 : -1) : (h === '>' ? 1 : -1) * (u < .25 ? -1 : 1), x = Number((lado * c * az([.6, .8, 1.15, 1.4])).toFixed(2)), r = h === '>' ? x > c : h === '<' ? x < -c : Math.abs(x) > c;
      return { p: `${RA.tex(`H_1:\\mu${h}\\mu_0`)}, con α = ${N(al)}${k === 't' ? ` y ${g} grados de libertad` : ''}. Te salió ${RA.tex(`${k}=${L(x)}`)} y en la tabla el valor es ${RA.tex(L(c))}. ¿Se rechaza H₀?`, op: ['Sí, se rechaza', 'No se rechaza'], ok: r ? 0 : 1, s: () => `<p>${h === '\\ne' ? `«Diferente» son dos colas: se rechaza si pasa de ${N(c)} o baja de −${N(c)}.` : h === '>' ? `«Mayor» es la cola derecha: se rechaza solo si pasa de ${N(c)}.` : `«Menor» es la cola izquierda, y ahí el crítico es negativo: se rechaza solo si baja de −${N(c)}.`} ${N(x)} ${r ? 'cae en la zona de rechazo' : (h === '>' && x < 0) || (h === '<' && x > 0) ? 'está del lado contrario: ni siquiera hace falta la tabla' : 'no llega'}.</p>` };
    } },
    n: { n: 'Tamaño de muestra', haz: () => { const p = az([.5, .5, .2, .3, .4, .6, .65, .7, .8]), E = az([.02, .03, .04, .05, .1]), c = az([90, 95, 98, 99]), [z, a] = ZC[c], q = Number((1 - p).toFixed(2)), v = z * z * p * q / E / E, n = Math.ceil(v - 1e-9), z3 = Number(RA.dist.zt(a).toFixed(3)), n3 = Math.ceil(z3 * z3 * p * q / E / E - 1e-9), K = cuentas(lee(`\\frac{${z}^2*${Number((p * q).toFixed(4))}}{${E}^2}`));
      return { p: `¿Cuántos casos hacen falta para estimar una proporción con ${c} % de confianza y un error de ${N(E)}? ${p === .5 ? 'No hay datos previos.' : `Se sabe que ${RA.tex(`\\hat p=${L(p)}`)}.`}`, v: n, ent: [Math.min(n, n3), Math.max(n, n3)], mal: [[Math.floor(v), 'Siempre se redondea hacia arriba, aunque el decimal sea pequeño.'], [z * p * q / E / E, 'Falta elevar z al cuadrado.'], [z * z * p * q / E, 'Falta elevar el error al cuadrado.']], s: () => `<p>${p === .5 ? 'Sin datos previos se toma p̂ = 0,5. ' : ''}${RA.tex(`n=\\frac{z^2\\,\\hat p\\,\\hat q}{E^2}`)}, con ${RA.tex(`\\hat p\\,\\hat q=${L(Number((p * q).toFixed(4)))}`)}:</p>` + lista(K.P) + `<p>Se redondea hacia arriba: <b>${n}</b>${n3 !== n ? `. Con z = ${N(z3)} salen ${n3}; las dos valen si escribes qué z usaste` : ''}.</p>` }; } },
  };
  // busca un valor en un pedazo de tabla: hay que escoger distribución, fila y columna
  const tablaPide = () => {
    const D = RA.dist, k = az(['t', 't', 't', 'z', 'x', 'x']), c = az([90, 95, 98, 99]), a = ZC[c][1];
    const T = (col, fil, fn) => `<div class="tabla"><table><tr><th>gl</th>${col.map(x => `<th>${N(x)}</th>`).join('')}</tr>${fil.map(f => `<tr><td><b>${f}</b></td>${col.map(x => `<td>${fn(x, f).toFixed(3).replace('.', ',')}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (k === 'z') { const pr = Math.random() < .5, n = pr ? az([40, 80, 200]) : az([36, 49, 64, 100]), z = ZC[c][0], g = n - 1; return { p: pr ? `Intervalo del ${c} % para una <b>proporción</b>, con ${n} datos. ¿Qué valor va delante de la raíz?` : `Intervalo del ${c} % para una <b>media</b>, con ${n} datos. Solo tienes s. ¿Qué valor va?`, v: z, tol: .004, extra: `<p class="suave">Valores de z con su área a la derecha: 0,10: 1,282. 0,05: 1,645. 0,025: 1,96. 0,01: 2,326. 0,005: 2,576.</p>`, mal: [...Object.entries(ZC).filter(x => +x[0] !== c).map(([q, [y]]) => [y, `Ese es el de ${q} %. Con ${c} % sobra ${100 - c} %, y la mitad es ${N(a)} en cada cola.`]), [1.282, 'Esa es la columna de una sola cola. En un intervalo el sobrante se reparte en dos.'], [D.tt(a, g), pr ? 'Una proporción lleva siempre z, no t.' : `Con ${n} datos, 30 o más, va z.`]], s: () => `<p>${pr ? 'Es una proporción: va siempre z.' : `Es una media con n = ${n}, 30 o más: va z.`} Con ${c} % sobra ${100 - c} %, y en cada cola queda ${N(a)}. El valor es <b>${N(z)}</b>.</p>` }; }
    if (k === 't') { const n = entre(6, 25), una = Math.random() < .4, al = una ? az([.05, .01]) : a, g = n - 1, v = D.tt(al, g), col = [.1, .05, .025, .01, .005], fil = [g - 1, g, g + 1, g + 2]; return { p: una ? `${RA.tex('H_1:\\mu>\\mu_0')} con α = ${N(al)}. La población es normal, solo tienes s y n = ${n}. ¿Cuál es el valor crítico?` : `Intervalo del ${c} % para una media. La población es normal, solo tienes s y n = ${n}. ¿Qué valor va?`, v, tol: .0012, extra: `<p class="suave">Tabla t. Arriba, el área a la derecha:</p>` + T(col, fil, D.tt), mal: [[D.tt(al, n), `Esa es la fila ${n}. La fila son los grados de libertad: n − 1 = ${g}.`], [D.tt(una ? al / 2 : 2 * al, g), una ? 'Esa columna es para dos colas. Con «mayor» va todo α a un lado.' : `En un intervalo el sobrante se reparte en dos colas: la columna es ${N(al)}.`], [D.zt(al), 'Ese es el valor de z. Con pocos datos y solo s va t.'], ...col.filter(x => x !== al).map(x => [D.tt(x, g), `La fila está bien. La columna es ${N(al)}.`])], s: () => `<p>Fila: n − 1 = <b>${g}</b>. Columna: ${una ? `una cola, α = <b>${N(al)}</b>` : `con ${c} % sobra ${100 - c} %, y la mitad es <b>${N(al)}</b>`}. El valor es <b>${v.toFixed(3).replace('.', ',')}</b>.</p>` }; }
    const n = entre(8, 26), g = n - 1, al = az([.05, .01]), izq = Math.random() < .6, col = [.99, .975, .95, .05, .025, .01], v = D.xt(izq ? 1 - al : al, g); return { p: `${RA.tex(`H_1:\\sigma${izq ? '<' : '>'}\\sigma_0`)} con α = ${N(al)} y n = ${n}, población normal. ¿Cuál es el valor crítico?`, v, tol: .0012, extra: `<p class="suave">Tabla χ². Arriba, el área a la derecha:</p>` + T(col, [g - 1, g, g + 1], D.xt), mal: [[D.xt(izq ? al : 1 - al, g), izq ? `Ese deja ${N(al)} a la derecha. Con «menor» la cola es la izquierda: columna ${N(1 - al)}.` : `Con «mayor» la cola es la derecha: columna ${N(al)}.`], [D.xt(izq ? 1 - al : al, n), `Esa es la fila ${n}. Los grados de libertad son n − 1 = ${g}.`], [D.xt(izq ? 1 - al / 2 : al / 2, g), 'Esa columna es para dos colas. Aquí hay una sola.']], s: () => `<p>Es una desviación: va χ². Fila: n − 1 = <b>${g}</b>. ${izq ? `La cola es la izquierda y la tabla da el área a la derecha, así que la columna es 1 − ${N(al)} = <b>${N(1 - al)}</b>` : `La cola es la derecha: columna <b>${N(al)}</b>`}. El valor es <b>${v.toFixed(3).replace('.', ',')}</b>.</p>` };
  };
  const tabLarga = (a, b) => { const g = mcd(a, b), p = a / g, q = b / g, { q: c, R } = larga(p, q); return R.length > 1 && !pot10(q) ? `<details class="larga"><summary>Verla como división larga</summary><p>${RA.tex(`${p}\\div${q}`)}${g > 1 ? ', ya simplificada' : ''}. Cada vez que bajas un cero escribes <b>una sola</b> cifra:</p><div class="tabla"><table><tr><th>tienes</th><th>${q} cabe</th><th>quitas</th><th>sobran</th></tr>${R.map(r => `<tr>${r.map((x, i) => `<td>${i === 1 ? `<b>${x}</b>` : x}</td>`).join('')}</tr>`).join('')}</table></div><p>Las cifras de la segunda columna forman el cociente: <b>${c}</b>.</p></details>` : ''; };
  const saltos = (o, x) => o.k ? `<div class="saltos"><span>${N(x)}<small>corre ${lug(2 * o.k)}</small></span><span>${N(o.y)}<small>saca la raíz</small></span><span>${N(o.r)}<small>regresa ${lug(o.k)}</small></span><span class="fin2">${N(o.v)}</span></div>` : '';
  const lector = s => /\//.test(s) ? NaN : RA.nums.num(String(s).replace(/≈|=/g, ''));

  RA.mano.TIPOS = TIPOS;
  let tipo = '', racha = 0, van = 0, bien = 0, orden = [];
  RA.cuentas = (v, cab, modos) => {
    v.innerHTML = cab('En la prueba no hay calculadora. Haz cada cuenta en papel, escribe lo que te dio y te digo si está bien. Si te equivocas, te digo en qué.') + modos('cuentas') + `<div class="filtros cu-t" role="group" aria-label="Qué practicar"><button type="button" class="todos" data-c="" aria-pressed="${!tipo}">De todo</button>${Object.entries(TIPOS).map(([k, t]) => `<button type="button" class="c4" data-c="${k}" aria-pressed="${tipo === k}">${t.n}</button>`).join('')}</div><div class="hoja c4" id="cuenta"></div><div class="aparte"><section class="hoja c4"><h2>Una raíz, paso a paso</h2><p>Escribe el número y te enseño cómo sale sin calculadora.</p><div class="fila"><label class="uno"><span>√</span><input id="cu-r" inputmode="decimal" autocomplete="off" value="0,011375" aria-label="Número para sacarle la raíz"></label></div><div id="cu-rs" aria-live="polite"></div></section><section class="hoja c4"><h2>Una división, paso a paso</h2><p>Sirve también con decimales.</p><div class="fila"><label class="uno"><input id="cu-a" inputmode="decimal" autocomplete="off" value="13" aria-label="Lo que se reparte"></label><b>entre</b><label class="uno"><input id="cu-b" inputmode="decimal" autocomplete="off" value="20" aria-label="Entre cuánto"></label></div><div id="cu-ds" aria-live="polite"></div></section></div>`;
    const $ = RA.$; $('.cu-t', v).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.c; for (const x of RA.$$('.cu-t button', v)) x.setAttribute('aria-pressed', x === b); otra(); });
    const R = () => { const x = lector($('#cu-r').value), s = $('#cu-rs'); if (!(x > 0) || x > 1e9 || x < 1e-9) { s.innerHTML = '<p class="suave">Escribe un número mayor que 0.</p>'; return; } const o = H.raiz(x); s.innerHTML = o.f ? saltos(o, x) + `<p>${o.t[0].toUpperCase() + o.t.slice(1)}.</p><p class="fin">${RA.tex(`\\sqrt{${L(x)}}=${L(o.v)}`)}. Comprueba: ${N(o.v)} por sí mismo da ${N(fija(o.v * o.v))}.</p>` : '<p class="fin">La raíz de 1 es 1.</p>'; };
    const D = () => { const a = lector($('#cu-a').value), b = lector($('#cu-b').value), s = $('#cu-ds'); if (!(b > 0) || !(a > 0) || a > 1e7 || b > 1e7 || a < 1e-7 || b < 1e-7) { s.innerHTML = '<p class="suave">Escribe dos números mayores que 0.</p>'; return; } const o = H.divi(a, b), k = Math.max(cifras(a)[1], cifras(b)[1]); s.innerHTML = (o.f ? `<div class="amano siempre">${lista([o])}</div>` : '') + tabLarga(Math.round(a * 10 ** k), Math.round(b * 10 ** k)).replace('<details', '<details open') + `<p class="fin">${N(a)} entre ${N(b)} es ${N(o.v)}.</p>`; };
    $('#cu-r').addEventListener('input', R); $('#cu-a').addEventListener('input', D); $('#cu-b').addEventListener('input', D); R(); D(); otra();
  };
  const otra = () => {
    const { $, $$, crea } = RA, c = $('#cuenta'); if (!orden.length) orden = Object.keys(TIPOS).sort(() => Math.random() - .5); const k = tipo || orden.shift(), q = TIPOS[k].haz();
    c.innerHTML = `<div class="marcador"><span>${TIPOS[k].n}</span><span>Seguidas: ${racha}</span>${van ? `<span>${bien} de ${van}</span>` : ''}</div><p class="preg">${RA.gorro(q.p)}</p>${q.extra || ''}${q.op ? `<div class="fila cu-op">${q.op.map((x, i) => `<button type="button" class="bt" data-i="${i}">${x}</button>`).join('')}</div>` : `<form class="fila cu-f"><label class="uno"><input id="cu-x" inputmode="decimal" autocomplete="off" aria-label="Tu resultado" placeholder="tu resultado"></label><button class="bt lleno">Comprobar</button><button type="button" class="bt" data-nose>No sé</button></form>`}<div class="dice" aria-live="polite"></div>`;
    const fin = (ok, dijo) => { van++; if (ok) { bien++; racha++; } else racha = 0; for (const b of $$('.cu-op button,.cu-f button,.cu-f input', c)) b.disabled = true; $('.dice', c).innerHTML = `<p class="${ok ? 'si' : 'no'}"><b>${ok ? 'Bien.' : dijo === null ? 'Se hace así.' : 'No es eso.'}</b>${!ok && dijo ? ' ' + RA.gorro(dijo) : ''}</p><div class="amano siempre"><b>${{ t: 'Cómo se busca', h: 'Por qué' }[k] || 'A mano'}</b>${RA.gorro(q.s())}</div><div class="fila"><button type="button" class="bt lleno" id="cu-sig">Otra</button></div>`; $('#cu-sig').addEventListener('click', () => otra()); $('#cu-sig').focus({ preventScroll: true }); $('.marcador', c).innerHTML = `<span>${TIPOS[k].n}</span><span>Seguidas: ${racha}</span><span>${bien} de ${van}</span>`; };
    if (q.op) $('.cu-op', c).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const ok = +b.dataset.i === q.ok; b.classList.add(ok ? 'bien' : 'mal'); fin(ok, ''); });
    else {
      const f = $('.cu-f', c); $('[data-nose]', f).addEventListener('click', () => fin(false, null));
      f.addEventListener('submit', e => { e.preventDefault(); if ($('#cu-x', f).disabled) return; const t = $('#cu-x', f).value, x = /%\s*$/.test(t) ? lector(t) / 100 : lector(t); if (!isFinite(x) || !t.trim()) { $('.dice', c).innerHTML = '<p>Escribe el resultado con decimales, por ejemplo 0,65.</p>'; return; } const ok = q.ent ? x >= q.ent[0] && x <= q.ent[1] && entero(x) : cerca(x, q.v, q.tol), m = ok ? null : (q.mal || []).find(y => cerca(x, y[0], q.tol && q.tol < .006 ? q.tol : .01)); fin(ok, m ? m[1] : `Da ${N(q.ent ? q.v : fija(q.v))}.`); });
    }
  };
}
