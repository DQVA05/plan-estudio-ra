// Distribución conjunta de dos variables discretas: saca la tabla o la fórmula del enunciado y contesta cada inciso.
//   RA.conjunta.lee(texto)  → { xs, ys, H, S, k, leido, v } o null. H son los valores tal como vienen; H/S son las probabilidades
//   RA.conjunta.contesta(J, inciso) → { pasos, fin } o null
{
  const { num, N, n, P } = RA.nums, FR = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅙': '1/6', '⅛': '1/8' };
  const claro = s => String(s).replace(/[½¼¾⅓⅔⅙⅛]/g, c => FR[c]).replace(/−|–/g, '-').replace(/<=|⩽/g, '≤').replace(/>=|⩾/g, '≥').replace(/!=/g, '≠').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\u00a0/g, ' ');
  const tabla = r => `<table>${r.map((q, i) => `<tr>${q.map(x => i ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</table>`;
  const suma = L => L.reduce((a, b) => a + b, 0), casi = (a, b) => Math.abs(a - b) < 6e-4;

  /* ---------- Expresiones en x, y: «kxy», «(x+y)/30», «|x − y|», «x2 + y2» ---------- */
  const expresion = s => {
    const K = []; let r = s.toLowerCase().trim(), m, cte = false; while (r) { if ((m = r.match(/^\s+/))) { /* nada */ } else if ((m = r.match(/^\d+(?:[.,]\d+)?/))) K.push({ v: num(m[0]) }); else if ((m = r.match(/^([xy])(\d)?(?![a-z])/) || r.match(/^([xy])()(?=[xy])/))) { K.push({ x: m[1] }); if (m[2]) K.push({ o: '^' }, { v: +m[2] }); } else if ((m = r.match(/^[kc](?=[xy(|[\d\s*·×/^)+-]|$)/))) { K.push({ v: 1 }); cte = true; } else if ((m = r.match(/^[-+*·×/^()[\]|]/))) K.push({ o: { '·': '*', '×': '*', '[': '(', ']': ')' }[m[0]] || m[0] }); else return null; r = r.slice(m[0].length); }
    let p = 0, abs = 0; const o = () => (K[p] || {}).o, hay = () => p < K.length;
    const atomo = () => { const q = K[p++]; if (!q) throw 0; if (q.v !== undefined) return () => q.v; if (q.x) return q.x === 'x' ? x => x : (x, y) => y; if (q.o === '-') { const a = potencia(); return (x, y) => -a(x, y); } if (q.o === '(') { const a = mas(); if (o() !== ')') throw 0; p++; return a; } if (q.o === '|') { abs++; const a = mas(); if (o() !== '|') throw 0; p++; abs--; return (x, y) => Math.abs(a(x, y)); } throw 0; };
    const potencia = () => { const a = atomo(); if (o() === '^') { p++; const b = atomo(); return (x, y) => a(x, y) ** b(x, y); } return a; };
    const por = () => { let a = potencia(); while (hay()) { const c = o(), b0 = a; if (c === '*' || c === '/') { p++; const b = potencia(); a = c === '*' ? (x, y) => b0(x, y) * b(x, y) : (x, y) => b0(x, y) / b(x, y); } else if (c === undefined || c === '(' || (c === '|' && !abs)) { const b = potencia(); a = (x, y) => b0(x, y) * b(x, y); } else break; } return a; };
    const mas = () => { let a = por(); while (o() === '+' || o() === '-') { const c = o(), b0 = a; p++; const b = por(); a = c === '+' ? (x, y) => b0(x, y) + b(x, y) : (x, y) => b0(x, y) - b(x, y); } return a; };
    try { const f = mas(); if (hay()) return null; f.cte = cte; return f; } catch (e) { return null; }
  };

  /* ---------- Leer la tabla o la fórmula ---------- */
  const arma = (xs, ys, H, mas) => { const S = suma(H.flat()), J = { xs, ys, H, S, k: !casi(S, 1) && Math.abs(S - 1) > .021, ...mas }; if (!J.k && !casi(S, 1)) J.S = 1; J.f = H.map(r => r.map(z => z / J.S)); J.g = xs.map((_, j) => suma(J.f.map(r => r[j]))); J.h = J.f.map(suma); J.v = { x: xs.map(z => N(z)).join('; '), y: ys.map(z => N(z)).join('; '), m: H.map(r => r.map(z => N(z, 6)).join('; ')).join('\n') }; return J; };
  const deTabla = s => {
    const L = s.replace(/[|]/g, ' ').split('\n').map(l => ({ l, q: (l.match(/-?\d+(?:[.,]\d+)?(?:\s?\/\s?\d+)?/g) || []).map(num), letras: l.replace(/f\s*\(.*?\)/i, '').replace(/[^a-záéíóúñ]/gi, '').length }));
    for (let i = 0; i < L.length; i++) {
      const c = L[i], m = c.q.length; if (m < 2 || c.letras > 24 || c.q.some((z, j) => j && z <= c.q[j - 1])) continue; const F = []; let i2 = i + 1, col = '', fila = '';
      for (; i2 < L.length; i2++) { const { q, letras } = L[i2]; if (!q.length && letras < 3) continue; if (letras > 24 || (q.length !== m + 1 && !(q.length === m + 2 && casi(suma(q.slice(1, -1)), q[m + 1]) && m > 1))) break; if (q.slice(1).some(z => z < 0 || z > 1)) break; if (F.length && q[0] <= F[F.length - 1][0]) break; F.push(q.slice(0, m + 1)); }
      if (F.length < 2) continue; const T = suma(F.flatMap(q => q.slice(1))); if (T < .5 || T > 1.03) continue;
      // «y \ x»: la primera letra es la de las filas. Si no lo dice, x va arriba
      const e = c.l.match(/([xy])\s*[\\/]\s*([xy])/i), sola = l => (l || '').trim().toLowerCase().match(/^(?:valores de )?([xy])$/); if (e) { fila = e[1].toLowerCase(); col = e[2].toLowerCase(); } else { const a = sola((L[i - 1] || {}).l) || c.l.trim().toLowerCase().match(/^([xy])\s/); if (a) col = a[1]; }
      const xs = c.q, ys = F.map(q => q[0]), H = F.map(q => q.slice(1)); if (col === 'y' || fila === 'x') return arma(ys, xs, xs.map((_, j) => H.map(r => r[j])), { tabla: 1 }); return arma(xs, ys, H, { tabla: 1 });
    }
    return null;
  };
  const enteros = s => { const q = (s.match(/-?\d+/g) || []).map(Number); if (/…|\.\.\./.test(s) && q.length > 1) { const a = q[0], b = q[q.length - 1], d = q.length > 2 ? q[1] - q[0] : 1; const r = []; for (let z = a; z <= b && r.length < 13; z += d || 1) r.push(z); return r; } return q; };
  const deFormula = s => {
    const m = s.match(/(?:f|p)\s*\(\s*x\s*[,;]\s*y\s*\)\s*=\s*/i); if (!m) return null; const r = s.slice(m.index + m[0].length), z = r.search(/,?\s*(?:\bpara\b|\bsi\b|\bcon\b|\bdonde\b|\bcuando\b|\ben\b|\bes\b)|[;\n]|,\s*(?=[xy0]\b)|\.\s|\.$/i), e = (z < 0 ? r : r.slice(0, z)).trim(), f = expresion(e), re = z < 0 ? '' : r.slice(z); if (!f) return null;
    const dos = re.match(/\bx\s*(?:,|y|e)\s*y\s*=\s*([-\d,;\s….ye]+)/i); let xs, ys; if (dos) xs = ys = enteros(dos[1]); else { const a = re.match(/\bx\s*=\s*([^]*?)(?=[;,.]?\s*(?:\be\b|\by\b|\bcon\b)?\s*\by\s*=)/i), b = re.match(/\by\s*=\s*([-\d,;\s….]*(?:\s[ye]\s\d+)?)/i); if (!a || !b) return null; xs = enteros(a[1]); ys = enteros(b[1]); }
    if (xs.length < 2 || ys.length < 1 || xs.length * ys.length > 60) return null; const H = ys.map(y => xs.map(x => f(x, y))); if (H.flat().some(q => !isFinite(q) || q < -1e-9)) return null; const J = arma(xs, ys, H, { formula: e, cte: f.cte && (e.match(/[kc]/i) || [''])[0] }); return J.S > 0 ? J : null;
  };
  const lee = s => { s = claro(s); const J = deTabla(s) || deFormula(s); if (!J) return null; J.leido = J.formula ? [['f(x, y)', J.formula], ['x', J.v.x], ['y', J.v.y]] : [['x', J.v.x], ...J.ys.map((y, i) => [`fila y = ${N(y)}`, J.H[i].map(z => N(z)).join('; ')])]; return J; };

  /* ---------- Sucesos: «X=2, Y≥2», «X+Y ≤ 1», «Y=1 | X=2» ---------- */
  const OP = { '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9, '<': (a, b) => a < b - 1e-9, '>': (a, b) => a > b + 1e-9, '=': (a, b) => Math.abs(a - b) < 1e-9, '≠': (a, b) => Math.abs(a - b) > 1e-9 }, TEX = { '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ' };
  const suceso = s => {
    const partes = s.split(/\s*(?:[;∩&]|,(?!\d)|\sy\s(?=\s*[-(|\dxy])(?!\s*[≤≥<>=≠+\-*]))\s*/i).filter(z => z.trim()), T = []; if (!partes.length) return null;
    const F = partes.map(q => { const o = q.match(/[≤≥<>=≠]/g), e = q.split(/[≤≥<>=≠]/); if (!o || e.some(z => !z.trim())) return null; const f = e.map(expresion); if (f.some(z => !z)) return null; T.push(e.map((z, i) => z.trim().toUpperCase().replace(/\s+/g, '').replace(/,/g, '{,}') + (o[i] ? TEX[o[i]] || o[i] : '')).join('')); return (x, y) => o.every((c, i) => OP[c](f[i](x, y), f[i + 1](x, y))); });
    return F.some(f => !f) ? null : { f: (x, y) => F.every(q => q(x, y)), t: T.join(',\\ ') };
  };
  // P(A | B): la barra puede venir como |, / o perderse al copiar
  const pregunta = s => {
    s = s.trim(); let i = s.search(/[|∣]/); if (i < 0) { const m = s.match(/[≤≥<>=≠]\s*-?[\dxy.,]+(?:\/\d+)?\s*(\/)\s*[^≤≥<>=≠]*[≤≥<>=≠]/i) || s.match(/[≤≥<>=≠]\s*-?\d+(?:[.,]\d+)?(\s{1,4})(?=[xy]\s*[≤≥<>=≠])/i); if (m) i = m.index + m[0].indexOf(m[1], 1); }
    if (i < 0) { const A = suceso(s); return A && { A }; } const A = suceso(s.slice(0, i)), B = suceso(s.slice(i + 1)); return A && B ? { A, B } : null;
  };
  const enPalabras = t => { // «probabilidad de que X sea mayor que Y», «si X = 1, ¿cuál es la probabilidad de que Y sea al menos 2?»
    const cam = s => s.replace(/\b(?:sea|es|fuera|valga|vale|tome el valor|tenga el valor)\b/g, ' ').replace(/\b(?:mayor o igual|al menos|por lo menos|como minimo|no menos)(?: (?:que|a|de))?\b/g, '≥').replace(/\b(?:menor o igual|a lo sumo|como maximo|no mas)(?: (?:que|a|de))?\b/g, '≤').replace(/\b(?:mayor|mas)(?: (?:que|de))?\b/g, '>').replace(/\b(?:menor|menos)(?: (?:que|de))?\b/g, '<').replace(/\bigual(?: a)?\b/g, '=').replace(/([≤≥<>=])\s*=/g, '$1').replace(/\b(?:la suma|el valor|de|que|la|el|variable)\b/g, ' ').replace(/([xy])\s+(-?\d)/g, '$1=$2').trim();
    const m = t.match(/probabilidad (?:de )?(?:que )(.+?)(?:\?|\.(?!\d)|$)/); if (!m || !/\b[xy]\b/.test(m[1])) return null; let [a, b] = m[1].split(/\b(?:dado que|dado|sabiendo que|si se sabe que|si)\b/); const an = t.slice(0, m.index).match(/(?:si se sabe que|sabiendo que|dado que|\bsi) (.+?),? ?¿?(?:cual|$)/); if (!b && an && /\b[xy]\b/.test(an[1])) b = an[1]; const A = suceso(cam(a)), B = b && suceso(cam(b)); return A && (!b || B) ? { A, ...(B ? { B } : {}) } : null;
  };

  /* ---------- Contestar ---------- */
  const parentesis = s => { const R = []; for (const m of s.matchAll ? s.matchAll(/\bP\s*\(/gi) : []) { let d = 1, i = m.index + m[0].length; const a = i; while (i < s.length && d) { if (s[i] === '(') d++; if (s[i] === ')') d--; i++; } if (!d) R.push(s.slice(a, i - 1)); } return R; };
  const contesta = (J, crudo) => {
    const s = claro(crudo), t = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), { xs, ys, f, g, h, S } = J, pasos = [], fin = [], frac = J.formula && xs.every(Number.isInteger) && J.H.flat().every(Number.isInteger) && J.k;
    const pr = z => frac ? `\\frac{${n(z * S)}}{${n(S)}}` : n(z), dec = z => frac ? `${pr(z)}=${n(z)}` : n(z), cas = (i, j) => `f(${n(xs[j])},${n(ys[i])})`, celdas = q => { const R = []; ys.forEach((y, i) => xs.forEach((x, j) => { if (q(x, y)) R.push([i, j]); })); return R; }, tot = C => suma(C.map(([i, j]) => f[i][j])), larga = C => C.length > 9 ? `${C.length} casillas` : '';
    const completa = () => tabla([['y \\ x', ...xs.map(x => N(x)), 'h(y)'], ...f.map((r, i) => [`<b>${N(ys[i])}</b>`, ...r.map(z => N(z)), `<b>${N(h[i])}</b>`]), ['g(x)', ...g.map(z => `<b>${N(z)}</b>`), '1']]);
    let tot1 = false; const totales = () => { if (!tot1) { tot1 = true; pasos.push(P('Suma cada columna para g(x) y cada fila para h(y). Son los totales de la tabla:', '', completa())); } };
    const lis = (v, k, L) => L.map((z, i) => `${k}(${N(v[i])}) = ${N(z)}`).join(', ').replace(/, ([^,]*(?:,\d+)?)$/, ' y $1');
    if (J.k && (J.cte ? new RegExp(`(?:valor|halle|determin|encuentr|calcul|obteng)[^.?]{0,40}\\b${J.cte.toLowerCase()}\\b|constante`).test(t) : /constante/.test(t))) { const k = J.cte || 'k'; pasos.push(P(`Todas las casillas tienen que sumar 1. Sin la ${k}, suman ${N(S)}:`, `${k}\\,(${J.H.flat().length > 12 ? '\\dots' : J.H.flat().map(z => n(z)).join('+')})=${n(S)}\\,${k}=1`), P('Despejas:', `${k}=\\frac{1}{${n(S)}}=${n(1 / S)}`)); fin.push(`${k} = 1/${N(S)} = ${N(1 / S)}.`); }
    if (/funcion de (?:probabilidad|distribucion)[^.?]{0,40}(?:valid|verif|compr|cumpl)|(?:verif|compr|demuestr)\w*[^.?]{0,40}(?:es una (?:distribucion|funcion)|suma)/.test(t)) { pasos.push(P('Ninguna casilla es negativa. Súmalas todas:', `\\sum_x\\sum_y f(x,y)=${n(J.k ? S : 1)}`)); fin.push(J.k ? `Suman ${N(S)}, no 1.` : 'Suman 1 y ninguna es negativa: es una distribución de probabilidad.'); }
    const soloX = /marginal(?:es)? (?:de|para) (?:la variable )?x\b(?!\s*(?:e|y|,)\s*(?:de |para )?(?:la )?y\b)/.test(t), soloY = /marginal(?:es)? (?:de|para) (?:la variable )?y\b/.test(t);
    if (/marginal/.test(t)) { totales(); fin.push([soloY && !soloX ? '' : lis(xs, 'g', g) + '.', soloX && !soloY ? '' : lis(ys, 'h', h) + '.'].filter(Boolean).join(' ')); }
    const Q = parentesis(s).map(pregunta).filter(Boolean); if (!Q.length && /probabilidad de que/.test(t)) { const q = enPalabras(t); if (q) Q.push(q); }
    for (const { A, B } of Q) {
      const C = celdas((x, y) => A.f(x, y) && (!B || B.f(x, y))), a = tot(C), suman = L => !L.length ? '0' : larga(L) ? '' : `${L.map(([i, j]) => cas(i, j)).join('+')}=${L.map(([i, j]) => pr(f[i][j])).join('+')}=`;
      if (!B) { pasos.push(P(C.length ? `Suma las casillas que lo cumplen${larga(C) ? ` (son ${C.length})` : ''}:` : 'Ninguna casilla lo cumple:', `P(${A.t})=${C.length > 1 || !C.length ? suman(C) : cas(...C[0]) + '='}${C.length ? dec(a) : ''}`)); fin.push(`La probabilidad es ${N(a)}.`); continue; }
      const D = celdas(B.f), b = tot(D); if (!b) { fin.push('Esa condición tiene probabilidad 0: no se puede calcular.'); continue; } pasos.push(P('Primero, la probabilidad de lo que ya se sabe:', `P(${B.t})=${D.length > 1 ? suman(D) : cas(...D[0]) + '='}${dec(b)}`), P('Después, las casillas que cumplen las dos cosas, divididas entre eso:', `P(${A.t}\\mid ${B.t})=\\frac{${C.length ? larga(C) ? n(a) : C.map(([i, j]) => n(f[i][j])).join('+') : '0'}}{${n(b)}}=${n(a / b)}`)); fin.push(`La probabilidad es ${N(a / b)}.`);
    }
    const cd = !Q.length && (t.match(/condicional (?:de )?([xy])\b[^.?]{0,40}?\b(?:dado|dada|cuando|si|para)\b[^.?]{0,12}?\b([xy])\s*=\s*(-?\d+(?:[.,]\d+)?)/) || t.match(/\b[fgh]\s*\(\s*([xy])\s*[|/∣]\s*()(-?\d+(?:[.,]\d+)?)\s*\)/) || t.match(/\b[fgh]\s*\(\s*([xy])\s*[|/∣]\s*([xy])\s*=\s*(-?\d+(?:[.,]\d+)?)/));
    if (cd) { const enX = cd[1] === 'x', V = enX ? ys : xs, i0 = V.findIndex(z => casi(z, num(cd[3]))); if (i0 >= 0) { const L = enX ? f[i0] : f.map(r => r[i0]), b = enX ? h[i0] : g[i0], W = enX ? xs : ys, o = enX ? 'y' : 'x'; pasos.push(P(`Toma ${enX ? 'la fila' : 'la columna'} ${o} = ${N(V[i0])} y divide cada casilla entre su total, ${N(b)}:`, W.map((z, i) => `f(${n(z)}\\mid ${o}=${n(V[i0])})=\\frac{${n(L[i])}}{${n(b)}}=${n(L[i] / b)}`).join('\\qquad '))); fin.push(`${W.map((z, i) => `f(${N(z)} | ${o} = ${N(V[i0])}) = ${N(L[i] / b)}`).join('; ')}. Suman 1.`); } }
    if (/independ/.test(t)) { totales(); let mal = null; ys.forEach((_, i) => xs.forEach((_, j) => { if (!mal && !casi(f[i][j], g[j] * h[i])) mal = [i, j]; })); if (mal) { const [i, j] = mal; pasos.push(P('Si fueran independientes, cada casilla sería el producto de sus dos totales. Basta con una que falle:', `${cas(i, j)}=${n(f[i][j])}\\qquad g(${n(xs[j])})\\cdot h(${n(ys[i])})=${n(g[j])}\\cdot${n(h[i])}=${n(g[j] * h[i])}`)); fin.push('No son independientes: f(x, y) no es igual a g(x) · h(y).'); } else { pasos.push(P('Cada casilla es el producto de sus dos totales. Hay que comprobarlas todas; por ejemplo:', `${cas(0, 0)}=${n(f[0][0])}=g(${n(xs[0])})\\cdot h(${n(ys[0])})=${n(g[0])}\\cdot${n(h[0])}`)); fin.push('Sí son independientes: f(x, y) = g(x) · h(y) en todas las casillas.'); } }
    const ex = suma(xs.map((x, j) => x * g[j])), ey = suma(ys.map((y, i) => y * h[i])), exy = suma(ys.map((y, i) => suma(xs.map((x, j) => x * y * f[i][j])))), vx = suma(xs.map((x, j) => x * x * g[j])) - ex * ex, vy = suma(ys.map((y, i) => y * y * h[i])) - ey * ey, cv = Math.abs(exy - ex * ey) < 1e-9 ? 0 : exy - ex * ey, par = z => z < 0 ? `(${n(z)})` : n(z);
    const cova = /covarianza/.test(t), corr = /correlacion|\brho\b|ρ/.test(t), esp = /valor(?:es)? esperado|esperanza|\bmedias?\b|promedio|\be\s*\(/.test(t), vari = /(?:^|[^o])varianza|desviacion/.test(t);
    if (cova || corr || esp || vari) {
      const de = (V, L) => V.map((z, i) => `${par(z)}\\cdot${n(L[i])}`).join('+'), sx = /(?:\bde|\be\s*\()\s*x\b/.test(t), sy = /(?:\bde|\be\s*\()\s*y\b|\bx (?:e|y) y\b/.test(t), dos = cova || corr || sx === sy, tx = dos || sx, ty = dos || sy; if (!cova && !corr && !tot1) totales();
      if (tx) pasos.push(P('La media de X, con su marginal:', `\\mu_X=${de(xs, g)}=${n(ex)}`)); if (ty) pasos.push(P('La media de Y, con la suya:', `\\mu_Y=${de(ys, h)}=${n(ey)}`)); if (esp && !cova && !corr && !vari) fin.push([tx ? `E(X) = ${N(ex)}` : '', ty ? `E(Y) = ${N(ey)}` : ''].filter(Boolean).join(' y ') + '.');
      const mxy = celdas((x, y) => x * y !== 0); if (cova || corr || /\be\s*\(\s*xy|producto/.test(t)) { pasos.push(P('La media del producto: cada casilla por su x y por su y. Las que tienen un 0 no aportan.', `E(XY)=${mxy.length && mxy.length < 10 ? mxy.map(([i, j]) => `${par(xs[j])}\\cdot${par(ys[i])}\\cdot${n(f[i][j])}`).join('+') + '=' : ''}${n(exy)}`)); if (!cova && !corr) fin.push(`E(XY) = ${N(exy)}.`); }
      if (cova || corr) pasos.push(P('La covarianza:', `\\sigma_{XY}=E(XY)-\\mu_X\\mu_Y=${n(exy)}-${par(ex)}\\cdot${par(ey)}=${n(cv)}`)); if (cova) fin.push(`La covarianza es ${N(cv)}: ${cv > 0 ? 'positiva, así que cuando una crece la otra tiende a crecer' : cv < 0 ? 'negativa, así que cuando una crece la otra tiende a bajar' : 'no hay relación lineal'}.`);
      if (vari || corr) { if (tx) pasos.push(P('La varianza de X es la media de los cuadrados menos el cuadrado de la media:', `\\sigma_X^2=${n(vx + ex * ex)}-${par(ex)}^2=${n(vx)}`)); if (ty) pasos.push(P('La de Y, igual:', `\\sigma_Y^2=${n(vy + ey * ey)}-${par(ey)}^2=${n(vy)}`)); if (vari && !corr) fin.push([tx ? `Var(X) = ${N(vx)}, σ = ${N(Math.sqrt(vx))}` : '', ty ? `Var(Y) = ${N(vy)}, σ = ${N(Math.sqrt(vy))}` : ''].filter(Boolean).join('. ') + '.'); }
      if (corr && vx > 0 && vy > 0) { const r = cv / Math.sqrt(vx * vy); pasos.push(P('La correlación:', `\\rho=\\frac{\\sigma_{XY}}{\\sigma_X\\,\\sigma_Y}=\\frac{${n(cv)}}{\\sqrt{${n(vx)}\\cdot${n(vy)}}}=${n(r)}`)); fin.push(`La correlación es ${N(r)}.`); }
    }
    return fin.length ? { pasos, fin: fin.join(' ') } : null;
  };
  RA.conjunta = { lee, contesta, expresion, pregunta, claro };
}
