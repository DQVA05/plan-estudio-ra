// Une todo: textos, vistas, detector, chivos, tarjetas y plan completo.
{
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const crea = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  RA.lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  RA.guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  RA.dec = s => s.replace(/(\d),(\d)/g, '$1{,}$2');
  RA.tex = (t, d) => window.katex ? katex.renderToString(t, { displayMode: !!d, throwOnError: false }) : '<code>' + esc(t) + '</code>';
  // texto corto con $fórmulas$, $$fórmulas en su propia línea$$, **negrita** y `código`
  RA.linea = s => { const m = []; s = s.replace(/\$\$([^$\n]+)\$\$/g, (_, t) => { m.push('<span class="fol">' + RA.tex(RA.dec(t), true) + '</span>'); return '\u0001' + (m.length - 1) + '\u0002'; }).replace(/\$([^$\n]+)\$/g, (_, t) => { m.push(RA.tex(RA.dec(t))); return '\u0001' + (m.length - 1) + '\u0002'; }); return RA.gorro(esc(s)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\u0001(\d+)\u0002/g, (_, i) => m[i]); };
  // x̄, p̂, q̂… con las letras de las fórmulas, para que se vean igual en cualquier equipo
  const gorros = {}; RA.gorro = h => h.replace(/([a-zμσ])([\u0302\u0304])/g, (m, a, b) => gorros[m] || (gorros[m] = RA.tex((b === '\u0304' ? '\\bar ' : '\\hat ') + ({ μ: '\\mu', σ: '\\sigma' }[a] || a))));
  Object.assign(RA, { $, $$, crea, esc });

  /* ---------- Chivos ---------- */
  RA.CHIVOS = {};
  for (const b of RA.CHIVOS_TXT.split(/^#(?=\w+ \|)/m).slice(1)) {
    const L = b.trim().split('\n'), [id, t, sec, n, ej, calc, guia] = L[0].split(/\s*\|\s*/);
    const c = { id, t: +t, sec, n, ej: (ej || '').split(' ').filter(Boolean).map(Number), calc: calc || '', guia: guia || '', v: [], f: [], d: '', h: [], o: '', tr: '' };
    for (const l of L.slice(1)) { const k = l[0], x = l.slice(2).trim(); if (k === 'v') c.v = x.split(/;\s*(?![^«]*»)/); else if (k === 'f') c.f.push(x.split(' || ')); else if (k === 'h') c.h.push(x); else if (k === 'd') c.d = x; else if (k === 'o') c.o = x; else if (k === 't') c.tr = x; }
    RA.CHIVOS[id] = c;
  }
  RA.domina = () => RA.lee('ra-domino', []);
  const cap = s => /^[a-záéíóúñ]{2}/.test(s) ? s[0].toUpperCase() + s.slice(1) : s; // «σ conocida» no se toca
  const g = x => RA.gorro(esc(x));
  const tira = c => `<div class="tira"><div class="pl"><h4>Lo reconoces por</h4><ul>${c.v.map(x => `<li>${g(cap(x))}</li>`).join('')}</ul></div>` +
    `<div class="pl"><h4>Fórmula</h4>${c.f.map(([f, k]) => `<div class="fo">${f.split('\\qquad').map(q => RA.tex(RA.dec(q.trim()), true)).join('')}</div>${k ? `<p class="cu">${g(cap(k))}</p>` : ''}`).join('')}${c.d ? `<p class="de">${g(c.d)}</p>` : ''}</div>` +
    `<div class="pl"><h4>Qué escribir</h4><ol>${c.h.map(x => `<li>${g(x)}</li>`).join('')}</ol></div>` +
    `<div class="pl"><h4 class="ojo">Ojo</h4><p>${g(c.o)}</p>${c.tr ? `<h4 class="tru">Para recordarlo</h4><p>${g(c.tr)}</p>` : ''}</div></div>` +
    `<div class="ch-pie"><a class="bt mini" href="#sec-${c.sec}">Verlo resuelto en el plan</a>${c.ej.map(n => `<a class="bt mini" href="#ejercicio-${n}">Ejercicio ${n}</a>`).join('')}${c.calc ? `<a class="bt mini" href="#calc-${c.calc}">Calcular</a>` : ''}${c.t === 7 ? '<a class="bt mini" href="#cuentas">Practicar cuentas</a>' : ''}<button type="button" class="bt mini c${c.t} dom" data-dom="${c.id}" aria-pressed="${RA.domina().includes(c.id)}">Lo domino</button>${c.guia ? `<span class="pag">Guía en PDF, p. ${c.guia}</span>` : ''}</div>`;
  const abrir = (el, si, anima) => {
    const b = $('.ch-t button', el), c = RA.CHIVOS[el.dataset.id];
    if (si && !$('.tira', el)) el.append(...crea('<div>' + tira(c) + '</div>').children);
    for (const x of $$('.tira,.ch-pie', el)) x.hidden = !si;
    el.classList.toggle('abierto', si); el.classList.toggle('abre', si && !!anima); b.setAttribute('aria-expanded', si);
  };
  RA.chivo = (id, abierto) => {
    const c = RA.CHIVOS[id], el = crea(`<article class="chivo c${c.t}" data-id="${id}"><h3 class="ch-t"><button type="button" aria-expanded="false"><span class="cod">${id}</span><span>${esc(c.n)}</span><span class="mas" aria-hidden="true"></span></button></h3></article>`);
    $('.ch-t button', el).addEventListener('click', () => abrir(el, !el.classList.contains('abierto'), true));
    if (abierto) abrir(el, true, abierto === 2);
    return el;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dom]'); if (!b) return;
    const id = b.dataset.dom, l = RA.domina(), si = !l.includes(id);
    RA.guarda('ra-domino', si ? [...l, id] : l.filter(x => x !== id));
    for (const x of $$(`[data-dom="${id}"]`)) x.setAttribute('aria-pressed', si);
    avance();
  });
  let filtro = 0;
  const vChivos = () => {
    const v = $('#v-chivos'); if (v.firstChild) return;
    v.innerHTML = `<div class="cab"><h1>Los ${Object.keys(RA.CHIVOS).length} chivos</h1><p>Uno por cada tipo de problema. Ábrelo y tienes cómo reconocerlo, la fórmula, qué escribir y el error que más cuesta.</p></div><input class="busca" type="search" placeholder="Buscar: varianza, urna, trapecio…" aria-label="Buscar un chivo"><div class="filtros" role="group" aria-label="Tema"><button type="button" class="todos" data-t="0" aria-pressed="true">Todos</button>${Object.entries(RA.TEMAS).map(([k, t]) => `<button type="button" class="c${k}" data-t="${k}" aria-pressed="false">${t.n}</button>`).join('')}</div><div class="fila" style="margin-bottom:22px"><button type="button" class="bt mini" id="ch-todos">Abrir todos</button><button type="button" class="bt mini" id="ch-imp">Imprimir para llevar</button></div><div class="mazo"></div><p class="nada" hidden>Ningún chivo tiene esas palabras. Prueba con una sola, por ejemplo «media».</p>`;
    const m = $('.mazo', v), plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (const [k, t] of Object.entries(RA.TEMAS)) { m.append(crea(`<h2 class="c${k}" data-t="${k}"><mark>${t.n}</mark></h2>`)); for (const c of Object.values(RA.CHIVOS)) if (c.t === +k) { const e = RA.chivo(c.id); e.id = 'chivo-' + c.id; m.append(e); } }
    const bus = $('.busca', v), ver = () => {
      const q = plano(bus.value.trim()).split(/\s+/).filter(Boolean); let hay = 0; const con = {};
      for (const e of $$('.chivo', m)) { const c = RA.CHIVOS[e.dataset.id], x = plano([c.id, c.n, c.v.join(' '), c.h.join(' '), c.o, c.tr, c.d].join(' ')), si = (!filtro || c.t === filtro) && q.every(w => x.includes(w)); e.hidden = !si; if (si) { hay++; con[c.t] = 1; } }
      for (const h of $$('h2', m)) h.hidden = !con[h.dataset.t]; $('.nada', v).hidden = !!hay;
      for (const b of $$('.filtros button', v)) b.setAttribute('aria-pressed', +b.dataset.t === filtro);
    };
    RA.filtraChivos = t => { filtro = t; bus.value = ''; ver(); };
    bus.addEventListener('input', ver);
    $('.filtros', v).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filtro = +b.dataset.t; ver(); } });
    const bt = $('#ch-todos'); bt.addEventListener('click', () => { const si = bt.textContent === 'Abrir todos'; for (const e of $$('.chivo:not([hidden])', m)) abrir(e, si); bt.textContent = si ? 'Cerrar todos' : 'Abrir todos'; });
    $('#ch-imp').addEventListener('click', () => { const luego = $$('.chivo:not(.abierto):not([hidden])', m); for (const e of luego) abrir(e, true); window.print(); setTimeout(() => { for (const e of luego) abrir(e, false); }, 800); });
  };

  /* ---------- Detector ---------- */
  const MUESTRAS = [
    'De 500 fotos, un sistema reconoció bien el rostro en 340. a) Encuentre un intervalo de confianza del 95 % para la proporción real de aciertos. b) ¿Qué tamaño de muestra hace falta para que el error no pase de 0,02?',
    'Un edificio tiene dos ascensores. El primero se usa el 45 % de las veces y falla el 5 % de ellas; el segundo se usa el resto y falla el 8 %. Si se sabe que un ascensor falló, ¿cuál es la probabilidad de que fuera el primero?',
    'Un comprador adquiere los equipos si duran al menos 5 años como promedio. En una muestra de 9 equipos la media fue de 4 años y 6 meses, con varianza 1. a) Si Shapiro-Wilk dio p = 0,63, ¿los compra con un alfa = 0,05? b) ¿Y si Shapiro-Wilk hubiera dado p = 0,003?',
    'Un sistema de riego decide el tiempo según estas reglas: SI la temperatura es alta Y la humedad es baja, ENTONCES el riego es largo. a) ¿Cuál es el grado de pertenencia de 28 grados a cada conjunto? b) ¿Cuántos minutos debe regar?',
    'En una red, la gripe y la covid causan fiebre. a) Defina el manto de Markov de Gripe. b) ¿Qué tipo de independencia hay entre gripe y covid? ¿Se mantiene cuando se conoce la fiebre?',
  ];
  let nm = 0, texto = MUESTRAS[0], propio = false;
  const colorDe = id => id ? 'c' + RA.CHIVOS[id].t : '';
  const muestra = (anima) => {
    const c = $('#enun'), r = RA.detectar(texto); let h = '', p = 0, i = 0;
    const col = pos => { let k = ''; for (const x of r.partes) if (pos >= x.a && pos < x.z) k = x.r[0] && x.r[0][0]; if (!k) k = (r.partes.find(x => x.r[0]) || { r: [['']] }).r[0][0]; return k ? RA.CHIVOS[k].t : 1; };
    for (const [a, z] of r.marcas) { h += esc(texto.slice(p, a)) + `<mark style="--m:var(--t${col(a)});--i:${i++}">${esc(texto.slice(a, z))}</mark>`; p = z; }
    c.innerHTML = `<p class="texto${anima ? ' pinta' : ''}">${h + esc(texto.slice(p))}</p><div class="fila"><button type="button" class="bt lleno" id="d-mio">Pegar mi enunciado</button><button type="button" class="bt" id="d-otro">${propio ? 'Corregir el texto' : 'Probar con otro'}</button></div>`;
    $('#d-mio').addEventListener('click', () => edita(''));
    $('#d-otro').addEventListener('click', () => { if (propio) return edita(texto); nm = (nm + 1) % MUESTRAS.length; texto = MUESTRAS[nm]; muestra(true); });
    pinta(r, $('#salida'), anima, texto);
  };
  const edita = t => {
    const c = $('#enun');
    c.innerHTML = '<textarea id="d-txt" aria-label="Enunciado" placeholder="Pega o escribe aquí el enunciado, con sus incisos a), b), c)…" spellcheck="false"></textarea><div class="fila"><button type="button" class="bt lleno" id="d-va">¿Qué tema es?</button><button type="button" class="bt" id="d-no">Volver</button></div>';
    const a = $('#d-txt'), alto = () => { a.style.height = 'auto'; a.style.height = Math.max(a.scrollHeight, 160) + 'px'; }; a.value = t; alto(); a.focus({ preventScroll: true }); $('#salida').innerHTML = '';
    let q; a.addEventListener('input', () => { alto(); clearTimeout(q); q = setTimeout(() => { if (a.isConnected && a.value.trim().length > 12) pinta(RA.detectar(a.value), $('#salida'), false, a.value); }, 500); });
    $('#d-va').addEventListener('click', () => { if (!a.value.trim()) { a.focus(); return; } texto = a.value.trim(); propio = true; muestra(true); });
    $('#d-no').addEventListener('click', () => { propio = false; texto = MUESTRAS[nm]; muestra(); });
  };
  const NADA = '<div class="nada"><p><b>No encontré palabras que lo delaten.</b> Copia el enunciado con la pregunta completa, porque la pista casi siempre está en lo que piden.</p><p>También puedes tocar abajo las palabras que ves o buscar en <a href="#chivos">los chivos</a>.</p></div>';
  // lo que leyó, a la vista, y la solución cuando se pide. «primera» lleva el aviso de comparar con el enunciado
  const junta = (L, y) => L.length > 1 ? L.slice(0, -1).join(', ') + ` ${y} ` + L[L.length - 1] : L.join('');
  const resuelve = (l, primera, enun) => {
    if (!l || !(l.sol || l.falta.length || l.nota)) return null;
    const c = RA.CHIVOS[l.id], e = crea(`<div class="resu c${c.t}"></div>`), calc = l.calc || c.calc, dato = ([a, b]) => `<span class="dato"><i>${g(a)}</i>${b === '' ? '' : ' ' + g(String(b))}</span>`;
    const alaCalc = (b, huecos) => b.addEventListener('click', () => { RA.ponCalc(calc, l.v || {}, huecos, enun); location.hash = 'calc-' + calc; });
    if (l.leido.length) e.append(crea(`<p class="leyo"><b>${l.palabra ? 'Parto de' : primera && l.sol ? 'Esto leí. Compáralo con tu enunciado:' : 'Leí'}</b>${l.leido.map(dato).join('')}</p>`));
    if (!l.sol) {
      e.append(crea(`<p>${l.nota ? g(l.nota) : `Para resolverlo falta${l.falta.length > 1 || /^l[oa]s /.test(l.falta[0]) ? 'n' : ''} ${g(junta(l.falta, 'y'))}.`}</p>`));
      if (calc) { const b = crea(`<button type="button" class="bt mini">${l.nota ? 'Abrir la calculadora' : 'Escribir lo que falta'}</button>`), f = crea('<div class="fila"></div>'); alaCalc(b, !l.nota); f.append(b); e.append(f); }
      return e;
    }
    if (l.supuse.length) e.append(crea(`<p class="supu"><b>Esto lo puse yo:</b> ${g(l.supuse.map(x => cap(x) + '.').join(' '))}</p>`));
    if (l.sobran.length && l.sobran.length < 5) e.append(crea(`<p class="supu"><b>No usé</b> ${g(junta(l.sobran, 'ni'))}. Comprueba que no haga${l.sobran.length > 1 ? 'n' : ''} falta.</p>`));
    const ver = l.palabra ? 'Ver qué contestar' : 'Resolverlo paso a paso', cierra = l.palabra ? 'Esconder la respuesta' : 'Esconder los pasos';
    e.append(crea(`<div class="fila"><button type="button" class="bt lleno ya" aria-expanded="false">${ver}</button>${l.calc ? '<button type="button" class="bt mini otro">Cambiar un número</button>' : ''}</div>`), crea('<div class="solv" hidden></div>'));
    const ya = $('.ya', e), so = $('.solv', e);
    ya.addEventListener('click', () => { const si = so.hidden; if (si && !so.firstChild) so.innerHTML = RA.pasos(l.sol); so.hidden = !si; ya.setAttribute('aria-expanded', si); ya.textContent = si ? cierra : ver; });
    if (l.calc) alaCalc($('.otro', e));
    return e;
  };
  const pinta = (r, s, anima, enun) => {
    s.innerHTML = ''; let lec = []; if (enun) try { lec = RA.leer(enun, r); } catch (e) { lec = []; }
    // con un enunciado suyo que se puede resolver, o al que solo le falta un dato, los chivos van cerrados: así caben juntos el tema, lo que leyó y la solución
    let abiertos = enun && !MUESTRAS.includes(enun) && lec.some(l => l && (l.sol || (l.falta.length && l.leido.length))) ? 1 : 0, primera = true; const con = r.partes.filter(x => x.r.length);
    if (!con.length) { s.innerHTML = NADA; return; }
    r.partes.forEach((x, i) => {
      const d = crea('<div class="inciso"></div>'), corto = x.txt.length > 150 ? x.txt.slice(0, 150).replace(/\s\S*$/, '') + '…' : x.txt;
      if (x.k) d.append(crea(`<p class="pide"><b>${esc(x.k)}</b><span>${esc(corto)}</span></p>`));
      if (!x.r.length) { d.append(crea('<div class="nada"><p>En este inciso no hay palabras que lo delaten. Mira si es un cálculo que sale del inciso anterior.</p></div>')); s.append(d); return; }
      const id = x.r[0][0]; d.append(RA.chivo(id, !abiertos++ && (anima ? 2 : 1)));
      const otros = x.r.slice(1).filter(o => o[1] >= Math.min(4, x.r[0][1]) && o[1] >= x.r[0][1] * .55).slice(0, 2);
      const l = lec[i] || {}, del = x.sigue ? l.palabra ? '' : l.sol ? 'Es lo mismo del inciso anterior, con otro dato.' : 'Sigue con lo del inciso anterior.' : x.pal.length ? 'Lo delata: ' + x.pal.slice(0, 5).map(p => `<mark style="--m:var(--t${RA.CHIVOS[id].t})">${esc(p.trim())}</mark>`).join(' ') : '';
      if (del || otros.length) d.append(crea(`<p class="delata">${del}${otros.length ? ` <span class="otros">Mira también: ${otros.map(o => `<a href="#chivo-${o[0]}">${o[0]} ${esc(RA.CHIVOS[o[0]].n)}</a>`).join('')}</span>` : ''}</p>`));
      const z = resuelve(lec[i], primera, enun); if (z) { d.append(z); if (l.sol && !l.palabra) primera = false; }
      s.append(d);
    });
  };
  const PALABRAS = [['intervalo de confianza', 4], ['«se puede afirmar que…»', 4], ['media o promedio', 4], ['proporción, «340 de 500»', 4], ['varianza o desviación', 4], ['¿cuántos hay que encuestar?', 4], ['amplitud, precisión', 4], ['tipo de error, potencia', 4], ['dos grupos', 4], ['antes y después', 4], ['Shapiro-Wilk con p pequeño', 4], ['cuántos cayeron en cada categoría', 4], ['f(x, y)', 2], ['«si falló, ¿de cuál era?»', 2], ['sin reemplazo', 2], ['de los próximos 8', 2], ['en promedio 6 por hora', 2], ['tiempo de vida', 2], ['se distribuye normalmente', 2], ['al menos uno de los dos', 2], ['red con nodos y tablas', 3], ['manto de Markov', 3], ['¿qué tipo de independencia?', 3], ['sensibilidad, el test da positivo', 3], ['grado de pertenencia', 5], ['¿con qué valor el grado es 0,6?', 5], ['SI… ENTONCES…', 5], ['tabla con f, F y fr', 1], ['el más estable', 1]];
  const TRAD = { 'media o promedio': 'el promedio es mayor que', 'proporción, «340 de 500»': 'proporción', 'varianza o desviación': 'varianza inferior a', '¿cuántos hay que encuestar?': 'qué tamaño de muestra', 'dos grupos': 'existen diferencias entre los dos grupos', 'Shapiro-Wilk con p pequeño': 'Shapiro-Wilk p = 0,003', 'cuántos cayeron en cada categoría': 'se reparten por igual', 'f(x, y)': 'distribución conjunta f(x, y)', '«si falló, ¿de cuál era?»': 'el 45 % de las veces. Si se sabe que falló', 'red con nodos y tablas': 'en la red, si se sabe que', 'SI… ENTONCES…': 'reglas. centro de gravedad. si alta entonces rápido', 'tabla con f, F y fr': 'complete la tabla de frecuencias', '¿con qué valor el grado es 0,6?': '¿con qué valor el grado de pertenencia es 0,6?', 'en promedio 6 por hora': 'llegan, en promedio, 6 por hora', 'se distribuye normalmente': 'se distribuye normalmente con media 5. ¿Probabilidad de que sea más de 8?' };
  const toca = () => {
    const t = $('#toca'); t.innerHTML = PALABRAS.map(([p, c]) => `<button type="button" class="c${c}" aria-pressed="false">${esc(p)}</button>`).join('');
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      const on = $$('[aria-pressed=true]', t).map(x => x.textContent); if (!on.length) { muestra(); return; }
      const quita = on.length > 1 && on.some(x => /intervalo de/.test(x)), q = on.map(x => { const y = TRAD[x] || x; return quita ? y.replace(/ (es mayor que|inferior a)$/, '') : y; }).join('. ');
      const r = RA.detectar(q); for (const x of r.partes) { x.k = ''; x.pal = []; x.sigue = false; } r.partes = r.partes.filter(x => x.r.length).slice(0, 1); pinta(r, $('#salida'));
    });
  };

  /* ---------- Ruta de hoy, avance y lista ---------- */
  // nombre, minutos, enlace, color, número con el que se guarda la marca
  const RUTA = [['Cuentas sin calculadora', 15, '#cuentas', 7, 7], ['Intervalos y pruebas de hipótesis', 70, '#sec-5', 4, 0], ['Prueba gemela de la PP2 de este curso', 45, '#ejercicio-30', 4, 8], ['Distribución conjunta', 30, '#sec-3.12', 2, 1], ['Redes bayesianas', 40, '#sec-4', 3, 2], ['Lógica difusa', 40, '#sec-6', 5, 3], ['Probabilidad y descriptiva, un repaso', 20, '#sec-3', 1, 4], ['Simulacro: 3ra convocatoria', 30, '#sec-7.1', 7, 5], ['Hoja de fórmulas', 10, '#sec-9', 7, 6]];
  const hora = d => d.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?\s?m\.?/i, ' $1.m.');
  const dur = m => m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} h`) : m + ' min';
  const ruta = () => {
    const s = RA.lee('ra-ruta', { ok: [] }); if (!Array.isArray(s.ok)) s.ok = []; const now = Date.now(); if (s.ini && now - s.ini > 16 * 36e5) { delete s.ini; }
    let t = s.ini ? new Date(s.ini) : null;
    const li = RUTA.map(([n, m, h, c, i]) => { let x = dur(m), ah = ''; if (t) { const f = new Date(+t + m * 6e4); x = hora(t); if (now >= +t && now < +f) ah = ' ahora'; t = f; } return `<li class="c${c}${ah}${s.ok.includes(i) ? ' hecho' : ''}"><label><input type="checkbox" data-i="${i}" ${s.ok.includes(i) ? 'checked' : ''} aria-label="Terminé ${n}"></label><a href="${h}"><span>${n}</span></a><time>${x}</time></li>`; }).join('');
    $('#ruta').innerHTML = `<h2>Tu ruta de hoy</h2><p class="chica" style="margin:0">Son ${dur(RUTA.reduce((x, y) => x + y[1], 0))}. Empieza por las cuentas, porque en la prueba no hay calculadora, y sigue por lo que más sale.</p><ol class="ruta">${li}</ol><div class="fila"><button type="button" class="bt mini lleno" id="r-ya">${s.ini ? 'Contar desde ahora' : 'Empezar ahora'}</button>${s.ini ? '<button type="button" class="bt mini" id="r-no">Quitar las horas</button>' : ''}</div><p class="chica">${t ? `Terminas a las ${hora(t)} si no paras. ` : ''}Antes de dormir, 10 minutos de <a href="#tarjetas">tarjetas</a>. Al despertar, 15 minutos con la hoja de fórmulas y las que fallaste.</p>`;
    $('#ruta').onchange = e => { const i = +e.target.dataset.i; s.ok = e.target.checked ? [...s.ok, i] : s.ok.filter(x => x !== i); RA.guarda('ra-ruta', s); ruta(); };
    $('#r-ya').onclick = () => { let falta = 0; for (let i = 0; i < RUTA.length && s.ok.includes(RUTA[i][4]); i++) falta += RUTA[i][1]; s.ini = Date.now() - falta * 6e4; RA.guarda('ra-ruta', s); ruta(); };
    if ($('#r-no')) $('#r-no').onclick = () => { delete s.ini; RA.guarda('ra-ruta', s); ruta(); };
  };
  const avance = () => {
    const d = RA.domina(), e = RA.lee('ra-ejercicios', {});
    $('#avance').innerHTML = Object.entries(RA.TEMAS).map(([k, t]) => { const c = Object.values(RA.CHIVOS).filter(x => x.t === +k), ej = Object.keys(RA.EJ || {}).filter(n => RA.TEMA_EJ(+n) === +k), a = c.filter(x => d.includes(x.id)).length, b = ej.filter(n => e[n] === 'si').length; return `<a class="c${k}" href="#tema-${k}"><b>${t.n}</b><small>${a} de ${c.length} chivos${ej.length ? `, ${b} de ${ej.length} ejercicio${ej.length > 1 ? 's' : ''}` : ''}</small><i style="--v:${(a + b) / (c.length + ej.length)}"></i></a>`; }).join('') + '<p class="nota-av" style="margin:0;font-size:15.5px;color:var(--suave)">Marca «Lo domino» en un chivo o «Me salió» en un ejercicio y la barra se llena.</p>';
  };
  RA.avance = avance;
  const LLEVA = ['Las tablas del Walpole: normal (A.3), t (A.4), χ² (A.5), F (A.6), rango con signo (A.16) y suma de rangos (A.17)', 'La hoja de fórmulas', 'Los chivos impresos: ábrelos y toca «Imprimir para llevar»', 'La guía ilustrada de 104 páginas, por lo menos las páginas 4 a 17 y 88 a 104', 'Lápiz, goma y hojas en blanco. Calculadora no: en la prueba no se permite'];
  const lleva = () => { const s = RA.lee('ra-lleva-2', []), u = $('#lleva'); u.innerHTML = LLEVA.map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${s.includes(i) ? 'checked' : ''}><span>${x}</span></label></li>`).join(''); u.onchange = e => { const i = +e.target.dataset.i, l = RA.lee('ra-lleva-2', []); RA.guarda('ra-lleva-2', e.target.checked ? [...l, i] : l.filter(x => x !== i)); }; };

  /* ---------- Plan completo ---------- */
  const slug = t => t.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
  const convierte = src => {
    const math = [], keep = (t, d) => { math.push([t, d]); return 'KTXM' + (math.length - 1) + 'KTXM'; };
    const pre = src.replace(/([^$\\])μ\u0302/g, '$1$\\hat\\mu$').replace(/\$\$([\s\S]+?)\$\$/g, (m, t) => '\n\n' + keep(t, true) + '\n\n').replace(/\$([^$\n]+?)\$/g, (m, t) => keep(t, false))
      .split(/(```[\s\S]*?```)/).map((x, i) => i % 2 ? x : x.replace(/ < /g, ' &lt; ')).join(''); // «a < b» y «**» en la misma línea: marked los confunde con una etiqueta
    return marked.parse(pre, { gfm: true })
      .replace(/<p>KTXM(\d+)KTXM<\/p>/g, (m, i) => '<div class="math">' + math[i][0].split(/\\q?quad(?![a-zA-Z])/).map(s => s.trim()).filter(Boolean).map(s => RA.tex(s, true)).join('') + '</div>')
      .replace(/KTXM(\d+)KTXM/g, (m, i) => RA.tex(math[i][0], math[i][1]));
  };
  const texto0 = () => $('#md').textContent;
  let listo = false;
  const TEMA_SEC = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 7 };
  const porSec = {}; for (const c of Object.values(RA.CHIVOS)) porSec[c.sec] = c;
  const plan = () => {
    if (listo) return; listo = true;
    const v = $('#v-plan');
    v.innerHTML = `<div class="plan"><nav class="indice" aria-label="Índice del plan"></nav><div><div class="cab"><h1>Plan completo</h1><p>Todos los tipos de problema resueltos paso a paso. Cada sección tiene arriba su chivo, su ejercicio y su calculadora.</p></div><div class="barra"><button type="button" class="bt mini abreind">Índice</button><button type="button" class="bt mini" id="tapa-sol" aria-pressed="false">Tapar soluciones</button></div><div class="doc"></div></div></div>`;
    const doc = $('.doc', v); doc.innerHTML = convierte(texto0());
    // primero los identificadores (los enlaces del cuaderno apuntan a ellos), después los adornos
    for (const h of $$('h2,h3', doc)) { const t = h.textContent; h.id = slug(t); const n = t.match(/^(\d+(?:\.\d+)?)\.?\s/); if (n) h.dataset.n = n[1]; }
    for (const t of $$('table', doc)) {
      const w = crea('<div class="scroll"></div>'); t.replaceWith(w); w.append(t);
      const cells = $$('td', t).map(c => c.textContent.trim()), num = cells.filter(c => /^[-−\d.,;()\s%·/×…≈]+$/.test(c) || c === '').length, nc = t.rows[0].cells.length, avg = cells.join('').length / Math.max(cells.length, 1);
      if (num < cells.length / 2 && (nc >= 4 || (nc === 3 && avg > 22))) { t.classList.add('stack'); const cab = [...t.rows[0].cells].map(c => c.textContent); for (const r of [...t.rows].slice(1)) { let i = 0; for (const c of r.cells) { c.dataset.l = cab[i] || ''; i += c.colSpan; } } }
    }
    // un color por tema: cada h2 con lo que sigue
    let sec = null; for (const n of [...doc.childNodes]) { if (n.nodeName === 'H2') { const k = TEMA_SEC[n.dataset.n]; sec = crea(`<section class="${k ? 'c' + k : ''}"></section>`); n.before(sec); } if (sec) sec.append(n); }
    const dom = RA.domina();
    for (const h of $$('h2', doc)) { const s = document.createElement('span'); s.append(...h.childNodes); h.append(s); }
    for (const h of $$('h3', doc)) {
      const n0 = h.firstChild; let cod = '', c = porSec[h.dataset.n];
      if (n0 && n0.nodeType === 3) n0.nodeValue = n0.nodeValue.replace(/^(\d+\.\d+) Tipo (\w+) — /, (m, a, b) => { cod = b; return a + ' '; });
      const s = document.createElement('span'); s.append(...h.childNodes); h.append(s);
      c = c || RA.CHIVOS[cod]; if (c && c.t === 7) h.after(crea('<div class="atajos"><a class="bt mini tema c7" href="#tema-7">Abrir los chivos de cuentas</a><a class="bt mini" href="#cuentas">Practicar cuentas</a></div>'));
      else if (c) { if (cod || c.id === 'PV') h.prepend(crea(`<span class="cod">${cod && RA.CHIVOS[cod] ? cod : c.id}</span>`));
        h.after(crea(`<div class="atajos"><a class="bt mini tema" href="#chivo-${c.id}">Abrir el chivo ${c.id}</a>${c.ej.map(x => `<a class="bt mini" href="#ejercicio-${x}">Ejercicio ${x}</a>`).join('')}${c.calc ? `<a class="bt mini" href="#calc-${c.calc}">Calcular</a>` : ''}<button type="button" class="bt mini dom" data-dom="${c.id}" aria-pressed="${dom.includes(c.id)}">Lo domino</button></div>`)); }
    }
    for (const b of $$('p>strong:first-child,li>strong:first-child', doc)) { if (b.previousSibling && b.previousSibling.nodeValue && b.previousSibling.nodeValue.trim()) continue; const t = b.textContent; const k = /^(Cómo )?[Rr]econo/.test(t) ? 'rec' : /^(Trampa|Variantes \/ tr|Ojo|Cuidado|Error)/.test(t) ? 'ojo' : /^(Método|Pasos|Fórmula|Estadístico|Herramientas)/.test(t) ? 'met' : /^(Atajo|Truco|Memoria)/.test(t) ? 'tru' : ''; if (k) b.classList.add('lab', k); }
    // soluciones que se pueden tapar: lo que sigue a «Ejemplo…» o «Pregunta…» hasta el próximo rótulo
    for (const p of $$('p', doc)) {
      const b = p.firstElementChild; if (!b || b.nodeName !== 'STRONG' || p.firstChild !== b || !/^(Ejemplo|Pregunta|Variante|Demostración|Batería)/.test(b.textContent) || p.textContent.length - b.textContent.length < 25) continue; // sin enunciado a la vista no hay nada que resolver
      const g = []; let n = p.nextElementSibling; while (n && !/^H\d$/.test(n.nodeName) && !(n.nodeName === 'P' && n.firstElementChild && n.firstElementChild.nodeName === 'STRONG' && n.firstChild === n.firstElementChild) && !n.classList.contains('solu') && !n.classList.contains('atajos') && n.nodeName !== 'HR') { g.push(n); n = n.nextElementSibling; }
      if (!g.length) continue; const s = crea('<div class="solu ver"><button type="button">Hazlo tú primero. Toca para ver la solución</button><div></div></div>'); p.after(s); s.lastElementChild.append(...g);
    }
    doc.addEventListener('click', e => { const s = e.target.closest('.solu>button'); if (s) s.parentElement.classList.add('ver'); });
    const ts = $('#tapa-sol'); ts.addEventListener('click', () => { const si = ts.getAttribute('aria-pressed') !== 'true'; ts.setAttribute('aria-pressed', si); ts.textContent = si ? 'Destapar soluciones' : 'Tapar soluciones'; const y = [...$$('h2,h3', doc)].filter(h => h.getBoundingClientRect().top < 140).pop(), a = y && y.getBoundingClientRect().top; for (const s of $$('.solu', doc)) s.classList.toggle('ver', !si); if (y) window.scrollBy(0, y.getBoundingClientRect().top - a); });
    // las tarjetas tienen su propia vista; aquí quedan como lista
    const h11 = $('[data-n="11"]', doc); if (h11) { const w = $('.scroll', h11.parentElement); if (w) { const d = crea('<details class="fold"><summary>Ver todas las tarjetas como lista</summary></details>'); w.before(crea('<p><a class="bt mini lleno" href="#tarjetas">Repasar con tarjetas</a></p>'), d); d.append(w); } }
    const ind = $('.indice', v); let o = '<ol>', k = ''; for (const h of $$('h2,h3', doc)) { const n = h.dataset.n || ''; if (h.nodeName === 'H2') k = TEMA_SEC[n] ? 'c' + TEMA_SEC[n] : ''; const t = (h.querySelector(':scope>span:last-child') || h).cloneNode(true); for (const x of $$('.katex', t)) x.replaceWith((x.querySelector('annotation') || x).textContent.replace(/\\bar ?x/, 'x\u0304').replace(/[\\{}]/g, '')); let s = t.textContent.replace(/ \((?:[123]ra|2da|PP|col|CP|sale|cuando|se |ejer|«|`)[^]*$/, '').replace(/^(\d+)\. Tema \d · /, '$1. '); o += `<li class="${k}"><a class="${h.nodeName === 'H2' ? 'n2' : 'n3'}" href="#${encodeURIComponent(h.id)}">${esc(s)}</a></li>`; } ind.innerHTML = o + '</ol>';
    $('.abreind', v).addEventListener('click', () => { const c = crea('<div class="hojaind" role="dialog" aria-label="Índice del plan"><button type="button" class="bt mini cierra">Cerrar</button></div>'), cop = ind.cloneNode(true); c.append(cop); document.body.append(c); document.body.style.overflow = 'hidden'; const q = () => { c.remove(); document.body.style.overflow = ''; }; c.addEventListener('click', e => { if (e.target.closest('a,.cierra')) q(); }); c.addEventListener('keydown', e => { if (e.key === 'Escape') q(); }); $('.cierra', c).focus(); });
    const L = new Map($$('a', ind).map(a => [decodeURIComponent(a.hash.slice(1)), a])); let act = null;
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && L.has(e.target.id)) { if (act) act.classList.remove('on'); act = L.get(e.target.id); act.classList.add('on'); if (ind.offsetParent && ind.scrollHeight > ind.clientHeight) { const y = act.offsetTop - ind.clientHeight / 2; ind.scrollTop = y; } } }, { rootMargin: '-60px 0px -70% 0px' }); for (const h of $$('h2,h3', doc)) io.observe(h); }
  };

  /* ---------- Tarjetas ---------- */
  const tarjetas = () => {
    const v = $('#v-tarjetas'); if (v.firstChild) return;
    const s = texto0(), i = s.indexOf('## 11. Tarjetas'), filas = $$('tr', crea('<div>' + convierte(s.slice(i)) + '</div>')).slice(1).map(r => [r.cells[0].innerHTML, r.cells[1].innerHTML]);
    const KEY = 'ra-tarjetas-v1'; let st = RA.lee(KEY, null) || {}; st = { ok: Array.isArray(st.ok) ? st.ok : [], no: Array.isArray(st.no) ? st.no : [] };
    let orden = filas.map((_, k) => k), p = 0; const faltan = st.ok.length || st.no.length ? orden.filter(k => !st.ok.includes(k)) : orden; if (faltan.length) orden = faltan;
    v.innerHTML = `<div class="cab"><h1>Tarjetas</h1><p>Responde en voz alta antes de voltearla. Las que falles vuelven a salir.</p></div><div class="tarj"><div class="marcador"><span class="tn"></span><span class="ts"></span></div><button type="button" class="carta"><span class="pr"></span><span class="ayuda">Toca para voltearla</span><span class="rs" hidden></span></button><div class="fila jz"><button type="button" class="bt si" data-a="ok">La sabía</button><button type="button" class="bt no" data-a="no">Repasar</button></div><div class="fila"><button type="button" class="bt mini" data-a="ant">Anterior</button><button type="button" class="bt mini" data-a="mez">Barajar</button><button type="button" class="bt mini" data-a="fal">Solo las que fallé</button><button type="button" class="bt mini" data-a="tod">Todas</button><button type="button" class="bt mini" data-a="bor">Borrar marcas</button></div></div>`;
    const c = $('.carta', v), ver = () => { if (!orden.length) orden = filas.map((_, k) => k); p = (p + orden.length) % orden.length; $('.pr', c).innerHTML = filas[orden[p]][0]; $('.rs', c).innerHTML = filas[orden[p]][1]; $('.rs', c).hidden = true; $('.ayuda', c).hidden = false; $('.tn', v).textContent = `Tarjeta ${p + 1} de ${orden.length}`; $('.ts', v).textContent = `Sabidas: ${st.ok.length} de ${filas.length}. Por repasar: ${st.no.length}`; };
    const voltea = () => { $('.rs', c).hidden = !$('.rs', c).hidden; $('.ayuda', c).hidden = !$('.rs', c).hidden; };
    const marca = b => { const k = orden[p]; st.ok = st.ok.filter(x => x !== k); st.no = st.no.filter(x => x !== k); (b ? st.ok : st.no).push(k); RA.guarda(KEY, st); if (!b && orden.length - p > 4) orden.splice(p + 4, 0, k); p++; ver(); };
    const H = { ok: () => marca(true), no: () => marca(false), ant: () => { p--; ver(); }, mez: () => { for (let k = orden.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [orden[k], orden[j]] = [orden[j], orden[k]]; } p = 0; ver(); }, fal: () => { if (st.no.length) { orden = [...st.no]; p = 0; ver(); } else $('.ts', v).textContent = 'No tienes ninguna fallada.'; }, tod: () => { orden = filas.map((_, k) => k); p = 0; ver(); }, bor: () => { if (st.ok.length + st.no.length === 0) return; st = { ok: [], no: [] }; RA.guarda(KEY, st); H.tod(); } };
    let x0 = null, movio = false; c.addEventListener('pointerdown', e => { x0 = e.clientX; movio = false; }); c.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 70) { movio = true; if (d < 0) { p++; ver(); } else H.ant(); } }); c.addEventListener('pointercancel', () => { x0 = null; });
    c.addEventListener('click', () => { if (movio) { movio = false; return; } voltea(); });
    v.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) H[b.dataset.a](); });
    document.addEventListener('keydown', e => { if (v.hidden || e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight') { p++; ver(); } else if (e.key === 'ArrowLeft') H.ant(); });
    ver();
  };

  /* ---------- Moverse por la página ---------- */
  const VISTAS = ['detector', 'chivos', 'practicar', 'calculadora', 'tarjetas', 'plan'], alt = {}; let actual = '';
  const muestraVista = v => {
    if (actual && actual !== v) alt[actual] = window.scrollY;
    const cambia = actual !== v; actual = v;
    for (const x of VISTAS) $('#v-' + x).hidden = x !== v;
    for (const a of $$('.pest a')) if (a.hash === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    return cambia;
  };
  const arriba = y => window.scrollTo(0, y || 0);
  const lleva2 = e => { if (e) { e.scrollIntoView(); requestAnimationFrame(() => e.scrollIntoView()); } };
  const ve = () => {
    let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = location.hash.slice(1); } let m;
    if (!h || h === 'detector') { if (muestraVista('detector')) arriba(alt.detector); ruta(); return; }
    if (h === 'chivos') { vChivos(); if (muestraVista('chivos')) arriba(alt.chivos); return; }
    if ((m = h.match(/^tema-(\d)$/))) { vChivos(); RA.filtraChivos(+m[1]); muestraVista('chivos'); arriba(); return; }
    if ((m = h.match(/^chivo-(\w+)$/)) && RA.CHIVOS[m[1]]) { vChivos(); const e = $('#chivo-' + m[1]); if (e.hidden) RA.filtraChivos(0); muestraVista('chivos'); abrir(e, true, true); lleva2(e); return; }
    if (/^(practicar|adivina|cuentas|examen|ejercicios|ejercicio-\d+)$/.test(h)) { const c = muestraVista('practicar'); RA.practica(h); if (c || h !== 'practicar') arriba(); return; }
    if ((m = h.match(/^calc(?:uladora|-(\w+))$/))) { const c = muestraVista('calculadora'); RA.calculadora(m[1]); if (c || m[1]) arriba(); return; }
    if (h === 'tarjetas') { tarjetas(); if (muestraVista('tarjetas')) arriba(); return; }
    const c = muestraVista('plan'); if (!listo) $('#v-plan').innerHTML = '<p>Abriendo el plan…</p>';
    const sigue = () => { plan(); if (h === 'plan') { if (c) arriba(alt.plan); return; } const e = (m = h.match(/^sec-([\d.]+)$/)) ? $(`[data-n="${m[1]}"]`, $('#v-plan')) : document.getElementById(h); if (e) lleva2(e); else arriba(); };
    listo ? sigue() : setTimeout(sigue, 30);
  };
  $('#luz').addEventListener('click', () => { const r = document.documentElement, osc = r.dataset.luz ? r.dataset.luz === 'noche' : matchMedia('(prefers-color-scheme:dark)').matches; r.dataset.luz = osc ? 'dia' : 'noche'; try { localStorage.setItem('ra-luz', r.dataset.luz); } catch (e) {} });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  RA.prepara && RA.prepara(); toca(); avance(); lleva(); ruta(); muestra(true);
  window.addEventListener('hashchange', ve); ve();
  setInterval(() => { if (actual === 'detector' && !document.hidden) ruta(); }, 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker && navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { $('#sin-red').textContent = 'Esta página ya quedó guardada en tu equipo: se abre aunque no tengas internet.'; }).catch(() => {});
}
