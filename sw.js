// Guarda la página en el equipo para que se abra sin internet.
// Con conexión siempre se pide la versión nueva; las letras, librerías y dibujos salen de lo guardado.
const CAJA = 'chivo-ra';
const LISTA = ['./', 'index.html', 'manifest.webmanifest', 'css/estilo.css', 'js/app.js', 'js/chivos.js', 'js/ejercicios.js', 'js/adivina.js', 'js/detector.js', 'js/calculadora.js', 'js/mano.js', 'js/difuso.js', 'js/conjunta.js', 'js/red.js', 'js/lector.js', 'js/practica.js', 'lib/marked.min.js', 'lib/katex/katex.min.js', 'lib/katex/katex.min.css', 'img/icono.svg', 'img/icono-180.png',
  'lib/katex/fonts/KaTeX_AMS-Regular.woff2', 'lib/katex/fonts/KaTeX_Caligraphic-Bold.woff2', 'lib/katex/fonts/KaTeX_Caligraphic-Regular.woff2', 'lib/katex/fonts/KaTeX_Fraktur-Bold.woff2', 'lib/katex/fonts/KaTeX_Fraktur-Regular.woff2', 'lib/katex/fonts/KaTeX_Main-Bold.woff2', 'lib/katex/fonts/KaTeX_Main-BoldItalic.woff2', 'lib/katex/fonts/KaTeX_Main-Italic.woff2', 'lib/katex/fonts/KaTeX_Main-Regular.woff2', 'lib/katex/fonts/KaTeX_Math-BoldItalic.woff2', 'lib/katex/fonts/KaTeX_Math-Italic.woff2', 'lib/katex/fonts/KaTeX_SansSerif-Bold.woff2', 'lib/katex/fonts/KaTeX_SansSerif-Italic.woff2', 'lib/katex/fonts/KaTeX_SansSerif-Regular.woff2', 'lib/katex/fonts/KaTeX_Script-Regular.woff2', 'lib/katex/fonts/KaTeX_Size1-Regular.woff2', 'lib/katex/fonts/KaTeX_Size2-Regular.woff2', 'lib/katex/fonts/KaTeX_Size3-Regular.woff2', 'lib/katex/fonts/KaTeX_Size4-Regular.woff2', 'lib/katex/fonts/KaTeX_Typewriter-Regular.woff2', 'lib/letra/commissioner-greek-wght-normal.woff2', 'lib/letra/commissioner-latin-ext-wght-normal.woff2', 'lib/letra/commissioner-latin-wght-normal.woff2', 'lib/letra/shantell-sans-latin-wght-normal.woff2', 'img/ej/e_rede.svg', 'img/ej/e_redv.svg', 'img/ej/e_riego.svg', 'img/ej/e_riesgo.svg', 'img/ej/e_vel.svg', 'img/ej/h_arbol3.svg', 'img/ej/h_arbol4.svg', 'img/ej/h_arbolvr.svg', 'img/ej/h_barras.svg', 'img/ej/h_chi2.svg', 'img/ej/h_chiizq.svg', 'img/ej/h_cuadrado.svg', 'img/ej/h_dosuna.svg', 'img/ej/h_fbanda.svg', 'img/ej/h_intervalos.svg', 'img/ej/h_margen.svg', 'img/ej/h_normal.svg', 'img/ej/h_t2.svg', 'img/ej/h_tizq.svg', 'img/ej/h_venn.svg', 'img/ej/h_zder.svg', 'img/ej/h_tabla.svg', 'img/ej/h_coma.svg', 'img/ej/h_ic98.svg', 'img/ej/h_chidos.svg', 'img/ej/h_razon.svg', 'img/ej/h_puntos.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CAJA).then(c => c.addAll(LISTA.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const guardado = () => caches.match(r, { ignoreSearch: true }).then(x => x || (r.mode === 'navigate' ? caches.match('index.html') : undefined));
  const pedir = o => fetch(r, o).then(x => { if (x.ok && x.type === 'basic') { const c = x.clone(); e.waitUntil(caches.open(CAJA).then(k => k.put(r, c))); } return x; });
  if (/\/(lib|img)\//.test(u.pathname)) { e.respondWith(guardado().then(x => x || pedir())); return; }
  e.respondWith(new Promise((si, no) => {
    let listo = false; const fin = x => { if (x && !listo) { listo = true; si(x); } };
    const t = setTimeout(() => guardado().then(fin), 3500);   // conexión lenta: no esperar más
    pedir({ cache: 'no-cache' }).then(x => { clearTimeout(t); fin(x); }).catch(() => guardado().then(x => { clearTimeout(t); x ? fin(x) : no(new Error('sin conexión')); }));
  }));
});
