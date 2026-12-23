// Sistema difuso completo: trapecios, reglas con «y», «o», «no», corte y centro de gravedad.
// Cada variable se escribe así, un renglón por etiqueta y sus cuatro números A B C D (tres si es un triángulo, uno si es un
// valor puntual):          temperatura = 28
//                          fría 0 0 10 20
//                          templada 10 20 25 35
// Si el enunciado ya da los grados, se escribe el grado en vez de los cuatro números:   espera
//                                                                                       poca 0,3
// Las reglas van una por renglón («si seca y fría, medio») o como tabla de doble entrada.
{
  const { num, N, n, P } = RA.nums, C = RA.CALC, err = m => { throw { msg: m }; };
  const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), limpio = s => s.replace(/^[\s:=,;.\-–(⟨<[{]+|[\s:=,;.\-–(⟨<[{]+$/g, '');
  const tabla = (h, r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(q => `<tr>${q.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  const tx = s => `\\text{${s}}`;

  /* ---------- Leer ---------- */
  // «0; 0; 1,2; 1,6», «0 0 10 20», «0, 0, 10, 20» o «0,0,10,20»
  const numeros = s => {
    s = s.replace(/−/g, '-').replace(/-?\s*(?:∞|inf(?:inito)?\b)/g, m => /-/.test(m) ? ' -Infinity ' : ' Infinity ').replace(/[⟨⟩<>()[\]{}]/g, ' ').trim();
    let L = /;/.test(s) ? s.split(/\s*;\s*/) : s.replace(/,(?=\s)/g, ' ').split(/\s+/); if (L.length === 1 && (s.match(/,/g) || []).length > 1) L = s.split(',');
    return L.filter(Boolean).map(z => /Inf/.test(z) ? (z[0] === '-' ? -Infinity : Infinity) : num(z));
  };
  const mu = ([A, B, D, E], x) => x < A || x > E ? 0 : x >= B && x <= D ? 1 : x < B ? (x - A) / (B - A) : (E - x) / (E - D);
  // una variable: { nombre, x, et: [{ n: etiqueta, t: [A, B, C, D] o p: valor puntual }], lo, hi }
  const variable = (s, que, sinValor) => {
    const L = String(s).split(/\n+/).map(l => l.trim()).filter(Boolean), v = { nombre: que, et: [] }; if (!L.length) return null;
    const parte = l => { const i = l.search(/[-−]?\s*(?:\d|∞)|[⟨<([]\s*[-−\d∞]/); return i < 0 ? [limpio(l), []] : [limpio(l.slice(0, i)), numeros(l.slice(i).replace(/°\s*[a-z]?|%|[a-z²³/]+$/gi, ' '))]; };
    const [h, hx] = parte(L[0]); if (hx.length < 2 && (!sinValor || hx.length === 0)) { L.shift(); if (h) v.nombre = h; if (hx.length) v.x = hx[0]; }
    for (const l of L) {
      const [e, q] = parte(l); if (!e) err(`En ${v.nombre}, al renglón «${l}» le falta el nombre de la etiqueta.`);
      if (q.some(z => isNaN(z))) err(`En «${e}» hay algo que no es un número.`);
      if (q.length === 1 && sinValor) { v.et.push({ n: e, p: q[0] }); continue; } if (q.length === 1 && v.x === undefined && q[0] >= 0 && q[0] <= 1) { v.et.push({ n: e, g: q[0], dado: 1 }); continue; }
      const t = q.length === 3 ? [q[0], q[1], q[1], q[2]] : q; if (t.length !== 4) err(q.length ? `«${e}» lleva cuatro números, A B C D, o tres si es un triángulo.${sinValor ? '' : ' Si ya te dan el grado, escribe solo ese número, entre 0 y 1.'}` : `Faltan los cuatro números de «${e}»: míralos en la figura.`);
      if (t[0] > t[1] || t[1] > t[2] || t[2] > t[3]) err(`Los números de «${e}» van de menor a mayor: A, B, C, D.`); v.et.push({ n: e, t });
    }
    if (!v.et.length) err(`Escribe las etiquetas de ${v.nombre}, una por renglón, con sus números.`);
    if (v.et.some(e => e.dado)) { if (!v.et.every(e => e.dado)) err(`En ${v.nombre}, o todas las etiquetas llevan su grado o todas llevan sus cuatro números.`); v.dado = 1; v.lo = 0; v.hi = 1; return v; }
    const F = v.et.flatMap(e => e.t || [e.p]).filter(isFinite), T = v.x === undefined ? F : [...F, v.x]; v.lo = Math.min(...F); v.hi = Math.max(...F); if (v.et.some(e => e.t && !e.t.every(isFinite))) { const w = (Math.max(...T) - Math.min(...T)) * .15 || 1; v.lo = Math.min(...T) - w; v.hi = Math.max(...T) + w; for (const e of v.et) if (e.t) e.t = e.t.map(z => z === -Infinity ? v.lo : z === Infinity ? v.hi : z); }
    return v;
  };
  // la primera etiqueta que aparece en un texto. Si no está tal cual, vale con otro género o número: «muchos», «muchas»
  const escapa = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), formas = k => [escapa(k), k.length > 3 ? escapa(k.replace(/(?:os|as|es|o|a|s)$/, '')) + '(?:os|as|es|o|a|s)?' : ''].filter(Boolean);
  const busca = (t, E, alInicio) => {
    let r = null;
    for (const e of [...E].sort((a, b) => b.n.length - a.n.length)) formas(plano(e.n)).forEach((f, j) => { const m = new RegExp(`${alInicio ? '^' : '(?:^|[^a-z])'}(${f})(?![a-z])`).exec(t); if (!m) return; const z = m.index + m[0].length, i = z - m[1].length; if (!r || i < r.i || (i === r.i && j < r.j)) r = { e, i, z, j }; });
    return r;
  };
  // «temperatura baja y (humedad media o alta)» → árbol. V son las variables de entrada
  const condicion = (s, V) => {
    const t = ' ' + plano(s).replace(/\bsi\b/, '  ') + ' ', K = []; let i = 0, ctx = null, cuenta = 0;
    const nombres = V.map(v => plano(v.nombre).split(/[^a-z]+/).filter(w => w && !/^(?:de|del|la|el|los|las|en|entrada)$/.test(w)));
    while (i < t.length) {
      const r = t.slice(i); let m;
      if ((m = r.match(/^[()]/))) { K.push({ k: m[0] }); i++; continue; }
      if (!(m = r.match(/^[a-z0-9%]+/))) { i++; continue; }
      const antes = !/[a-z0-9]/.test(t[i - 1] || ' ');
      // ¿empieza aquí una etiqueta?
      if (antes) {
        const quien = ctx !== null ? [V[ctx]] : [V[cuenta], ...V].filter(Boolean); let h = null, dv = null;
        for (const v of quien) { h = busca(r, v.et, 1); if (h) { dv = v; break; } }
        if (h) { K.push({ k: 'e', e: h.e, v: dv }); cuenta = V.indexOf(dv) + 1; ctx = null; i += h.z; continue; }
        if (/^(?:y|e)$/.test(m[0])) { K.push({ k: 'y' }); i += m[0].length; continue; } if (/^(?:o|u)$/.test(m[0])) { K.push({ k: 'o' }); i += m[0].length; continue; }
        if (m[0] === 'no') { K.push({ k: 'no' }); i += 2; continue; } const j = nombres.findIndex(w => w.includes(m[0]) || w.some(z => z.length > 3 && m[0].length > 3 && z.slice(0, -1) === m[0].slice(0, z.length - 1) && Math.abs(z.length - m[0].length) < 3)); if (j >= 0) ctx = j;
      }
      i += m[0].length;
    }
    let p = 0; const ve = () => (K[p] || {}).k;
    const o = () => { let a = y(); while (ve() === 'o') { p++; a = { op: 'o', a, b: y() }; } return a; }, y = () => { let a = f(); while (ve() === 'y' || ve() === 'e' || ve() === '(' || ve() === 'no') { if (ve() === 'y') p++; a = { op: 'y', a, b: f() }; } return a; };
    const f = () => { if (ve() === 'no') { p++; return { op: 'no', a: f() }; } if (ve() === '(') { p++; const a = o(); if (ve() === ')') p++; return a; } if (ve() === 'e') return { et: K[p++] }; return err(`En la regla «${s.trim()}» no encuentro una de las etiquetas de las entradas.`); };
    if (!K.some(k => k.k === 'e')) return null; return o();
  };
  // reglas sueltas o tabla de doble entrada
  const reglas = (s, V, S) => {
    const L = String(s).split(/\n+/).map(l => l.trim()).filter(Boolean), todo = []; if (!L.length) return todo;
    const etq = (l, E) => { const R = []; let t = plano(l).replace(/[|\\/]/g, ' '), d = 0, b; while ((b = busca(t.slice(d), E))) { R.push(b.e); d += b.z; } return R; };
    if (!/\bsi\b|entonces|->|→|⇒/i.test(s) && L.length > 1 && V.length > 1) { // tabla: arriba las etiquetas de una entrada, a la izquierda las de la otra
      for (const [a, b] of [[V[0], V[1]], [V[1], V[0]]]) {
        const cab = etq(L[0].replace(/^[^\\/|]*[\\/|]\s*\S+/, ' '), b.et); if (cab.length < 2) continue; const F = L.slice(1).map(l => { const x = busca(plano(l), a.et); return x ? { e: x.e, s: etq(l.slice(x.z), S.et) } : null; });
        if (F.every(x => x && x.s.length === cab.length)) { for (const x of F) cab.forEach((c, j) => todo.push({ txt: '', c: { op: 'y', a: { et: { e: x.e, v: a } }, b: { et: { e: c, v: b } } }, s: x.s[j] })); return todo; }
      }
    }
    for (let l of L.flatMap(l => l.split(/;|(?=\b[Ss][Ii]\b)/)).map(l => l.trim()).filter(l => /[a-z]/i.test(l) && !/^r(?:egla)?\s*\d*\s*[:.)]?$/i.test(l))) {
      l = l.replace(/^r(?:egla)?\s*\d+\s*[:.)\-]?\s*/i, '').replace(/[.;]\s*$/, ''); let c = '', q = ''; const m = l.match(/^(.*?)(?:,?\s*\bentonces\b|\s*(?:->|→|=>|⇒))(.*)$/i); if (m) [, c, q] = m; else { const i = Math.max(l.lastIndexOf(','), l.lastIndexOf(':')); if (i < 0) err(`A la regla «${l}» le falta el «entonces».`); c = l.slice(0, i); q = l.slice(i + 1); }
      const sal = S ? busca(plano(q), S.et) : { e: { n: limpio(q) } }; if (!sal) err(`En la regla «${l}» no encuentro la salida: tiene que ser ${S.et.map(e => '«' + e.n + '»').join(', ')}.`); const arbol = condicion(c, V); if (!arbol) err(`En la regla «${l}» no encuentro etiquetas de las entradas.`); todo.push({ txt: l, c: arbol, s: sal.e });
    }
    return todo;
  };

  /* ---------- Calcular ---------- */
  const grado = t => t.et ? t.et.g : t.op === 'no' ? 1 - grado(t.a) : t.op === 'y' ? Math.min(grado(t.a), grado(t.b)) : Math.max(grado(t.a), grado(t.b));
  const grados = V => { for (const v of V) if (!v.dado) for (const e of v.et) e.g = mu(e.t, v.x); };
  const fija = t => { if (t.et) t.et.g = t.et.e.g; else { fija(t.a); if (t.b) fija(t.b); } };
  const dice = (t, sub) => t.et ? `${t.et.e.n} (${N(t.et.g)})` : t.op === 'no' ? `no ${dice(t.a, 1)}` : (s => sub && t.op === 'o' || sub === 'o' ? `(${s})` : s)(`${dice(t.a, t.op === 'y')} ${t.op} ${dice(t.b, t.op === 'y')}`);
  // los trapecios de una entrada, con el dato marcado
  const figura = v => {
    const W = 460, y0 = 112, a = Math.min(v.lo, v.x), b = Math.max(v.hi, v.x), X = x => 30 + (x - a) / (b - a || 1) * (W - 48), Y = m => y0 - m * 78, act = v.et.filter(e => e.g > 0), marcas = [], tk = [...new Set(v.et.flatMap(e => e.t))].sort((p, q) => p - q);
    for (const x of tk) if (!marcas.length || X(x) - X(marcas[marcas.length - 1]) > 25) if (Math.abs(X(x) - X(v.x)) > 27 || x === v.x) marcas.push(x);
    const puntos = act.map((e, i) => ({ g: e.g, y: Y(e.g), n: e.n })).sort((p, q) => p.y - q.y); let ult = -99;
    return `<svg class="curva" viewBox="0 0 ${W} 146" role="img" aria-label="${v.nombre}: ${act.map(e => e.n + ' ' + N(e.g)).join(', ')}">${v.et.map(e => `<path d="M${X(e.t[0]).toFixed(1)} ${y0}L${X(e.t[1]).toFixed(1)} ${Y(1)}L${X(e.t[2]).toFixed(1)} ${Y(1)}L${X(e.t[3]).toFixed(1)} ${y0}" fill="var(--c)" fill-opacity="${e.g > 0 ? .5 : 0}" stroke="var(--tinta)" stroke-width="${e.g > 0 ? 2.2 : 1.3}"${e.g > 0 ? '' : ' stroke-dasharray="4 4"'}/><text x="${((X(e.t[1]) + X(e.t[2])) / 2).toFixed(1)}" y="26" text-anchor="middle">${e.n}</text>`).join('')}<path d="M16 ${y0}H${W - 6}" stroke="var(--tinta)" stroke-width="1.6"/><path d="M${X(v.x).toFixed(1)} ${y0 + 5}V34" stroke="var(--azul)" stroke-width="2.6"/>${puntos.map(p => { const y = Math.max(p.y + 4, ult + 15); ult = y; const der = X(v.x) < W - 70; return `<circle cx="${X(v.x).toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--azul)"/><text x="${(X(v.x) + (der ? 9 : -9)).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${der ? 'start' : 'end'}" style="fill:var(--azul)">${N(p.g)}</text>`; }).join('')}${marcas.filter(x => x !== v.x).map(x => `<text x="${X(x).toFixed(1)}" y="${y0 + 18}" text-anchor="middle">${N(x)}</text>`).join('')}<text x="${X(v.x).toFixed(1)}" y="${y0 + 20}" text-anchor="middle" style="fill:var(--azul)">${N(v.x)}</text></svg>`;
  };
  const cuenta = (e, x) => { const [A, B, D, E] = e.t, p = z => z < 0 ? `(${n(z)})` : n(z); return x > A && x < B ? `\\mu_{${tx(e.n)}}=\\frac{${n(x)}-${p(A)}}{${n(B)}-${p(A)}}=${n(e.g)}` : x > D && x < E ? `\\mu_{${tx(e.n)}}=\\frac{${n(E)}-${p(x)}}{${n(E)}-${p(D)}}=${n(e.g)}` : ''; };
  const fuzz = v => { if (v.dado) return P(`<b>${v.nombre}</b>: los grados ya vienen dados, así que no hay ninguna figura que leer. Empiezas por las reglas.`, v.et.map(e => `\\mu_{${tx(e.n)}}=${n(e.g)}`).join('\\qquad ')); const F = v.et.map(e => cuenta(e, v.x)).filter(Boolean), uno = v.et.filter(e => e.g === 1).map(e => e.n), cero = v.et.filter(e => e.g === 0).map(e => e.n); return P(`<b>${v.nombre} = ${N(v.x)}</b>${uno.length ? `. Cae en el techo de ${uno.join(' y ')}: grado 1` : ''}${cero.length ? `. Fuera de ${cero.join(' y ')}: grado 0` : ''}.`, F.join('\\qquad '), figura(v)); };
  const mayor = (S, x) => S.et.filter(e => e.t).map(e => [e.n, mu(e.t, x)]).sort((a, b) => b[1] - a[1])[0];

  C.sistema = { n: 'Sistema difuso completo', t: 5, pide: 'Esto leí en tu enunciado. Al lado de cada etiqueta van sus cuatro números A B C D, separados por espacios: míralos en la figura. Si la figura tiene más conjuntos, añade un renglón por cada uno.', campos: () => [
    { k: 'e1', l: 'Entrada 1: su nombre y su valor. Debajo, cada etiqueta con A B C D, o con su grado si ya te lo dan', v: 'humedad = 35\nseca 0 0 20 40\nnormal 20 40 60 80\nhúmeda 60 80 100 100', largo: 1 }, { k: 'e2', l: 'Entrada 2, si la hay', v: 'temperatura = 28\nfría 0 0 10 20\ntemplada 10 20 25 35\ncaliente 25 35 40 40', largo: 1 },
    { k: 's', l: 'Salida: su nombre y sus etiquetas', v: 'minutos\ncorto 0 0 10 20\nmedio 10 20 40 50\nlargo 40 50 60 60', largo: 1 }, { k: 'r', l: 'Reglas, una por renglón', v: 'si seca y fría, medio\nsi seca y templada, largo\nsi seca y caliente, largo\nsi normal y fría, corto\nsi normal y templada, medio\nsi normal y caliente, medio\nsi húmeda, corto', largo: 1 }, { k: 'pa', l: 'Paso para el centro de gravedad', v: '10' }, { k: 'x0', l: 'Primer x, si no es donde empieza la figura', v: '', ph: 'opcional' }],
  hace: v => {
    const V = [variable(v.e1, 'la entrada 1'), variable(v.e2, 'la entrada 2')].filter(Boolean); if (!V.length) err('Escribe por lo menos una entrada con sus etiquetas.'); const soloForma = !String(v.r || '').trim() && V.every(x => x.x === undefined && !x.dado); if (soloForma) return { pasos: [P('El soporte va de A a D, donde el grado es mayor que 0. El núcleo va de B a C, donde vale 1.', '', tabla(['conjunto', 'soporte', 'núcleo'], V.flatMap(x => x.et.map(e => [e.n, `de ${N(e.t[0])} a ${N(e.t[3])}`, e.t[1] === e.t[2] ? N(e.t[1]) : `de ${N(e.t[1])} a ${N(e.t[2])}`]))))], fin: V.flatMap(x => x.et.map(e => `${e.n}: soporte de ${N(e.t[0])} a ${N(e.t[3])}, núcleo ${e.t[1] === e.t[2] ? 'en ' + N(e.t[1]) : `de ${N(e.t[1])} a ${N(e.t[2])}`}`)).join('. ') + '.', V };
    for (const x of V) if (!x.dado && (x.x === undefined || isNaN(x.x))) err(`Falta el valor de ${x.nombre}: escríbelo en el primer renglón, por ejemplo «${x.nombre} = 15».`);
    grados(V); const S = String(v.s || '').trim() ? variable(v.s, 'la salida', 1) : null, R = reglas(v.r || '', V, S), pasos = V.map(fuzz), G = {};
    if (!R.length && V.some(x => x.dado)) err('Con los grados ya dados solo faltan las reglas: escríbelas, una por renglón.');
    if (!R.length) { // solo piden soporte, núcleo y grados
      pasos.push(P('El soporte va de A a D, donde el grado es mayor que 0. El núcleo va de B a C, donde vale 1. La negación es 1 menos el grado.', '', tabla(['conjunto', 'soporte', 'núcleo', 'grado', 'negación'], V.flatMap(x => x.et.map(e => [e.n, `de ${N(e.t[0])} a ${N(e.t[3])}`, e.t[1] === e.t[2] ? N(e.t[1]) : `de ${N(e.t[1])} a ${N(e.t[2])}`, N(e.g), N(1 - e.g)])))));
      return { pasos, fin: V.map(x => `Con ${x.nombre} = ${N(x.x)}: ${x.et.map(e => `${e.n} ${N(e.g)}`).join('; ')}.`).join(' '), V };
    }
    for (const r of R) { fija(r.c); r.g = grado(r.c); G[r.s.n] = Math.max(G[r.s.n] || 0, r.g); }
    const act = R.filter(r => r.g > 0), mal = R.length - act.length; if (!act.length) err('Con esos datos ninguna regla se cumple: todas dan 0. Revisa los valores y las reglas.');
    pasos.push(P(`Aplica las reglas. «Y» es el menor, «o» es el mayor y «no» es 1 menos el grado.${mal ? ` ${mal === 1 ? 'La otra regla da' : `Las otras ${mal} reglas dan`} 0.` : ''}`, '', tabla(['regla', 'grado', 'salida'], act.map(r => [dice(r.c), `<b>${N(r.g)}</b>`, r.s.n]))));
    const nom = S ? S.et.filter(e => e.n in G) : Object.keys(G).map(k => ({ n: k })), veces = k => act.filter(r => r.s.n === k); if (nom.some(e => veces(e.n).length > 1)) pasos.push(P('Si varias reglas dan la misma salida, te quedas con la mayor:', nom.filter(e => veces(e.n).length > 1).map(e => `${tx(e.n)}=\\max(${veces(e.n).map(r => n(r.g)).join(';\\ ')})=${n(G[e.n])}`).join('\\qquad ')));
    const cortes = nom.filter(e => G[e.n] > 0).map(e => `${e.n} ${N(G[e.n])}`).join(', '); if (!S) return { pasos, fin: `Cada salida se corta a esta altura: ${cortes}.`, V, G };
    if (S.et.every(e => e.p !== undefined)) { const L = S.et.filter(e => G[e.n] > 0), a = L.reduce((s, e) => s + e.p * G[e.n], 0), b = L.reduce((s, e) => s + G[e.n], 0); pasos.push(P('Cada salida es un solo número, así que no hay nada que cortar. Haz la media ponderada:', `\\frac{${L.map(e => `${n(G[e.n])}\\cdot${e.p < 0 ? `(${n(e.p)})` : n(e.p)}`).join('+')}}{${L.map(e => n(G[e.n])).join('+')}}=\\frac{${n(a)}}{${n(b)}}=${n(a / b, 2)}`)); return { pasos, fin: `${RA.mayus(S.nombre)}: ${N(a / b, 2)}.`, V, G, x: a / b }; }
    if (S.et.some(e => e.p !== undefined)) err('En la salida, o todas las etiquetas llevan cuatro números o todas llevan uno.');
    const q = C.difusa.hace({ q: 'c', s: S.et.map(e => [...e.t, G[e.n] || 0].map(z => N(z, 6)).join(' ')).join('\n'), pa: v.pa, x0: v.x0 }), x = q.g, m = mayor(S, x); q.pasos[0].p = `Corta cada salida a su altura (${cortes}) y júntalas. En cada x, μ es el mayor de los dos y nunca pasa del corte.`;
    return { pasos: [...pasos, ...q.pasos], cur: q.cur, fin: `${RA.mayus(S.nombre)}: ${N(x, 2)}.${m && m[1] > 0 ? ` Cae en «${m[0]}» con grado ${N(m[1], 2)}.` : ''}`, V, G, x };
  } };
  RA.mayus = s => { s = s.replace(/^(?:la|el) (?=salida)/, ''); return s[0].toUpperCase() + s.slice(1); };

  /* ---------- Sacar el sistema del enunciado ---------- */
  // Casi siempre los trapecios están en la figura. Entonces se sacan los nombres, los valores y las reglas, y los números quedan en blanco.
  const NUM = '-?\\d+(?:[.,]\\d+)?', VACIA = /^(?:el|la|los|las|un|una|de|del|es|son|esta|estan|sea|sean|no|si|entonces|que|en|muy|algo|poco|su|sus|para|con|y|o|variable|valor)$/;
  const nombreDe = s => limpio(s.replace(/\s+/g, ' ').trim()).replace(/^(?:(?:el|la|los|las|un|una|su|sus|si|que|de|del|tiene|tener|y|e|o)\s+)+/i, '').replace(/\s+(?:es|son|est[aá]n?|sea|no|de|del|en)$/i, '');
  // «la antigüedad es poca», «los atrasos NO son muchos», «temperatura baja», «alta» → [variable, etiqueta]
  const atomo = s => { const w = s.replace(/[()«»"“”]/g, ' ').trim().split(/\s+/).filter(z => z && !/^(?:es|son|sea|sean|no|est[aá]|est[aá]n|si|el|la|los|las|entonces)$/i.test(z)); if (!w.length) return null; let k = w.length - 1; if (k > 0 && /^(?:muy|algo|poco|m[aá]s|bastante)$/i.test(w[k - 1])) k--; return [w.slice(0, k).join(' '), w.slice(k).join(' ').replace(/[.,;:]$/, '')]; };
  const sumaEt = (v, e) => { if (e && !v.et.some(q => plano(q.n) === plano(e) || busca(plano(e), [q], 1))) v.et.push({ n: e }); };
  const sacaReglas = s => {
    const L = s.split('\n'), V = [], S = { nombre: '', et: [] }, corta = l => (/\||\s{2,}/.test(l.trim()) ? l.trim().split(/\s*\|\s*|\s{2,}/) : l.trim().split(/\s+/)).filter(Boolean);
    for (let i = 0; i < L.length; i++) { // tabla de doble entrada: «Humedad \\ Temperatura  fría  templada  caliente»
      const m = L[i].match(/^[\s|]*([a-záéíóúñ][^\\/\d]*?)\s*[\\/]\s*([a-záéíóúñ]+(?: de(?:l| la)? [a-záéíóúñ]+)?)[\s|]+(.*)$/i); if (!m || /\d/.test(L[i])) continue; const cab = corta(m[3]), F = []; if (cab.length < 2) continue;
      for (let j = i + 1; j < L.length; j++) { if (!L[j].replace(/[|\s:-]/g, '')) continue; const q = corta(L[j]); if (q.length !== cab.length + 1 || /\d/.test(L[j])) break; F.push(q); }
      if (F.length > 1) { for (const q of F) for (const e of q.slice(1)) sumaEt(S, e); return { V: [{ nombre: nombreDe(m[1]), et: F.map(q => ({ n: q[0] })) }, { nombre: nombreDe(m[2]), et: cab.map(n => ({ n })) }], S, r: [`${m[1].trim()} \\ ${m[2].trim()} ${cab.join(' ')}`, ...F.map(q => q.join(' '))].join('\n') }; }
    }
    const hay = /\breglas?\b|\br1\b/i.test(s), r = [];
    for (let l of s.replace(/([.;:])\s+(?=(?:r(?:egla)?\s*\d+\s*[:.)]\s*)?si\b)/gi, '$1\n').split(/\n|;|\.(?=\s|$)/)) {
      l = l.replace(/^.*?\br(?:egla)?\s*\d+\s*[:.)-]\s*/i, '').trim(); const m = l.match(/(?:^|[\s:])si\s+(.+?)(?:,?\s*\bentonces\b[,:]?\s*|\s*(?:->|→|⇒)\s*)(.+)$/i) || (hay && !/[¿?\d]/.test(l) && l.length < 130 && l.match(/^(?:.*?:\s*)?si\s+(.+),\s*(.+)$/i)); if (!m || /[¿?]/.test(l)) continue;
      m[1].split(/\s+(?:y|e|o|u)\s+/i).map(atomo).filter(Boolean).forEach(([v, e], k) => { let q = v ? V.find(x => plano(nombreDe(v)) === plano(x.nombre)) : V.find(x => x.et.some(z => plano(z.n) === plano(e))) && V.length > 1 && m[1].split(/\s+(?:y|e|o|u)\s+/i).length > 1 ? V[k] : V[k] || V[0]; if (!q && v) V.push(q = { nombre: nombreDe(v), et: [] }); if (q) sumaEt(q, e); });
      const a = atomo(m[2].replace(/[.;]\s*$/, '')); if (a) { if (a[0] && !S.nombre) S.nombre = nombreDe(a[0]); sumaEt(S, a[1]); } r.push(`si ${m[1].trim()}, ${m[2].trim()}`);
    }
    return r.length ? { V, S, r: r.join('\n') } : null;
  };
  // «Altura: pequeña ⟨0; 0; 1,2; 1,6⟩, mediana ⟨…⟩» → grupos de trapecios con su variable
  const sacaTrapecios = s => {
    const re = new RegExp(`([a-záéíóúñ][a-záéíóúñ]*(?:\\s(?!y\\b|e\\b|es\\b)[a-záéíóúñ]+)?)\\s*(?:=|:|es|son)?\\s*(?:trap\\w*\\.?|tri[aá]ng\\w*|tri)?\\s*[⟨<(\\[{]\\s*((?:(?:${NUM}|-?∞)\\s*[;,]?\\s*){3,4})[⟩>)\\]}]`, 'gi'), G = []; let m, fin = 0;
    while ((m = re.exec(s))) {
      const q = numeros(m[2]); if (q.length < 3 || q.length > 4 || q.some(isNaN)) continue; const hueco = s.slice(fin, m.index), nuevo = !G.length || /(?:^|[^a-z])(?:entrada|salida|variable)[^a-z]/i.test(hueco) || /[.:\n]/.test(hueco.replace(/^[\s,;.)⟩>\]]+/, x => /\n|\./.test(x) ? '\n' : '')); let e = m[1];
      if (nuevo) { const antes = s.slice(Math.max(0, m.index - 90), m.index), h = antes.match(/([a-záéíóúñ]+(?: de(?:l| la)? [a-záéíóúñ]+)?)(?:\s*\([^)]*\))?\s*:\s*$/i) || antes.match(/variable\s+([a-záéíóúñ]+)[^.:\n]*$/i) || antes.match(/(?:para (?:la|el|los|las)|de (?:la|los|las)|del|entrada|salida)\s+([a-záéíóúñ]+)[^.:\n]*$/i); G.push({ nombre: h ? nombreDe(h[1]) : '', et: [], i: m.index }); }
      const w = e.split(/\s+/); if (w.length > 1 && !/^(?:muy|algo|poco|m[aá]s|bastante|casi)$/i.test(w[0])) e = w[w.length - 1]; G[G.length - 1].et.push({ n: e.toLowerCase() === e || e.length < 3 ? e : e.toLowerCase(), t: q }); fin = m.index + m[0].length;
    }
    return G;
  };
  const clave = v => plano(v.nombre).split(/[^a-z]+/).filter(w => w && !VACIA.test(w) && !/^(?:porcentaje|nivel|grado|cantidad|numero)$/.test(w))[0] || plano(v.nombre);
  // el valor que tiene una variable: «temperatura de 15», «5 años de antigüedad», «3 atrasos», «TE = 25»
  const valorDe = (v, t, otras) => {
    const k = escapa(clave(v)), O = otras.map(o => escapa(clave(o))).filter(Boolean).join('|') || '\\u0001'; if (!k) return null;
    for (const re of [`\\b${k}\\s*=\\s*(${NUM})`, `(${NUM})\\s*(?:%|°?\\s?[a-z]+)?\\s*(?:de (?:porcentaje de |la |el |los )?)${k}\\b`, `(${NUM}) ${k}\\b`, `\\b${k}\\b(?:(?!${O})[^.;?\\d¿=(]){0,42}?(${NUM})`]) { const m = new RegExp(re).exec(t); if (m) { const i = m.index + m[0].indexOf(m[1]); return { x: m[1], i }; } } return null;
  };
  // «μ(poca) = 0,3», «μ_media = 0,8», «μ(P) = 0,5»: los grados ya vienen dados
  const GR = '(?:μ|\\bmu\\b|\\bmu(?=_)|grado (?:de pertenencia )?(?:de|en|a))\\s*_?\\s*[({«"“]*\\s*([a-záéíóúñ ]{1,24}?)\\s*[)}»"”]*(?:\\(\\s*x\\s*\\))?\\s*(?:=|:|es)\\s*(' + NUM + ')';
  const gradosDe = (V, s) => { const D = [], re = new RegExp(GR, 'gi'); let m; while ((m = re.exec(s))) D.push([plano(m[1]).trim(), num(m[2])]); if (!D.length) return 0; let k = 0; for (const v of V) { const g = v.et.map(e => { const d = D.find(([w]) => busca(w, [e], 1)) || D.find(([w]) => w.length < 3 && plano(e.n).startsWith(w) && v.et.filter(q => plano(q.n).startsWith(w)).length === 1); return d ? d[1] : null; }); if (g.some(z => z !== null && z >= 0 && z <= 1)) { v.et.forEach((e, i) => { e.g = g[i]; }); v.dado = 1; k++; } } return k; };
  // «baja 10, media 50 y alta 90», «10 si es baja», «Bajo: NS = 20/1»: cada salida es un solo número
  const puntosDe = (S, s) => { const t = plano(s).replace(new RegExp(GR, 'gi'), m => m.replace(/[^\n]/g, ' ')), P = S.et.map(e => { const f = '(?:' + formas(plano(e.n)).join('|') + ')', a = new RegExp(`(?:^|[^a-z])${f}(?:(?![a-z\\d])[^\\d.;\\n]{0,13}?[^a-z\\d.;\\n])?(${NUM})(?:\\s*/\\s*1(?!\\d))?(?!\\s*[;,]?\\s*-?\\d|[a-z])`).exec(t), b = new RegExp(`(${NUM})\\s*(?:,\\s*)?(?:si|cuando|para|en)\\s+(?:(?:es|sale|la|el|una?|salida)\\s+)*${f}(?![a-z])`).exec(t), m = b && (!a || b.index < a.index) ? b : a; return m ? num(m[1]) : null; }); return P.length && P.every(p => p !== null) ? P : null; };
  const renglones = (v, x) => [`${v.nombre}${x === undefined || v.dado ? '' : ` = ${x}`}`, ...v.et.map(e => `${e.n} ${v.dado ? (e.g === null ? '' : N(e.g, 6)) : e.t ? e.t.map(z => N(z, 6)).join(' ') : e.p !== undefined ? N(e.p) : ''}`)].join('\n');
  const FALTA = 'los cuatro números de cada trapecio, que están en la figura';
  // «de la variable velocidad: baja, media y alta», «los conjuntos difusos joven, adulto y muy viejo»
  const enumera = s => {
    const W = '(?:(?:muy|algo|poco|casi|m[aá]s|bastante) )?[a-záéíóúñ]+', m = new RegExp(`(?:variable [a-záéíóúñ]+|conjuntos(?: difusos| borrosos)?|etiquetas(?: ling[uü][ií]sticas)?|t[eé]rminos(?: ling[uü][ií]sticos)?|valores(?: ling[uü][ií]sticos)?)(?: \\([^)]*\\))?(?: de la variable [a-záéíóúñ]+)?\\s*[:,]?\\s*(?:(?:es|son|puede ser|con) )?(${W}(?:\\s*,\\s*${W})*\\s*,?\\s+(?:y|e|o)\\s+${W})(?![a-záéíóúñ])`, 'i').exec(s.replace(/[«»"“”]/g, ''));
    const L = m ? m[1].split(/\s*,\s*(?:(?:y|e|o)\s+)?|\s+(?:y|e|o)\s+/).map(e => e.trim()).filter(Boolean) : []; return L.some(e => e.split(' ').some(w => VACIA.test(plano(w)) && !/^(?:muy|algo|poco)$/.test(w))) ? [] : L;
  };
  const leeSistema = (todo, propio) => {
    const R = sacaReglas(todo), G = sacaTrapecios(todo), usa = (v, et) => { const g = G.find(g => g.nombre && clave(g) === clave(v)) || G.find(g => !g.usado && v.et.every(e => g.et.some(q => busca(plano(e.n), [q], 1)))); if (g) { g.usado = 1; v.et = g.et; if (!v.nombre) v.nombre = g.nombre; } }; let V, S = null;
    if (R) { V = R.V.slice(0, 2); S = R.S; if (!gradosDe(V, propio)) gradosDe(V, todo); [...V.filter(v => !v.dado), S].forEach(usa); } else V = G.slice(0, 2);
    if (!V.length) { // solo la figura: la variable y las etiquetas que nombra el enunciado
      const m = todo.match(/variable\s+([a-záéíóúñ]+)/i), E = []; for (const q of todo.matchAll ? todo.matchAll(/[«"“]([^«»"“”]{1,30})[»"”]/g) : []) for (const e of q[1].split(/\s+(?:y|o|e)\s+/)) E.push(e.replace(/^no\s+/i, '').trim()); const f = todo.match(/\(([A-Z])((?:, [A-Z])*) y ([A-Z])\)/); const lista = enumera(todo), letras = f ? [f[1], ...f[2].split(', ').filter(Boolean), f[3]] : []; if (letras.length !== lista.length) E.push(...letras); if (!m) { const u = plano(todo), W = []; for (const q of u.matchAll ? u.matchAll(new RegExp(`(${NUM})\\s*(?:%|°?\\s?[a-z]+)?\\s*de (?:porcentaje de |la |el |los )?([a-z]{3,})`, 'g')) : []) if (!VACIA.test(q[2])) W.push({ nombre: q[2], et: [], x: q[1] }); if (!W.length) return { V: [{ nombre: 'entrada 1', et: [] }], S: null, X: [], r: '', pa: '', x0: '' }; return { V: W.slice(0, 2), S: null, X: W.slice(0, 2).map(z => z.x), r: '', pa: (plano(todo).match(/paso (?:de )?(\d+(?:[.,]\d+)?)/) || [])[1] || '', x0: '' }; }
      V = [{ nombre: m[1], et: [] }]; [...lista, ...E].forEach(e => { if (!/\d/.test(e)) sumaEt(V[0], e); });
    }
    // los valores: se tapan los trapecios para no confundirse con sus números
    let t = plano(todo).replace(/[⟨<(\[{][^⟩>)\]}]*\d[^⟩>)\]}]*[⟩>)\]}]/g, m => ' '.repeat(m.length)).replace(/\bpaso (?:de )?\d+(?:[.,]\d+)?|\b(?:del?|entre|desde) (?:el )?\d+(?:[.,]\d+)? (?:al?|y|hasta) (?:el )?\d+(?:[.,]\d+)?/g, m => '#'.repeat(m.length)); const pr = plano(propio), X = V.map((v, i) => valorDe(v, pr.length < t.length ? pr : t, V.filter((_, j) => j !== i)) || valorDe(v, t, V.filter((_, j) => j !== i)));
    const pendientes = V.map((_, i) => i).filter(i => !X[i]); if (pendientes.length === 1 && V.length === 1 && !R && !G.length) { const z = (pr.match(new RegExp(`(?:^|[^\\w.,])${NUM}(?![\\w]*\\))`, 'g')) || []).map(w => w.replace(/^[^\d-]+/, '')); if (z.length === 1) X[0] = { x: z[0] }; } else if (pendientes.length && (R || G.length)) { const us = X.filter(Boolean).map(x => x.x), libres = t.split(/[^\w.,-]+/).map(z => z.replace(/[.,]+$/, '')).filter(z => new RegExp(`^${NUM}$`).test(z) && !us.includes(z)); if (libres.length === pendientes.length) pendientes.forEach((i, j) => { X[i] = { x: libres[j] }; }); }
    const pa = plano(todo).match(/paso (?:de )?(\d+(?:[.,]\d+)?)/), x0 = plano(todo).match(/(?:inicio|empezando en|desde) (?:en |de )?(-?\d+(?:[.,]\d+)?)/);
    if (S) { const P = puntosDe(S, propio) || (S.et.every(e => !e.t) && puntosDe(S, todo)); if (P) S.et = S.et.map((e, i) => ({ n: e.n, p: P[i] })); if (!S.nombre) S.nombre = 'salida'; }
    return { V, S, X: X.map(x => x && x.x), r: R ? R.r : '', pa: pa ? pa[1] : '', x0: pa && x0 ? x0[1] : '' };
  };
  // lo que el lector pone en la calculadora. «completo» cuando piden el sistema entero y no solo grados
  const lee = (todo, propio, completo) => {
    const q = leeSistema(todo, propio), sin = x => !x.et.length || (!x.dado && x.et.some(e => !e.t && e.p === undefined)), pideGrado = completo || /grado|pertenec|μ/i.test(propio), falta = []; if (!completo) { q.V = q.V.slice(0, 1); q.S = null; q.r = ''; if (!pideGrado && /soporte|n[uú]cleo/i.test(propio)) q.X = []; }
    const v = { e1: q.V[0].et.length || q.X[0] ? renglones(q.V[0], q.X[0] || undefined) : '', e2: q.V[1] ? renglones(q.V[1], q.X[1] || undefined) : '', s: q.S ? renglones(q.S) : '', r: q.r, pa: q.pa || '10', x0: q.x0 };
    if ([...q.V, ...(q.S ? [q.S] : [])].some(sin)) falta.push(FALTA); if (completo && !q.r) falta.push('las reglas'); if (completo && !q.S && !q.V.some(sin)) falta.push('los números de la salida'); if (pideGrado) q.V.forEach((x, i) => { if (x.dado) x.et.forEach(e => { if (e.g === null) falta.push(`el grado de «${e.n}»`); }); else if (!q.X[i]) falta.push(`el valor de ${x.nombre}`); });
    const dos = q.V.length > 1, tab = q.r && !/^si\b/i.test(q.r), nr = q.r ? q.r.split('\n').length - (tab ? 1 : 0) : 0, leido = [...q.V.map((x, i) => [x.nombre, x.dado ? '' : q.X[i] || '']).filter(l => l[1]), ...q.V.filter(x => x.et.length).map(x => x.dado ? ['grados de ' + x.nombre, x.et.filter(e => e.g !== null).map(e => `${e.n} ${N(e.g)}`).join('; ')] : [dos ? 'etiquetas de ' + x.nombre : 'etiquetas', x.et.map(e => e.n).join(', ')]), ...(q.S ? [['salida', q.S.et.map(e => e.n + (e.p !== undefined ? ' ' + N(e.p) : '')).join(', ')]] : []), ...(nr ? [['reglas', tab ? `tabla de ${nr} por ${q.V[1].et.length}` : String(nr)]] : [])];
    return { calc: 'sistema', v, leido, ...(falta.length ? { falta } : {}) };
  };
  // «¿con qué valores el grado de «media» es 0,6?», «μ(F)=0,3, μ(T)=0,9 y μ(C)=0»
  const inversa = (todo, propio) => {
    const q = leeSistema(todo, ''), E = q.V[0].et, t = plano(propio).replace(/μ/g, 'mu'), D = []; let m; const re = new RegExp(`mu\\s*_?\\s*\\(?\\s*([a-z ]+?)\\s*\\)?\\s*=\\s*(${NUM})`, 'g'); while ((m = re.exec(t))) D.push([m[1], m[2]]);
    if (!D.length) { const g = t.match(new RegExp(`(?:sea|es|vale|de|igual a|=)\\s*(${NUM})`)), b = busca(t.replace(/\b(?:grado|pertenencia|valor(?:es)?)\b/g, w => ' '.repeat(w.length)), E); if (g && b) D.push([plano(b.e.n), g[1]]); else if (g) D.push(['', g[1]]); } if (!D.length) return null;
    const con = D.map(([k, g]) => ({ k, g, e: E.find(e => plano(e.n) === k && e.t) })), leido = con.map(d => [d.k ? `grado en ${d.e ? d.e.n : d.k.length < 3 ? d.k.toUpperCase() : d.k}` : 'grado', d.g]);
    if (con.some(d => !d.e)) return { falta: ['los cuatro números del trapecio, que están en la figura'], calc: 'difusa', v: { q: 'x', t: '', m: con[0].g, et: con[0].k }, leido };
    if (con.length === 1) return { calc: 'difusa', v: { q: 'x', t: con[0].e.t.map(z => N(z, 6)).join(' '), m: con[0].g }, leido };
    const en = (d, x) => Math.abs(mu(d.e.t, x) - num(d.g)) < .006, pasos = [], posibles = []; for (const d of con) { const g = num(d.g), [A, B, C1, E1] = d.e.t; if (g <= 0 || g >= 1) { pasos.push(P(`${d.e.n} vale ${d.g}: x está ${g <= 0 ? `fuera de su soporte, que va de ${N(A)} a ${N(E1)}` : `en su núcleo, de ${N(B)} a ${N(C1)}`}.`)); continue; } const L = [B > A ? A + g * (B - A) : null, E1 > C1 ? E1 - g * (E1 - C1) : null].filter(z => z !== null); pasos.push(P(`${d.e.n} vale ${d.g} en:`, L.map(z => `x=${n(z)}`).join('\\qquad '))); posibles.push(...L); }
    const si = [...new Set(posibles.map(z => N(z)))].filter(z => con.every(d => en(d, num(z)))); return { sol: { pasos: [...pasos, P('Sirve el valor que cumple todas a la vez.')], fin: si.length ? `x = ${si.join(' o x = ')}.` : 'Ningún valor cumple todas a la vez. Revisa los números de la figura.' }, leido };
  };
  // «¿cuál es el grado de «media y alta»?» con los trapecios ya leídos
  const frase = (todo, propio) => {
    const q = leeSistema(todo, propio); if (q.V.some(x => !x.et.length || x.et.some(e => !e.t)) || q.V.some((_, i) => !q.X[i])) return null; const V = q.V.map((x, i) => variable(renglones(x, q.X[i]), x.nombre)), F = []; for (const m of propio.matchAll ? propio.matchAll(/[«"“]([^«»"“”]{2,60})[»"”]/g) : []) F.push(m[1]); if (!F.length) return null; grados(V); const pasos = V.map(fuzz), fin = [];
    for (const f of F) { const a = condicion(f, V); if (!a) return null; fija(a); pasos.push(P(`«${f}»: ${a.op === 'y' ? 'el menor' : a.op === 'o' ? 'el mayor' : a.op === 'no' ? '1 menos el grado' : 'el grado tal cual'}. ${dice(a)}.`)); fin.push(`El grado de «${f}» es ${N(grado(a))}.`); } return { sol: { pasos, fin: fin.join(' ') }, leido: lee(todo, propio).leido };
  };
  // «¿cambia el resultado si se elimina la regla R3?»: se hace la cuenta con ella y sin ella
  const sinRegla = (todo, propio, previos) => {
    const m = plano(propio).match(/(?:elimin|quit|suprim|borr|omit|sac|retir|descart|\bsin\b|no (?:se )?(?:us|aplic|consider|tien))\w*(?: (?:en cuenta|se|la|el|a|esta|dicha))* ?(?:regla)?(?: (?:numero|no\.?|n°))? ?r?_?\{?(\d)\b/); if (!m) return null; const q = [...(/\d/.test(propio.replace(m[0], ' ').replace(/[a-z]\d/gi, ' ')) ? [propio] : []), ...(previos || []), propio].map(z => lee(todo, z, 1)).reduce((a, b) => a && !a.falta ? a : b); if (q.falta) return q;
    const L = q.v.r.split('\n'), k = +m[1]; if (/^si\b/i.test(L[0]) === false || k < 1 || k > L.length || L.length < 2) return null; const con = RA.calculaCon('sistema', q.v), prueba = r => { try { return RA.calculaCon('sistema', { ...q.v, r }); } catch (e) { return null; } }, sola = prueba(L[k - 1]), sin = prueba(L.filter((_, i) => i !== k - 1).join('\n'));
    const G = o => Object.keys(con.G).map(z => `${z} ${N((o && o.G[z]) || 0)}`).join(', '), sal = sola ? Object.keys(sola.G)[0] : '', g = sola ? sola.G[sal] : 0, queda = sal && sin ? sin.G[sal] || 0 : 0, igual = sin && (!sola || queda >= g), x = z => N(z.x, 2), uni = con.x === undefined ? '' : `: ${x(con)}`;
    const pasos = [P(`Con todas las reglas las salidas quedan así: ${G(con)}.${uni ? ` El resultado es ${x(con)}.` : ''}`), P(!sola ? `La regla ${k} da 0 con estos datos: no aporta nada.` : `La regla ${k} llega a «${sal}» con ${N(g)}. ${igual ? `Otra regla ya le da ${N(queda)} a «${sal}», y de las dos se toma la mayor.` : queda ? `Sin ella, a «${sal}» solo le queda ${N(queda)}.` : `Ninguna otra regla llega a «${sal}», así que sin ella se queda en 0.`}`), ...(sin ? [P(`Sin la regla ${k}: ${G(sin)}.${uni ? ` El resultado es ${x(sin)}.` : ''}`)] : [])];
    return { sol: { pasos, fin: !sin ? 'Sí cambia: sin esa regla no se cumple ninguna otra y no hay resultado.' : igual ? `No cambia${uni ? `: sigue en ${x(con)}` : ''}. ${sola ? `«${RA.mayus(sal)}» ya vale ${N(queda)} sin la regla ${k}.` : `La regla ${k} da 0.`}` : `Sí cambia${uni ? `: pasa de ${x(con)} a ${x(sin)}` : ''}.` }, leido: [...q.leido, ['se quita', 'regla ' + k]], calc: q.calc, v: q.v };
  };
  RA.difuso = { sinRegla, variable, reglas, numeros, busca, plano, mu, lee, frase, inversa };
}
