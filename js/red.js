// Red bayesiana: flechas, tablas, conjunta o condicional, manto de Markov e independencia. Todas las variables son de dos valores.
// Las flechas van una por renglón: «E A», «E > A» o «Cáncer de pulmón > Rayos X». Si el nombre tiene varias palabras hace falta el signo.
{
  const { num, N, n, P } = RA.nums, C = RA.CALC, err = m => { throw { msg: m }; };
  const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), SUB = '₀₁₂₃₄₅₆₇₈₉';
  const limpio = s => String(s).replace(/["\\<>&`]/g, '').replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/^[\s:.,;(]+|[\s:.,;)]+$/g, '').replace(/\s+/g, ' ').trim(), clave = s => plano(limpio(s)).replace(/[\s_]+/g, '');
  const une = (L, y = 'y') => L.length > 1 ? L.slice(0, -1).join(', ') + ` ${y === 'y' && /^h?i(?![aeou])/i.test(L[L.length - 1]) ? 'e' : y} ` + L[L.length - 1] : L.join('');
  const tabla = (h, r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(q => `<tr>${q.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  // el nodo P1 vale p1 o ¬p1; el nodo «Tuberculosis» vale tuberculosis o ¬tuberculosis
  const est = (x, v) => (v ? '' : '¬') + x.toLowerCase(), corto = x => x.length < 4, dice = (x, v) => corto(x) ? est(x, v) : v ? 'sí' : 'no';
  const tx = x => { const m = x.match(/^([a-záéíóúñ])_?(\d+)$/i); return m ? `${m[1]}_{${m[2]}}` : /^[a-z]$/i.test(x) ? x : `\\text{${x}}`; }, estT = (x, v) => (v ? '' : '\\neg ') + tx(x.toLowerCase());

  /* ---------- Leer la red ---------- */
  const lee = s => {
    const R = { nodos: [], padres: {}, hijos: {} };
    const pon = k => { k = limpio(k); const v = R.nodos.find(z => clave(z) === clave(k)); if (v) return v; if (R.nodos.length > 11) err('Hasta aquí llego: doce nodos.'); R.nodos.push(k); R.padres[k] = []; R.hijos[k] = []; return k; };
    const flecha = (a, b) => { if (a === b) err(`«${a}» no puede apuntarse a sí mismo.`); if (!R.padres[b].includes(a)) { R.padres[b].push(a); R.hijos[a].push(b); } };
    for (const l of String(s).split(/\n+|;/).map(l => l.trim()).filter(Boolean)) {
      const p = l.split(/\s*(?:[-=—–]*>|→|⟶|⇒|➔)\s*/).map(q => q.split(/\s*,\s*|\s+y\s+/).map(limpio).filter(Boolean));
      if (p.length > 1) { if (p.some((q, i) => !q.length && i < p.length - 1)) err(`En «${l}» falta de quién sale la flecha.`); for (const q of p) q.forEach((k, i) => { q[i] = pon(k); }); for (let i = 1; i < p.length; i++) for (const a of p[i - 1]) for (const b of p[i]) flecha(a, b); continue; }
      const w = l.split(/[\s,]+/).map(limpio).filter(Boolean); if (w.length > 2) err(`En «${l}» no sé cuál es la flecha. Escríbela con el signo, por ejemplo: ${w[0]} > ${w[w.length - 1]}.`); const v = w.map(pon); if (v.length === 2) flecha(v[0], v[1]);
    }
    // de arriba hacia abajo; si no se puede ordenar es que hay un círculo
    const orden = [], listo = x => R.padres[x].every(p => orden.includes(p)); let q; while ((q = R.nodos.find(x => !orden.includes(x) && listo(x)))) orden.push(q);
    if (orden.length < R.nodos.length) err(`Las flechas entre ${une(R.nodos.filter(x => !orden.includes(x)))} dan la vuelta en círculo, y en una red bayesiana eso no puede pasar. Mira hacia dónde apunta cada una.`);
    R.orden = orden; return R;
  };
  const arriba = (R, L) => { const s = new Set(L), p = [...L]; while (p.length) for (const x of R.padres[p.pop()]) if (!s.has(x)) { s.add(x); p.push(x); } return s; }, abajo = (R, x) => { const s = new Set(), p = [x]; while (p.length) for (const h of R.hijos[p.pop()]) if (!s.has(h)) { s.add(h); p.push(h); } return s; };
  // las casillas que lleva la tabla de un nodo: una por cada combinación de sus padres
  const casos = (R, x) => { const p = R.padres[x], L = []; for (let i = 0; i < 2 ** p.length; i++) L.push(p.map((_, j) => !(i >> (p.length - 1 - j) & 1))); return L; };
  const llave = (R, x, c) => `t|${x}|${R.padres[x].map((p, i) => p + (c[i] ? 1 : 0)).join(' ')}`, rotulo = (R, x, c) => `P(${est(x, 1)}${c.length ? ' | ' + R.padres[x].map((p, i) => est(p, c[i])).join(', ') : ''})`;

  // «P(f | i, ¬d)», «P(P3 = ¬p3 / P1 = p1, P2 = p2)», «+c | −b» → [[nodo, vale], …] a cada lado de la barra
  // si la red está con nombres y la pregunta con letras, la letra vale por el único nodo que empieza con ella
  const halla = (R, z) => { const c = clave(z), x = R.nodos.find(q => clave(q) === c); if (x || !/^[a-z]$/.test(c)) return x; const L = R.nodos.filter(q => clave(q)[0] === c); return L.length === 1 ? L[0] : undefined; };
  const consulta = (R, s) => {
    let t = String(s).replace(/−|–/g, '-').trim().replace(/^[Pp]\s*\(/, '('); if (t[0] === '(' && /\)\s*[.?]?\s*$/.test(t)) t = t.slice(1).replace(/\)\s*[.?]?\s*$/, ''); t = t.trim(); if (!t) err('Escribe lo que piden, por ejemplo P(e | a). Antes de la barra va lo que preguntan; después, lo que se sabe.');
    const partes = t.split(/\s*(?:\||\/|\bdado(?: que)?\b)\s*/); if (partes.length > 2) err('Pon una sola barra: antes, lo que piden; después, lo que se sabe.');
    const atomo = a => {
      let v = 1, k = a.trim(); const m = k.match(/^(.+?)\s*=\s*(.+)$/), neg = z => { const q = z.match(/^(?:¬|~|!|-|no\s+)\s*(?=.)/i); return q ? [0, z.slice(q[0].length)] : [1, z.replace(/^\+\s*/, '')]; };
      const nodo = z => halla(R, z); let x;
      if (m) { x = nodo(m[1]); const [w, r] = neg(m[2]); if (x && nodo(r) === x) v = w; else if (/^(?:1|si|v|verdadero|true|\+)$/.test(plano(r).trim()) && w) v = 1; else if (/^(?:0|no|falso|false|-)$/.test(plano(m[2]).trim())) v = 0; else if (x) err(`En «${k}» no sé si es que sí o que no. Escribe ${est(x, 1)} o ${est(x, 0)}.`); } else { x = nodo(k); if (!x) { const [w, r] = neg(k); v = w; x = nodo(r); } }
      if (!x) err(`«${m ? m[1] : k}» no está en tu red. Los nodos son ${une(R.nodos)}.`); return [x, v];
    };
    const [Q, E] = [0, 1].map(i => (partes[i] || '').split(/\s*(?:,|;|∧|&|\^|\s+y\s+)\s*/).filter(z => z.trim()).map(atomo)); if (!Q.length) err('Falta lo que piden, antes de la barra.');
    const vistos = [...Q, ...E].map(z => z[0]), doble = vistos.find((x, i) => vistos.indexOf(x) !== i); if (doble) err(`${doble} sale dos veces en lo que piden.`); return { Q, E };
  };
  const escribe = (Q, E) => `P(${Q.map(z => est(...z)).join(', ')}${E.length ? ' | ' + E.map(z => est(...z)).join(', ') : ''})`, escribeT = (Q, E) => `P(${Q.map(z => estT(...z)).join(',\\,')}${E.length ? '\\mid ' + E.map(z => estT(...z)).join(',\\,') : ''})`;

  /* ---------- Dibujar ---------- */
  // cada nodo debajo de sus padres. pinta[x] = [clase, rótulo]: q lo que piden, e lo que se sabe, o oculto, n nuevo, f no cuenta
  const dibuja = (R, pinta, que) => {
    const nivel = {}; for (const x of R.orden) nivel[x] = R.padres[x].length ? Math.max(...R.padres[x].map(p => nivel[p])) + 1 : 0; for (const x of R.orden) if (!R.padres[x].length && R.hijos[x].length) nivel[x] = Math.min(...R.hijos[x].map(h => nivel[h])) - 1;
    const texto = {}, ancho = {}; for (const x of R.nodos) { const t = (pinta[x] || [])[1]; texto[x] = t ? [x, t] : [x]; ancho[x] = Math.max(48, Math.max(...texto[x].map(z => z.length)) * 7.6 + 22); }
    const F = []; for (const x of R.orden) (F[nivel[x]] = F[nivel[x]] || []).push(x); const G = 26, X = {}, largo = L => L.reduce((s, x) => s + ancho[x], 0) + G * (L.length - 1), W = Math.max(460, ...F.map(L => largo(L) + 24));
    for (const L of F) { const hueco = (W - L.reduce((s, x) => s + ancho[x], 0)) / (L.length + 1); let a = 0; for (const x of L) { a += hueco; X[x] = a + ancho[x] / 2; a += ancho[x]; } }
    const coloca = (L, D) => {
      const S = [...L].sort((a, b) => D[a] - D[b] || X[a] - X[b]), B = []; let o = 0; // B: grupos pegados, cada uno en el medio de lo que piden los suyos
      S.forEach((x, i) => { if (i) o += ancho[S[i - 1]] / 2 + G + ancho[x] / 2; B.push({ s: D[x] - o, n: 1, L: [[x, o]] }); while (B.length > 1 && B[B.length - 2].s / B[B.length - 2].n > B[B.length - 1].s / B[B.length - 1].n) { const q = B.pop(), p = B[B.length - 1]; p.s += q.s; p.n += q.n; p.L.push(...q.L); } });
      for (const b of B) for (const [x, q] of b.L) X[x] = b.s / b.n + q; const izq = Math.min(...S.map(x => X[x] - ancho[x] / 2)), der = Math.max(...S.map(x => X[x] + ancho[x] / 2)), corre = izq < 12 ? 12 - izq : der > W - 12 ? W - 12 - der : 0; for (const x of S) X[x] += corre;
    };
    const media = L => L.reduce((s, x) => s + X[x], 0) / L.length; for (let i = 0; i < 8; i++) for (const L of i % 2 ? [...F].reverse() : F) { const D = {}; for (const x of L) { const v = i % 2 ? R.hijos[x] : R.padres[x]; D[x] = v.length ? media(v) : X[x]; } coloca(L, D); }
    { const izq = Math.min(...R.nodos.map(x => X[x] - ancho[x] / 2)), der = Math.max(...R.nodos.map(x => X[x] + ancho[x] / 2)); for (const x of R.nodos) X[x] += (W - izq - der) / 2; }
    const dos = R.nodos.some(x => texto[x].length > 1), H = dos ? 46 : 34, Y = x => 12 + H / 2 + nivel[x] * (H + 36), alto = 24 + H + (F.length - 1) * (H + 36);
    const borde = (x, dx, dy) => { const k = Math.min(ancho[x] / 2 / Math.max(Math.abs(dx), 1e-9), H / 2 / Math.max(Math.abs(dy), 1e-9)); return [X[x] + dx * k, Y(x) + dy * k]; };
    const fino = (a, b) => [a, b].some(x => (pinta[x] || [])[0] === 'f'), flecha = (a, b) => {
      let dx = X[b] - X[a], dy = Y(b) - Y(a), c = null; // si la recta pisa otro nodo, se dobla
      for (const x of R.nodos) if (x !== a && x !== b && nivel[x] > nivel[a] && nivel[x] < nivel[b]) { const px = X[a] + dx * (Y(x) - Y(a)) / dy; if (Math.abs(px - X[x]) < ancho[x] / 2 + 10) { const lado = px >= X[x] ? 1 : -1; c = [X[x] + lado * (ancho[x] + 44), (Y(a) + Y(b)) / 2]; } }
      const p = c ? borde(a, c[0] - X[a], c[1] - Y(a)) : borde(a, dx, dy), q = c ? borde(b, c[0] - X[b], c[1] - Y(b)) : borde(b, -dx, -dy), z = c ? [q[0] - c[0], q[1] - c[1]] : [dx, dy], l = Math.hypot(...z), u = z.map(v => v / l), base = [q[0] - u[0] * 9, q[1] - u[1] * 9], f = v => v.toFixed(1), nueva = que && que[0] === a && que[1] === b, k = nueva ? 'var(--rojo)' : 'var(--tinta)';
      return `<g opacity="${fino(a, b) ? .38 : 1}"><path d="M${f(p[0])} ${f(p[1])}${c ? `Q${f(c[0])} ${f(c[1])} ` : 'L'}${f(base[0])} ${f(base[1])}" fill="none" stroke="${k}" stroke-width="${nueva ? 2.6 : 1.8}"/><path d="M${f(q[0])} ${f(q[1])}L${f(base[0] - u[1] * 5)} ${f(base[1] + u[0] * 5)}L${f(base[0] + u[1] * 5)} ${f(base[1] - u[0] * 5)}Z" fill="${k}"/></g>`;
    };
    const caja = x => {
      const [k = '', t] = pinta[x] || [], w = ancho[x], st = { q: 'fill="var(--c)" stroke="var(--tinta)" stroke-width="2.4"', e: 'fill="var(--sombra2)" stroke="var(--azul)" stroke-width="3"', o: 'fill="var(--hoja)" stroke="var(--tinta)" stroke-width="1.8" stroke-dasharray="5 4"', n: 'fill="var(--hoja)" stroke="var(--rojo)" stroke-width="2.6"', r: 'fill="var(--c)" fill-opacity=".45" stroke="var(--tinta)" stroke-width="1.8"' }[k] || 'fill="var(--hoja)" stroke="var(--tinta)" stroke-width="1.8"';
      const tinta = k === 'q' ? '#141d33' : 'var(--tinta)', llano = ';stroke:none'; return `<g opacity="${k === 'f' ? .42 : 1}"><rect x="${(X[x] - w / 2).toFixed(1)}" y="${(Y(x) - H / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${H}" rx="12" ${st}/><text x="${X[x].toFixed(1)}" y="${(Y(x) + (t ? -4 : 4.6)).toFixed(1)}" text-anchor="middle" style="fill:${tinta}${llano}">${RA.esc ? RA.esc(x) : x}</text>${t ? `<text x="${X[x].toFixed(1)}" y="${(Y(x) + 14).toFixed(1)}" text-anchor="middle" style="fill:${k === 'e' ? 'var(--azul)' : tinta}${llano};font-size:12.5px">${t}</text>` : ''}</g>`;
    };
    return `<svg class="curva red" viewBox="0 0 ${W.toFixed(0)} ${alto}" role="img" aria-label="Red: ${R.nodos.flatMap(a => R.hijos[a].map(b => `${a} apunta a ${b}`)).join(', ') || R.nodos.join(', ')}">${R.nodos.flatMap(a => R.hijos[a].map(b => flecha(a, b))).join('')}${R.nodos.map(caja).join('')}</svg>`;
  };
  const leyenda = L => `<p class="leyenda">${L.map(([k, t]) => `<span><i class="l${k}"></i>${t}</span>`).join('')}</p>`;
  // una rama por cada caso de lo que no se sabe, con el número de la tabla encima
  const arbol = (V, H, sirve) => {
    const W = 470, dx = (W - 96) / V.length, f = z => z.toFixed(1), y = i => 38 + i * 28, atras = [], delante = [];
    const rama = (i, j, k, yp) => {
      const x0 = 8 + dx * k; if (k === V.length) { delante.push(`<text x="${f(x0 + 4)}" y="${f(yp + 4.5)}" style="font-weight:700${sirve(H[i]) ? '' : ';fill:var(--suave)'}">= ${N(H[i].p, 6)}</text>`); return; }
      const g = []; for (let q = i; q < j; q++) { const v = H[q].a[V[k]]; if (g.length && g[g.length - 1].v === v) g[g.length - 1].j = q + 1; else g.push({ v, i: q, j: q + 1 }); }
      for (const s of g) {
        const yy = (y(s.i) + y(s.j - 1)) / 2, fin = x0 + dx - 30, on = H.slice(s.i, s.j).some(sirve); atras[on ? 'push' : 'unshift'](`<path d="M${f(x0)} ${f(yp)}${yy === yp ? '' : `L${f(x0 + 11)} ${f(yy)}`}H${f(fin)}" fill="none" stroke="${on ? 'var(--tinta)' : 'var(--linea)'}" stroke-width="${on ? 2.2 : 1.8}" stroke-linejoin="round"/>`);
        delante.push(`<text x="${f((x0 + 11 + fin) / 2)}" y="${f(yy - 5)}" text-anchor="middle" style="font-weight:500;font-size:11.5px">${N(H[s.i].f[V[k]], 4)}</text><text x="${f(fin + 3)}" y="${f(yy + 4.5)}" style="fill:var(--azul)">${dice(V[k], s.v)}</text>`); rama(s.i, s.j, k + 1, yy);
      }
    };
    rama(0, H.length, 0, (y(0) + y(H.length - 1)) / 2); return `<svg class="curva" viewBox="0 0 ${W} ${y(H.length - 1) + 16}" role="img" aria-label="Árbol con ${H.length} ramas">${V.map((x, k) => `<text x="${f(8 + dx * k + dx - 27)}" y="13" style="font-weight:800">${x.length > 8 ? x.slice(0, 7) + '…' : x}</text>`).join('')}${atras.join('')}${delante.join('')}</svg>`;
  };

  /* ---------- Probabilidad ---------- */
  const proba = (R, v) => {
    const { Q, E } = consulta(R, v.c), dato = Object.fromEntries([...Q, ...E]), usa = arriba(R, Object.keys(dato)), V = [], lista = x => R.padres[x].every(p => V.includes(p)), sobra = R.orden.filter(x => !usa.has(x)), sabe = E.map(z => z[0]), pide = Q.map(z => z[0]), hoy = R.orden.filter(x => usa.has(x) && !(x in dato)), pasos = []; while (V.length < usa.size) { const L = R.orden.filter(x => usa.has(x) && !V.includes(x) && lista(x)); V.push(L.find(x => pide.includes(x)) || L.find(x => sabe.includes(x)) || L[0]); }
    const casilla = (x, a) => { const c = R.padres[x].map(p => !!a[p]), s = String(v[llave(R, x, c)] === undefined ? '' : v[llave(R, x, c)]).trim(); if (!s) err(`Falta ${rotulo(R, x, c)}: está en la tabla de ${x}.`); let p = num(s); if (/%/.test(s)) p /= 100; if (isNaN(p)) err(`En ${rotulo(R, x, c)} hay algo que no es un número.`); if (p < 0 || p > 1) err(`${rotulo(R, x, c)} tiene que estar entre 0 y 1. Si es un porcentaje, ponle el signo %.`); return p; };
    const factor = (x, a) => { const p = casilla(x, a); return a[x] ? p : 1 - p; }, sinP = x => `P(${tx(x)}${R.padres[x].length ? '\\mid ' + R.padres[x].map(tx).join(',') : ''})`, conP = (x, a) => `P(${estT(x, a[x])}${R.padres[x].length ? '\\mid ' + R.padres[x].map(p => estT(p, a[p])).join(',\\,') : ''})`;
    const pinta = L => { const p = {}; for (const x of R.nodos) p[x] = pide.includes(x) ? ['q', dice(x, dato[x])] : sabe.includes(x) ? ['e', dice(x, dato[x])] : L.includes(x) ? ['o'] : ['f']; return p; }, listas = L => leyenda([['q', 'lo que piden'], ...(E.length ? [['e', 'lo que se sabe']] : []), ...(L.length ? [['o', 'oculto: nadie lo nombra']] : [])]);
    const fuera = L => L.length ? ` ${une(L)} no ${L.length > 1 ? 'entran' : 'entra'}: ${L.length > 1 ? 'están' : 'está'} más abajo y nadie ${L.length > 1 ? 'los' : 'lo'} nombra, así que sus casos suman 1.` : '';
    // se conocen todos los padres y ningún efecto: basta la tabla del nodo
    if (E.length && Q.length === 1) {
      const x = Q[0][0], p = R.padres[x], des = abajo(R, x); if (p.every(z => sabe.includes(z)) && !sabe.some(z => des.has(z))) {
        const otros = sabe.filter(z => !p.includes(z)), k = casilla(x, dato), g = dato[x] ? k : 1 - k; pasos.push(P('Marca en la red lo que piden y lo que se sabe.', '', dibuja(R, pinta([])) + listas([])));
        pasos.push(P(p.length ? `Conoces ${p.length > 1 ? 'a todos los padres' : 'al padre'} de ${x}: ${une(p)}. Con eso basta la tabla de ${x}.${otros.length ? ` ${une(otros)} ya no ${otros.length > 1 ? 'importan' : 'importa'}: ${x} no depende de ${otros.length > 1 ? 'ellos' : une(otros)} cuando se ${p.length > 1 ? 'conocen sus padres' : 'conoce su padre'}.` : ''}` : `${x} no tiene padres y ${une(otros)} no ${otros.length > 1 ? 'son efectos suyos' : 'es efecto suyo'}: saberlo no cambia nada.`, `${escribeT(Q, E)}=${conP(x, dato)}=${dato[x] ? '' : `1-${n(k)}=`}${n(g)}`)); return { pasos, fin: `${escribe(Q, E)} = ${N(g)}.`, x: g };
      }
    }
    // todas las combinaciones de lo que no está fijo. En la condicional también varía lo que piden, para tener el total
    const varia = V.filter(x => E.length ? !sabe.includes(x) : hoy.includes(x)), orden = [...varia].sort((a, b) => (pide.includes(b) - pide.includes(a)) || V.indexOf(a) - V.indexOf(b)), H = [];
    for (let i = 0; i < 2 ** orden.length; i++) { const a = {}; for (const x of V) a[x] = !!dato[x]; orden.forEach((x, j) => { a[x] = pide.includes(x) ? !!dato[x] !== !!(i >> (orden.length - 1 - j) & 1) : !(i >> (orden.length - 1 - j) & 1); }); const f = {}; let p = 1; for (const x of V) p *= f[x] = factor(x, a); H.push({ a, f, p }); }
    const sirve = h => Q.every(([x, z]) => h.a[x] === !!z), con = H.filter(h => h.p > 0), ceros = H.length - con.length, sum = L => L.reduce((s, h) => s + h.p, 0), arr = sum(H.filter(sirve)), tot = sum(H), formula = `P(${V.map(tx).join(',')})=${V.map(sinP).join('\\,')}`;
    pasos.push(P(`Marca en la red lo que piden y lo que se sabe.${hoy.length ? ` ${une(hoy)} ${hoy.length > 1 ? 'quedan ocultos' : 'queda oculto'}: hay que sumar sus casos.` : ''}${fuera(sobra)}`, '', dibuja(R, pinta(hoy)) + listas(hoy)));
    if (!E.length && !hoy.length) { const g = H[0]; pasos.push(P(V.length > 1 ? 'Multiplica siguiendo las flechas, cada nodo con la fila de sus padres:' : 'Lee la tabla:', `${escribeT(Q, E)}=${V.map(x => conP(x, g.a)).join('\\,')}=${V.length > 1 ? V.map(x => n(g.f[x])).join('\\cdot ') + '=' : dato[V[0]] ? '' : `1-${n(1 - g.p)}=`}${n(g.p, 6)}`)); return { pasos, fin: `${escribe(Q, E)} = ${N(g.p)}.`, x: g.p }; }
    if (E.length) pasos.push(P('Escríbelo como cociente: arriba lo que piden junto con lo que se sabe; abajo, todo lo que se sabe.', `${escribeT(Q, E)}=\\frac{${escribeT([...Q, ...E], [])}}{${escribeT(E, [])}}`));
    pasos.push(P('Para cada caso multiplica siguiendo las flechas, cada nodo con sus padres:', formula)); if (tot === 0) err('Con esas tablas, lo que se sabe tiene probabilidad 0. Revisa los números.');
    const ver = con.length <= 32, filas = L => L.map(h => [...orden.map(x => dice(x, h.a[x])), V.map(x => N(h.f[x])).join(' · '), `<b>${N(h.p, 6)}</b>`]), cab = [...orden, 'producto', '='], suma = (t, z) => [`<b>${t}</b>`, ...orden.slice(1).map(() => ''), '', `<b>${N(z, 6)}</b>`], si = con.filter(sirve), no = con.filter(h => !sirve(h)), nq = Q.map(z => est(...z)).join(', ');
    if (con.length > 1 && con.length <= 8 && V.length < 7) pasos.push(P(`Dibuja una rama por cada caso${E.length ? `. Las que resaltan llevan ${nq}` : ''}:`, '', arbol(V, ordena(con, V), sirve)));
    if (ver) pasos.push(P(`Multiplica cada rama${E.length ? ' y suma por separado las que piden y las otras' : ''}.${ceros ? ` ${ceros === 1 ? 'Hay una que da 0 y no la escribo' : `Hay ${ceros} que dan 0 y no las escribo`}.` : ''}`, '', tabla(cab, E.length ? [...filas(si), suma(`con ${nq}`, arr), ...filas(no), suma('las otras', tot - arr)] : [...filas(si), suma('suma', arr)]))); else pasos.push(P(`Son ${con.length} casos, demasiados para escribirlos aquí. ${E.length ? `Los que llevan ${nq} suman ${N(arr, 6)} y las otras ${N(tot - arr, 6)}.` : `Suman ${N(arr, 6)}.`}`));
    if (!E.length) return { pasos, fin: `${escribe(Q, E)} = ${N(arr)}.`, x: arr }; const g = arr / tot; pasos.push(P('Divide lo que piden entre el total:', `${escribeT(Q, E)}=\\frac{${n(arr, 6)}}{${n(arr, 6)}+${n(tot - arr, 6)}}=\\frac{${n(arr, 6)}}{${n(tot, 6)}}=${n(g)}`));
    return { pasos, fin: `${escribe(Q, E)} = ${N(g)}.${Q.length === 1 ? ` Lo contrario, ${escribe([[Q[0][0], !Q[0][1]]], E)}, es ${N(1 - g)}.` : ''}`, x: g };
  };
  // las ramas en el orden en que se dibujan: primero la primera variable, y «sí» antes que «no»
  const ordena = (H, V) => [...H].sort((a, b) => { for (const x of V) if (a.a[x] !== b.a[x]) return a.a[x] ? -1 : 1; return 0; });

  /* ---------- Manto de Markov ---------- */
  const mantoDe = (R, x) => { const p = R.padres[x], h = R.hijos[x], o = [...new Set(h.flatMap(z => R.padres[z]))].filter(z => z !== x && !p.includes(z) && !h.includes(z)); return { p, h, o, todo: R.nodos.filter(z => p.includes(z) || h.includes(z) || o.includes(z)) }; };
  const manto = (R, v) => {
    const s = limpio(v.m); if (!s) err('Escribe de qué nodo es el manto.'); const x = halla(R, s); if (!x) err(`«${s}» no está en tu red. Los nodos son ${une(R.nodos)}.`);
    const papeles = (R, x, nuevo) => { const M = mantoDe(R, x), p = {}; for (const z of R.nodos) p[z] = z === x ? ['q', 'el tuyo'] : [z === nuevo ? 'n' : M.todo.includes(z) ? 'r' : 'f', M.p.includes(z) ? 'padre' : M.h.includes(z) ? 'hijo' : M.o.includes(z) ? 'otro padre' : z === nuevo ? 'nuevo' : '']; return p; }, llaves = L => L.length ? `{${L.join(', ')}}` : 'vacío';
    const M = mantoDe(R, x), pasos = [P(`Mira las flechas de ${x}: los que le apuntan son sus padres, a los que apunta son sus hijos, y luego los otros padres de esos hijos.`, '', dibuja(R, papeles(R, x))), P(`Padres: ${une(M.p) || 'ninguno'}. Hijos: ${une(M.h) || 'ninguno'}. Otros padres de sus hijos: ${une(M.o) || 'ninguno'}.`)];
    const resto = R.nodos.filter(z => z !== x && !M.todo.includes(z)); if (resto.length) pasos.push(P(`Qué significa: si se ${M.todo.length > 1 ? 'conocen esos nodos' : M.todo.length ? 'conoce ese nodo' : 'mira la red'}, ${une(resto)} ya no ${resto.length > 1 ? 'dicen' : 'dice'} nada nuevo sobre ${x}.`)); let fin = `Manto de Markov de ${x}: ${llaves(M.todo)}.`;
    if (String(v.n || '').trim()) {
      const R2 = lee(v.f + '\n' + v.n), nuevos = R2.nodos.filter(z => !R.nodos.includes(z)), M2 = mantoDe(R2, x), a = R2.nodos.flatMap(p => R2.hijos[p].map(h => [p, h])).find(([p, h]) => !R.nodos.includes(p) || !R.nodos.includes(h) || !R.padres[h].includes(p)); if (!a) err('Esa flecha ya estaba en la red.'); if (nuevos.length > 1) err(`En la flecha nueva, uno de los dos tiene que estar ya en la red. Los nodos son ${une(R.nodos)}.`); const igual = M2.todo.length === M.todo.length && M2.todo.every(z => M.todo.includes(z)), z = nuevos[0] || a[0];
      const papel = M2.p.includes(z) ? `es padre de ${x}` : M2.h.includes(z) ? `es hijo de ${x}` : M2.o.includes(z) ? `es otro padre de ${une(M2.h.filter(h => R2.padres[h].includes(z)))}, que es hijo de ${x}` : `no es padre ni hijo de ${x}, ni otro padre de sus hijos`;
      pasos.push(P(`Ahora con la flecha nueva, ${a[0]} a ${a[1]}. ${z} ${papel}.`, '', dibuja(R2, papeles(R2, x, nuevos[0]), a))); fin += igual ? ` Con ${z} no cambia.` : ` Con ${z} sí cambia: queda ${llaves(M2.todo)}.`;
    } else { const no = R.nodos.filter(z => z !== x && !M.h.includes(z)); pasos.push(P(`¿Y una variable nueva? Entra en el manto si apunta a ${x}${M.h.length ? `, si apunta a ${une(M.h, 'o')}` : ''} o si ${x} le apunta a ella. En los demás sitios no lo cambia: como hija de ${une(R.nodos.filter(z => z !== x), 'o') || 'otro nodo'}${no.length ? `, o como causa de ${une(no, 'o')}` : ''}.`)); }
    return { pasos, fin, manto: M.todo };
  };

  /* ---------- Independencia ---------- */
  // los caminos entre dos nodos y qué los corta. Conocer el del medio corta la cadena y la causa común; en el efecto común pasa al revés
  const caminos = (R, a, b, S) => {
    const L = [], ve = (p, us) => { const x = p[p.length - 1]; if (x === b) { L.push(p); return; } if (L.length > 11) return; for (const z of [...R.padres[x], ...R.hijos[x]]) if (!us.has(z)) ve([...p, z], new Set([...us, z])); }; ve([a], new Set([a]));
    return L.map(p => ({ p, m: p.slice(1, -1).map((x, i) => { const ef = R.padres[x].includes(p[i]) && R.padres[x].includes(p[i + 2]), causa = R.hijos[x].includes(p[i]) && R.hijos[x].includes(p[i + 2]), des = [...abajo(R, x)].filter(z => S.includes(z)), sab = S.includes(x); return { x, ef, causa, sab, des, corta: ef ? !sab && !des.length : sab }; }) }));
  };
  const libres = (R, a, b, S) => caminos(R, a, b, S).every(c => c.m.some(q => q.corta)), pinCam = (R, p) => p.map((x, i) => i ? `${R.hijos[p[i - 1]].includes(x) ? '→' : '←'} ${x}` : x).join(' ');
  const indep = (R, v) => {
    const busca = s => { const x = halla(R, s); if (!x) err(`«${limpio(s)}» no está en tu red. Los nodos son ${une(R.nodos)}.`); return x; }, corta = s => { s = String(s || '').trim(); const L = s.split(/\s*(?:,|;|\s+[ye]\s+)\s*/).filter(Boolean); return L.length > 1 || R.nodos.some(z => clave(z) === clave(s)) ? L : s.split(/\s+/).filter(Boolean); };
    let D = [...new Set(corta(v.u).map(busca))], S = [...new Set(corta(v.s).map(z => busca(z.replace(/^(?:¬|~|\+|-|−)/, ''))))]; if (D.length < 2) err('Escribe los dos nodos, por ejemplo «E y D».');
    if (D.length === 3) { const med = D.find((x, i) => { const [a, b] = D.filter((_, j) => j !== i), v = [...R.padres[x], ...R.hijos[x]]; return v.includes(a) && v.includes(b); }) || D[1]; if (!S.length) S = [med]; D = D.filter(x => x !== med); } if (D.length > 2) err('De dos en dos: escribe solo dos nodos.');
    const [a, b] = D; S = S.filter(x => x !== a && x !== b); const pegados = R.padres[a].includes(b) || R.padres[b].includes(a), pasos = [], pinta = S => { const p = {}; for (const x of R.nodos) p[x] = x === a || x === b ? ['q'] : S.includes(x) ? ['e'] : ['']; return p; };
    if (pegados) return { pasos: [P('Marca los dos nodos en la red.', '', dibuja(R, pinta([])))], fin: `${une([a, b])} están unidos por una flecha: son dependientes, y ningún otro nodo los separa.`, libre: false };
    const explica = S => { const L = caminos(R, a, b, S); if (!L.length) return 'No hay ningún camino que los una.'; return L.map(c => { const q = c.m.find(m => m.corta); return `${pinCam(R, c.p)}: ${q ? q.ef ? `${q.x} es un efecto común y no se conoce, así que está cortado.` : `${q.x} está en medio${q.causa ? ', es causa común' : ''} y se conoce, así que está cortado.` : c.m.filter(m => m.ef).length ? `queda abierto, porque se conoce ${une(c.m.filter(m => m.ef).map(m => m.sab ? m.x : `${une(m.des)}, que es efecto de ${m.x}`))}.` : `queda abierto, porque no se conoce ${une(c.m.map(m => m.x), 'ni')}.`}`; }).join('<br>'); };
    const tipo = S => { const m = caminos(R, a, b, S).flatMap(c => c.m.filter(q => q.corta && !q.ef)); return !S.length ? 'a priori' : m.length && m.every(q => q.causa) ? 'condicional' : m.length && m.every(q => !q.causa) ? 'entre padres e hijos' : 'condicional'; };
    const f = S => { const q = tipo(S), A = tx(a.toLowerCase()), B = tx(b.toLowerCase()), Z = S.map(x => tx(x.toLowerCase())).join(',\\,'), ab = abajo(R, a).has(b) ? [A, B] : [B, A]; return !S.length ? `P(${A},\\,${B})=P(${A})\\,P(${B})` : q === 'entre padres e hijos' ? `P(${ab[1]}\\mid ${Z},\\,${ab[0]})=P(${ab[1]}\\mid ${Z})` : `P(${A},\\,${B}\\mid ${Z})=P(${A}\\mid ${Z})\\,P(${B}\\mid ${Z})`; };
    const l0 = libres(R, a, b, []), l1 = S.length ? libres(R, a, b, S) : l0; pasos.push(P(`Marca los dos nodos y sigue los caminos que los unen, sin mirar hacia dónde van las flechas. ${S.length ? 'Primero, sin conocer nada:' : ''}`, '', dibuja(R, pinta([])))); pasos.push(P(explica([]), l0 ? f([]) : ''));
    if (S.length) pasos.push(P(`Ahora, conociendo ${une(S)}:`, '', dibuja(R, pinta(S)) + leyenda([['q', 'los dos nodos'], ['e', 'lo que se conoce']])), P(explica(S), l1 ? f(S) : '')); let fin;
    if (S.length) fin = l0 && l1 ? `${une([a, b])} son independientes a priori, y lo siguen siendo cuando se conoce ${une(S)}.` : l0 ? `${une([a, b])} son independientes a priori. Cuando se conoce ${une(S)} dejan de serlo.` : l1 ? `Independencia ${tipo(S)}: ${une([a, b])} son dependientes, pero al conocer ${une(S)} se vuelven independientes.` : `${une([a, b])} son dependientes, y conocer ${une(S)} no los separa.`;
    else if (l0) { const ef = [...new Set(caminos(R, a, b, []).flatMap(c => c.m.filter(m => m.ef).length === 1 ? c.m.filter(m => m.ef).map(m => m.x) : []))].filter(x => !libres(R, a, b, [x])); fin = `${une([a, b])} son independientes a priori.${ef.length ? ` Dejan de serlo si se conoce ${une(ef, 'o')}${ef.some(x => R.hijos[x].length) ? ' o un efecto suyo' : ''}.` : ''}`; } else { const z = R.nodos.filter(x => x !== a && x !== b), uno = z.filter(x => libres(R, a, b, [x])), pad = [R.padres[a], R.padres[b]].map(q => q.filter(x => x !== a && x !== b)).find(q => q.length && libres(R, a, b, q)), W = uno.length ? [uno[0]] : pad; fin = `${une([a, b])} son dependientes${W ? `, pero se vuelven independientes cuando se conoce ${uno.length > 1 ? une(uno, 'o') : une(W)}. Es independencia ${tipo(W)}` : ''}.`; if (W) pasos.push(P(`Para separarlos hay que conocer ${uno.length > 1 ? une(uno, 'o') : une(W)}:`, f(W))); }
    return { pasos, fin, libre: l1 };
  };

  /* ---------- La calculadora ---------- */
  const EJ = { f: 'E A\nD A\nA B', 't|E|': '0,7', 't|D|': '0,4', 't|A|E1 D1': '0,6', 't|A|E1 D0': '0,95', 't|A|E0 D1': '0,1', 't|A|E0 D0': '0,5', 't|B|A1': '0,8', 't|B|A0': '0,1' };
  C.red = { n: 'Red bayesiana', t: 3, guia: 'Trae un ejemplo puesto. Borra las flechas y escribe las de tu figura: enseguida aparecen las casillas de sus tablas. «E A» es una flecha que sale de E y llega a A.', pide: 'Esto leí en tu enunciado. Copia las flechas y las tablas de la figura: con eso te sirve para todos los incisos.',
    campos: m => {
      const que = m.que || 'p', mia = m.f !== undefined && m.f.trim() !== EJ.f, F = [{ k: 'que', l: 'Qué te piden', op: [['p', 'Una probabilidad'], ['m', 'El manto de Markov'], ['i', 'Si dos nodos son independientes']] }, { k: 'f', l: 'Flechas, una por renglón: de quién sale y a quién llega', v: EJ.f, largo: 1, vivo: 1, ph: 'E A\nD A' }], z = mia ? 'mia' : 'ej', d = x => mia ? '' : x;
      if (que === 'm') return [...F, { k: 'm', l: 'De qué nodo', v: d('E'), z, texto: 1, medio: 1 }, { k: 'n', l: 'Flecha nueva, si preguntan qué cambia', v: '', ph: 'opcional', z, texto: 1, medio: 1 }]; if (que === 'i') return [...F, { k: 'u', l: 'Los dos nodos', v: d('E y D'), z, texto: 1, medio: 1 }, { k: 's', l: 'Lo que ya se sabe', v: d('A'), ph: 'nada', z, texto: 1, medio: 1 }];
      let R = null; try { R = lee(m.f === undefined ? EJ.f : m.f); } catch (e) { R = null; } if (R) for (const x of R.orden) if (R.padres[x].length < 5) for (const c of casos(R, x)) { const k = llave(R, x, c); F.push({ k, l: rotulo(R, x, c), v: d(EJ[k] || ''), ph: '0,…', z, mitad: 1 }); } return [...F, { k: 'c', l: 'Lo que piden', v: d('P(e | a)'), ph: 'P(e | a)', z, texto: 1, medio: 1 }];
    },
    hace: v => { const R = lee(v.f || ''); if (!R.nodos.length) err('Escribe las flechas de la figura, una por renglón: «E A» es la flecha que sale de E y llega a A.'); return v.que === 'm' ? manto(R, v) : v.que === 'i' ? indep(R, v) : proba(R, v); } };

  /* ---------- Sacar la pregunta del enunciado ---------- */
  // Las flechas y las tablas casi siempre están en la figura. Del texto salen lo que piden, ya con símbolos, y la red solo si viene escrita.
  const VACIA = /^(?:que|una?|unos|unas|los|las|del|esta|este|estaba|estuvo|haya|hayan|habido|hubo|hay|han|has|sea|son|ser|para|por|con|sin|muy|mas|se|si|no|al|es|era|su|sus|el|la|de|en|y|o|a|le|lo|tenga|tiene|tener|tuvo|tenido|fue|fueron|obtiene|obtenga|obtuvo|hace|hizo|hacer|vez|solo|sola|cual|variables?|nodos?|figura|red|relaciona|probabilidad(?:es)?|estudiantes?|pacientes?|personas?|clientes?|usuarios?|alumnos?|individuos?|trabajador(?:es)?|programador(?:es)?|conductor(?:es)?|ninos?|adultos?|casos?|dad[oa]|valor(?:es)?|presentan?|presenten?|computadoras?|maquinas?|equipos?|servidor(?:es)?|autos?|carros?|sistema)$/;
  // «no» niega, y «apagada» o «falta» también; las dos juntas se anulan: «no falta tinta»
  const NO = /\b(?:no|ni|sin|ningun\w*|nunca|tampoco)\b/, LEX = /\b(?:apagad\w*|negativ\w*|ausen\w*|desconectad\w*|desactivad\w*|descart\w*|falt(?:a|o|e|an|ar|aron|en))\b/, NIEGA = { test: s => NO.test(s) !== LEX.test(s) };
  const CORTE = /[,;.?:]| y | ni | pero | aunque | que /;
  // palabras contrarias: «la bomba funciona» es que no está averiada, «el equipo pierde» es que no gana
  const CONTRA = [[/^(?:averi|dana|rot[oa]|defectuos|descompuest|fall)/, /^(?:funcion|san[oa]s?$|intact|correct)/], [/^(?:alt[oa]|elevad|aument|sub)/, /^(?:baj[oa]|normal|dismin)/], [/^(?:encend|encien|activ|conect|prend)/, /^(?:apag|desactiv|desconect)/], [/^abiert/, /^cerrad/], [/^llen[oa]/, /^vaci/], [/^dificil/, /^facil/], [/^(?:buen|bien$)/, /^mal[oa]?s?$/], [/^gan(?!ado$)/, /^(?:pierd|perd)/], [/^(?:apru?e?b|apro?b)/, /^(?:suspend|desapr|repr[uo])/], [/^rapid/, /^lent/], [/^sec[oa]s?$/, /^(?:humed|mojad)/], [/^viv/, /^(?:muert|muer|mur)/], [/^content|^feliz|^satisf/, /^(?:triste|insatisf|molest)/], [/^tarde$|^atras|^retras/, /^(?:temprano|puntual|tiempo$)/], [/^segur/, /^insegur/], [/^enferm/, /^san[oa]s?$/]];
  const contra = (a, b) => CONTRA.some(([p, q]) => p.test(a) && q.test(b) || q.test(a) && p.test(b));
  // «aprueba» y «aprobó», «lluvia» y «llovido»: la misma raíz
  const FIN = /^(?:[aeo]|[aeo]s|an|en|[aei]r|ad[oa]s?|id[oa]s?|ador[ae]?s?|aron|eron|io|ia|ie|aba|aban|ando|endo)?$/;
  const raiz = w => w.replace(/^llu(?=[ev])/, 'llo').replace(/^lloev/, 'llov').replace(/^(?:tabaq|tabac|cigarr)\w*/, 'fumador').replace(/^deprim/, 'depres').replace(/^ansi(?:edad|os[oa]s?)$/, 'ansios').replace(/g[u](?=[ei])/g, 'g').replace(/qu(?=[ei])/g, 'c').replace(/ue/g, 'o').replace(/ie/g, 'e');
  const misma = (a, b) => { a = raiz(a); b = raiz(b); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= 4 && i / Math.min(a.length, b.length) > .58 || i >= 3 && (i === a.length || i === b.length || FIN.test(a.slice(i)) && FIN.test(b.slice(i))); };
  // las variables con lo que quieren decir: «si un estudiante estudió (E)», «G (gripe)», «D, práctica deportiva; A, alimentación equilibrada»
  const variables = todo => {
    const rotulos = []; { const re = /(?:^|[\s(,;:])([A-Z]\d?)\s*[:=]\s*(?=[a-záéíóúñ])/g; let m; while ((m = re.exec(todo))) rotulos.push({ x: m[1], i: m.index, z: m.index + m[0].length }); rotulos.forEach((r, k) => { const s = todo.slice(r.z, k + 1 < rotulos.length ? rotulos[k + 1].i : todo.length), f = s.search(/[.;)\n]/); r[0] = f < 0 ? s : s.slice(0, f); r.index = r.z; r[1] = r.x; r[2] = r[0]; }); }
    const saca = (re, x, d) => {
      const V = []; V.fin = 0; let m, k = 0; while ((m = re ? re.exec(todo) : rotulos[k++])) { const p = plano(m[d]).split(d < x && !/^\s*[A-ZÁÉÍÓÚÑ]\S*(?:\s+\S+){0,4}\s*$/.test(m[d]) ? /\b(?:si|que|con|cuando|porque|hay|y|o|e|u|entre|segun|relaciona|modela|describe|son)\b/ : /\u0001/).pop(), w = p.split(/[^a-z]+/).filter(z => z.length > 2 && !VACIA.test(z)); if (w.length && !V.some(v => v.x === m[x])) V.push({ x: m[x], w, w0: w, p, no: NIEGA.test(p) }); V.fin = m.index + m[0].length; }
      const F = V.map(v => v.w.filter(z => !V.some(o => o !== v && o.w.some(q => misma(q, z))))); V.forEach((v, i) => { if (F[i].length) v.w = F[i]; }); return V; // lo que dicen dos variables no distingue a ninguna
    };
    return [/\b[A-Z]\d?\s+(?:representa|indica|significa|denota|expresa|quiere decir)\b/.test(todo) ? saca(/(?:^|[\s,;:])([A-Z]\d?)\s+(?:(?:representa|indica|significa|denota|expresa|quiere decir)\s+)?(?:que|si|a|al|el|la|los|las)\s+([^;,.:()\n]{3,70}?)(?=\s*(?:[;,.\n]|$|\sy\s+[A-Z]\d?\s))/g, 1, 2) : [], saca(/([^,;.:()\n]{3,90}?)\s*\(([A-Z]\d?)\)/g, 2, 1), saca(/(?:^|[\s,;:])([A-Z]\d?)\s*\(([a-záéíóúñ][^()]{2,60})\)/g, 1, 2), saca(null, 1, 2), saca(/(?:^|[:;.\n]\s*|\sy\s+)([A-Z]\d?)\s*,\s*([^;.:()\n]{3,70})/g, 1, 2)].sort((a, b) => b.length - a.length).find(V => V.length > 1) || [];
  };
  // «que un paciente con fiebre tenga gripe»: lo que califica al sujeto ya se sabe; lo que piden empieza en el verbo
  const ADJ = /(?:[ai]ble|[aei]nte|oven|grave|fuerte|triste|grande|alegre|pobre|verde|doble|leve|suave)$/, VERBOA = /^(?:lluev|tos|mient|pierd|corr|com|beb|viv|duerm|salg|caig|crezc|romp|vend|sufr|padezc)an?$/, PRON = /^(?:se|le|les|lo|no)$/;
  const sujeto = (t, cual) => {
    let m = /\bprobab\w*(?: de que| que)? (?:tiene|tendra|tendria|hay para|existe para) (?:una?|el|la) ([a-z]+(?: [a-z]+)*?)(?= de (?:no )?[a-z]+[aei]r(?:se)?\b)/.exec(t); if (m && m[1].split(' ').some(cual)) return [[m.index + m[0].length - m[1].length - 1, 'E'], [m.index + m[0].length, 'Q']];
    m = /\b(?:probab\w*|porcentaje|proporcion|fraccion)(?: [a-z]+){0,2}? (?:que|de),? (?:a )?(una?|el|la|los|las) ([a-z]+(?: [a-z]+)*)/.exec(t); if (!m) return [];
    const L = m[2].split(' '), ini = m.index + m[0].length - m[2].length, nom = cual(L[0]), S = nom ? [nom] : []; if (nom && !/^una?$/.test(m[1])) return []; let fin = S.length;
    for (let j = 1; j < L.length; j++) {
      const w = L[j], v = cual(w), junto = S.length && L.slice(fin, j).every(z => PRON.test(z));
      if (junto && (v ? !S.includes(v) && (/en?$/.test(w) && !ADJ.test(w) || VERBOA.test(w)) : /^[a-z]{2,}(?:a|e|an|en)$/.test(w) && !ADJ.test(w) && !/^(?:que|una|para|entre|sobre|durante|ante|hasta|desde|donde|cada|esta|sola|alta|baja|mala|buena|nueva|vieja|larga|corta|aguda|cronica|severa|mucha|poca|toda|otra|misma|propia|extrema|media)$/.test(w) && L.slice(j + 1).some(z => cual(z) && !S.includes(cual(z))))) return nom && /^(?:ocurr|suced|exist|aparezc)/.test(w) ? [] : [[ini - 1, 'E'], [ini + L.slice(0, fin).join(' ').length, 'Q']];
      if (v) { if (!S.includes(v)) S.push(v); fin = j + 1; } else if (/(?:a|e|an|en)$/.test(w) && !VACIA.test(w) && !PRON.test(w) && !/^(?:padecen?|sufren?)$|(?:ad|id|uest|iert)a$/.test(w)) return [];
    }
    return [];
  };
  // de palabras a símbolos. Lo que va detrás de «probabilidad de» es lo que piden; lo que va con «si», «dado», «se sabe» o en una frase aparte, lo que se sabe
  const traduce = (todo, propio, previa) => {
    if (/\([+−-]\s?[a-z]\d?\)/.test(todo)) return null; const V = variables(todo), t = plano(propio).replace(/\([^)]*\)/g, m => ' '.repeat(m.length)).replace(/\bsin que\b/g, 'sin    '), ini = V.fin - Math.max(0, todo.indexOf(propio)); if (!V.length || /\bmas probable|\bcompare|cual de\b/.test(t)) return null;
    const cual = z => z.length > 2 && !VACIA.test(z) && V.find(v => v.w.some(q => misma(q, z))), marcas = [[-1, 'E']]; let m;
    marcas.push(...sujeto(t, cual)); const r = /\b(?:probab\w*|porcentaje|proporcion|fraccion)|\b(?:dado|cuando|sabiendo|conociendo|teniendo|habiendo|siendo|estando|suponiendo|asumiendo|se sabe|se conoce|sabemos|si|una vez|luego de|despues de|en (?:el )?caso|en unas?|en un|en l[oa]s|entre l[oa]s|en (?:paciente|persona|estudiante|cliente|alumno|individuo|trabajador|usuario|adulto|nino)\w*|(?:ante|tras) (?:la|el|una?)|para (?:una?|l[oa]s) (?:paciente|persona|estudiante|cliente|alumno|individuo|trabajador|usuario)\w*)\b/g;
    while ((m = r.exec(t))) { const q = /^(?:prob|porc|prop|frac)/.test(m[0]); marcas.push([m.index, q ? 'Q' : 'E']); if (!q && /\bque,? $/.test(t.slice(0, m.index))) { const c = t.indexOf(',', m.index); if (c > 0) marcas.push([c, 'Q']); } } // «de que, si tiene fiebre, tenga gripe»
    { const u = / una? ([a-z]+) (?=(?:con|sin|que) )/g; while ((m = u.exec(t))) { const k = marcas.filter(q => q[0] < m.index).sort((a, b) => b[0] - a[0])[0]; if (k[1] === 'Q' && VACIA.test(m[1]) && !/\bque,?$/.test(t.slice(0, m.index)) && t.slice(k[0], m.index).split(/[^a-z]+/).some(z => cual(z))) marcas.push([m.index, 'E']); } } // «que tenga gripe un paciente con fiebre»
    { const u = /([a-z]+) (?:con|sin) (?=(?:(?:la|el|una?|los|las|haber|tener|muy|mucha|mucho) )?([a-z]+))/g; while ((m = u.exec(t))) { const i = m.index + m[1].length, k = marcas.filter(q => q[0] < m.index).sort((a, b) => b[0] - a[0])[0], a = cual(m[1]), b = cual(m[2]); if (k[1] === 'Q' && a && b && a !== b && !/\b(?:tenga|presente|padezca|sufra|haya|tener|presentar|padecer|sufrir|haber)n?\b/.test(t.slice(k[0], i))) marcas.push([i, 'E']); } } // «que aparezcan grietas con carga excesiva»
    marcas.sort((a, b) => a[0] - b[0]); const Q = [], E = [], w = /[a-z]+/g; let ult = null;
    // la contraria, solo si en su frase no se nombra otra variable y no hay duda de cuál es
    const opuesta = (i, z) => { if (z.length < 4 && !/^mal/.test(z)) return null; const c = V.filter(v => v.w0.some(q => contra(q, z))); if (c.length !== 1) return null; const k = marcas.filter(q => q[0] < i).pop(), a = t.slice(Math.max(k[0], 0), i).split(CORTE).pop(), b = t.slice(i, (marcas.find(q => q[0] > i) || [t.length])[0]).split(CORTE)[0]; return (a + b).split(/[^a-z]+/).some(q => cual(q)) ? null : c[0]; };
    while ((m = w.exec(t))) {
      const v = m.index >= ini && (cual(m[0]) || opuesta(m.index, m[0])); if (!v || [...Q, ...E].some(z => z[0] === v.x)) continue; if (ult && ult.v !== v && ult.v.w0.some(q => misma(q, m[0]) || contra(q, m[0])) && !CORTE.test(t.slice(ult.i, m.index))) continue; ult = { v, i: m.index }; const k = marcas.filter(q => q[0] < m.index).pop(), otra = (marcas.find(q => q[0] > m.index) || [t.length])[0];
      const frase = t.slice(Math.max(k[0], 0), m.index).split(CORTE).pop() + t.slice(m.index, otra).split(CORTE)[0].split(/ sin /)[0]; const N = frase.split(/[^a-z]+/).filter(z => z && v.w0.some(q => contra(q, z)) && !v.w0.some(q => misma(q, z))), quita = (s, f) => s.replace(/[a-z]+/g, z => f(z) ? '' : z), siNo = N.length ? NIEGA.test(quita(v.p, z => N.some(q => contra(q, z)))) : v.no; let no = NIEGA.test(quita(frase, z => N.includes(z))) || / ni $/.test(t.slice(0, m.index).replace(/(?: (?:de|la|el|que|un|una|haya))* $/, ' ')); if (/ ni /.test(t.slice(Math.max(k[0], 0), otra)) && NIEGA.test(t.slice(Math.max(k[0], 0), otra))) no = no || / ni /.test(t.slice(m.index, otra)) || / ni /.test(t.slice(Math.max(k[0], 0), m.index)); (k[1] === 'Q' ? Q : E).push([v.x, (no === siNo) !== N.length > 0 ? 1 : 0]);
    }
    // «¿Y si además se sabe…?»: sigue la pregunta anterior con un dato más
    if (!Q.length && previa) { for (const z of previa.Q) if (!E.some(e => e[0] === z[0])) Q.push(z); E.unshift(...previa.E.filter(z => !E.some(e => e[0] === z[0]))); } return Q.length ? { Q, E } : null;
  };
  const cachos = (todo, propio) => { const i = todo.indexOf(propio), L = (i > 0 ? todo.slice(0, i) : '').split(/(?:^|[\s.:;?])\(?(?:[a-h]|i{1,3}|iv|v)\)\s*/); return L.slice(1).filter(z => z.trim()); };
  // «Lluvia influye en Tráfico y en Accidente», «Nota depende de Estudio»: solo con nombres en mayúscula y si no hay figura, para no inventar flechas
  const enPalabras = todo => {
    if (/figura|imagen|gr[aá]fic|dibujo|mostrad/i.test(todo)) return []; const V = '(?:influy|repercut|incid|caus|provoc|afect|produc|apunt|depend)', X = `[A-ZÁÉÍÓÚÑ][\\wáéíóúüñ]*(?![\\wáéíóúüñ])`, S = `(?:, y | y | e |, )(?:(?:en|a|al|de|del|sobre) )?(?:(?:el|la|los|las) )?${X}(?! ${V})`, LIS = `${X}(?:${S})*`, L = [], saca = s => (s.match(new RegExp(X, 'g')) || []), une2 = (P, H) => { for (const p of saca(P)) for (const h of saca(H)) if (p !== h) L.push(`${p} > ${h}`); }; let m;
    const a = new RegExp(`(${LIS}) (?:influyen?|repercuten?|inciden?|causan?|provocan?|afectan?|producen?|apuntan?)(?: directamente| solo| s[oó]lo)?(?: en| sobre| al?)?(?: (?:el|la|los|las))? (${LIS})`, 'g'), b = new RegExp(`(${LIS}) dependen?(?: directamente| solo| s[oó]lo| [uú]nicamente| solamente)? del?(?: (?:el|la|los|las))? (${LIS})`, 'g');
    while ((m = a.exec(todo))) une2(m[1], m[2]); while ((m = b.exec(todo))) une2(m[2], m[1]); return L;
  };
  // las flechas y las casillas que vengan escritas en el texto
  const flechas = todo => { const L = []; let m; const r = /([A-Za-zÁÉÍÓÚÑáéíóúñ][\wáéíóúñ]*)\s*(?:→|⟶|➔|[-–—]+>)\s*(?=([A-Za-zÁÉÍÓÚÑáéíóúñ][\wáéíóúñ]*))/g; while ((m = r.exec(todo))) L.push(`${m[1]} > ${m[2]}`); if (!L.length) L.push(...enPalabras(todo)); return [...new Set(L)].join('\n'); };
  const casillas = (R, todo) => { const o = {}; let m; const r = /P\s*\(([^()=]{1,60})\)\s*=\s*(\d+(?:[.,]\d+)?(?:\s?%|\/\d+)?)/g; while ((m = r.exec(todo))) try { const { Q, E } = consulta(R, m[1]), [x, v] = Q[0], c = R.padres[x].map(p => (E.find(e => e[0] === p) || [])[1]); if (Q.length > 1 || E.length !== c.length || c.some(z => z === undefined)) continue; const p = /%/.test(m[2]) ? num(m[2]) / 100 : num(m[2]); o[llave(R, x, c)] = N(v ? p : 1 - p, 6); } catch (e) { /* no era de una tabla */ } return o; };
  const MAY = '[A-ZÁÉÍÓÚÑ][\\wáéíóúüñ]*', NOM = `((?:${MAY}|detector|sintoma|nodo|variable)(?: ${MAY}| \\d+)*)`;
  const simb = (todo, x) => { const V = variables(todo), z = x.replace(/^(?:variables?|nodos?)\s+(?=[A-ZÁÉÍÓÚ])/, ''), w = plano(z).split(/[^a-z]+/).filter(q => q.length > 2 && !VACIA.test(q)); if (V.some(v => v.x === z)) return z; const c = V.filter(v => w.length && w.every(q => v.w.some(r => misma(r, q)))); return c.length === 1 ? c[0].x : z; };
  const pide = (id, todo, propio) => {
    const f = flechas(todo), base = { f, ...(f ? casillas(lee(f), todo) : {}) }, sinArt = s => limpio(s).replace(/^(?:la|el|los|las|una?)\s+/i, ''), faltan = v => { const fig = /figura|gr[aá]fic|dibujo|imagen|muestra/i.test(todo) || v.c || !/\d/.test(todo), q = v.que === 'p' && !v.c ? ['lo que piden, escrito con símbolos'] : []; if (!f) return [(v.que === 'p' ? 'las flechas y las tablas de la ' : 'las flechas de la ') + (fig ? 'figura' : 'red'), ...q]; if (v.que !== 'p' || !v.c) return q; try { RA.calculaCon('red', v); return []; } catch (e) { return /^Falta P/.test(e.msg || '') ? ['las tablas de los nodos'] : []; } };
    const sale = (v, leido) => { const w = { ...base, ...v }, falta = faltan(w); if (f && !/→|⟶|➔|[-–—]>/.test(todo)) leido = [['flechas', f.split('\n').join('; ')], ...leido]; return { calc: 'red', v: w, leido, ...(falta.length ? { falta } : {}) }; }; let m;
    if (id === 'B2') {
      m = propio.match(new RegExp(`manto(?: de [Mm]arkov)?,?\\s*(?:de la|de los|de|del|para la|para el|para)\\s+${NOM}`)) || propio.match(/manto(?: de [Mm]arkov)?\s*(?:de la|del|de|para)\s+([^\s.,;:?)]+)/); const x = m ? simb(todo, sinArt(m[1])) : '', k = propio.match(new RegExp(`(?:otra|nueva|una|m[aá]s) (?:nueva )?causa (?:a la|al|a|de la|del|de|para la|para el|para|en)\\s+${NOM}`)), n = k ? `nueva > ${simb(todo, sinArt(k[1]))}` : '';
      if (!x) return null; return sale({ que: 'm', m: x, n }, [['manto de', x], ...(n ? [['variable nueva', `causa de ${simb(todo, sinArt(k[1]))}`]] : [])]);
    }
    if (id === 'B5') {
      m = propio.match(/(?:entre|si)\s+(?:las? |los |el )?(?:variables? |nodos? )?([A-Z]\w*)(?:, ([A-Z]\w*))? (?:y|e) (?:la |el )?([A-Z]\w*)/) || propio.match(/([A-Z]\d?) (?:y|e) ([A-Z]\d?)() (?:son|est[aá]n)/) || propio.match(new RegExp(`independientes?\\s+(?:la |el |los |las )?(${MAY})(?:, (${MAY}))? (?:y|e) (?:la |el |los |las )?(${MAY})`)); if (!m) { const [a, ...b] = propio.split(/\b(?:dad[oa]s?|cuando|si se|se conoce|se sabe|sabiendo|conociendo)\b/i), A = nombradas(todo, a), B = nombradas(todo, b.join(' ')).filter(x => !A.includes(x)); return A.length > 1 ? sale({ que: 'i', u: A.slice(0, 3).join(', '), s: B.join(', ') }, [['nodos', une(A.slice(0, 3))], ...(B.length ? [['se conoce', une(B)]] : [])]) : null; }
      const L = [m[1], m[2], m[3]].filter(Boolean).map(z => simb(todo, z)), k = propio.match(/(?:conoce|sabe|dado|conocid[oa]|conociendo)\s+(?:que |a )?(?:el valor de |la |el )?([A-ZÁÉÍÓÚÑ][\wáéíóúüñ]*)/), t = k ? null : traduce(todo, propio), s = k ? k[1] : t ? t.Q.concat(t.E).map(z => z[0]).filter(x => !L.includes(x)).join(', ') : traduceSabe(todo, propio).filter(x => !L.includes(x)).join(', '); return sale({ que: 'i', u: L.join(', '), s }, [['nodos', une(L)], ...(s ? [['se conoce', s]] : [])]);
    }
    // «escriba la distribución conjunta como producto»: cada nodo con sus padres
    if (/conjunta/i.test(propio) && !/P\s*\(|probabilidad de que/i.test(propio) && /producto|factori|descomp|expres|escrib|f[oó]rmul|c[oó]mo (?:se|queda)/i.test(propio)) {
      if (!f) return { calc: 'red', v: { ...base, que: 'p', c: '' }, leido: [], falta: ['las flechas de la figura'] }; const R = lee(f), T = x => tx(x), pr = x => `P(${T(x)}${R.padres[x].length ? '\\mid ' + R.padres[x].map(T).join(',') : ''})`, solos = R.nodos.filter(x => !R.padres[x].length);
      return { sol: { pasos: [P(`Cada nodo entra una sola vez, con sus padres a la derecha de la raya. ${une(solos)} no tiene${solos.length > 1 ? 'n' : ''} padres, así que va${solos.length > 1 ? 'n' : ''} sin nada detrás.`, `P(${R.nodos.map(T).join(',')})=${R.nodos.map(pr).join('\\,')}`)], fin: `P(${R.nodos.join(', ')}) = ${R.nodos.map(x => `P(${x}${R.padres[x].length ? ' | ' + R.padres[x].join(', ') : ''})`).join(' · ')}.` }, leido: [['flechas', f.split('\n').join('; ')]] };
    }
    // B3 y B4: una probabilidad, con símbolos o con palabras
    m = propio.match(/P\s*\(((?:[^()]|\([^()]*\))+)\)/); if (m) { const q = `P(${m[1].trim().replace(/\s+/g, ' ')})`; return sale({ que: 'p', c: q }, [['piden', q]]); }
    let q = null; for (const z of cachos(todo, propio)) q = traduce(todo, z, q) || q; q = traduce(todo, propio, q); if (!q) return sale({ que: 'p', c: '' }, []); const s = escribe(q.Q, q.E); return sale({ que: 'p', c: s }, [['con símbolos', s]]);
  };
  // las variables que una frase nombra con palabras, en orden
  const nombradas = (todo, s) => { const V = variables(todo), L = []; for (const w of plano(s).split(/[^a-zñ]+/)) if (w.length > 2 && !VACIA.test(w)) { const v = V.find(v => v.w.some(z => misma(z, w))); if (v && !L.includes(v.x)) L.push(v.x); } return L; };
  // «¿se mantiene cuando se sabe que aprobó?»: lo que se conoce, dicho con palabras
  const traduceSabe = (todo, propio) => { const i = plano(propio).search(/\b(?:cuando|si) se (?:sabe|conoce)|\bsabiendo|\bconociendo/); return i < 0 ? [] : nombradas(todo, propio.slice(i)); };
  RA.red = { pide, traduce, variables, lee, consulta, mantoDe, libres, llave, casos, est, clave, limpio, plano, une, escribe };
}
