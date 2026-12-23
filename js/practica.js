// Practicar: ejercicios con pistas de una en una, adivina el tema y examen sorpresa. El entrenador de cuentas está en mano.js.
{
  const { $, $$, crea, esc } = RA_util();
  function RA_util() { const q = (s, e = document) => e.querySelector(s); return { $: q, $$: (s, e = document) => [...e.querySelectorAll(s)], crea: h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }, esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') }; }
  const L = s => RA.linea(s), est = () => RA.lee('ra-ejercicios', {});
  RA.EJ = {}; let e;
  for (const l of RA.EJ_TXT.split('\n')) { let m; if ((m = l.match(/^#ej (\d+) \| (.*)$/))) { e = { n: +m[1], t: m[2], st: [], p: [], g: [], w: [] }; RA.EJ[e.n] = e; continue; } if (!e) continue; if ((m = l.match(/^@(\w) (.*)$/))) { const [, k, v] = m; if (Array.isArray(e[k])) e[k].push(v); else e[k] = v; continue; } e.st.push(l); }

  // enunciado: párrafos, listas, tablas «:tabla» con filas «a | b», figuras «:fig» y columnas «:cols / :col / :end»
  const bloques = ls => {
    let h = '', i = 0; const tabla = f => { const F = f.map(x => x.replace(/^\||\|$/g, '').split('|').map(y => y.trim())).filter(r => !r.every(y => /^:?-+:?$/.test(y))); return `<div class="tb"><table>${F.map((r, k) => `<tr>${r.map((y, j) => k === 0 ? `<th>${L(y)}</th>` : `<td>${L(y)}</td>`).join('')}</tr>`).join('')}</table></div>`; };
    while (i < ls.length) {
      const l = ls[i];
      if (!l.trim()) { i++; continue; }
      if (l.startsWith(':cols')) { let nivel = []; i++; let c = []; while (i < ls.length && ls[i].trim() !== ':end') { if (ls[i].trim() === ':col') { nivel.push(c); c = []; } else c.push(ls[i]); i++; } nivel.push(c); i++; h += `<div class="dos">${nivel.map(x => `<div>${bloques(x)}</div>`).join('')}</div>`; continue; }
      if (l.startsWith(':fig')) { h += `<img src="img/ej/${l.split(' ')[1]}.svg" alt="Figura del enunciado" loading="lazy">`; i++; continue; }
      if (l.startsWith(':tabla') || l.startsWith('|')) { const f = []; if (l[0] === ':') i++; while (i < ls.length && ls[i].includes('|')) f.push(ls[i++]); h += tabla(f); if (ls[i] && ls[i].trim() === ':end') i++; continue; }
      if (/^[-*] /.test(l)) { const f = []; while (i < ls.length && /^[-*] /.test(ls[i])) f.push(ls[i++].slice(2)); h += `<ul>${f.map(x => `<li>${L(x)}</li>`).join('')}</ul>`; continue; }
      const f = []; while (i < ls.length && ls[i].trim() && !/^([:|]|[-*] )/.test(ls[i])) f.push(ls[i++]); h += `<p>${L(f.join(' '))}</p>`;
    }
    return h;
  };
  const destapa = s => { const q = s.split(/\s*\*\*([a-h]\)|Parte \d\.)\*\*\s*/), P = []; if (q[0].trim()) P.push(['', q[0]]); for (let i = 1; i < q.length; i += 2) P.push([q[i], q[i + 1]]); return `<div class="resp">${P.map(([k, t]) => `<div class="ta"><b>${k || '•'}</b><div><button type="button" class="tapadito">${k ? 'Destapar ' + k : 'Destapar el dato de partida'}</button><div class="dest" hidden>${L(t.trim())}</div></div></div>`).join('')}</div>`; };
  const donde = x => { const w = x.w.map(v => { const [s, t] = v.split(' | '); return `<a href="#sec-${s}">Sección ${s} del plan</a>${t && t.trim() !== '-' ? ' (' + L(t.trim()) + ')' : ''}`; }).join(', '), G = x.g.map(v => v.split(' | ')[0]), g = G.length > 1 ? G.slice(0, -1).join(', ') + ' y ' + G[G.length - 1] : G.join(''); return `<div class="donde"><p>Se resuelve como: ${w}.</p><p>En la guía en PDF: p. ${g}. Se parece a: ${L(x.c)}.</p></div>`; };
  // tarjeta completa de un ejercicio; ciego = examen sorpresa, no dice el tema
  const ejercicio = (n, ciego, alMarcar) => {
    const x = RA.EJ[n], t = RA.TEMA_EJ(n), d = crea(`<article class="hoja c${ciego ? 7 : t}"><h2>${ciego ? 'Pregunta ' + ciego : `Ejercicio ${n}. ${L(x.t)}`}</h2><div class="st">${bloques(x.st)}</div><div class="pistas"></div><div class="fila" style="margin-top:16px"><button type="button" class="bt mini tema" data-q="pista">Dame una pista</button><button type="button" class="bt mini" data-q="resp">Ver la respuesta</button></div><div class="sal"></div></article>`);
    let k = 0; const P = $('.pistas', d), S = $('.sal', d);
    d.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.q === 'pista') {
        P.append(crea(`<div class="pista"><b>Pista ${k + 1}.</b> <span>${L(x.p[k])}</span></div>`)); k++;
        if (k === x.p.length) { if (x.f) P.append(crea(`<div class="pista"><img src="img/ej/${x.f}.svg" alt="Dibujo de ayuda"></div>`)); b.remove(); if (!ciego) P.append(crea(donde(x))); } else b.textContent = `Otra pista (quedan ${x.p.length - k})`;
      } else if (b.dataset.q === 'resp') {
        b.remove(); const s = est()[n];
        S.append(crea(destapa(x.s))); if (x.m) S.append(crea(`<div class="amano siempre"><b>Las cuentas a mano</b><div><button type="button" class="tapadito">Destapar las cuentas</button><div class="dest" hidden>${L(x.m)}</div></div></div>`)); if (ciego || k < x.p.length) S.append(crea(donde(x)));
        S.append(crea(`<div class="juez"><button type="button" class="bt si" data-j="si" aria-pressed="${s === 'si'}">Me salió</button><button type="button" class="bt no" data-j="no" aria-pressed="${s === 'no'}">No me salió</button></div>`));
      } else if (b.dataset.j) { const s = est(); s[n] = b.dataset.j; RA.guarda('ra-ejercicios', s); for (const q of $$('[data-j]', d)) q.setAttribute('aria-pressed', q === b); RA.avance(); alMarcar && alMarcar(b.dataset.j); }
      else if (b.classList.contains('tapadito')) { b.nextElementSibling.hidden = false; b.remove(); }
    });
    return d;
  };

  const V = () => $('#v-practicar'), ORD = () => RA.PRIMERO;
  const cab = m => `<div class="cab"><h1>Practicar</h1><p>${m}</p></div>`;
  const modos = a => `<nav class="modos" aria-label="Formas de practicar">${[['practicar', 'Ejercicios'], ['cuentas', 'Cuentas a mano'], ['adivina', 'Adivina el tema'], ['examen', 'Examen sorpresa']].map(([h, t]) => `<a class="bt${a === h ? ' lleno' : ''}" href="#${h}"${a === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  const lista = () => {
    const s = est(), it = n => `<li><button type="button" class="c${RA.TEMA_EJ(n)}" data-n="${n}"><span class="num">${n}</span><span>${L(RA.EJ[n].t)}</span>${s[n] ? `<span class="est ${s[n]}">${s[n] === 'si' ? 'Me salió' : 'Repetir'}</span>` : ''}</button></li>`, resto = Object.keys(RA.EJ).map(Number).filter(n => !ORD().includes(n)), sig = ORD().find(n => s[n] !== 'si');
    V().innerHTML = cab('Resuélvelo en papel y sin calculadora, como en la prueba. Si te trabas, pide una pista: salen de una en una y la primera solo dice qué tema es.') + modos('practicar') + (sig ? `<p><a class="bt tema c${RA.TEMA_EJ(sig)}" href="#ejercicio-${sig}">${Object.keys(s).length ? 'Seguir' : 'Empezar'} con el ejercicio ${sig}</a></p>` : '') + `<h2 style="margin:26px 0 12px">Haz estos 12 primero, en este orden</h2><ol class="lista">${ORD().map(it).join('')}</ol><h2 style="margin-bottom:12px">Si te sobra tiempo</h2><ol class="lista">${resto.map(it).join('')}</ol>`;
    for (const b of $$('.lista button', V())) b.addEventListener('click', () => { location.hash = 'ejercicio-' + b.dataset.n; });
  };
  const uno = n => {
    const o = [...ORD(), ...Object.keys(RA.EJ).map(Number).filter(x => !ORD().includes(x))], i = o.indexOf(n), sig = o[i + 1];
    V().innerHTML = `<p><a href="#practicar">Volver a la lista</a></p>`; V().append(ejercicio(n), crea(`<div class="fila" style="margin-top:22px">${sig ? `<a class="bt lleno" href="#ejercicio-${sig}">Siguiente: ejercicio ${sig}</a>` : '<a class="bt lleno" href="#examen">Probar el examen sorpresa</a>'}</div>`));
  };

  /* Adivina el tema */
  const G = () => RA.ADIVINA_TXT.trim().split('\n').map(l => { const [a, b, c] = l.split(' | '); return { id: a, o: [a, ...b.split(' ')], t: c }; });
  const mezcla = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  let cola = [], racha = 0, bien = 0, van = 0;
  const adivina = () => {
    V().innerHTML = cab('Lee el enunciado y di qué tipo de problema es antes de calcular nada. En la prueba, ese es el paso que decide todo lo demás.') + modos('adivina') + '<div class="hoja" id="juego"></div>';
    jugada();
  };
  const jugada = () => {
    if (!cola.length) cola = mezcla(G()); const g = cola.shift(), o = mezcla([...g.o]), c = RA.CHIVOS[g.id], j = $('#juego'), mejor = RA.lee('ra-racha', 0);
    const limpio = esc(g.t.replace(/\[\[|\]\]/g, ''));
    j.innerHTML = `<div class="marcador"><span>Racha: ${racha}</span><span>Mejor racha: ${mejor}</span>${van ? `<span>${bien} de ${van}</span>` : ''}</div><p class="preg">${limpio}</p><div class="opc">${o.map(x => `<button type="button" class="c${RA.CHIVOS[x].t}" data-o="${x}"><span>${esc(RA.CHIVOS[x].n)}</span></button>`).join('')}</div><div class="dice" aria-live="polite"></div>`;
    $('.opc', j).addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || b.disabled) return; const ok = b.dataset.o === g.id; van++; if (ok) { bien++; racha++; if (racha > RA.lee('ra-racha', 0)) RA.guarda('ra-racha', racha); } else { racha = 0; cola.splice(Math.min(4, cola.length), 0, g); b.classList.add('mal'); }
      for (const x of $$('.opc button', j)) { x.disabled = true; if (x.dataset.o === g.id) x.classList.add('bien'); else if (x !== b) x.classList.add('apag'); }
      $('.preg', j).innerHTML = esc(g.t).replace(/\[\[([^\]]+)\]\]/g, `<mark style="--m:var(--t${c.t})">$1</mark>`);
      $('.dice', j).innerHTML = `<p><b>${ok ? 'Sí.' : 'No: era ' + esc(c.n.toLowerCase().replace(/bayes/g, 'Bayes').replace(/markov/g, 'Markov').replace(/poisson/g, 'Poisson')) + '.'}</b> Lo delatan las palabras marcadas.${ok ? '' : ' Te lo vuelvo a preguntar en un rato.'}</p><div class="fila"><button type="button" class="bt lleno" id="j-sig">Otro</button><a class="bt" href="#chivo-${g.id}">Abrir el chivo ${g.id}</a></div>`;
      $('#j-sig').addEventListener('click', jugada); $('#j-sig').focus({ preventScroll: true });
    });
  };

  /* Examen sorpresa: cinco preguntas de temas distintos, sin decir cuál es cada una */
  let reloj; const GRUPOS = [[1, 2, 3, 4, 5, 6, 7], [8, 9, 10], [11, 12, 13], [14, 15, 16, 17, 30], [18, 19, 20, 21, 22, 23, 31, 32], [25, 26, 27, 33]];
  const examen = () => {
    clearInterval(reloj);
    V().innerHTML = cab('Cinco preguntas de temas distintos, con reloj y sin decirte qué tema es cada una. Úsalo cuando ya hayas repasado.') + modos('examen') + '<div id="ex"><button type="button" class="bt lleno" id="ex-ya">Empezar</button></div>';
    $('#ex-ya').addEventListener('click', () => {
      const s = est(), g = mezcla(GRUPOS.map(a => { const f = a.filter(n => s[n] !== 'si'); const b = f.length ? f : a; return b[Math.floor(Math.random() * b.length)]; })).slice(0, 5), t0 = Date.now(), c = $('#ex'), R = {};
      c.innerHTML = '<div class="barra c7" style="align-items:center;gap:18px"><span class="reloj">0:00</span><span id="ex-m">Cuando termines, destapa las respuestas y márcate tú.</span></div><div style="display:grid;gap:24px;margin-top:22px" id="ex-p"></div>';
      reloj = setInterval(() => { const r = $('.reloj', c); if (!r || !c.isConnected) return clearInterval(reloj); const q = Math.floor((Date.now() - t0) / 1000); r.textContent = (q >= 3600 ? Math.floor(q / 3600) + ':' + String(Math.floor(q / 60) % 60).padStart(2, '0') : Math.floor(q / 60)) + ':' + String(q % 60).padStart(2, '0'); }, 1000);
      g.forEach((n, i) => $('#ex-p').append(ejercicio(n, i + 1, v => { R[n] = v; const a = Object.values(R); if (a.length === 5) { clearInterval(reloj); $('#ex-m').innerHTML = `<b>${a.filter(x => x === 'si').length} de 5</b> en ${$('.reloj', c).textContent}. ${a.includes('no') ? 'Repasa: ' + g.filter(x => R[x] === 'no').map(x => `<a href="#ejercicio-${x}">ejercicio ${x}</a>`).join(', ') + '.' : 'Todo te salió.'}`; } else $('#ex-m').textContent = `Llevas ${a.length} de 5 revisadas.`; })));
    });
  };
  RA.practica = h => { const m = h.match(/^ejercicio-(\d+)$/); if (m && RA.EJ[+m[1]]) return uno(+m[1]); if (h === 'adivina') return $('#juego') ? null : adivina(); if (h === 'cuentas') return $('#cuenta') ? null : RA.cuentas(V(), cab, modos); if (h === 'examen') return $('#ex-p') ? null : examen(); clearInterval(reloj); lista(); };
}
