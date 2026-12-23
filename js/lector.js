// Lector: saca los números de un enunciado y, en cada inciso, los pone en la calculadora que toca.
// RA.leer(texto) devuelve una lista con un objeto por inciso:
//   { k, id, calc, v, leido: [[qué, cuánto]], supuse: [frases], sobran: [números sin usar], falta: [qué], nota, sol, palabra }
// palabra = 1 cuando la respuesta no es un cálculo sino una explicación («¿qué tipo de error…?»)
// Regla de la casa: si falta un dato, no lo inventa. Dice qué falta y no resuelve.
// RA.detectar elige el chivo de cada inciso; aquí hay un armador por chivo (A.E2, A.H1…) que busca los datos primero
// en el inciso, después en el enunciado común y al final en los incisos anteriores.
window.RA = window.RA || {};
{
  const { num, N, n: T, P, red } = RA.nums, { zt, combx } = RA.dist;

  /* ---------- Del texto a cantidades ---------- */
  const PAL = { tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100 };
  const CUANTO = 'exactamente|justamente|justo|al menos|por lo menos|como minimo|a lo sumo|como maximo|no mas de|solo|solamente|mas de|menos de|hasta|escog\\w+|elig\\w+|elijen|sac\\w+|extra\\w+|selecciona\\w*|tom\\w+';
  const TIEMPO = { ms: .001, milisegundo: .001, milisegundos: .001, s: 1, seg: 1, segundo: 1, segundos: 1, min: 60, minuto: 60, minutos: 60, h: 3600, hr: 3600, hora: 3600, horas: 3600, dia: 86400, dias: 86400, semana: 604800, semanas: 604800 };
  const CALEND = { mes: 1, meses: 1, ano: 12, anos: 12 };
  const MEDIDA = new Set('g kg mg gramo gramos kilogramo kilogramos kilo kilos m metro metros cm centimetro centimetros mm milimetro milimetros km kilometro kilometros l litro litros ml mililitro mililitros v voltio voltios volt volts a ampere amperes w watt watts kw kilowatts kilowatt hz mb gb kb byte bytes megabytes mbps grado grados c peso pesos cup usd euro euros dolar dolares punto puntos pie pies pulgada pulgadas libra libras onza onzas tonelada toneladas hectarea hectareas ppm rpm unidad unidades db decibeles decibelios mmhg lux pascales pa bar atm newton newtons n j joules cal kcal calorias bits bit pixeles pixel nm um ha acres centavos'.split(' '));
  const VACIA = new Set('y o e u a al de del por con en es son fue era para que se si no ni la el los las un una lo le como pero cuando donde entre sobre sin mas menos sean sea salgan salga salen tienen tiene tengan tenga esten estan lleguen llegue llegan llegaron ocurran usan usa dijeron dicen mejoraron mejoran apoyan apoya prefieren fueron eran cumplen respondieron veces'.split(' '));
  const tiempo = u => { u = (u || '').replace(/[²2]$/, ''); return TIEMPO[u] ? ['t', TIEMPO[u]] : CALEND[u] ? ['c', CALEND[u]] : null; };

  const plano = s => RA.plano(s);
  const normal = s => RA.plano(s).replace(/[−–]/g, '-').replace(/[\u00a0\u202f]/g, ' ')
    .replace(/(\d) ?por ciento\b/g, '$1 %').replace(/\bcada mil\b/g, 'cada 1000').replace(/\bcada cien\b/g, 'cada 100').replace(/(\d) mil\b/g, '$1000')
    .replace(/\b(?:un )?cuarto de hora\b/g, '15 minutos').replace(/\b(?:una )?hora y media\b/g, '1,5 horas').replace(/\bmedia hora\b/g, '0,5 horas').replace(/\bmedi[oa] (minuto|dia|segundo|ano|mes|semana|kilo|metro|litro|grado|punto)\b/g, '0,5 $1s')
    .replace(new RegExp(`\\b(${Object.keys(PAL).join('|')})\\b`, 'g'), m => PAL[m])
    .replace(new RegExp(`\\b(${CUANTO}) (un|una|uno|dos)\\b(?! muestra)`, 'g'), (m, a, b) => `${a} ${b === 'dos' ? 2 : 1}`)
    .replace(/\bdos (?=(?:horas|minutos|segundos|dias|semanas|meses|anos)\b)/g, '2 ').replace(/\bun[oa]? (?=(?:minuto|hora|dia|semana|mes|ano)\b)/g, '1 ')
    .replace(/\b(mas|menos) de la mitad\b/g, '$1 del 50 %')
    .replace(/\b([1-9]\d{0,2})\.000\b/g, '$1000').replace(/\b([1-9]\d{0,2})\.(\d{3})(?= [a-z]{4,}s\b)/g, (m, a, b, i, t) => (tiempo(t.slice(i + m.length + 1).match(/^[a-z]+/)[0]) || MEDIDA.has(t.slice(i + m.length + 1).match(/^[a-z]+/)[0]) ? m : a + b))
    .replace(/(^|[^\d.,])(\d{1,3}) (\d{3})(?![\d.,]*\d)(?! \d)/g, (m, a, b, c) => (c[0] === '0' || b.length === 1 ? a + b + c : m));

  const NOMBRES = 'material|grupo|metodo|version|marca|tipo|maquina|linea|ruta|detector|parte|tabla|ejercicio|pregunta|proceso|planta|servidor|nodo|figura|inciso|proveedor|turno|prueba|test|tratamiento|variedad|muestra|algoritmo|causa|ascensor|sintoma', GRUPO = new RegExp(`\\b(?:${NOMBRES}) $`), UNO = new RegExp(`primer|\\b(?:${NOMBRES}) (?:1|a)\\b`), DOS = new RegExp(`segund|\\b(?:${NOMBRES}) (?:2|b)\\b`);
  const NUM = '-?\\d+(?:[.,]\\d+)?';
  // lee un trozo: cantidades con su unidad, listas de datos y razones como 5:2:2:1
  const lee = s => {
    const t = normal(s), Q = [], en = {}, listas = [], tapa = [], rz = t.match(/\d+(?:\s*:\s*\d+)+/); let m;
    if (rz) tapa.push([rz.index, rz.index + rz[0].length]);
    const dentro = i => tapa.some(z => i >= z[0] && i < z[1]);
    const ponLista = (i, txt, x) => { const ant = t.slice(Math.max(0, i - 90), i), frase = ant.split(/[.?]\s/).pop(); tapa.push([i, i + txt.length]); if (/(?:alfa|α|confianza|signific\w*)[^\d]{0,12}$/.test(ant)) return; listas.push({ i, f: i + txt.length, x, ant: frase, pv: /p-? ?val/.test(frase) || /p-? ?val[^.]*\.?[^.]*\{[^}]*$/.test(t.slice(0, i)) }); };
    for (const re of [/\d+(?:,\d+){3,}/g, new RegExp(`(?:^|\\n)[ \\t]*${NUM}[ \\t]*(?:\\n[ \\t]*${NUM}[ \\t]*){3,}(?=\\n|$)`, 'g'), new RegExp(`${NUM}(?:(?:\\s*;\\s*|, +|,? +y +|\\s*\\|\\s*|[ \\t]+)${NUM}){2,}`, 'g')]) while ((m = re.exec(t))) {
      if (dentro(m.index) || /[\w.,]/.test(t[m.index - 1] || ' ')) continue;
      const junta = re.source.startsWith('\\d+(?:,'), x = (junta ? m[0].split(',') : m[0].match(new RegExp(NUM, 'g'))).map(num);
      if (!/[;,|y]/.test(m[0].replace(/\d,\d/g, '')) && x.length < 4) continue;
      ponLista(m.index, m[0], x);
    }
    const re = new RegExp(`${NUM}(?:\\/\\d+(?:[.,]\\d+)?)?`, 'g');
    while ((m = re.exec(t))) {
      let i = m.index, s = m[0]; const a = t[i - 1] || ' ';
      if (dentro(i) || /[a-zα-ω_\d\u0304]/.test(a) && s[0] !== '-' || (a === '.' && /[a-z\d]/.test(t[i - 2] || ''))) continue; // x1, H0, Tabla A.3
      if (s[0] === '-' && /[a-z\d)]/.test(a)) { s = s.slice(1); i++; }
      if (/^\d$/.test(s) && GRUPO.test(t.slice(Math.max(0, i - 14), i))) continue; // «material 2» es un nombre, no un dato
      if (!t.slice(0, i).trim() && /^[.)]-?\s/.test(t.slice(i + s.length))) continue; // número del ejercicio al principio
      let f = i + s.length, v = num(s); const g = t.slice(f).match(/^ ?(%|°? ?[a-z]+(?:\/[a-z]+)?[²2]?)/), u = g ? g[1].replace(/[° ]/g, '') : '', fam = tiempo(u);
      if (fam) { const w = f + g[0].length, h = t.slice(w).match(/^(?: y| con|,)? (\d+(?:[.,]\d+)?) ([a-z]+)/), f2 = h && tiempo(h[2]); if (f2 && f2[0] === fam[0] && f2[1] < fam[1]) { v += num(h[1]) * f2[1] / fam[1]; f = w + h[0].length; } else if (/^ y medi[ao]\b/.test(t.slice(w))) { v += .5; f = w + 8; } }
      const q = { i, f, v, u, pct: u === '%', raw: s, fin: i + s.length }; Q.push(q); en[i] = q; re.lastIndex = Math.max(re.lastIndex, f);
    }
    return { t, Q, en, listas, razon: rz ? rz[0].split(':').map(Number) : null, nivel: new Set() };
  };

  // cantidades que vienen justo después de una expresión; de cada cantidad se queda con la expresión más larga
  const tras = (D, res, ok) => {
    const R = {};
    res.forEach(re => { const g = new RegExp(`${re}(?=${NUM})`, 'g'); let m; while ((m = g.exec(D.t))) { const e = m.index + m[0].length, q = D.en[e]; if (q && !D.nivel.has(q.i) && (!ok || ok(m[0], q)) && (!R[e] || R[e].pre.length < m[0].length)) R[e] = { ...q, pre: m[0] }; g.lastIndex = m.index + 1; } });
    return Object.values(R).sort((a, b) => a.i - b.i);
  };
  // «media de 68 pulsaciones» es un valor; «la media de 25 estudiantes fue de 82», un conteo
  const esConteo = (D, q, h) => cosa(q) && !(/^ ?(?:de|fue|es|era|dio|=|:|fue de|es de|era de|igual a|resulto)? ?$/.test(h) && !/^ [a-z]+ (?:[a-z\d]+ ){0,6}(?:fue|es|era|resulto|dio) (?:de )?\d/.test(D.t.slice(q.fin)));
  const luego = (D, re, lim, ok) => {
    const R = [], g = new RegExp(re, 'g'); let m;
    while ((m = g.exec(D.t))) { const e = m.index + m[0].length; for (const q of D.Q) { if (q.i < e || D.nivel.has(q.i)) continue; const h = D.t.slice(e, q.i); if (h.length > lim || /[;?]|\.\s/.test(h)) break; if (esConteo(D, q, h)) continue; if (ok(m[0] + h, q) && !R.some(r => r.i === q.i)) R.push({ ...q, pre: m[0] + h }); break; } }
    return R;
  };
  const conv = (q, u, cuad) => { const a = tiempo(q.u), b = tiempo(u); return a && b && a[0] === b[0] ? q.v * (a[1] / b[1]) ** (cuad ? 2 : 1) : q.v; }; // a la unidad de otra cantidad

  /* ---------- Qué es cada cantidad ---------- */
  const ENL = '(?:\\s+(?:del?|al?|con|es|sea|fuera|sube|baja|aumenta|disminuye|cambia|pasa|un|una|el|la|nivel|igual)|\\s*[:=(,])*\\s*';
  // niveles de confianza o de significación, en el orden en que salen; siempre como α
  const niveles = D => {
    const R = [], pon = (q, c) => { let v = q.v; if (q.pct || v >= 1) v /= 100; if (!(v > 0 && v < 1)) return; const a = c === 'c' ? (v < .5 ? v : 1 - v) : v > .5 ? 1 - v : v; if (a < .3 && !R.some(r => r.i === q.i)) R.push({ i: q.i, a: red(a, 6) }); };
    for (const q of tras(D, ['(?:alfa|α)' + ENL, 'signific\\w+' + ENL])) pon(q, 'a');
    for (const q of tras(D, ['confianza' + ENL])) pon(q, 'c');
    for (const q of tras(D, ['intervalos? (?:de confianza )?(?:del?|al) (?:un )?'], (p, q) => q.pct && q.v >= 50)) pon(q, 'c');
    for (const q of D.Q) { const d = D.t.slice(q.fin, q.fin + 40); if (/^ ?%? ?(?:de |en |\()?(?:nivel de |la )?confianza/.test(d)) pon(q, 'c'); else if (/^ ?%? ?de (?:nivel de )?signific/.test(d)) pon(q, 'a'); }
    if (!R.length) for (const q of D.Q) if (q.pct && q.v >= 80 && /(?:\bal|\bcon(?: un| el)?) $/.test(D.t.slice(0, q.i))) pon(q, 'c');
    for (const r of R) D.nivel.add(r.i);
    return R.sort((a, b) => a.i - b.i);
  };
  const HIP = /al menos|por lo menos|a lo sumo|como (?:minimo|maximo)|mayor|menor|superior|inferior|mas de|menos de|exced|supera|sobrepasa|diferente|distint|difier|no pasa|no llega|igual/;
  const AJENO = /confianza|signific|alfa|α|shapiro|error|proporcion|\b[nsp] ?=|muestra de|probabilidad/;
  const cosa = q => Number.isInteger(q.v) && q.v >= 2 && !q.pct && q.u && !MEDIDA.has(q.u) && !VACIA.has(q.u) && !tiempo(q.u) && !/[/²]/.test(q.u);
  // «medias de 8 y 7»: también la segunda
  const yOtra = (D, L, plural) => { const R = [...L]; for (const q of L) if (plural.test(q.pre)) { const m = D.t.slice(q.f).match(/^(?: ?[a-z/²%]+)? y (?:de )?(?=\d)/), o = m && D.en[q.f + m[0].length]; if (o && !R.some(r => r.i === o.i)) R.push({ ...o, pre: q.pre }); } return R.sort((a, b) => a.i - b.i); };
  const medias = D => yOtra(D, [...tras(D, ['(?:^|[^a-z])x(?:\u0304| ?barra)(?:_?\\{?[12]\\}?)? ?= ?', ]), ...luego(D, '\\b(?:medi[ao]s?|promedios?)\\b', 90, p => !HIP.test(p) && !AJENO.test(p) && !/varianza|desviacion/.test(p)), ...D.Q.filter(q => !D.nivel.has(q.i) && /^(?: ?[a-z/]+)? (?:en|de|como) (?:promedio|media)\b/.test(D.t.slice(q.fin)))], /^(?:medias|promedios)/);
  const desvs = D => yOtra(D, [...tras(D, ['(?:^|[^a-z])(?:s|σ|sigma)(?:_?\\{?[12]\\}?)? ?= ?', ]), ...luego(D, '\\bdesviaci\\w+', 100, p => !HIP.test(p) && !/varianza|\b[nx] ?=|confianza|signific/.test(p))], /^desviaciones/);
  const varis = D => yOtra(D, [...tras(D, ['(?:^|[^a-z])(?:s|σ|sigma) ?(?:²|\\^2|\\^\\{2\\}) ?= ?']), ...luego(D, '\\bvarianzas?\\b', 90, p => !HIP.test(p) && !/desviacion|\b[nx] ?=|confianza|signific/.test(p))], /^varianzas/);
  const MUES = '\\bmuestras?(?: (?:aleatorias?|al azar|simples?|piloto|independientes?|de tamanos?|de|con|formada por|compuesta por|tomada|n ?=|mas|total))* ?';
  const tamanos = D => {
    const A = tras(D, ['(?:^|[^a-z])n(?:_?\\{?[12]\\}?)? ?= ?', '\\bde tamano ']), M = yOtra(D, tras(D, [MUES], (p, q) => Number.isInteger(q.v) && q.v > 1 && !q.pct), /^muestras/), ya = new Set([...medias(D), ...desvs(D), ...varis(D)].map(q => q.i)), C = D.Q.filter(q => cosa(q) && !ya.has(q.i) && !D.nivel.has(q.i) && !HIP.test(D.t.slice(Math.max(0, q.i - 14), q.i)));
    if (A.length) return A; const R = [...M, ...C.filter(q => !M.some(r => r.i === q.i))]; if (R.length) return R;
    return tras(D, ['(?:entrevist|encuest|analiz|examin|revis|seleccion|observ|consult|midi|pes|prob)\\w* (?:a |los |las |unas? )?', '\\ben '], (p, q) => Number.isInteger(q.v) && q.v > 1 && !q.pct && !ya.has(q.i) && !tiempo(q.u) && (!/^\W*en $/.test(p) || /^(?:puntos|unidades|veces)$/.test(q.u))).concat(D.Q.filter(q => q.u === 'veces' && q.v > 1), tras(D, ['\\b(?:durante|segun|en|por) '], (p, q) => Number.isInteger(q.v) && q.v > 4 && !ya.has(q.i) && /^(?:dias|semanas|meses|horas|noches)$/.test(q.u))); // «entrevista a 35 y…», «en 32 puntos»
  };
  // «340 de 500», «De 400 encuestados, 260 usan»: parejas [x, n]
  const pares = D => {
    const R = [], ent = q => Number.isInteger(q.v) && q.v >= 0 && !q.pct && !D.nivel.has(q.i) && !MEDIDA.has(q.u) && !tiempo(q.u), Q = D.Q;
    for (let k = 0; k + 1 < Q.length; k++) {
      const a = Q[k], b = Q[k + 1], g = D.t.slice(a.fin, b.i); if (!ent(b) || b.v < 2) continue;
      if (ent(a) && a.v <= b.v && /^ ?(?:(?!y )[a-z]+ ){0,2}(?:de|entre|sobre) (?:los |las |cada |sus |ell[oa]s |un total de |una muestra de |un grupo de )*$/.test(g)) { R.push([a, b]); k++; }
      else if (a.pct && !D.nivel.has(a.i) && /^ ?% (?:de|entre) (?:los |las |sus |un total de |una muestra de |un grupo de )*$/.test(g)) { R.push([{ ...a, v: Math.round(a.v * b.v / 100), deP: a.v }, b]); k++; }
    }
    if (!R.length) for (let k = 0; k + 1 < Q.length; k++) if (cosa(Q[k]) && Q[k + 1].pct && !D.nivel.has(Q[k + 1].i) && /^(?: [a-z]+){1,7},? (?:(?:solo |un |el )*)$/.test(D.t.slice(Q[k].fin, Q[k + 1].i))) { R.push([{ ...Q[k + 1], v: Math.round(Q[k].v * Q[k + 1].v / 100), deP: Q[k + 1].v }, Q[k]]); k++; } // «de 300 hombres, el 40 %»
    if (R.length) return R;
    const E = Q.filter(ent), M = tras(D, [MUES], (p, q) => ent(q) && q.v > 1)[0]; let k = M ? E.findIndex(q => q.i === M.i) : 0;
    if (E.length > 3 && E[0].u && E[1].u && E[0].u === E[2].u && E[1].u === E[3].u && E[0].u !== E[1].u && E[2].v <= E[0].v && E[3].v <= E[1].v) return [[E[2], E[0]], [E[3], E[1]]]; // «80 mujeres y 70 hombres… 52 mujeres y 35 hombres»
    for (; k + 1 < E.length; k++) if (E[k].v > 1 && E[k + 1].v <= E[k].v) { R.push([E[k + 1], E[k]]); k++; }
    if (!R.length && E.length === 2 && E[0].v < E[1].v && /total|encuest|entrevist|muestra|consult/.test(D.t.slice(E[0].fin, E[1].i + 40))) R.push([E[0], E[1]]);
    return R;
  };
  const alReves = (c, p, sup) => { const D = todas(c).find(D => pares(D).some(x => x[0].i === p[0].i && x[0].v === p[0].v)), z = D ? D.t.slice(p[0].fin, p[0].fin + 22) : ''; if (!/^ (?:de ell[oa]s |[a-z]+ )?no (?!fum|vacun)/.test(z) || /\bno (?:cumpl|pas|apr|func|est|tien|us|son|lleg)/.test(c.own.t + ' ' + (D === c.own ? '' : D.t.slice(0, p[0].i)))) return p[0].v; sup.push(`cuento los que sí: ${N(p[1].v)} − ${N(p[0].v)} = ${N(p[1].v - p[0].v)}`); return p[1].v - p[0].v; };
  const DIR = [
    ['<', '(?:al menos|por lo menos|como minimo|minimo|no menos de|no (?:es|sea|son) (?:menor|inferior|menos) (?:que|del?|al?)|mayor(?:es)? o igual(?:es)? (?:que|al?)|>=|≥)'],
    ['>', '(?:a lo sumo|como maximo|maximo|no mas de|no (?:supera|sobrepasa|excede|pasa|exceda|supere|pase)n?(?: del?)?|no (?:es|sea|son) (?:mayor|superior|mas) (?:que|del?|al?)|menor(?:es)? o igual(?:es)? (?:que|al?)|<=|≤)'],
    ['>', '(?:mas del?|mayor(?:es)? (?:que|del?|al?)|superior(?:es)? al?|superan?|exceden?(?: del?)?|sobrepasan?|por encima del?|>)'],
    ['<', '(?:menos del?|menor(?:es)? (?:que|del?|al?)|inferior(?:es)? al?|por debajo del?|<)'],
    ['=', '(?:diferentes? (?:del?|al?)|distint[oa]s? (?:del?|al?)|difieren? del?|ha cambiado del?|igual(?:es)? al?)'],
  ];
  const hipotesis = (D, ok) => { const R = {}; for (const [h, re] of DIR) for (const q of tras(D, [`${re}(?: (?:de|del|el|la|los|las|un|una))* ?`], (p, q) => ok(q) && !/error[^.;?]{0,50}$/.test(D.t.slice(0, D.t.indexOf(p) >= 0 ? q.i - p.length : q.i)))) if (!R[q.i] || R[q.i].pre.length < q.pre.length) R[q.i] = { ...q, h }; return Object.values(R).sort((a, b) => a.i - b.i); };
  // hacia dónde apunta la pregunta cuando no trae número: «¿es mayor?», «¿reduce…?»
  const rumbo = t => {
    const q = (t.match(/[^.?]*\?/g) || [t]).join(' ').replace(/cambia\w* (?:su |la )?(?:decision|conclusion)/g, '');
    if (/diferen|distint|ha\w* cambiado|\bcambi[aoó]|iguales|difier|influye|afecta/.test(q)) return { h: '=', i: 0, q };
    const a = q.search(/\b(?:menor|menos|inferior|reduc|reduj|dismin|baj[aoe]|mas (?:rapid|cort|barat|liger|baj))/), b = q.search(/\b(?:mayor|mas\b|superior|aument|increment|sube|subio|supera|exced|mejor)/);
    return a < 0 && b < 0 ? null : { h: b < 0 || (a >= 0 && a <= b) ? '<' : '>', i: a < 0 ? b : b < 0 ? a : Math.min(a, b), q };
  };
  // «exactamente 2», «al menos uno», «entre 3 y 5»
  const cuantos = t => {
    const C = [[/\bentre (\d+(?:[.,]\d+)?)(?: ?[a-z/%]+)? y (\d+(?:[.,]\d+)?)/, m => ({ r: 'e', a: num(m[1]), b: num(m[2]) })], [/\bde (\d+) a (\d+)\b/, m => ({ r: 'e', a: +m[1], b: +m[2] })], [/\bningun[oa]?\b|\bni 1\b|\bni un[oa]?\b/, () => ({ r: '=', a: 0 })],
      [/\b(?:no mas de|a lo sumo|como maximo|hasta) (\d+(?:[.,]\d+)?)/, m => ({ r: '<', a: num(m[1]), i: 1 })], [/\b(\d+(?:[.,]\d+)?)(?: [a-z]+)? o menos\b/, m => ({ r: '<', a: num(m[1]), i: 1 })],
      [/\b(?:al menos|por lo menos|como minimo|no menos de) (\d+(?:[.,]\d+)?)/, m => ({ r: '>', a: num(m[1]), i: 1 })], [/\b(\d+(?:[.,]\d+)?)(?: [a-z]+)? o mas\b/, m => ({ r: '>', a: num(m[1]), i: 1 })],
      [/\b(?:mas del?|mayor(?:es)? (?:que|del?|al?)|superior(?:es)? al?|superen?|exced[ae]n?(?: del?)?|pasen? del?|por encima del?|>) ?(?:los |las )?(\d+(?:[.,]\d+)?)/, m => ({ r: '>', a: num(m[1]) })],
      [/\b(?:menos del?|menor(?:es)? (?:que|del?|al?)|inferior(?:es)? al?|por debajo del?|antes de|no llegu?en? a|<) ?(?:los |las )?(\d+(?:[.,]\d+)?)/, m => ({ r: '<', a: num(m[1]) })],
      [/\b(?:exactamente|justamente|justo|solo|solamente) (\d+)/, m => ({ r: '=', a: +m[1] })]];
    let mejor = null; for (const [re, f] of C) { const m = t.match(re); if (m && (!mejor || m.index < mejor.x)) mejor = { ...f(m), x: m.index, z: m.index + m[0].length }; }
    return mejor;
  };
  // en variables que se cuentan, «más de 3» empieza en 4 y «menos de 3» termina en 2
  const entero = q => q && (q.r === '>' && !q.i ? { ...q, a: q.a + 1 } : q.r === '<' && !q.i ? { ...q, a: q.a - 1 } : q);

  /* ---------- Piezas para armar cada caso ---------- */
  const S = x => (typeof x === 'number' ? N(x, 5) : x), pc = a => N(100 - a * 100, 3);
  const todas = c => [c.own, c.base, ...c.antes];
  const uno = (c, f, cond) => { for (const D of todas(c)) { const r = f(D).filter(q => !cond || cond(q)); if (r.length) return r[0]; } return null; };
  const listasDe = c => { for (const D of [c.own, c.base, ...c.antes]) { let L = D.listas.filter(l => !l.pv); if (L.length > 1) { const s = L.filter(l => !l.x.every((x, i) => x === i + 1)); if (s.length) L = s; } if (L.length) return L; } return []; };
  const texto = c => todas(c).map(D => D.t).join(' . ');
  const alfaDe = (c, sup) => { for (const D of todas(c)) if (D.nv.length) return D.nv[0].a; sup.push('α = 0,05, porque no lo dice'); return .05; };
  const confDe = (c, sup) => { for (const D of todas(c)) if (D.nv.length) return D.nv[0].a; sup.push('confianza del 95 %, porque no la dice'); return .05; };
  const res = x => { const m = x.length, me = x.reduce((a, b) => a + b, 0) / m; return { n: m, x: me, s: Math.sqrt(x.reduce((a, b) => a + (b - me) ** 2, 0) / (m - 1)) }; };
  const normalidad = (c, al) => { for (const D of todas(c)) { const m = D.t.match(/shapiro[^.;?]{0,90}?(\d[.,]\d+)/); if (m) return num(m[1]) >= al ? 'shapiro' : 'no'; } const t = texto(c); if (/no (?:es|son|sigue\w*|se distribuy\w+|tienen?|cumple\w*)[^.;,]{0,30}normal|sin suponer[^.;]{0,25}normal/.test(t)) return 'no'; return /normal/.test(t) ? 'si' : ''; };
  const OSUP = 'la población es normal: el enunciado no lo dice y n es menor que 30. Escríbelo como suposición en la prueba';
  // σ de la población o s de la muestra
  const esSigma = D => /desviacion[^.;]{0,40}poblacional|(?:^|[^a-z])(?:σ|sigma) ?= ?\d|(?:se (?:sabe|conoce)|conocid[ao])[^.;]{0,50}desviacion|desviacion[^.;]{0,60}conocid[ao]|normal\w*,? con (?:una )?(?:media[^.;]{0,35} y )?(?:una )?(?:desviacion|varianza)/.test(D.t);
  const frase = q => { const a = q.D.t.lastIndexOf('. ', q.i); return q.D.t.slice(a < 0 ? 0 : a, q.i); }, deMuestra = q => /muestra|observ|obtuv|midi|medicion|registr|\bdio\b|dieron|result|encontr|encuest/.test(frase(q));
  const mediaMuestra = (c, ref) => { const M = todas(c).flatMap(D => medias(D).map(q => ({ ...q, D }))).filter(q => !ref || !(q.i === ref.i && q.v === ref.v)), L = ref && M.some(q => q.v !== ref.v) ? M.filter(q => q.v !== ref.v) : M; return (ref && L.find(deMuestra)) || L[0] || null; };
  // un grupo: media, desviación y tamaño, o la lista de donde salen
  const grupo = (c, ref, sinMedia) => {
    const L = listasDe(c)[0], sale = { leido: [], falta: [] };
    if (L && L.x.length > 2) { const r = res(L.x); return { ...sale, x: red(r.x, 5), s: red(r.s, 5), n: r.n, L, leido: [['datos', L.x.map(z => N(z, 5)).join('; ')]] }; }
    const x = sinMedia ? null : mediaMuestra(c, ref), otra = ref && ref.sin ? q => !(q.i === ref.sin.i && q.v === ref.sin.v) : null, d = uno(c, desvs, otra), w = uno(c, varis, otra), m = uno(c, tamanos), u = ref ? ref.u : x ? x.u : '';
    if (!sinMedia) { if (x) sale.x = red(conv(x, u), 6); else sale.falta.push('la media de la muestra'); }
    if (d) { sale.s = red(conv(d, u), 6); sale.sigma = todas(c).some(D => desvs(D).some(q => q.i === d.i && q.v === d.v) && esSigma(D)); } else if (w) { sale.s2 = red(conv(w, u, 1), 8); sale.s = red(Math.sqrt(sale.s2), 6); } else sale.falta.push('la desviación o la varianza');
    if (m) sale.n = m.v; else sale.falta.push('cuántos datos hay, n');
    return sale;
  };
  // dos grupos con su resumen
  const dosGrupos = c => {
    const Ds = c.own.Q.length && medias(c.own).length ? [c.base, c.own] : [c.base, c.own, ...c.antes], jun = f => Ds.flatMap(D => f(D).map(q => ({ ...q, D }))), x = jun(medias), s = jun(desvs), w = jun(varis); let m = jun(tamanos), d = s.length >= 2 ? s.map(q => q.v) : w.length >= 2 ? w.map(q => red(Math.sqrt(q.v), 6)) : s.map(q => q.v); const xs = x.map(q => q.v);
    if (xs.length === 1 && d.length === 1) { const D = x[0].D, r = D.Q.filter(q => q.i > Math.max(x[0].i, s[0] ? s[0].i : 0) && !D.nivel.has(q.i) && !cosa(q)); if (r.length === 2) { xs.push(r[0].v); d = [d[0], r[1].v]; } } // «la marca B, 87,2 kg y 6,3 kg»
    if (xs.length === 1 && s.length === 2 && s[0].D === s[1].D) { const r = s[0].D.Q.filter(q => q.i > s[0].i && q.i < s[1].i && !cosa(q) && !s[0].D.nivel.has(q.i)); if (r.length === 1) xs.push(r[0].v); } // «y la de 12 alumnos fue 81 con s = 6»
    m = m.map(q => q.v); if (m.length === 1 && /cada (?:clase|marca|grupo|un[oa]|metodo|tipo|muestra)|amb[ao]s|(?:los|las) (?:dos|mism[oa]s)/.test(texto(c))) m.push(m[0]);
    const falta = []; if (xs.length < 2) falta.push('la media de cada grupo'); if (d.length < 2) falta.push('la desviación de cada grupo'); if (m.length < 2) falta.push('el tamaño de cada grupo');
    return { x: xs, s: d, n: m, falta, corte: x[1] };
  };
  // quién es el sujeto de la pregunta: el grupo 1 o el 2
  const sujeto = (q, uno, dos) => {
    const nb = (uno + ' ' + dos).match(/\b([a-z]{4,}) (?:a|1)\b(?=[^]*\b\1 (?:b|2)\b)/), U = nb ? new RegExp(`primer|\\b${nb[1]} (?:1|a)\\b`) : UNO, V = nb ? new RegExp(`segund|\\b${nb[1]} (?:2|b)\\b`) : DOS, a = q.search(U), b = q.search(V); if (a >= 0 || b >= 0) return a < 0 ? 2 : b < 0 || a < b ? 1 : 2;
    const W = s => new Set(s.split('¿')[0].match(/[a-z]{4,}/g) || []), A = W(uno), B = W(dos); for (const w of q.match(/[a-z]{4,}/g) || []) if (A.has(w) !== B.has(w)) return A.has(w) ? 1 : 2; return 0;
  };
  const gira = { '<': '>', '>': '<', '=': '=' };
  const MINIMA = 'Pide que la diferencia pase de un número, no solo que exista. En el numerador réstale también ese número: (x̄₁ − x̄₂ − d₀). La calculadora de aquí compara contra 0.';
  const minima = t => /(?:exced|super|mayor|menor|difer|mas|menos)\w*[^.;?]{0,70} en (?:mas de |menos de |al menos |por lo menos )?(?:\d|dos\b|un[oa]?\b)/.test(t);
  // porcentajes seguidos, con «el resto» en su sitio
  const cadena = D => { const Q = D.Q.filter(q => !D.nivel.has(q.i)), p = Q.filter(q => q.pct), L = (p.length ? p : Q.filter(q => q.v > 0 && q.v < 1)).map(q => ({ i: q.i, v: q.pct ? q.v : red(q.v * 100, 6), q })), re = /\b(?:el resto|l[oa]s? (?:demas|restantes?)|lo demas)\b/g; let m; while ((m = re.exec(D.t))) L.push({ i: m.index, r: 1 }); return L.sort((a, b) => a.i - b.i); };

  // el intervalo que ya pedía el enunciado antes del primer inciso
  const deBase = c => { const t = c.base.t; if (!/intervalo/.test(t)) return null; const id = pares(c.base).length ? 'E4' : /varianza/.test(t) && !medias(c.base).length ? 'E6' : 'E2', q = A[id]({ own: c.base, base: c.base, antes: [] }); if (!q || !q.calc) return null; const v = {}; for (const k in q.v) v[k] = typeof q.v[k] === 'number' ? N(q.v[k], 8) : q.v[k]; try { return { id, calc: q.calc, v, sol: RA.calculaCon(q.calc, v) }; } catch (e) { return null; } };

  /* ---------- Un armador por chivo ---------- */
  const A = {
    E2: c => { const sup = [], al = confDe(c, sup), g = grupo(c); if (g.falta.length) return { falta: g.falta, calc: 'icmedia', v: { x: g.x, s: g.s, ts: g.sigma ? 'o' : 's', n: g.n, c: pc(al) } }; let nor = normalidad(c, .05); if (!nor && g.n < 30) { nor = 'si'; sup.push(OSUP); } return { calc: 'icmedia', v: { x: g.x, s: g.s, ts: g.sigma ? 'o' : 's', n: g.n, c: pc(al), nor: nor === 'no' || !nor ? 'no' : 'si' }, leido: g.leido, s2: g.s2, sup }; },
    E4: c => { const sup = [], al = confDe(c, sup), p = uno(c, D => pares(D).map(x => ({ x }))); if (!p) return { falta: ['cuántos cumplen, x', 'de cuántos, n'], calc: 'icproporcion', v: { c: pc(al) } }; return { calc: 'icproporcion', v: { x: p.x[0].v, n: p.x[1].v, c: pc(al) }, sup }; },
    E6: c => { const sup = [], al = confDe(c, sup), g = grupo(c, null, 1); if (g.falta.length) return { falta: g.falta, calc: 'icvarianza', v: { q: g.s2 ? 'v' : 's', s: g.s2 || g.s, n: g.n, c: pc(al) } }; return { calc: 'icvarianza', v: g.s2 ? { q: 'v', s: g.s2, n: g.n, c: pc(al) } : { q: 's', s: g.s, n: g.n, c: pc(al) }, leido: g.leido, sup }; },
    E3: c => { const p = c.est; if (!p || !p.calc) return null; const nv = c.own.nv.find(q => pc(q.a) !== p.v.c); if (!nv) return null; const r = { calc: p.calc, v: { ...p.v, c: pc(nv.a) }, sup: [] }; r.despues = s => { const a = p.sol.amp, b = s.amp; s.fin += ` Antes la amplitud era ${N(a)} y ahora es ${N(b)}: ${b > a ? 'con más confianza el intervalo se ensancha y es menos preciso' : 'con menos confianza el intervalo se estrecha y es más preciso'}.`; }; return r; },
    E5: c => {
      const sup = [], al = confDe(c, sup), t = c.own.t, z = zt(al / 2), p = c.est || deBase(c);
      if (/mitad|doble de (?:la )?precis|duplicar la precis/.test(t) && /error|precis|amplitud/.test(t)) { if (!p || !p.sol || !p.sol.e) return { falta: ['el intervalo del que sale el error'] }; const e = p.sol.e / 2, prop = p.calc === 'icproporcion', ph = prop ? num(p.v.x) / num(p.v.n) : 0, s = num(p.v.s), r = prop ? z * z * ph * (1 - ph) / e / e : (z * s / e) ** 2, k = Math.ceil(r - 1e-6); return { sol: { pasos: [P('El error de antes, y su mitad:', `e=${T(p.sol.e)}\\qquad \\frac{e}{2}=${T(e)}`), P('Despejas n con ese error nuevo:', prop ? `n=\\frac{${T(z, 3)}^2\\cdot${T(ph)}\\cdot${T(1 - ph)}}{${T(e)}^2}=${T(r, 1)}` : `n=\\left(\\frac{${T(z, 3)}\\cdot${T(s)}}{${T(e)}}\\right)^2=${T(r, 1)}`), P('Atajo: el error se divide entre √n, así que para partirlo a la mitad la muestra se multiplica por 4.', `4\\cdot${p.v.n}=${4 * num(p.v.n)}`)], fin: `Hacen falta ${k} datos.` }, leido: [['mismos datos de antes', '']] }; }
      const eq = uno(c, D => tras(D, ['\\berror(?:es)?\\b[^.;?\\d]{0,75}?', '(?:a menos de|en menos de|en mas de|dentro de|no se \\w+ (?:en )?mas de) '], p => !/estandar|confianza|signific/.test(p))); if (!eq) return { falta: ['el error que se permite'] };
      const g = p && p.calc === 'icmedia' ? 'm' : p && p.calc === 'icproporcion' ? 'p' : '', d = uno(c, desvs), w = uno(c, varis), par = uno(c, D => pares(D).map(x => ({ x }))), tt = t + (g ? '' : ' ' + c.base.t), sm = /\bmedia\b|promedio|tiempo medio|medicion/.test(t) || (!g && (d || w) && !/proporcion|porcentaje/.test(tt)) ? 'm' : /proporcion|porcentaje|encuest/.test(t) ? 'p' : g || (d || w ? 'm' : 'p');
      if (sm === 'm' && g !== 'p') { const s = d ? conv(d, eq.u) : w ? Math.sqrt(conv(w, eq.u, 1)) : NaN; if (!(s > 0)) return { falta: ['la desviación'] }; return { calc: 'tamano', v: { q: 'm', s: red(s, 6), e: eq.v, c: pc(al) }, sup }; }
      let e = eq.v; if (eq.pct || eq.u === 'puntos' || e >= 1) e = red(e / 100, 6); const sin = /(?:sin|no (?:se )?(?:hay|tiene\w*|dispone\w*|conoce\w*|existe\w*|cuenta\w*))[^.;?]{0,40}(?:datos|informacion|estudio|encuesta|muestra|previ|proporcion)|no se hubiera|sin (?:haber )?encuest/.test(t), pr = tras(c.own, ['proporcion[^.;?\\d]{0,50}?', 'p ?= ?', 'p\u0302 ?= ?'], x => !/error/.test(x))[0]; let ph = .5;
      if (!sin && pr) ph = pr.pct || pr.v >= 1 ? pr.v / 100 : pr.v; else if (!sin && par) ph = red(par.x[0].v / par.x[1].v, 6); else sup.push('p̂ = 0,5, porque no hay datos previos'); return { calc: 'tamano', v: { q: 'p', p: ph, e, c: pc(al) }, sup };
    },
    E7: c => { const sup = [], al = confDe(c, sup), g = dosGrupos(c); if (g.falta.length) return { falta: g.falta, calc: 'dosmedias', v: { x: g.x[0], s: g.s[0], n: g.n[0], x2: g.x[1], s2: g.s[1], n2: g.n[1], h: '=', al } }; return { calc: 'dosmedias', v: { x: g.x[0], s: g.s[0], n: g.n[0], x2: g.x[1], s2: g.s[1], n2: g.n[1], h: '=', al }, ic: 1, sup }; },
    H1: c => {
      const sup = [], al = alfaDe(c, sup), pq = todas(c).map(pares), dosP = pq.find(L => L.length > 1), esP = q => q.pct ? q.v < 100 : q.v > 0 && q.v < 1, own = hipotesis(c.own, esP)[0], h0 = own || todas(c).map(D => hipotesis(D, esP)[0]).find(Boolean);
      if (dosP && !own) { if (minima(c.own.t)) return { nota: MINIMA }; const r = rumbo(c.own.t) || rumbo(c.base.t), [a, b] = dosP, D = todas(c)[pq.indexOf(dosP)], corte = Math.min(b[0].i, b[1].i); let h = '='; if (r && r.h !== '=') { const s = sujeto(r.q, D.t.slice(0, corte), D.t.slice(corte)); h = s === 2 ? gira[r.h] : r.h; } else if (!r) { h = c.ph && c.ph.v.q === '2' ? c.ph.v.h : '='; } return { calc: 'phproporcion', v: { q: '2', x: a[0].v, n: a[1].v, x2: b[0].v, n2: b[1].v, h, al }, sup }; }
      const p = pq.find(L => L.length); if (p && !h0 && /\bdos (?!colas)|diferencia/.test(texto(c)) && !/diferencia (?:con|de|respecto)/.test(c.own.t)) return { falta: ['los datos de los dos grupos'] }; if (!p) return { falta: ['cuántos cumplen, x', 'de cuántos, n'], calc: 'phproporcion', v: { q: '1', p: h0 ? red(h0.pct ? h0.v / 100 : h0.v, 6) : '', h: h0 ? h0.h : '=', al } };
      let p0 = h0 && (h0.pct ? h0.v / 100 : h0.v), h = h0 && h0.h; const t = texto(c), r = rumbo(c.own.t) || rumbo(t);
      if (!h0 && /\bmoneda/.test(t)) { p0 = .5; h = r ? r.h : '='; sup.push('p₀ = 0,5: una moneda sin trucar'); } else if (!h0) { const o = uno(c, D => D.Q.filter(q => !D.nivel.has(q.i) && q.pct && q.v < 100)); if (o) { p0 = o.v / 100; h = r ? r.h : '='; } else if (/(?:superior|mayor|mas)\w* (?:en|entre) (?:los|las) \w+ que (?:en|entre) (?:los|las)|mayoria/.test(t)) { p0 = .5; h = '>'; sup.push('p₀ = 0,5: si un grupo supera al otro, su proporción pasa de la mitad'); } else return { falta: ['el valor contra el que se compara, p₀'], calc: 'phproporcion', v: { q: '1', x: p[0][0].v, n: p[0][1].v, h: r ? r.h : '=', al } }; } else if (h === '=' && r) h = r.h;
      return { calc: 'phproporcion', v: { q: '1', x: alReves(c, p[0], sup), n: p[0][1].v, p: red(p0, 6), h, al }, sup };
    },
    H2: c => {
      for (const D of [c.own, c.base]) if (medias(D).length > 1 && desvs(D).length + varis(D).length > 1) return A.H5(c);
      const sup = [], al = alfaDe(c, sup), dato = q => !q.pct && !c.own.nivel.has(q.i), hs = todas(c).map(D => hipotesis(D, q => dato(q) && !cosa(q))[0]); let h0 = hs.find(Boolean), h = h0 && h0.h; const r = rumbo(c.own.t) || rumbo(c.base.t);
      if (!h0) { // «es de 800 horas»: el valor afirmado es la media que no viene de la muestra
        const M = todas(c).flatMap(D => medias(D).map(q => ({ ...q, D }))); if (listasDe(c).length) h0 = M[0]; else if (M.length > 1) h0 = M.find(q => !deMuestra(q));  h = r ? r.h : '='; if (!h0) { const g = grupo(c); return { falta: ['el valor contra el que se compara, μ₀', ...g.falta], calc: 'phmedia', v: { x: g.x, s: g.s, ts: g.sigma ? 'o' : 's', n: g.n, h, al } }; }
      } else if (h === '=' && r) h = r.h;
      const g = grupo(c, h0); if (g.falta.length) return { falta: g.falta, calc: 'phmedia', v: { x: g.x, m: red(h0.v, 6), s: g.s, ts: g.sigma ? 'o' : 's', n: g.n, h, al } }; let nor = normalidad(c, al); if (nor === 'no' && g.n < 30) return { nota: 'Con menos de 30 datos que no son normales no se usa t. Va una prueba no paramétrica (chivo H7), y para esa hace falta la lista de datos.' }; if (!nor && g.n < 30) { nor = 'si'; sup.push(OSUP); }
      return { calc: 'phmedia', v: { x: g.x, m: red(h0.v, 6), s: g.s, ts: g.sigma ? 'o' : 's', n: g.n, h, al, nor: nor && nor !== 'no' ? 'si' : 'no' }, leido: g.leido, s2: g.s2, sup };
    },
    H3: c => {
      const sup = [], al = alfaDe(c, sup), DV = /desviacion|varianza|variabilidad|σ|sigma/, hs = D => hipotesis(D, q => !q.pct && !cosa(q)).filter(q => DV.test(D.t.slice(Math.max(0, q.i - 130), q.i).split(/[.;?]\s/).pop())), M = todas(c).flatMap(D => [...desvs(D), ...varis(D)].map(q => ({ ...q, D, h: '=' }))), h0 = todas(c).map(D => hs(D)[0]).find(Boolean) || (M.length > 1 && M.find(q => !deMuestra(q))); if (!h0) return { falta: ['el valor contra el que se compara, σ₀'] };
      const D0 = h0.D || todas(c).find(D => hs(D)[0]), va = /varianza/.test(D0.t.slice(Math.max(0, h0.i - 130), h0.i).split(/[.;?]\s/).pop()), g = grupo(c, va ? { sin: h0 } : { ...h0, sin: h0 }, 1), r = rumbo(c.own.t); if (g.falta.length) return { falta: g.falta }; const s2 = g.s2 || g.s * g.s;
      return { calc: 'phvarianza', v: va ? { q: 'v', s: red(s2, 6), o: h0.v, n: g.n, h: h0.h === '=' && r ? r.h : h0.h, al } : { q: 's', s: g.s, o: h0.v, n: g.n, h: h0.h === '=' && r ? r.h : h0.h, al }, leido: g.leido, s2: va ? 0 : g.s2, sup };
    },
    H5: c => {
      const sup = [], al = alfaDe(c, sup), L = listasDe(c), t = texto(c), r = rumbo(c.own.t) || rumbo(c.base.t), ph = r ? r.h : c.ph ? c.ph.v.h : '=';
      if (/que prueba (?:usaria|utilizaria|aplicaria|haria|emplearia|debe\w*|corresponde)/.test(c.own.t)) return null; if (minima(c.own.t)) return { nota: MINIMA };
      if (L.length > 1 && L[0].x.length === L[1].x.length && /antes|despues|mism[oa]s|pareja|paread|cada un[oa]/.test(t)) return { calc: 'pareadas', v: { a: L[0].x.map(x => N(x, 5)).join('; '), b: L[1].x.map(x => N(x, 5)).join('; '), h: ph, al }, sup };
      let g; if (L.length > 1) { const a = res(L[0].x), b = res(L[1].x); g = { x: [red(a.x, 5), red(b.x, 5)], s: [red(a.s, 5), red(b.s, 5)], n: [a.n, b.n], falta: [] }; } else g = dosGrupos(c); if (g.falta.length) return { falta: g.falta };
      let h = ph; if (h !== '=' && r) { const D = g.corte && g.corte.D, s = D ? sujeto(r.q, D.t.slice(0, g.corte.i), D.t.slice(g.corte.i)) : sujeto(r.q, '', ''); if (s === 2) h = gira[h]; } if (/varianzas (?:son|sean) iguales|igualdad de varianzas/.test(c.own.t)) h = '=';
      if (g.n.some(x => x < 30) && !/normal/.test(t)) sup.push('las dos poblaciones son normales: el enunciado no lo dice y hay muestras de menos de 30');
      return { calc: 'dosmedias', v: { x: g.x[0], s: g.s[0], n: g.n[0], x2: g.x[1], s2: g.s[1], n2: g.n[1], h, al }, sup };
    },
    H6: c => {
      const sup = [], al = alfaDe(c, sup), D = c.own.Q.length + c.own.listas.length > 1 ? c.own : c.base, L = D.listas.filter(l => !l.pv), t = c.own.t + ' ' + c.base.t, dep = /depend|independien|relacion|asociad|influye/.test(t), IT = '\\d+ (?:(?!y )[a-z]+ ){0,3}(?!y )[a-z]+', et = new RegExp(`${IT}(?:(?:,|;|,? y) ${IT}){1,}`, 'g'); let m; const F = L.filter(l => !l.x.every((x, i) => x === l.x[0] + i)).map(l => ({ i: l.i, x: l.x }));
      while ((m = et.exec(D.t))) { const x = m[0].match(/(?:^|[ ,;])\d+(?= )/g).map(num); if ((x.length > 2 || (dep && x.length > 1)) && !F.some(l => m.index >= l.i - 1 && m.index <= l.i + 1)) F.push({ i: m.index, x }); }
      if (!F.length) { const e2 = /[a-z]+:? \d+(?:(?:,|;|,? y) (?:[a-z]+ ){0,2}[a-z]+:? \d+){2,}/g; while ((m = e2.exec(D.t))) F.push({ i: m.index, x: m[0].match(/\d+/g).map(num) }); }
      if (dep) { for (const l of D.t.split('\n')) { const x = (l.match(/(?:^|\s)\d+(?=\s|$)/g) || []).map(num); if (x.length > 1 && l.replace(/[\d\s|.,;:]/g, '').length < 26 && !F.some(f => f.x.join() === x.join())) F.push({ i: D.t.indexOf(l), x }); } const tot = x => { const s = x.slice(1).reduce((a, b) => a + b, 0), u = x.slice(0, -1).reduce((a, b) => a + b, 0); return x.length > 2 && x[0] === s ? 0 : x.length > 2 && x[x.length - 1] === u ? x.length - 1 : -1; }; if (F.length > 1 && F.every(f => tot(f.x) >= 0)) for (const f of F) f.x.splice(tot(f.x), 1); const w = {}; for (const f of F) (w[f.x.length] = w[f.x.length] || []).push(f); const g = Object.values(w).filter(q => q.length > 1).sort((a, b) => b.length - a.length)[0]; if (!g && F.length === 1) return { calc: 'conteos', v: { q: 'a', o: F[0].x.join('; '), e: '', al }, sup: [...sup, 'si no dependiera, tocaría lo mismo a cada categoría'] }; if (!g) return { falta: ['la tabla de conteos'] }; g.sort((a, b) => a.i - b.i); if (g.length > 2 && g[0].x.every((_, j) => g[g.length - 1].x[j] === g.slice(0, -1).reduce((a, f) => a + f.x[j], 0))) g.pop(); return { calc: 'conteos', v: { q: 'i', m: g.sort((a, b) => a.i - b.i).map(f => f.x.join(' ')).join('\n'), al }, sup }; }
      const suma = f => D.Q.some(q => q.v === f.x.reduce((a, b) => a + b, 0)), o = F.find(suma) || F.sort((a, b) => b.x.length - a.x.length)[0]; if (!o) return { falta: ['cuántos hubo en cada categoría'] }; const rz = D.razon || c.base.razon; if (rz && rz.length !== o.x.length) return { nota: 'La razón y los conteos no traen la misma cantidad de números.' }; return { calc: 'conteos', v: { q: 'a', o: o.x.join('; '), e: rz ? rz.join('; ') : '', al }, sup };
    },
    H7: c => {
      const sup = [], al = alfaDe(c, sup), L = listasDe(c), t = texto(c), r = rumbo(c.own.t) || rumbo(c.base.t), h = r ? r.h : c.ph ? c.ph.v.h : '='; if (al !== .05 && al !== .01) return { nota: 'La tabla de esta prueba solo trae α = 0,05 y α = 0,01.' }; const f = l => l.x.map(x => N(x, 5)).join('; ');
      if (L.length > 1) { const par = L[0].x.length === L[1].x.length && /antes|despues|mism[oa]s|pareja|paread|con signo/.test(t); return { calc: 'rangos', v: { q: par ? 'p' : 'g', a: f(L[0]), b: f(L[1]), h, al }, sup }; }
      if (!L.length) return null; const h0 = todas(c).map(D => hipotesis(D, q => !q.pct && !cosa(q))[0]).find(Boolean) || uno(c, D => tras(D, ['mediana[^.;?\\d]{0,40}?'])); if (!h0) return { falta: ['la mediana contra la que se compara'] }; return { calc: 'rangos', v: { q: 'u', a: f(L[0]), m: h0.v, h: h0.h && h0.h !== '=' ? h0.h : h, al }, sup };
    },
    P4: c => {
      const t = texto(c), ent = q => Number.isInteger(q.v) && q.v > 0 && !q.pct, D = c.base.Q.filter(ent).length ? c.base : c.own, V = '(?:escog\\w+|elig\\w+|elij\\w+|sac\\w+|extra\\w+|selecciona\\w*|tom\\w+|cog\\w+|revis\\w+|inspeccion\\w+|examin\\w+|prueban?)(?: (?:al azar|sucesivamente|a la vez|1 muestra de|una muestra de|sin \\w+))* ', nq = tras(D, [V], (p, q) => ent(q))[0] || tras(c.own, [V], (p, q) => ent(q))[0]; if (!nq) return D.Q.some(q => q.pct || (q.v > 0 && q.v < 1)) ? A.P7(c) : { falta: ['cuántos se sacan'] };
      const tope = D === c.own ? D.t.search(/probabilidad|¿/) : -1, R = D.Q.filter(q => ent(q) && !(D.en[nq.i] && q.i === nq.i) && (tope < 0 || q.i < tope)); if (R.length < 2) return D.Q.some(q => q.pct) ? A.P7(c) : { falta: ['cuántos hay en total y cuántos son de los que te interesan'] };
      let G, m; const sp = [], jun = D.t.slice(R[0].fin, R[1].i), pal = D.t.slice(R[0].fin, R[1].fin + 30); if (/^(?: [a-z]+){1,3} y $/.test(jun) && !/cuales|son|tiene/.test(jun) && /^ (?:de )?[a-z]+s\b/.test(D.t.slice(R[1].fin)) && !/^ es\b/.test(D.t.slice(R[1].fin))) { G = R[0].v + R[1].v; const w1 = jun.match(/[a-z]{3,}/g) || [], w2 = (D.t.slice(R[1].fin).match(/^(?: [a-z]+){1,2}/) || [''])[0].match(/[a-z]{3,}/g) || [], q = c.own.t.slice(Math.max(0, c.own.t.search(/probabilidad|¿/))), d1 = w1.some(w => !w2.includes(w) && q.includes(w.replace(/e?s$/, ''))), d2 = w2.some(w => !w1.includes(w) && q.includes(w.replace(/e?s$/, ''))); if (d1 === d2) return { falta: ['de qué tipo quieres sacar'] }; m = d1 ? R[0].v : R[1].v; sp.push(`en total hay ${R[0].v} + ${R[1].v} = ${G}`); } else { G = Math.max(R[0].v, R[1].v); m = Math.min(R[0].v, R[1].v); if (/defectuos|mal[oa]s|danad|vencid|echad/.test(pal) && /\bbuen[oa]s?\b|no (?:sea|sean|este|esten) (?:defectuos|danad|mal)/.test(c.own.t)) m = G - m; }
      let q = entero(cuantos(c.own.t)); if (!q && /\btod[oa]s\b|\bambas\b|\blas \d\b|\blos \d\b|\blas dos\b|\blos dos\b/.test(c.own.t)) q = { r: '=', a: nq.v }; if (!q || q.r === 'e') return { falta: ['cuántos quieres que salgan'] };
      if (/con (?:reemplazo|reposicion|devolucion)|devolviendo/.test(t)) return { calc: 'distribuciones', v: { d: 'b', n: nq.v, p: red(m / G, 6), r: q.r, a: q.a }, sup: sp }; return { calc: 'extracciones', v: { N: G, m, n: nq.v, r: q.r, x: q.a }, sup: sp };
    },
    P5: c => {
      const D = cadena(c.base).length > 2 ? c.base : cadena(c.own).length > 2 ? c.own : c.base; let L = cadena(D), sup = []; const suma = B => { const s = B.reduce((x, y) => x + (y.r ? 0 : y.v), 0), r = B.filter(y => y.r).length; return r === 1 && s < 100 ? B.map(y => (y.r ? red(100 - s, 6) : y.v)) : !r && Math.abs(s - 100) < .11 ? B.map(y => y.v) : null; };
      if (L.length < 3) return { falta: ['la parte de cada causa y lo que pasa en cada una'] }; if (L.length % 2) { const k = (L.length + 1) / 2, B = suma([...L.slice(0, k - 1), { r: 1 }]); if (!B || L.some(x => x.r)) return { falta: ['el porcentaje de alguna causa'] }; L = [...L.slice(0, k - 1), { r: 1 }, ...L.slice(k - 1)]; sup.push(`la última causa es el resto, ${N(B[k - 1])} %`); }
      const k = L.length / 2, par = L.filter((x, i) => i % 2 === 0), non = L.filter((x, i) => i % 2); let B = suma(L.slice(0, k)), a = L.slice(k); if (!B) { B = suma(par); a = non; } if (!B) { B = suma(L.slice(k)); a = L.slice(0, k); } if (!B || a.some(x => x.r)) return { nota: 'Las causas que leí no suman 100 %. Escríbelas en la calculadora.' };
      const q = c.own.t.split(/[.;]\s/).pop(), no = /\bsi [^,.?]{0,45}\bno\b|(?:sabe|sabiendo|dado) que [^,.?]{0,45}\bno\b|\bno (?:falle|sea defectuos|este defectuos)|\bbuen[oa]\b/.test(q), or = [/primer|\b(?:maquina|planta|linea|causa|proveedor|servidor) (?:a|1)\b/, /segund|\b(?:maquina|planta|linea|causa|proveedor|servidor) (?:b|2)\b/, /tercer|\b(?:maquina|planta|linea|causa|proveedor|servidor) (?:c|3)\b/, /cuart[oa]|\b(?:maquina|planta|linea|causa|proveedor|servidor) (?:d|4)\b/].findIndex(r => r.test(q));
      const cond = /si se|sabe|sabiendo|dado|\bsi (?:1|un|una|el|la) |haya sido|fuera|estuviera|provenga|proviniera|viniera/.test(q), r = { calc: 'bayes', v: { b: B.map(x => N(x, 6)).join('; '), p: a.map(x => N(x.v, 6)).join('; '), q: '', no: no ? 'no' : 'si' }, sup }; r.despues = s => { const L = no ? 'no ocurrió' : 'ocurrió'; s.fin = cond && or >= 0 && or < k ? `Si ya ${L}, la probabilidad de que viniera de la causa ${or + 1} es ${N(s.post[or])}.` : cond ? s.fin : `La probabilidad de que ${no ? 'no ocurra' : 'ocurra'} es ${N(s.tot)}.`; }; return r;
    },
    B1: c => {
      const Ds = [c.base, ...c.antes.slice().reverse(), c.own], ps = [], pr = Ds.map(D => tras(D, ['probabilidad de (?!que )[^.;?\\d]{2,45}? es (?:de )?', '(?:prevalencia|incidencia)[^.;?\\d]{0,40}?'], (p, q) => q.pct || q.v < 1)[0]).find(Boolean); pob = !pr && Ds.flatMap(D => D.Q.filter(q => q.pct && /^ ?% de (?:la|las|los|sus|tod[oa]s l[oa]s) (?!casos|veces|ocasiones|enferm|san[oa]s|infectad|positiv|negativ)[a-z]+ (?:esta|estan|tienen?|padecen?|sufren?|son|es|portan?)\b/.test(D.t.slice(q.fin, q.fin + 70)) && !/\ben (?:el|un|1) $/.test(D.t.slice(0, q.i))))[0]; let b = pr ? (pr.pct ? red(pr.v / 100, 8) : pr.v) : pob ? red(pob.v / 100, 8) : null;
      for (const D of Ds) { const Q = D.Q.filter(q => !D.nivel.has(q.i)), pq = Q.some(q => q.pct); Q.forEach((q, k) => { const sig = Q[k + 1]; if (!b && sig && Number.isInteger(q.v) && /^(?: [a-z]+){0,2} (?:de|por) cada $/.test(D.t.slice(q.fin, sig.i))) { b = red(q.v / sig.v, 8); sig.ya = 1; return; } if (q.ya || q === pob || (pr && q.i === pr.i && q.v === pr.v) || !(q.pct || (!pq && q.v > 0 && q.v < 1))) return; const v = q.pct ? red(q.v / 100, 8) : q.v; if (b === null && !/detecta|positiv|negativ|acierta|sensibilidad|especificidad|avisa|falla|alarma/.test(D.t.slice(Math.max(D.t.lastIndexOf('. ', q.i) + 1, k && Q[k - 1] ? Q[k - 1].f : 0), q.i))) { b = v; return; } const ini = Math.max(k && Q[k - 1] ? Q[k - 1].f : 0, D.t.lastIndexOf('. ', q.i) + 1), sig2 = sig && sig.pct !== undefined ? sig.i : D.t.length, fin = Math.min(...[D.t.length, sig2, ...['. ', ';', '?'].map(x => { const e = D.t.indexOf(x, q.fin); return e < 0 ? D.t.length : e; })]), z = D.t.slice(ini, fin), de = D.t.slice(q.fin, fin); const CL = /(sensibilidad|especificidad|fals[oa]s? positivos?|falsas? alarmas?|falsos? negativos?|por error)/g, an = (D.t.slice(ini, q.i).match(CL) || []).pop(), dp = (de.match(/^ ?%? ?(?:de )?(sensibilidad|especificidad|falsos? positivos?|falsos? negativos?)/) || [])[1], cl = dp || an || ''; ps.push({ v, neg: !cl && /negativ/.test(D.t.slice(ini, q.i)), fn: /negativ/.test(cl), fp: /positiv|alarma|error/.test(cl), fallo: !cl && /\bfalla|equivoca|no (?:lo |la )?detecta/.test(D.t.slice(ini, q.i)), esp: /^esp/.test(cl), sen: /^sen/.test(cl), sano: /\bsan[oa]s?\b|normales|\bno (?:hay|la tienen?|lo tienen?|tienen?|estan?|padecen?|son|es)\b|no enferm|sin (?:la |el )?\w+|buen[oa]s|legitim|inocent/.test(de) || (/\bsi no\b|\bsan[oa]s?\b|\bno (?:hay|la tienen?|tienen?|estan?|padecen?)\b/.test(z) && !/\bsan[oa]s?\b|enferm/.test(de)) }); }); }
      if (b === null || ps.length < 2) return { falta: ['cuántos tienen la enfermedad y qué dice la prueba en enfermos y en sanos'] };
      const par = [], E = []; for (const p of ps) { const sano = p.esp || p.fp ? true : p.fn || (p.sen && !p.esp) ? false : p.sano, v = p.esp || p.fn || p.neg || (p.fallo && !sano) ? red(1 - p.v, 8) : p.v; E.push({ sano, v }); } for (let k = 0; k + 1 < E.length; k += 2) { const [x, y] = [E[k], E[k + 1]]; if (x.sano === y.sano) { if (x.sano) return { falta: ['qué pasa en los enfermos y qué pasa en los sanos'] }; y.sano = true; } par.push(x.sano ? [y.v, x.v] : [x.v, y.v]); }
      const t = c.own.t, dos = par.length > 1 && /\b(?:los|las) (?:dos|2)\b|\bambos\b|ademas|tambien/.test(t), seg = par.length > 1 && !dos && /detector 2|segund|fiebre|prueba 2|test 2/.test(t) && !/detector 1|primer|positivo/.test(t), u = seg ? par[1] : par[0], no = /da(?:do|r|n)? (?:un )?negativ|resulta negativ|no avisa|sali\w+ negativ/.test(t), pct2 = x => x.map(y => N(y, 8)).join('; '); if (!/probabilidad|\bp ?\(|¿ ?y /.test(t)) return null;
      const r = { calc: 'bayes', v: { b: pct2([b, red(1 - b, 8)]), p: pct2(u), q: dos ? pct2(par[1]) : '', no: no ? 'no' : 'si' }, sup: [] }; r.despues = s => { if (/probabilidad de que [^?]*\b(?:(?:de|salga|resulte|dara) (?:un[oa]? )?(?:positiv|negativ|alarma|falsa)|avise|suene|marque)/.test(t) && !/\bsi\b/.test(t)) { s.fin = `La probabilidad total de que eso pase es ${N(s.tot)}.`; return; } const nt = /\bno (?:tenga|tener|la tenga|este|sea|padezca)\b|\bsan[oa]\b/.test(t), en = /enferm|virus|paludismo|covid|padec|pacient|infec/.test(texto(c)); s.fin = `La probabilidad de que ${nt ? 'no' : 'sí'} ${en ? 'la tenga' : 'lo sea'} es ${N(s.post[nt ? 1 : 0])}. (B₁ es que sí y B₂ es que no.)`; }; return r;
    },
    P7: c => {
      const t = c.own.t, pq = uno(c, D => [...tras(D, ['(?:^|[^a-z])p ?= ?', 'probabilidad[^.;?\\d]{0,60}?(?:es|=|de|del) ?'], (p, q) => q.pct || (q.v > 0 && q.v < 1)), ...D.Q.filter(q => q.pct && !D.nivel.has(q.i))]); const jt = texto(c), azar = /cargad|trucad/.test(jt) ? 0 : /\bmonedas?\b/.test(jt) ? .5 : /\bdados?\b(?! que)/.test(jt) ? (/\b(?:im)?par(?:es)?\b/.test(jt) ? .5 : /(?:numero|cara|\bun|\bel|\b1) \d\b|\bases?\b/.test(jt) ? 1 / 6 : 0) : 0; if (!pq && !azar) return { falta: ['la probabilidad de cada uno, p'] }; const spz = pq ? [] : [azar === .5 ? 'p = 0,5: hay dos resultados igual de probables' : 'p = 1/6: es una cara de seis'], p = pq ? red(pq.pct || pq.v >= 1 ? pq.v / 100 : pq.v, 8) : azar, ent = (x, q) => Number.isInteger(q.v) && q.v > 1 && !q.pct;
      const cu = c.own.Q.filter(q => !pq || q.i !== pq.i), meta = /cuant[oa]s?\b[^.?]*(?:hay que|debe|hace\w* falta|se necesita|tiene\w* que)/.test(t) && cu.find(q => (q.pct && q.v < 100) || (q.v > 0 && q.v < 1));
      if (meta) { const a = meta.pct ? meta.v / 100 : meta.v, x = Math.log(1 - a) / Math.log(1 - p), k = Math.ceil(x - 1e-9), k2 = Math.abs(x - Math.round(x)) < 1e-9 ? k + 1 : k; return { sol: { pasos: [P('«Al menos uno» es 1 menos ninguno, y eso tiene que pasar de lo que piden:', `1-${T(1 - p)}^{\\,n}>${T(a)}`), P('Despejas la potencia:', `${T(1 - p)}^{\\,n}<${T(1 - a)}`), P('Con logaritmos. El de un número menor que 1 es negativo, por eso cambia el sentido:', `n>\\frac{\\ln ${T(1 - a)}}{\\ln ${T(1 - p)}}=${T(x, 2)}`)], fin: `Hacen falta por lo menos ${k2}.` }, leido: [['p', N(p)], ['tiene que pasar de', N(a)]] }; }
      const cq = cuantos(t), nq = tras(c.own, ['(?:^|[^a-z])n ?= ?'], ent)[0] || tras(c.own, ['proxim[oa]s ', '\\bde (?:los|las|l[oa]s \\w+) '], ent)[0] || c.own.Q.filter(cosa).find(q => !(cq && q.i >= cq.x && q.i < cq.z)) || c.own.Q.find(q => /^ veces\b/.test(c.own.t.slice(q.fin))) || uno({ own: c.base, base: c.base, antes: c.antes }, D => D.Q.filter(q => cosa(q) || (q.u === 'veces' && q.v > 1))); if (!nq) return { falta: ['cuántas veces se repite, n'] };
      if (/media|esperad[oa]s?|esperanza|se espera|varianza/.test(t) && !cuantos(t)) { const n = nq.v, E = n * p; return { sol: { pasos: [P('Se repite n veces con la misma probabilidad: binomial.', `n=${n}\\qquad p=${T(p)}\\qquad q=${T(1 - p)}`), P('La media:', `\\mu=np=${n}\\cdot${T(p)}=${T(E)}`), P('La varianza:', `\\sigma^2=npq=${n}\\cdot${T(p)}\\cdot${T(1 - p)}=${T(E * (1 - p))}`)], fin: `La media es ${N(E)} y la varianza es ${N(E * (1 - p))}.` }, leido: [['n', N(n)], ['p', N(p)]] }; }
      let q = entero(cuantos(t)); if (!q && /\btod[oa]s\b/.test(t)) q = { r: '=', a: nq.v }; if (!q && /mayoria/.test(t)) { q = { r: '>', a: Math.floor(nq.v / 2) + 1 }; spz.push(`la mayoría de ${nq.v} es ${q.a} o más`); } if (!q) { const s = tras(c.own, ['(?:sean?|haya|salgan?|tengan?|obtener|obtenga|resulten?) '], (x, w) => Number.isInteger(w.v) && w.i !== nq.i)[0]; if (s) q = { r: '=', a: s.v }; } if (!q) return { falta: ['cuántos quieres que cumplan'] }; return { calc: 'distribuciones', v: { d: 'b', n: nq.v, p, r: q.r, a: q.a, ...(q.r === 'e' ? { b: q.b } : {}) }, sup: spz };
    },
    P8: c => {
      const t = c.own.t, UN = '(hora|minuto|segundo|dia|semana|mes|ano|metro|pagina|kilometro|km|hoja|litro|h|min)', F = [new RegExp(`(\\d+(?:[.,]\\d+)?) [a-z ]{0,40}?(?:por|cada|al?|a la|en 1|en cada) (\\d+(?:[.,]\\d+)? )?${UN}(?:e?s)?\\b`), new RegExp(`(\\d+(?:[.,]\\d+)?) [a-z ]{0,40}?en (\\d+(?:[.,]\\d+)?) ?${UN}(?:e?s)?\\b`)]; let ta = null; for (const D of todas(c)) { for (const r of F) { const m = D.t.match(r); if (m && (/promedio|media|tasa|poisson|ritmo/.test(D.t) || D !== c.own)) { ta = { v: num(m[1]) / (m[2] ? num(m[2]) : 1), u: m[3], bruto: num(m[1]), por: m[2] ? num(m[2]) : 1, D, z: m.index + m[0].length }; break; } } if (ta) break; }
      if (!ta) return { falta: ['el promedio y en cuánto tiempo'] }; const resto = ta.D === c.own ? t.slice(ta.z) : t, re = new RegExp(`(?:en|durante|dentro de|cada|de) (?:los |las |el |la )?(?:proxim[oa]s? |cualquier )?(\\d+(?:[.,]\\d+)?) ?${UN}(?:e?s)?\\b`), m = resto.match(re), fu = tiempo(ta.u), g = m && tiempo(m[2]); let ti = 1; if (m && m[2] === ta.u) ti = num(m[1]); else if (m) { if (!g || !fu || g[0] !== fu[0]) return { nota: 'El promedio y la pregunta traen tiempos que no supe pasar a la misma unidad. Pásalos tú y usa la calculadora.' }; ti = num(m[1]) * g[1] / fu[1]; } const q = entero(cuantos(resto.replace(re, ' '))) || (m => m && { r: '=', a: +m[1] })(resto.replace(re, ' ').match(/(?:encontrar|encuentren?|hayan?|ocurran?|lleguen?|reciban?|tengan?|entren?|hagan?|sean?|haber|aparezcan?) (\d+)\b/)), mu = ta.v * ti;
      if (/exponencial/.test(t)) { const min = tiempo(ta.u)[1] / 60, be = red((min >= 1 ? min : 1) / ta.v, 6), un = min >= 1 ? 'minutos' : ta.u, w = t.match(/mas de (\d+(?:[.,]\d+)?) ?([a-z]+)/), v = w && tiempo(w[2]); if (!v) return { falta: ['el tiempo que preguntan'] }; return { calc: 'distribuciones', v: { d: 'x', be, r: '>', a: red(num(w[1]) * v[1] / tiempo(un)[1], 6) }, sup: [], leido: [['media entre una y otra', `${N(be)} ${un}`]] }; }
      if (!q) { if (/se espera|valor esperado|cuant[oa]s/.test(t)) return { sol: { pasos: [P('Pasa el promedio al tiempo que preguntan:', `\\mu=\\lambda t=${T(ta.v)}\\cdot${T(ti)}=${T(mu)}`)], fin: `Se esperan ${N(mu)}. En una Poisson la varianza vale lo mismo.` }, leido: [['promedio', `${N(ta.v)} por ${ta.u}`], ['tiempo', `${N(ti)} ${ta.u}${ti === 1 ? '' : 's'}`]] }; return { falta: ['cuántos quieres que ocurran'] }; }
      return { calc: 'distribuciones', v: { d: 'p', la: red(ta.v, 6), ti: red(ti, 6), r: q.r, a: q.a, ...(q.r === 'e' ? { b: q.b } : {}) }, sup: [], leido: [['promedio', `${N(ta.v)} por ${ta.u}`], ['preguntan por', `${N(ti)} ${ta.u}${ti === 1 ? '' : 's'}`]] };
    },
    P9: c => {
      if (todas(c).some(D => /por (?:hora|minuto|dia|semana)/.test(D.t)) && !uno(c, D => medias(D).filter(q => tiempo(q.u)))) return A.P8(c); const b = uno(c, D => [...medias(D), ...tras(D, ['β ?= ?', 'beta ?= ?', 'cada '], (p, q) => tiempo(q.u))]), t = c.own.t.slice(c.own.t.search(/probabilidad|porcentaje|proporcion|fraccion/) < 0 ? 0 : c.own.t.search(/probabilidad|porcentaje|proporcion|fraccion/)); if (!b) return { falta: ['la media, β'] };
      const ya = /\bya\b|sabiendo|si (?:no )?ha/.test(c.own.t), q = cuantos(t); if (!q || q.r === '=') return { falta: ['el tiempo que preguntan'] }; if (ya && !/adicional|mas\b(?! de)|otr[oa]s/.test(t)) return { falta: ['cuánto tiempo más, sin contar el que ya lleva'] }; const uq = c.own.Q.find(x => Math.abs(x.v - q.a) < 1e-9) || {}, f = x => red(conv({ v: x, u: uq.u || '' }, b.u), 6); return { calc: 'distribuciones', v: { d: 'x', be: b.v, r: q.r, a: f(q.a), ...(q.r === 'e' ? { b: f(q.b) } : {}) }, sup: [] };
    },
    P10: c => {
      const mu = uno(c, medias) || uno(c, D => tras(D, ['(?:μ|mu) ?= ?'])), d = uno(c, desvs), w = uno(c, varis), falta = []; if (!mu) falta.push('la media, μ'); if (!d && !w) falta.push('la desviación, σ'); if (falta.length) return { falta }; const si = red(d ? conv(d, mu.u) : Math.sqrt(conv(w, mu.u, 1)), 6), t = c.own.t, fijo = new Set([mu, d, w].filter(Boolean).map(q => q.i + '|' + q.v)), qs = c.own.Q.filter(q => !fijo.has(q.i + '|' + q.v)), pcs = qs.filter(q => q.pct || (q.v > 0 && q.v < 1 && /area|probabilidad/.test(t)));
      const inv = pcs.length && /(?:que|cual) (?:es )?(?:el |la )?(?:valor|tiempo|nota|peso|estatura|altura|longitud|temperatura|puntuacion|calificacion|duracion|edad|cantidad|velocidad)|por debajo de que|por encima de que|a partir de que|que \w+ (?:deja|supera|separa)/.test(t); let r;
      if (inv) { const a = pcs[0], v = a.pct ? a.v / 100 : a.v, z = t.slice(Math.max(0, a.i - 60), a.f + 45), alto = !/no (?:se )?(?:super|sobrepas|exced|pas)/.test(t) && /mas (?:alt|grand|rapid|pesad|larg|car|lent)|superior|mejores|mayores|por encima|supera|sobrepasa|excede/.test(z) && !/por debajo|inferior/.test(z); r = { r: 'v', ar: red(alto ? 1 - v : v, 6) }; } else { const p = Math.max(0, t.search(/probabilidad|porcentaje|proporcion|cuant|que (?:parte|fraccion)|¿/)), q = cuantos(t.slice(p)) || cuantos(t); if (!q || q.r === '=') return { falta: ['el valor que preguntan'] }; const uq = c.own.Q.find(x => Math.abs(x.v - q.a) < 1e-9) || {}, f = x => red(conv({ v: x, u: uq.u || '' }, mu.u), 6); r = { r: q.r, a: f(q.a), ...(q.r === 'e' ? { b: f(q.b) } : {}) }; }
      const o = { calc: 'distribuciones', v: { d: 'n', mu: mu.v, si, ...r }, sup: [] }, tot = !inv && /cuant[oa]s/.test(t) && qs.find(q => cosa(q) && q.v > 1); if (tot) o.despues = s => { s.pasos.push(P(`Preguntan cuántos de ${N(tot.v)}: multiplica.`, `${N(tot.v)}\\cdot${T(s.pr)}=${T(tot.v * s.pr, 2)}`)); s.fin += ` De ${N(tot.v)}, se esperan unos ${N(tot.v * s.pr, 1)}.`; }; return o;
    },
    D3: c => { const L = listasDe(c)[0]; return L ? { calc: 'datos', v: { x: L.x.map(x => N(x, 6)).join('; '), f: '' }, sup: [] } : null; },
  };
  // conjunta y lógica difusa tienen su propio lector (js/conjunta.js y js/difuso.js), que trabaja con el texto tal como viene
  A.P11 = c => {
    const J = RA.conjunta.lee(c.todo); if (J) { const r = RA.conjunta.contesta(J, c.crudo), b = { calc: 'conjunta', v: J.v, leido: J.leido }; return r ? { ...b, sol: r } : b; }
    if (/densidad|≤ ?[xy]\b|<=? ?[xy]\b|\b[xy] ?(?:≤|<)/.test(plano(c.todo))) return { nota: 'Es una densidad continua: en vez de sumar casillas se integra. Eso no lo sé hacer desde aquí. Sigue los pasos del chivo.' };
    return { falta: ['la tabla con sus números'], calc: 'conjunta', v: {} };
  };
  A.F1 = c => RA.difuso.lee(c.todo, c.crudo); A.F2 = c => RA.difuso.inversa(c.todo, c.crudo); A.F3 = c => RA.difuso.frase(c.todo, c.crudo) || RA.difuso.lee(c.todo, c.crudo); A.F5 = A.F6 = c => RA.difuso.lee(c.todo, c.crudo, 1);

  { const b1 = A.B1; A.B1 = c => { const r = /\d[.,\d]*\s?%|\b0[.,]\d|por ciento|de cada/.test(c.todo) ? b1(c) : null; return r || (/\bred\b/.test(plano(c.todo)) && !/dibuj/.test(c.own.t) ? RA.red.pide('B3', c.todo, c.crudo) : null); }; } // síntomas, pero con los números en la figura de la red
  A.B2 = c => RA.red.pide('B2', c.todo, c.crudo); A.B3 = A.B4 = c => RA.red.pide('B3', c.todo, c.crudo); A.B5 = c => RA.red.pide('B5', c.todo, c.crudo); // y las redes, en js/red.js

  /* ---------- Preguntas que se contestan con palabras ---------- */
  // Salen en casi todas las pruebas y se responden con lo ya resuelto: c.hechos son las pruebas de hipótesis de los
  // incisos anteriores y c.ult es lo último que se calculó. Devuelve { sol, leido, palabra } o null.
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const dice = (pasos, fin, leido) => ({ sol: { pasos, fin }, leido: leido || [], palabra: 1 });
  const en = h => h.k ? `En el inciso ${h.k}` : 'Antes', seRechaza = h => /^Se rechaza/.test(h.sol.fin);
  // «…hay evidencia de que la media es mayor que 2,5» → «la media es mayor que 2,5»
  const queDice = h => { const m = h.sol.fin.match(/videncia(?: suficiente)? de que (.+?)(?:: |\.(?:\s|$))/); return m ? [['sea', 'es'], ['sean', 'son'], ['haya cambiado', 'cambió'], ['haya bajado', 'bajó'], ['haya subido', 'subió'], ['repartan', 'reparten'], ['dependa', 'depende']].reduce((s, [a, b]) => s.replace(new RegExp(`\\b${a}(?![a-z])`), b), m[1]) : ''; };
  const errorDe = (c, t) => {
    const H = /cada (?:caso|inciso|prueba|una)|ambos casos|los dos casos/.test(t) ? c.hechos : c.hechos.slice(-1);
    if (!H.length) return dice([P('Depende de lo que decidiste. Si rechazaste H₀, solo pudiste rechazar algo que era verdad: error tipo I, con probabilidad α.'), P('Si no la rechazaste, solo pudiste dejar pasar una diferencia que sí existe: error tipo II, con probabilidad β.')], 'Si rechazaste, tipo I. Si no rechazaste, tipo II.');
    const pasos = H.map(h => P(`${en(h)} ${seRechaza(h) ? 'se rechazó' : 'no se rechazó'} H₀. ${seRechaza(h) ? 'La única equivocación posible es rechazar algo que era verdad' : 'La única equivocación posible es no ver una diferencia que sí existe'}${queDice(h) ? `: ${seRechaza(h) ? 'decir' : 'no darse cuenta de'} que ${queDice(h)}${seRechaza(h) ? ', sin ser verdad' : ''}` : ''}.`));
    const cual = h => seRechaza(h) ? `error tipo I, con probabilidad α = ${h.v.al}` : 'error tipo II, con probabilidad β';
    return dice(pasos, H.length > 1 ? H.map(h => `${en(h)}, ${cual(h)}.`).join(' ') : cap(cual(H[0])) + '.', H.map(h => [h.k ? 'inciso ' + h.k : 'antes', seRechaza(h) ? 'se rechaza H₀' : 'no se rechaza H₀']));
  };
  const potencia = (c, t) => {
    const be = t.match(/(?:acept|no rechaz)\w* [^.;?]{0,40}(?:fals|no es (?:cierta|verdad))[^.;?\d]{0,30}(\d+(?:[.,]\d+)?)( ?%)?/);
    if (be) { const b = num(be[1]) / (be[2] ? 100 : 1); return dice([P('No rechazar H₀ cuando es falsa es el error tipo II, y su probabilidad es β:', `\\beta=${T(b)}`), P('La potencia es lo que falta para 1:', `1-\\beta=1-${T(b)}=${T(1 - b)}`)], `La potencia es ${N(1 - b)}: la probabilidad de rechazar H₀ cuando es falsa.`, [['β', N(b)]]); }
    const v = [...new Set(c.own.Q.filter(q => !c.own.nivel.has(q.i) && (q.pct ? q.v < 100 : q.v > 0 && q.v < 1)).map(q => red(q.pct ? q.v / 100 : q.v, 6)))];
    if (v.length > 1) { const m = Math.max(...v), o = Math.min(...v); return dice([P('La potencia es la probabilidad de rechazar H₀ cuando es falsa. Lo que falta para 1 es β, la probabilidad del error tipo II:', v.map(x => `1-${T(x)}=${T(1 - x)}`).join('\\qquad ')), P('Con el mismo α, la de más potencia se equivoca menos al no rechazar.')], `Escoge la de potencia ${N(m)}: su β es ${N(1 - m)}, más pequeña que ${N(1 - o)}.`, [['potencias', v.map(x => N(x)).join('; ')]]); }
    if (!/mayor|superior|mas poten|mas alta|recomend|escog|elig|prefer|realizar/.test(t)) return null;
    const h = c.hechos[c.hechos.length - 1], no = h && !seRechaza(h);
    return dice([P('La potencia es la probabilidad de rechazar H₀ cuando es falsa. Con más potencia, β es menor:', '\\text{potencia}=1-\\beta'), ...(no ? [P(`${en(h)} no se rechazó H₀, así que el riesgo es justo el error tipo II, el que esa prueba reduce.`)] : [])], 'Sí conviene: una prueba con más potencia detecta mejor una diferencia que sí existe.', no ? [[h.k ? 'inciso ' + h.k : 'antes', 'no se rechaza H₀']] : []);
  };
  const estimador = (c, t) => {
    const L = listasDe(c)[0], o = L && [...L.x].sort((a, b) => a - b), k = o && o.length, r = L && res(L.x), md = o && (k % 2 ? o[(k - 1) / 2] : (o[k / 2 - 1] + o[k / 2]) / 2), tx = texto(c), nor = /no (?:es|son|sigue\w*|se distribuy\w+|tienen?)[^.;,]{0,30}normal/.test(tx) ? 'no' : /normal/.test(tx) ? 'si' : '', leido = L ? [['datos', corta(L.x.map(z => N(z, 5)).join('; '))]] : [];
    if (/mediana/.test(t)) return nor === 'no' ? dice([P('La mediana de la muestra apunta a la mediana de la población. Solo coincide con la media si la población es simétrica, y aquí no es normal.')], 'No conviene: sin simetría, la mediana puede quedar lejos de la media. Se usa x̄.', leido)
      : dice([P(`${nor ? 'La población es normal, así que es simétrica' : 'Si la población es simétrica, como la normal'}: su media y su mediana son el mismo número, y la mediana de la muestra también apunta a μ.`), P('Pero varía más que la media, así que da una estimación menos precisa:', '\\operatorname{Var}(\\text{mediana})\\approx 1{,}57\\,\\frac{\\sigma^2}{n}\\qquad \\operatorname{Var}(\\bar x)=\\frac{\\sigma^2}{n}'), ...(L ? [P(`Con estos datos la mediana es ${N(md)} y la media, ${N(r.x)}.`)] : [])], `Sí se puede${nor ? '' : ' si la población es simétrica'}, pero es mejor la media, porque varía menos.`, leido);
    if (/es posible|se puede|sirve|puede\w*|podria|correcto|valid|adecuad/.test(t) && /media|promedio/.test(t)) return dice([P('La media de la muestra es un estimador insesgado: en promedio acierta.', 'E(\\bar x)=\\mu'), P('Y al crecer n varía cada vez menos, así que se acerca a μ:', '\\operatorname{Var}(\\bar x)=\\frac{\\sigma^2}{n}'), ...(L ? [P(`Con estos datos:`, `\\bar x=${T(r.x)}`)] : [])], 'Sí: x̄ es insesgado, y se acerca a μ cuando n crece.', leido);
    if (/parametro|estimador|puntual/.test(t)) {
      const e = c.est ? c.est.calc : '', p = [c.own, c.base, ...c.antes].map(D => pares(D)[0]).find(Boolean), g = L ? { x: r.x, s: r.s } : grupo(c);
      if (e === 'icproporcion' || (!e && p && !/media|promedio/.test(t))) return dice([P('El parámetro es de toda la población y no se conoce: la proporción p. El estimador sale de la muestra: p̂.', p ? `\\hat p=\\frac{${p[0].v}}{${p[1].v}}=${T(p[0].v / p[1].v)}` : '\\hat p=\\frac{x}{n}')], p ? `La estimación puntual de p es ${N(p[0].v / p[1].v)}.` : 'La estimación puntual de p es p̂.', p ? [['x', N(p[0].v)], ['n', N(p[1].v)]] : []);
      if (e === 'icvarianza' || /varianza|desviacion/.test(t)) return dice([P('El parámetro es de toda la población y no se conoce: la varianza σ². El estimador sale de la muestra: s², que divide entre n − 1 para ser insesgado.', g.s ? `s^2=${T(g.s * g.s)}\\qquad s=${T(g.s)}` : '')], g.s ? `La estimación puntual de σ² es ${N(g.s * g.s)}.` : 'La estimación puntual de σ² es s².', leido);
      return dice([P('El parámetro es de toda la población y no se conoce: la media μ. El estimador sale de la muestra: x̄, que es insesgado.', g.x !== undefined ? `\\bar x=${T(g.x)}` : '')], g.x !== undefined ? `La estimación puntual de μ es ${N(g.x)}.` : 'La estimación puntual de μ es x̄.', leido);
    }
    return null;
  };
  const amplitud = (c, t) => {
    // la condición es lo que cambia: «si aumento la confianza», «al disminuir n»
    const si = (t.match(/(?:^|[^a-z])(?:si|al|cuando) ([^,?¿]*)/) || [])[1] || t, junto = (a, b) => new RegExp(`(?:${a})[^.;?¿]{0,45}(?:${b})|(?:${b})[^.;?¿]{0,30}(?:${a})`).test(si), MAS = 'aument|sub[ei]|increment|elev|crec|mayor|\\bmas\\b', MENOS = 'disminu|baj|reduc|reduj|decrec|menor|menos', CO = 'confianza', SI = 'signific|\\balfa\\b|α', MU = 'tamano|muestra|datos|observaciones|\\bn\\b';
    const a1 = c.own.nv[0], a0 = [c.base, ...c.antes].map(D => D.nv[0]).find(Boolean); let d = '';
    if (a1 && a0 && a1.a !== a0.a) d = a1.a < a0.a ? 'c+' : 'c-'; else if (junto(MAS, CO) || junto(MENOS, SI)) d = 'c+'; else if (junto(MENOS, CO) || junto(MAS, SI)) d = 'c-'; else if (junto(MAS, MU)) d = 'n+'; else if (junto(MENOS, MU)) d = 'n-';
    const F = '\\text{amplitud}=2\\,z_{\\alpha/2}\\,\\frac{\\sigma}{\\sqrt n}', nvs = a1 && a0 && a1.a !== a0.a, le = nvs ? [['confianza de antes', pc(a0.a) + ' %'], ['confianza de ahora', pc(a1.a) + ' %']] : [];
    if (d === 'c+' || d === 'c-') { const u = d === 'c+'; return dice([P(`La amplitud lleva multiplicando el valor de la tabla, que ${u ? 'crece' : 'baja'} cuando ${u ? 'sube' : 'baja'} la confianza:`, F), ...(nvs ? [P('En la normal, por ejemplo:', `z_{${T(a0.a / 2)}}=${T(zt(a0.a / 2), 3)}\\qquad z_{${T(a1.a / 2)}}=${T(zt(a1.a / 2), 3)}`)] : []), P('La precisión va al revés: un intervalo más ancho dice menos.')], u ? 'La amplitud aumenta y la precisión disminuye: para estar más seguro hace falta un intervalo más ancho.' : 'La amplitud disminuye y la precisión aumenta, a cambio de tener menos confianza.', le); }
    if (d) { const u = d === 'n+'; return dice([P(`La amplitud se divide entre √n. Con ${u ? 'más' : 'menos'} datos se divide entre un número ${u ? 'mayor' : 'menor'}:`, F)], u ? 'La amplitud disminuye y la precisión aumenta, sin perder confianza.' : 'La amplitud aumenta y la precisión disminuye.', le); }
    return dice([P('Con más confianza el valor de la tabla crece: la amplitud aumenta y la precisión disminuye.', F), P('Con más datos se divide entre un √n mayor: la amplitud disminuye y la precisión aumenta.')], 'Más confianza ensancha el intervalo. Más datos lo estrechan.');
  };
  const NOPAR = { phmedia: 'rangos con signo de Wilcoxon, sobre la mediana', pareadas: 'rangos con signo de Wilcoxon, sobre las diferencias', dosmedias: 'suma de rangos de Wilcoxon para dos grupos' };
  const hayNormal = c => { const u = c.ult, calc = u ? u.calc : '', m = u ? num(u.v.n) : (uno(c, tamanos) || {}).v;
    if (/varianza/.test(calc)) return dice([P('La fórmula con χ² sale de suponer que la población es normal, y aquí no la salva tener muchos datos.')], 'Sí hace falta, sea cual sea n.');
    if (/proporcion/.test(calc)) return dice([P('Una proporción cuenta cuántos cumplen: es una binomial. Se usa la normal como aproximación si se esperan 5 o más que cumplen y 5 o más que no.')], 'No hace falta. Lo que se revisa es que np y nq sean 5 o más.');
    if (!m || /rangos|conteos/.test(calc)) return null; return m >= 30 ? dice([P(`Son n = ${N(m)} datos, 30 o más. Por el teorema central del límite, la media de la muestra se reparte casi como una normal aunque los datos no lo hagan.`)], 'No hace falta.', [['n', N(m)]]) : dice([P(`Son n = ${N(m)} datos, menos de 30. La fórmula con t solo vale si la población es normal.`), P('Se comprueba con Shapiro-Wilk: si p es mayor que α, puedes suponer que lo es.')], 'Sí hace falta.', [['n', N(m)]]); };
  const CONDIC = { icmedia: 1, phmedia: 1, icproporcion: 2, phproporcion: 2, icvarianza: 3, phvarianza: 3, dosmedias: 4, pareadas: 5, rangos: 6, conteos: 7 };
  const condiciones = c => { const u = c.ult; if (!u || !CONDIC[u.calc]) return null; const m = num(u.v.n), k = CONDIC[u.calc], a = 'Que la muestra sea aleatoria.';
    return dice([P(a), P([, m >= 30 ? `Con n = ${N(m)}, 30 o más, no hace falta que la población sea normal: basta el teorema central del límite.` : `Con n = ${N(m)}, menor que 30, la población tiene que ser normal. Se comprueba con Shapiro-Wilk: p mayor que α.`, 'Que cada caso solo pueda cumplir o no cumplir, y que np y nq sean 5 o más.', 'Que la población sea normal, sea cual sea n.', 'Que los dos grupos sean independientes. Si alguno tiene menos de 30 datos, que las poblaciones sean normales. Y saber si las varianzas son iguales, con la prueba F.', 'Que los datos vayan en parejas y que las diferencias sean normales.', 'Que las observaciones sean independientes. No hace falta que sean normales: por eso se usa.', 'Que en cada casilla se esperen 5 casos o más.'][k])], ['', m >= 30 ? 'Muestra aleatoria y n de 30 o más.' : 'Muestra aleatoria y población normal.', 'Muestra aleatoria, y np y nq de 5 o más.', 'Muestra aleatoria y población normal.', 'Grupos independientes y poblaciones normales.', 'Parejas, con diferencias normales.', 'Observaciones independientes.', 'Frecuencias esperadas de 5 o más.'][k], [[u.k ? 'inciso ' + u.k : 'antes', RA.CALC[u.calc].n.toLowerCase()]]); };
  // «¿se puede decir que la media es 50?», mirando el intervalo que ya salió
  const cabe = (c, t) => {
    const e = c.est; if (!e || !e.sol || e.sol.li === undefined || c.own.nv.some(q => pc(q.a) !== e.v.c)) return null; const prop = e.calc === 'icproporcion', esP = q => q.v > 0 && (q.pct ? q.v < 100 : q.v < 1), h = hipotesis(c.own, q => prop ? esP(q) : !q.pct && !cosa(q))[0] || (prop ? c.own.Q.find(q => !c.own.nivel.has(q.i) && esP(q)) || (/mayoria|mas de la mitad/.test(t) && { v: .5, h: '>' }) || null : tras(c.own, ['(?:sea|es|son|valga|vale|fuera|ser|igual a) (?:de |del |igual a )?'], q => !cosa(q))[0]); if (!h) return null;
    let x = prop && h.pct ? h.v / 100 : h.v, { li, ls } = e.sol; const des = e.calc === 'icvarianza' && /desviacion/.test(t); if (des) { li = Math.sqrt(li); ls = Math.sqrt(ls); }
    const r = rumbo(t), d = /al menos|por lo menos|como minimo|no menos|no es (?:menor|inferior)|o igual (?:que|a)|>=|≥|mayoria|mas de la mitad/.test(t) && !/menor o igual/.test(t) ? '>' : /a lo sumo|como maximo|no mas de|no (?:supera|sobrepasa|excede|pasa)|no es (?:mayor|superior)|menor o igual|<=|≤/.test(t) ? '<' : r ? r.h : '=', q = prop ? 'la proporción' : e.calc === 'icvarianza' ? des ? 'la desviación' : 'la varianza' : 'la media', X = N(x), I = `entre ${N(li)} y ${N(ls)}`, le = [['intervalo', `(${N(li)} ; ${N(ls)})`], ['valor', X]];
    if (d === '=') return x >= li && x <= ls ? dice([P(`El intervalo va ${I}, y ${X} está dentro.`), P(`Eso no demuestra que ${q} sea exactamente ${X}: también caben los demás valores del intervalo.`)], `Sí es posible: con ${e.v.c} % de confianza, los datos no contradicen que ${q} sea ${X}.`, le) : dice([P(`El intervalo va ${I}, y ${X} queda fuera.`)], `No: con ${e.v.c} % de confianza, los datos contradicen que ${q} sea ${X}.`, le);
    const may = d === '>', todo = may ? li > x : ls < x, nada = may ? ls <= x : li >= x, w = may ? 'mayor' : 'menor';
    return dice([P(`El intervalo va ${I}. ${todo ? `Todo él es ${w} que ${X}.` : nada ? `Ningún valor es ${w} que ${X}.` : `Tiene valores menores y mayores que ${X}.`}`)], todo ? `Sí: con ${e.v.c} % de confianza, ${q} es ${w} que ${X}.` : nada ? `No: con ${e.v.c} % de confianza, ${q} no es ${w} que ${X}.` : `No se puede asegurar que ${q} sea ${w} que ${X}.`, le);
  };
  const significa = (c, t) => {
    const u = c.ult, cn = (c.own.nv[0] || (c.est && { a: 1 - num(c.est.v.c) / 100 }) || c.base.nv[0] || { a: .05 }).a;
    if (/p ?-? ?valor|valor ?-? ?p\b/.test(t)) return dice([P('Es la probabilidad de que salga una muestra como la tuya, o más extrema, si H₀ fuera verdad.')], 'Un p-valor pequeño dice que la muestra no cuadra con H₀. Si es menor que α, se rechaza.');
    if (/nivel de signific|\balfa\b|α/.test(t)) return dice([P('α es el riesgo que aceptas de rechazar H₀ cuando es verdad, o sea, de cometer un error tipo I.')], `Con α = ${N(cn)}, de cada 100 veces que H₀ fuera verdad la rechazarías unas ${N(cn * 100)}.`);
    if (/confianza/.test(t) && !/interpret\w* (?:el|este|dicho|su) (?:intervalo|result)/.test(t)) return dice([P('La media, la proporción o la varianza de la población es un número fijo. Lo que cambia de una muestra a otra es el intervalo.'), P(`Por eso no se dice «hay un ${pc(cn)} % de probabilidad de que esté en este intervalo».`)], `Si repites el muestreo muchas veces, cerca del ${pc(cn)} % de los intervalos construidos así contienen el valor verdadero.`, [['confianza', pc(cn) + ' %']]);
    return u ? dice([P(`Se contesta con la conclusión ${u.k ? 'del inciso ' + u.k : 'de antes'}, dicha con las palabras del problema.`)], u.sol.fin, [[u.k ? 'inciso ' + u.k : 'antes', RA.CALC[u.calc].n.toLowerCase()]]) : null;
  };
  const porQue = c => { const u = c.ult, s = u && u.sol.pasos.find(p => /\bva (?:la )?(?:<b>)?[zt]\b|teorema central/.test(p.p)); return s ? dice([], s.p, [[u.k ? 'inciso ' + u.k : 'antes', RA.CALC[u.calc].n.toLowerCase()]]) : null; };
  const dicho = (id, c) => {
    const t = c.own.t, solo = !c.own.nv.length && !c.own.Q.length, u = c.ult;
    if (/\berror(?:es)?\b/.test(t) && /(?:que|cual\w*) (?:tipos? de )?error|tipos? de error|error(?:es)? (?:se )?(?:puede|podria|pudo|pudiera|estaria|esta) /.test(t) && !/error (?:maximo|muestral|estandar)|margen|tamano/.test(t)) return errorDe(c, t);
    if (id === 'H4' && /\bpotencia/.test(t)) return potencia(c, t);
    if (id === 'E1') return estimador(c, t);
    if (id === 'E3') return A.E3(c) ? null : amplitud(c, t);
    if (/shapiro/.test(t) && /hubiera|hubiese|fuera|fuese|diera|diese/.test(t)) { const q = c.own.Q.find(q => q.v > 0 && q.v < 1), al = c.hechos.length ? num(c.hechos[0].v.al) : (c.base.nv[0] || { a: .05 }).a; if (q) return q.v < al ? dice([P(`p = ${N(q.v)} es menor que α = ${N(al)}: los datos no son normales, y con menos de 30 ya no se puede usar t.`)], `Haría una prueba no paramétrica: ${NOPAR[u && u.calc] || 'rangos con signo para una muestra o parejas, suma de rangos para dos grupos'}.`, [['p', N(q.v)], ['α', N(al)]]) : dice([P(`p = ${N(q.v)} es mayor que α = ${N(al)}: se puede suponer que los datos son normales.`)], 'Usaría la misma prueba con t.', [['p', N(q.v)], ['α', N(al)]]); }
    if (/(?:que|cual) (?:prueba|test|metodo)|que har|usaria|aplicaria|utilizaria|como cambia/.test(t) && !c.own.nv.length) {
      if (/\bmism[oa]s\b/.test(t) && !/mism[oa]s datos/.test(t)) return dice([P('Si son los mismos, los dos grupos ya no son independientes: cada dato tiene su pareja.'), P('Restas cada pareja y trabajas con las diferencias, como una sola muestra:', 't=\\frac{\\bar d}{s_d/\\sqrt n}\\qquad v=n-1')], 'La prueba t para muestras pareadas. Si las diferencias no son normales, rangos con signo.');
      if (/no (?:fuera\w*|fuese\w*|es|son|sigu\w*|tuvier\w*|cumpl\w*|hubier\w*)[^.?]{0,40}normal/.test(t)) return dice([P('Sin normalidad y con pocos datos no valen z ni t. Las pruebas no paramétricas usan el orden de los datos, no su tamaño.')], `Una prueba no paramétrica: ${NOPAR[u && u.calc] || 'rangos con signo para una muestra o parejas, suma de rangos para dos grupos'}.`);
    }
    if (solo && /\bnormal/.test(t) && /hace falta|es necesari|necesita|tiene\w* que|debe\w*|exige|requiere|importa/.test(t)) return hayNormal(c);
    if (solo && /condicion|supuesto|suposicion|requisito/.test(t)) return condiciones(c);
    if (solo && /por que|justifi|explique|argument/.test(t) && /\b(?:z|t|normal|student|estadistico|distribucion)\b/.test(t)) return porQue(c);
    if (/^E[2467]$/.test(id) || /intervalo/.test(t)) { if (/se puede|puede\w*|podria|es posible|razonable|creible|acept|afirm|seria|cierto|verdad/.test(t) && !/calcul|constru|halle|obten|determin/.test(t)) { const q = cabe(c, t); if (q) return q; } }
    if (solo && /\bsignifica\b|quiere decir|interpret|coment|redact|conclu|explique (?:el|su|que)/.test(t) && !/calcul|constru|halle|obten|determin|prueb/.test(t)) return significa(c, t);
    return null;
  };

  const TEORIA = /justifi|por que\b|explique|hace falta que|es (?:posible|necesario)|defina|que tipo de/, PIDE = /intervalo|calcul|halle|encuentre|determine|obten|constru|estime|prueb|se puede|hay evidencia|existen|probabilidad/;
  A.PV = c => (c.ph && c.ph.id && A[c.ph.id] ? A[c.ph.id](c) : null);

  /* ---------- Cómo se enseña lo leído ---------- */
  const H = { '>': 'mayor', '<': 'menor', '=': 'diferente' }, corta = s => { const L = String(s).split('; '); return L.length > 8 ? L.slice(0, 7).join('; ') + '…' : L.join('; '); };
  const LEE = {
    icmedia: v => [['x̄', v.x], [v.ts === 'o' ? 'σ' : 's', v.s], ['n', v.n], ['confianza', v.c + ' %']], icproporcion: v => [['x', v.x], ['n', v.n], ['confianza', v.c + ' %']], icvarianza: v => [[v.q === 'v' ? 's²' : 's', v.s], ['n', v.n], ['confianza', v.c + ' %']],
    tamano: v => [v.q === 'm' ? ['desviación', v.s] : ['p̂', v.p], ['error', v.e], ['confianza', v.c + ' %']], phmedia: v => [['x̄', v.x], ['μ₀', v.m], [v.ts === 'o' ? 'σ' : 's', v.s], ['n', v.n], ['H₁', H[v.h]], ['α', v.al]], phvarianza: v => [[v.q === 'v' ? 's²' : 's', v.s], [v.q === 'v' ? 'σ₀²' : 'σ₀', v.o], ['n', v.n], ['H₁', H[v.h]], ['α', v.al]],
    phproporcion: v => (v.q === '2' ? [['grupo 1', `${v.x} de ${v.n}`], ['grupo 2', `${v.x2} de ${v.n2}`], ['H₁', 'p₁ ' + H[v.h]], ['α', v.al]] : [['x', v.x], ['n', v.n], ['p₀', v.p], ['H₁', H[v.h]], ['α', v.al]]), dosmedias: v => [['grupo 1', `x̄ = ${v.x}, s = ${v.s}, n = ${v.n}`], ['grupo 2', `x̄ = ${v.x2}, s = ${v.s2}, n = ${v.n2}`], ['H₁', 'μ₁ ' + H[v.h]], ['α', v.al]],
    pareadas: v => [['antes', v.a], ['después', v.b], ['H₁', { '<': 'bajó', '>': 'subió', '=': 'cambió' }[v.h]], ['α', v.al]], rangos: v => [...(v.q === 'u' ? [['datos', corta(v.a)], ['mediana de H₀', v.m]] : v.q === 'g' ? [['grupo 1', v.a], ['grupo 2', v.b]] : [['antes', v.a], ['después', v.b]]), ['H₁', H[v.h]], ['α', v.al]],
    conteos: v => [...(v.q === 'i' ? v.m.split('\n').map((f, i) => [`fila ${i + 1}`, f.replace(/ /g, '; ')]) : [['hubo', v.o], ['se afirma', v.e ? v.e.replace(/; /g, ' : ') : 'por igual']]), ['α', v.al]], bayes: v => { const s = x => x.split('; '), pct = s(v.b).some(x => num(x) > 1), f = x => s(x).map(y => y + (pct ? ' %' : '')).join('; '); return [['causas', f(v.b)], ['pasa en cada una', f(v.p)], ...(v.q ? [['segundo aviso', f(v.q)]] : []), ...(v.no === 'no' ? [['se sabe que', 'no pasó']] : [])]; },
    distribuciones: v => { const R = { '=': 'exactamente', '>': v.d === 'b' || v.d === 'p' ? 'al menos' : 'más de', '<': v.d === 'b' || v.d === 'p' ? 'a lo sumo' : 'menos de' }, pide = v.r === 'v' ? ['área a la izquierda', v.ar] : v.r === 'e' ? ['piden', `entre ${v.a} y ${v.b}`] : ['piden', `${R[v.r]} ${v.a}`]; return [...(v.d === 'b' ? [['n', v.n], ['p', v.p]] : v.d === 'x' ? [['media', v.be]] : v.d === 'n' ? [['μ', v.mu], ['σ', v.si]] : []), pide]; },
    extracciones: v => [['en total', v.N], ['de los que interesan', v.m], ['sacas', v.n], ['piden', `${{ '=': 'exactamente', '>': 'al menos', '<': 'a lo sumo' }[v.r]} ${v.x}`]], datos: v => [['datos', corta(v.x)]],
  };

  // números del enunciado que no entraron en la cuenta: a veces sobran a propósito y a veces delatan una mala lectura
  const sobran = (Ds, sal, q) => {
    const U = [sal.leido, Object.values(sal.v)].flat(3).join(' ; ').match(/\d+(?:,\d+)?/g).map(num), F = [1, 100, .01, 60, 1 / 60, 3600, 1 / 3600, 24, 1 / 24, 7, 1 / 7, 12, 1 / 12, 1000, .001], R = [], eq = (a, b) => Math.abs(a - b) <= 6e-4 * Math.max(Math.abs(a), 1e-3);
    for (const D of Ds) for (const x of D.Q) { if (D.nivel.has(x.i) || (x.v === 1 && !x.pct)) continue; const cand = [x.v, 100 - x.v, 1 - x.v, Math.sqrt(x.v), x.v * x.v]; if (U.some(u => cand.some(y => F.some(f => eq(y * f, u)))) || U.some(u => eq(u - 1, x.v) || eq(u + 1, x.v))) continue; R.push(x.raw + (x.pct ? ' %' : '')); }
    return [...new Set(R)];
  };

  /* ---------- Todo junto ---------- */
  RA.leer = (texto, r) => {
    r = r || RA.detectar(texto); const nuevo = s => { const D = lee(s); D.nv = niveles(D); return D; }, base = nuevo(r.partes[0].k ? texto.slice(0, texto.indexOf(r.partes[0].k, Math.max(0, r.partes[0].a - r.partes[0].k.length - 2))) : ''), antes = [], hechos = []; let est = null, ph = null, ult = null;
    return r.partes.map(x => {
      const id = x.r[0] && x.r[0][0], own = nuevo(texto.slice(x.a, x.z)), sal = { k: x.k, id, leido: [], supuse: [], sobran: [], falta: [], nota: '' }; let q = null;
      const c = { own, base, antes: [...antes].reverse(), est, ph, ult, hechos, todo: texto, crudo: texto.slice(x.a, x.z) }; antes.push(own); if (!id) return sal;
      try { q = dicho(id, c); } catch (e) { q = null; if (RA.alFallar) RA.alFallar(e); }
      if (q) { sal.sol = q.sol; sal.leido = q.leido; sal.palabra = 1; return sal; }
      if (!A[id] || /^\s*¿?que prueba/.test(own.t)) return sal;
      if (!/^(?:E3|P11|F\d|B[2-5])$/.test(id) && TEORIA.test(own.t) && !PIDE.test(own.t)) return sal;
      try { q = ph && ph.id === id && own.nv.length && /cambi\w* (?:su |la |tu )?(?:decision|conclusion|respuesta)/.test(own.t) ? { calc: ph.calc, v: { ...ph.v, al: own.nv[0].a } } : A[id](c); } catch (e) { q = null; if (RA.alFallar) RA.alFallar(e); } if (!q) return sal; // un texto raro nunca rompe la página
      if (q.nota) { sal.nota = q.nota; return sal; } if (q.falta) { // lo que sí se leyó va a la calculadora, con huecos en lo que falta
        sal.falta = q.falta; sal.calc = q.calc || (RA.CHIVOS && RA.CHIVOS[id] || {}).calc; sal.v = {}; for (const k in q.v || {}) sal.v[k] = typeof q.v[k] === 'number' && !isNaN(q.v[k]) ? N(q.v[k], 8) : q.v[k] || '';
        if (q.leido) sal.leido = q.leido; else if (q.calc) sal.leido = (LEE[q.calc] || (() => []))(sal.v).map(([a, b]) => [a, String(b).split(', ').filter(z => !/(?:= |undefined)$/.test(z)).join(', ')]).filter(l => l[1] && !/undefined/.test(l[1])); return sal; }
      if (q.sol) { sal.sol = q.sol; sal.leido = q.leido; if (q.calc) { sal.calc = q.calc; sal.v = q.v; } return sal; }
      sal.calc = q.calc; sal.v = {}; for (const k in q.v) sal.v[k] = typeof q.v[k] === 'number' ? N(q.v[k], 8) : q.v[k]; sal.supuse = q.sup || [];
      const w = {}; for (const k in sal.v) w[k] = /^[\d,−]+$/.test(sal.v[k]) ? N(num(sal.v[k]), 4) : sal.v[k]; sal.leido = [...(q.leido || []), ...(LEE[q.calc] || (() => []))(w)]; if (q.s2) { const i = sal.leido.findIndex(l => l[0] === 's'); if (i >= 0) sal.leido[i] = ['s', `√${N(q.s2)} = ${N(num(sal.v.s))}`]; }
      try { sal.sol = RA.calculaCon(q.calc, sal.v); if (q.despues) q.despues(sal.sol); } catch (e) { sal.nota = e.msg || 'Con los números que leí no sale la cuenta. Revísalos en la calculadora.'; sal.sol = null; return sal; }
      if (LEE[q.calc]) sal.sobran = sobran([base, own], sal, q);
      const h = { k: x.k, id, calc: q.calc, v: sal.v, sol: sal.sol }; if (/^ic/.test(q.calc) && id !== 'E3') est = h; if (/^(?:ph|dosm|par|rang|cont)/.test(q.calc) && !q.ic) { hechos.push(h); if (q.calc !== 'conteos') ph = h; } if (/^(?:ic|ph|dosm|par|rang|cont)/.test(q.calc)) ult = h;
      return sal;
    });
  };
}
