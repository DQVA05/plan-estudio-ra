// Detector de tema: lee un enunciado, marca las palabras que lo delatan y dice qué chivo toca en cada inciso.
window.RA = window.RA || {};
{
  // quita tildes sin cambiar el largo, para poder marcar las palabras en el texto original
  const plano = s => [...s].map(c => { const d = c.normalize('NFD')[0].toLowerCase(); return d.length === c.length ? d : c; }).join(''); RA.plano = plano;
  const NUM = '(?:\\d+(?:[.,]\\d+)?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)';
  // señal: expresiones que la encienden. Con «!» delante, cuenta pero no se marca en el texto.
  const P = {
    ic: ['intervalos? de confianza', 'intervalos? (?:de|del|para|con|al)\\b', 'estim\\w+ por intervalo', 'construya un intervalo', '!\\bintervalo\\b'],
    amplitud: ['amplitud', 'precision', 'mas (?:ancho|estrecho|amplio|preciso)', '(?:que|como) (?:sucede|pasa|ocurre|cambia) (?:con )?(?:el|la|al) intervalo'],
    tam: ['tamano de (?:la )?muestra', 'de que tamano', 'que cantidad de \\w+ (?:debe|hay que|se debe|hace falta|necesit)', 'cuant[oa]s? \\w+ debe (?:ser|tener)', 'debe (?:ser|tener) la muestra', 'tamano (?:minimo|necesario)', 'que tamano (?:debe|tiene|de)', 'que tan grande', 'cuant[oa]s? (?:\\w+ ){1,4}?(?:harian? falta|hacen falta|hay que|habria que|se necesitan?|se requieren?|necesit\\w+|debe\\w* (?:tomar|encuestar|medir|entrevistar|seleccionar))', 'disminuir a la mitad el error', 'reducir el error'],
    errmax: ['error maximo', 'margen de error', 'error (?:sea|no (?:pase|supere|exceda)|menor|de estimacion)'],
    tipoerr: ['tipos? de error', 'que error', 'error (?:de )?tipo', 'potencias?\\b', '(?:test|prueba)s? mas potente'],
    puntual: ['(?:utilizar|usar|emplear|tomar) (?:la |el )?(?:media|mediana|promedio)(?: de la muestra| muestral)?', 'estimador(?:es)?\\b', 'estimacion puntual', 'insesgad\\w+', 'para estimar la media'],
    pred: ['(?:proxim|nuev)[ao] (?:observacion|medicion|unidad|objeto|pieza|valor)', '(?:un|cualquier) (?:objeto|individuo|elemento) cualquiera', 'prediccion', 'tolerancia'],
    media: ['(?:valor |tiempo |edad |duracion |velocidad |peso |resistencia )?(?:medi[ao]s?|promedio)\\b(?! hora| docena)', 'dura al menos', 'dura (?:mas|menos) (?:de|que)'],
    prop: ['proporcion(?:es)?\\b', '(?:mas|menos|al menos|a lo sumo) (?:de |del )?(?:el )?\\d+(?:[.,]\\d+)? ?% de (?:los|las)', '\\d+ de (?:los |las |ell[oa]s |cada )?\\d+\\b(?! (?:mediciones|dias|pruebas))', '\\d+ de ell[oa]s', 'mayor cantidad de clientes', 'nivel de satisfaccion', 'mortalidad es superior', '!de \\d+ [a-z ]{3,40}(?:encuestad|entrevistad|atendid|consultad)[oa]s?,? \\d+', '!de \\d+ [a-z ]{3,30}, \\d+ [a-z]', '\\ba favor\\b', '\\bde acuerdo\\b', 'moneda (?:esta |es )?(?:cargad|truc|balanc|equilibr|honest)\\w*', '!\\b\\d+ (?:lo |la |los |las |le |se )?[a-z]+(?:aron|ieron)\\b', '!\\b(?:el|un) \\d+(?:[.,]\\d+)? ?% de sus\\b', '!\\bde \\d+ (?:(?!media|promedio|desviaci|varianza)[a-z]+ ){2,9}\\d+\\b(?![.,]\\d)'],
    vari: ['varianzas?\\b', 'desviacion (?:de )?\\d+', 'desviacion(?:es)? (?:estandar|tipica)', 'variabilidad', '\\u03c3', 'sigma\\b', 'variable es estable'],
    phvar: ['(?:desviacion (?:estandar|tipica)|varianza|variabilidad|sigma|\\u03c3)[^.;?]{0,75}?(?:inferior|superior|menor|mayor|a lo sumo|al menos|exced\\w+|supera|no pasa|ha cambiado)', 'estable'],
    phmed: ['(?:medi[ao](?! hora| docena)|promedio|dura|duran)\\b[^.;?]{0,80}?(?:es mayor|es menor|mayor que|menor que|al menos|a lo sumo|inferior|superior|ha cambiado|menos de lo)', '(?:reduce|aumenta|disminuye|baja|sube) [^.?]{0,25}(?:medi[ao]|promedio)'],
    ph: ['se puede (?:aceptar|afirmar|considerar|decir|concluir|suponer)', 'puede (?:considerar|afirmar)', '(?:afirma|asegura|sostiene|supone)\\b', 'hay evidencia', '\\bpruebe (?:que|la|si)', 'existen? diferencias?', 'que decision tomaria', 'cambia\\w* (?:su |la )?decision', 'verifique', 'hipotesis', '(?:un |con )?(?:alfa|\\u03b1|\\\\alpha) ?= ?0', 'nivel de signific\\w+', 'signific\\w+ de 0', '!responda nuevamente', '!se rechaza', '\\bhay (?:una )?diferencia', 'puede (?:sostener|asegurar)', 'se puede asegurar', '\\d ?% de signific\\w+', '¿ ?mejoro'],
    pval: ['p[- ]?valor(?:es)?\\b', 'p[- ]?values?\\b', 'valores de p-?\\s?value', 'pvalues?\\b', 'p-?valor(?:es)?\\b'],
    lista: ['siguientes valores de p-?\\s?val\\w+'],
    corr: ['correlacion', 'informacion mutua'],
    dosg: ['existen? diferencias?', 'los dos (?:grupos|metodos|compiladores|tiempos)', 'dos (?:grupos|metodos|compiladores|versiones|marcas|muestras|metodos|lineas|poblaciones)', 'el (?:primer|segundo) (?:metodo|grupo|compilador|estudiante)', 'otros \\d+', 'otr[oa] estudiante', 'version [ab]\\b', 'marca [ab]\\b', 'diferencia de (?:las )?medias', 'las varianzas son iguales', 'varianzas iguales', 'compar\\w+ (?:los |las )?dos \\w+', 'hay (?:una )?diferencias?', 'diferencias? (?:significativas?|entre)'],
    dosn: ['\\b(?:material|ruta|maquina|linea|grupo|metodo|proceso|tipo|tratamiento|proveedor|planta|turno|variedad|algoritmo|muestra) (?:[ab]|1|2)\\b', 'dos (?:rutas|tratamientos|materiales|maquinas|procesos|variedades|tipos|clases|proveedores|turnos|profesores|algoritmos|programas|modelos|equipos|escuelas|lotes)'],
    par: ['antes y despues', '\\bantes ?:', '\\bdespues ?:', 'antes[^.]{1,60}despues', 'los mismos \\w+', 'l[oa]s mism[oa]s \\d* ?\\w+', 'pareadas'],
    nopar: ['no parametric\\w+', 'sin suponer (?:la )?normalidad', 'rango con signo', 'prueba del signo', 'suma de rangos', 'mann-?\\s?whitney', 'wilcoxon', 'kruskal', 'friedman', 'no son normales'],
    shap: ['shapiro-?\\s?wilk'],
    normal: ['normal(?:es)?,? (?:con|de) (?:una )?medi', 'distribuye\\w* normalmente', 'distribucion normal', 'normalmente', 'poblacion (?:es )?normal', 'aproximadamente normal'],
    conteo: ['se reparten', 'reparten? por igual', 'por igual', 'a razon de', 'razon (?:de )?\\d+ ?: ?\\d+', 'bondad de ajuste', 'distribucion uniforme', '\\bdependen?\\b', 'es independiente de', 'tabla de contingencia', 'balanceado', 'equilibrado', 'esta cargado', 'conteos', 'misma (?:frecuencia|probabilidad|cantidad)', '(?:estan?|son|esta) (?:relacionad|asociad)[oa]s?', 'hay (?:una )?(?:relacion|asociacion)', 'existe (?:una )?(?:relacion|asociacion)'],
    nro: ['!(?:al menos|a lo sumo|mas de|menos de|exactamente|como maximo|por lo menos|entre|todas|todos|la mayoria|ningun[oa]?) ?\\d*'],
    prob: ['!probabilidad'],
    causa: ['si se ha \\w+', '\\bsi (?:se |ya )?\\w{3,}o,', 'si se sabe que', 'sabiendo que', 'se sabe que', 'si (?:una|un|el|la) [^,.?]{2,40}(?:fall|result|no )\\w*', 'dado que', 'cual es la probabilidad de que (?:estuviera|viniera|provenga|sea del?|haya sido|proviniera)', 'probabilidad de que haya sido'],
    origen: ['(?:el|la|los|las) (?:primer|segund|tercer)[oa]?s?\\b', 'el \\d+(?:[.,]\\d+)? ?% de (?:las|los) (?:veces|ocasiones|copias|casos|piezas|mensajes)', 'el resto', '(?:un|el) \\d+(?:[.,]\\d+)? ?% de (?:fallos|fallas|defectos|errores)', '\\bfallan? (?:el|un) \\d+', 'reparte sus'],
    binom: ['(?:de|en) (?:los|las) proxim[oa]s \\d+', '!de \\d+ \\w+(?: \\w+)?, ¿cual es la probabilidad', 'al menos \\d+ (?:sean|de ell[oa]s|resulten|salgan|esten|tengan)', 'exactamente \\d+', 'al menos un[oa] de (?:los|las) \\d+', 'encontrar al menos un[oa]', 'ensayos', 'binomial', '!probabilidad de [^.?]{3,70} es (?:de )?0[.,]\\d', 'el \\d+(?:[.,]\\d+)? ?% de los mensajes', 'media y la varianza del numero de'],
    pois: ['en promedio,? \\d+(?:[.,]\\d+)?', 'promedio de \\d+[^.?]{1,30}(?:por|al|cada)\\b', '\\d+ [a-z ]{0,20}(?:por|cada) (?:hora|minuto|dia|semana|mes|segundo|pagina)', '\\d+ (?:al dia|a la semana|al mes)', 'poisson', 'se esperan en', '(?:lleguen|llegue|ocurran) (?:exactamente|al menos)', 'media hora', 'hora y media'],
    expo: ['exponencial(?:mente)?', 'tiempo de vida', 'vida media', 'ya (?:lleva|pasaron|han? pasado)', 'falta de memoria', 'tiempo entre', 'tiempo hasta', '(?:tarde|dure) mas de \\d+ \\w+ (?:adicionales|mas)'],
    area: ['(?:que|cual es el) (?:porcentaje|por ciento)[^.?]{0,60}(?:mas|menos|mayor|menor|entre|superior|inferior|por encima|por debajo)\\b', '(?:tarde|sea|pese|mida|dure|pase|este|contenga) (?:mas|menos|entre|por debajo)', 'por debajo de que', 'entre \\d+(?:[.,]\\d+)? y \\d+', 'cuant[oa]s? se espera que', 'esta el \\d+ ?%'],
    sin: ['sin (?:reemplazo|devolver\\w*|reposicion)', 'sucesivamente', 'a la vez', 'se (?:sacan|extraen|escogen|eligen|seleccionan|revisan|inspeccionan|toman|prueban|examinan)(?: al azar)? \\d+', 'sin devolver', '(?:escoge|toma|saca|elige) \\d+', 'ninguna sea defectuosa', 'una sea defectuosa'],
    lote: ['\\blote\\b', 'defectuos[oa]s?', 'echados a perder', 'al azar'],
    conj: ['(?:distribucion|probabilidad|densidad|funcion)(?: de probabilidad)? conjunta', 'marginal(?:es)?', 'covarianza', 'independientes x e y', 'x e y son independientes', 'ambas variables son independientes', 'son independientes x', 'f ?\\( ?x ?, ?y ?\\)', 'p ?\\( ?x ?[+=<>\\u2264\\u2265][^)]{0,12}y', 'p ?\\( ?y ?[=<>\\u2264\\u2265]'],
    disc: ['valor de (?:la constante )?[ck]\\b', 'halle (?:el valor de )?[ck]\\b', 'valor esperado', 'esperanza', '(?:utilidad|ganancia|perdida) esperada', '\\bprima\\b', 'varianza de la variable'],
    malas: ['encuentre (?:el |los )?error(?:es)?', '(?:el |los )?error(?:es)? (?:que hay )?en (?:cada|las|estas?)', 'por que es un error', 'donde esta el error', 'incorrect[oa]s?\\b', 'aseveraci\\w+'],
    regla: ['al menos un[oa] de los dos', 'ningun[oa] de los dos', '\\bpero no\\b', 'mutuamente excluyentes', 'no ocurr\\w+ ningun[oa]', 'p ?\\( ?[a-c] ?(?:\\u222a|\\u2229|\\\\cup|\\\\cap|[uv]|o|y) ?[a-c] ?\\)', 'son (?:sucesos |eventos )?independientes', 'independientes los dos', 'no tenga ninguno', 'tambien los? tenga', '(?:tenga|tener) problemas'],
    dem: ['demuestre que p', 'demuestre (?:que )?la formula', 'demostrar', 'demuestre que'],
    red: ['consideremos las variables', '\\bdada la (?:siguiente )?red\\b', '\\bred (?:de la (?:figura|imagen)|mostrada|siguiente)', 'red(?:es)? bayesianas?', '\\ben la red\\b(?! (?:es|son|fue|era|de datos|social|local|wifi|del?|se)\\b)', '\\bla red\\b(?! (?:es|son|fue|era|inform\\w*|de datos|social|local|wifi|se)\\b)', 'grafo', '\\bnodos?\\b', 'la figura:? ?red'],
    manto: ['manto(?: de markov)?', 'se incluya en el manto', 'donde ubicar(?:la)? '],
    indep: ['tipos? de independencia', 'independencia condicional', 'separacion direccional', '(?:se )?mantiene cuando', 'independientes si se conoce'],
    prred: ['p ?\\( ?[a-z\\u00ac~\\\\]\\w{0,4}\\d? ?(?:= ?[\\u00ac~]?[a-z]\\d?)? ?(?:,|\\/|\\||\\\\mid)', 'p ?\\( ?(?:\\u00ac|~|\\\\neg)'],
    sint: ['sensibilidad', 'especificidad', 'falsos? positivos?', '(?:el )?(?:test|prueba) da positivo', 'da(?:n)? (?:positivo|negativo)', 'sintomas?', 'fiebre', 'detector(?:es)? (?:\\d )?avisa', 'avisan? (?:en|los)', 'habitantes tienen', 'tener la enfermedad', '\\bdetector(?:es)?\\b', 'fals[oa]s? alarmas?', 'marca por error', '(?:filtro|sistema|alarma|prueba|test) (?:lo |la )?detecta'],
    soporte: ['(?:el |su |los |sus |y |determine |halle )soportes?\\b', 'soportes? y (?:el |los )?nucleos?', '\\bnucleos?\\b', 'represente las funciones', 'neg ?\\( ?\\w'],
    grado: ['grados? de pertenencia', 'pertenencia', 'conjuntos? difusos?', 'funcion(?:es)? de pertenencia', 'cual es el grado'],
    despx: ['(?:con|para) (?:que|cual(?:es)?) (?:valor|velocidad|temperatura|edad|altura|x)\\w*', '(?:que|cual debe ser el) valor de \\w{1,4},? si', '(?:con|para) que \\w+ el grado'],
    logica: ['\\u00ab ?no \\w+\\u00bb', '\\u00ab?\\w+ [yo] \\w+\\u00bb (?:para|si|con)', 'grado de \\u00ab', 'valor de verdad', '\\u00ab\\w+ [yo] \\w+\\u00bb'],
    si: ['\\bsi\\b[^.?]{3,90}?\\bentonces\\b', 'reglas?\\b(?! de tres| basicas)', 'centro de gravedad', '\\bcog\\b', 'mamdani', 'desfuzz?ifi\\w+', '\\bsi (?:la |el )?\\w+ (?:es )?\\w+ y (?:la |el )?\\w+ (?:es )?\\w+, ', 'sistema (?:difuso|decide)', 'cuantos minutos debe', 'a que velocidad debe', 'valor del riesgo', 'determine su talla', 'cual es su riesgo', 'pequena \\u27e8', '\\u27e8'],
    disen: ['proponga', 'disene', 'modele', 'universo del discurso', 'variables? linguisticas?'],
    single: ['un solo numero', 'singletons?', 'funcion(?:es)? puntual(?:es)?', 'funcion dada'],
    frec: ['complet\\w+ la tabla', 'tabla de frecuencias?', 'frecuencias? (?:absoluta|relativa|acumulada)s?', 'faltan valores', '\\bmoda\\b', '\\bmediana\\b(?! de la muestra)', '\\bfr\\b'],
    homog: ['mas homogene[oa]', 'mas estable', 'menos variable', 'coeficiente de variacion', 'menor variabilidad relativa'],
    clasif: ['clasifi\\w+', 'tipo de variable', 'escalas? de medicion', '\\bnominal\\b', '\\bordinal\\b', 'cualitativa', 'que grafico'],
    medid: ['\\brango\\b(?! con)', 'cuartil(?:es)?', 'tendencia central', 'halle la media', 'calcule la media', 'mitad de l[oa]s \\w+ (?:son|es)', 'medidas de'],
    falta: ['si la media es \\d', 'frecuencia que falta', 'halle (?:el valor de )?(?:k|f ?\\d?)\\b[^.]{0,30}media'],
  };
  const SEN = Object.entries(P).map(([k, v]) => [k, v.map(r => ({ v: r[0] !== '!', r: new RegExp(r[0] === '!' ? r.slice(1) : r, 'g') }))]);
  // enciende señales en un trozo; guarda dónde están las palabras visibles
  const senales = (t, base, marcas) => {
    const s = {};
    for (const [k, L] of SEN) for (const { v, r } of L) { r.lastIndex = 0; let m; while ((m = r.exec(t))) { if (!m[0]) { r.lastIndex++; continue; } s[k] = (s[k] || 0) + 1; if (v) marcas.push([base + m.index, base + m.index + m[0].length, k]); } }
    return s;
  };
  // señales que justifican cada tema: solo esas palabras se marcan
  const USA = { D1: 'frec', D2: 'falta media', D3: 'medid frec media vari', D4: 'homog media vari', D5: 'clasif', P1: 'malas', P2: 'regla causa', P3: 'dem regla', P4: 'sin lote', P5: 'origen causa', P6: 'disc', P7: 'binom', P8: 'pois', P9: 'expo', P10: 'normal area media vari', P11: 'conj', B1: 'sint causa', B2: 'manto', B3: 'prred red', B4: 'red causa', B5: 'indep', E1: 'puntual', E2: 'ic media normal', E3: 'amplitud', E4: 'ic prop errmax', E5: 'tam errmax', E6: 'ic vari', E7: 'ic dosg dosn', E8: 'pred', H1: 'ph prop dosg dosn', H2: 'ph phmed media shap pval', H3: 'ph phvar vari', H4: 'tipoerr', H5: 'ph dosg dosn par media', PV: 'pval lista corr', H6: 'conteo', H7: 'nopar shap', F1: 'soporte grado', F2: 'despx grado', F3: 'logica', F4: 'disen', F5: 'si', F6: 'single' };
  const FLOJAS = { normal: 1, ph: 1, dosg: 1, dosn: 1, prob: 1, prop: 0 }, META = { H4: 1, E3: 1 };
  // S: señales del inciso; C: del enunciado común; G: hay red en algún inciso; prev: parámetro del inciso anterior; t: texto
  const puntua = (S, C, G, prev, t, np, todo) => {
    // a(k): fuerza en el inciso; c(k): fuerza en el enunciado común
    const a = k => Math.min(S[k] || 0, 2), c = k => (C[k] ? 1 : 0), h = k => a(k) || c(k), R = {}, pon = (id, v) => { if (v > 0) R[id] = Math.max(R[id] || 0, v); };
    const dif = c('grado') + c('si') + c('soporte') + a('grado') + a('si') > 0, red = h('red') || h('manto') || G, conj = h('conj') && !(red && /\bred(?:es)?\b/.test(todo) && !/\bmarginal|covarianza|f ?\( ?x|\bx e y\b|\btabla/.test(todo)); // en una red, «conjunta» es multiplicar siguiendo las flechas
    // qué parámetro: primero lo que dice el inciso, luego el enunciado
    const par = () => { const m = a('media') || a('phmed'), v = a('vari') || a('phvar'), p = a('prop'); if (p && (!m || (!a('phmed') && !v && S.prop > S.media))) return 'p'; if (v && !m) return 'v'; if (m) return a('phvar') && !a('phmed') ? 'v' : 'm'; if (prev) return prev; if (c('phvar') && !c('phmed')) return 'v'; if (c('prop') && !c('phmed')) return 'p'; if (c('media')) return 'm'; return c('vari') ? 'v' : c('prop') ? 'p' : ''; };
    const q = par(), dos = h('dosg') || h('dosn') || /\b([a-z]{4,}) (?:a|1)\b(?=[^]*\b\1 (?:b|2)\b)/.test(todo), pro = q === 'p';
    // difusa
    if (dif) { pon('F1', 3 * a('soporte') + 3 * a('grado') + c('grado') + 1); pon('F3', 8 * (a('logica') ? 1 : 0)); pon('F5', 3 * a('si') + 5 * c('si')); pon('F6', 9 * (a('single') ? 1 : 0)); if (a('disen')) pon('F4', 10); }
    if (a('disen') && !dif) pon('F4', 7); if (a('despx') && (dif || a('logica'))) pon('F2', 9); if (a('single')) pon('F6', 7); if (a('logica') && !dif) pon('F3', 5);
    // redes
    pon('B2', 10 * a('manto')); pon('B5', 9 * a('indep')); if (red && !dif && !conj && /\bindepend/.test(t)) pon('B5', 8);
    if (red && !dif) { pon('B3', 3 + 4 * (a('prred') ? 1 : 0)); pon('B4', 3 + 3 * (a('causa') ? 1 : 0)); if (a('prred')) pon('B4', 4); if (a('conj') && !conj) pon('B3', 9); }
    if (h('sint') && red) pon('B1', 6); if (h('sint')) { pon('B1', 4 * a('sint') + 3 * c('sint') + 2 * a('causa')); }
    // conjunta
    if (conj) pon('P11', 6 + 3 * a('conj')); if (a('disc')) pon('P6', conj ? 5 : 8);
    // hipótesis y estimación
    pon('H4', 11 * (a('tipoerr') ? 1 : 0));
    if (a('puntual')) pon('E1', 11); if (a('pred')) pon('E8', 10);
    if (a('amplitud') && !(a('tam') && /(?:que|cual)[^?.]{0,14} tamano|cuant[oa]s /.test(t))) pon('E3', 12); if (a('tam') && !(a('binom') && a('prob'))) pon('E5', 12);
    const sw = t.match(/shapiro[^.;?]{0,60}?(0[.,]\d+)/), pw = sw && parseFloat(sw[1].replace(',', '.')); if (sw && pw < 0.05) pon('H7', 11); if (a('nopar')) pon('H7', 12); if (a('conteo')) pon('H6', 9); if (c('conteo') && !Object.keys(S).length) pon('H6', 4);
    if (a('ic')) { if (dos) pon('E7', 9); pon(pro ? 'E4' : q === 'v' ? 'E6' : 'E2', 8 + (dos ? 0 : 2)); }
    else if (c('ic') && !a('ph')) pon(pro ? 'E4' : q === 'v' ? 'E6' : 'E2', 4);
    if (a('errmax') && !a('tam')) pon(pro ? 'E4' : 'E2', 9);
    const cue = a('ph') || a('phmed') || a('phvar') || a('pval') || a('shap') || (a('dosg') && !a('ic')) || a('par');
    const hip = cue || ((c('ph') || c('phmed') || c('phvar')) && !a('ic') && !a('tam') && !a('puntual') && !a('amplitud'));
    if (hip && !conj && !dif) { const f = 5 + 2 * (cue ? 1 : 0);
      if (pro) pon('H1', f + 1); else if (dos || h('par')) { pon('H5', f + 2); if (a('phvar') || a('phmed')) pon(a('phvar') ? 'H3' : 'H2', f); } else if (q === 'v') pon('H3', f + 1); else if (q === 'm') pon('H2', f + 1); else pon('H2', f - 3);
      if (a('par')) pon('H5', f + 3);
      if (a('shap') && h('phmed')) { pon('H2', f + 2); } }
    if (a('lista')) pon('PV', 12); if (a('corr')) pon('PV', 9); if (a('pval') && !a('ph')) pon('PV', 3);
    // probabilidad
    if (!conj && !dif && !red) {
      if (a('malas')) pon('P1', 10); if (c('malas')) pon('P1', 9);
      if (a('dem')) pon('P3', a('ph') || h('media') ? 2 : 10);
      if (h('sin') || h('lote')) pon('P4', 4 * a('sin') + 3 * c('sin') + 2 * a('lote') + c('lote'));
      if (h('origen') && !h('sint') && (h('causa') || h('prob')) && np > 2) pon('P5', 3 * a('origen') + 4 * c('origen') + 3 * a('causa') + 2 * c('causa'));
      if (np > 2 && !h('sint') && !h('regla') && h('prob') && !hip) pon('P5', 3 + 3 * a('causa') + 2 * c('causa'));
      if (h('binom')) pon('P7', (4 * a('binom') + 3 * c('binom')) * (np ? 1 : .4)); // sin una probabilidad dada no puede ser binomial
      if (h('prob') && np && np < 3 && a('nro') && !hip && !h('sin') && !h('sint') && !h('causa') && !h('normal') && !h('expo') && !h('pois') && !h('regla') && !h('origen')) pon('P7', 4);
      if (h('pois') && !hip) pon('P8', 3 * a('pois') + 4 * c('pois') + (np ? 0 : 2 * c('pois')));
      if (h('expo') && !hip && !(prev && !/probabilidad|exponencial|porcentaje|fraccion/.test(t))) pon('P9', 8 * (a('expo') ? 1 : 0) + 2 * c('expo'));
      if (h('normal') && (h('area') || h('media')) && !hip) pon('P10', 3 + 3 * a('area') + 2 * c('area') + 2 * a('normal') + c('normal'));
      if (h('regla')) pon('P2', 3 * a('regla') + 3 * c('regla') + a('causa'));
    }
    if (h('regla') && !conj && !dif && !red && a('regla')) pon('P2', 7);
    if (!conj && !dif && a('area') && h('media') && h('vari') && !hip && !a('ic')) pon('P10', 5);
    // descriptiva
    if (a('homog')) pon('D4', 11); if (a('clasif')) pon('D5', 9); if (h('frec')) pon('D1', 5 * a('frec') + c('frec')); if (a('falta')) pon('D2', 11); if (a('medid')) pon('D3', 6 + (a('vari') ? 2 : 0) + (a('frec') ? 3 : 0) - (c('binom') + c('pois') + c('expo') + c('normal') ? 7 : 0));
    // si el inciso pide la prueba y además pregunta por el error, manda lo que aparece primero
    const hp = ['H1', 'H2', 'H3', 'H5'].filter(k => R[k] >= 7); if (R.H4 && hp.length && t.search(/error|potencia/) > 40) R.H4 = Math.max(...hp.map(k => R[k])) - 1;
    // última opción: una sola palabra suelta
    if (!Object.keys(R).length) { const w = r => new RegExp(r).test(t); if (w('bayes')) pon('P5', 3); if (w('trapecio|difus')) { pon('F1', 3); pon('F5', 2); } if (w('p ?\\( ?[a-z] ?\\|')) pon('P2', 2); if (q === 'p') { pon('E4', 2); pon('H1', 2); } if (q === 'v') { pon('E6', 2); pon('H3', 2); pon('D3', 1); } if (q === 'm') { pon('E2', 2); pon('H2', 2); pon('D3', 1); } }
    return { q: a('prop') + a('media') + a('phmed') + a('vari') + a('phvar') ? q : prev || q, r: Object.entries(R).sort((x, y) => y[1] - x[1]) };
  };
  const cuenta = s => (s.match(/%|\b0[.,]\d|\bel resto\b|\d\/\d|\bmoneda|\bdado\b|por ciento/g) || []).length; // sin tres porcentajes no hay causas que comparar
  RA.detectar = texto => {
    const t = plano(texto), cortes = [];
    // incisos: a) b) c)… o i) ii)… o «Parte 1.». «el intervalo de a)» y «P(A)» no cuentan.
    const re = /(^|[\s.:;?)])((?:parte \d\.|\(?[a-h]\)|\(?(?:i{1,3}|iv|vi{0,3})\)))(?=\s|[\p{L}¿¡$«])/gu; let m, ult = 0;
    while ((m = re.exec(t))) {
      const i = m.index + m[1].length, k = m[2].replace(/[()]/g, ''), n = k.length === 1 && k !== 'i' && k !== 'v' ? k.charCodeAt(0) - 96 : 0, ant = (t.slice(0, i).match(/(\S)\s*$/) || [])[1] || '';
      if (/[A-Z]/.test(texto[i]) || (texto[i] === '(' && /[A-Z]/.test(texto[i + 1]))) { if (!/^parte/.test(k) && (texto[i] === '(' || (/[\p{L}=,]/u.test(ant)))) continue; }
      const letra = /[\p{L}\d]/u.test(ant); if (/[=+−*/<>|-]/.test(ant) && !/\n[ \t]*$/.test(t.slice(0, i))) continue; // «P(b | a)» no es un inciso, pero un renglón que empieza en a) sí
      if (n && !(n === ult + 1 || (!letra && (n > ult || n === 1)))) continue;
      if (n) ult = n; cortes.push([i, i + m[2].length, k]);
    }
    const buenos = cortes;
    const comunFin = buenos.length ? buenos[0][0] : 0, mC = [], C = senales(t.slice(0, comunFin), 0, mC);
    const trozos = buenos.length ? buenos.map((b, i) => ({ k: texto.slice(b[0], b[1]).replace(/^\(/, ''), a: b[1], z: i + 1 < buenos.length ? buenos[i + 1][0] : t.length })) : [{ k: '', a: 0, z: t.length }];
    const con = trozos.map(x => { const mS = []; return { x, mS, S: senales(t.slice(x.a, x.z), x.a, mS) }; }), hayRed = con.some(q => q.S.manto || q.S.indep); let prev = '', ultimo = null;
    const sal = con.map(({ x, mS, S }) => {
      let { r, q } = puntua(S, C, hayRed, prev, t.slice(x.a, x.z), cuenta(t.slice(0, comunFin)) + cuenta(t.slice(x.a, x.z)), t.slice(0, comunFin) + ' ' + t.slice(x.a, x.z)), sigue = false;
      // «¿Y si la confianza baja al 90 %?»: no trae pistas propias, sigue siendo lo del inciso anterior
      if (ultimo && Object.keys(S).every(k => FLOJAS[k])) { r = ultimo; sigue = true; }
      if (q) prev = q; if (r[0] && !META[r[0][0]]) ultimo = r;
      return { k: x.k, a: x.a, z: x.z, txt: texto.slice(x.a, x.z).trim(), r, mS, sigue };
    });
    // solo se marcan las palabras que justifican los temas elegidos
    const usa = new Set(sal.flatMap(x => (x.r[0] ? (USA[x.r[0][0]] || '').split(' ') : []))), todas = [...mC, ...sal.flatMap(x => { const u = new Set(x.r[0] ? (USA[x.r[0][0]] || '').split(' ') : []); return x.mS.filter(q => u.has(q[2])); })].filter(q => usa.has(q[2])).sort((x, y) => x[0] - y[0] || y[1] - x[1]);
    const marcas = []; for (const q of todas) { const u = marcas[marcas.length - 1]; if (u && q[0] <= u[1]) { u[1] = Math.max(u[1], q[1]); } else marcas.push([q[0], q[1]]); }
    return { partes: sal.map(x => ({ k: x.k, a: x.a, z: x.z, txt: x.txt, r: x.r, sigue: x.sigue, pal: [...new Set(x.mS.filter(q => (USA[(x.r[0] || [])[0]] || '').split(' ').includes(q[2])).map(q => texto.slice(q[0], q[1])))].filter((a, i, l) => !l.some((b, j) => j !== i && b.length > a.length && b.includes(a))) })), marcas };
  };
}
