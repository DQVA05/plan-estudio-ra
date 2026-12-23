// Detector de tema: lee un enunciado, marca las palabras que lo delatan y dice qué chivo toca en cada inciso.
window.RA = window.RA || {};
{
  // quita tildes sin cambiar el largo, para poder marcar las palabras en el texto original
  const plano = s => [...s].map(c => { const d = c.normalize('NFD')[0].toLowerCase(); return d.length === c.length ? d : c; }).join(''); RA.plano = plano;
  const NUM = '(?:\\d+(?:[.,]\\d+)?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)';
  // «no siguen una distribución normal», «no se puede suponer normalidad», «falta de normalidad»
  const NONOR = ['(?:ya )?\\bno (?:se )?(?:(?:distribuy|sigu|son|es|sea|tien|teng|cumpl|provien|proveng|fuer|fues|result|comport|ajust|satisfa|present|hub)\\w*|(?:pued|pod)\\w* (?:suponer|asumir|garantizar|afirmar|considerar|aceptar|decir|hablar)\\w*|(?:asum|supon|garanti)\\w*)(?: [a-z]+){0,6}? normal\\w*', '\\b(?:falta|ausencia|sin|no hay|no existe|incumpl\\w*)(?: (?:suponer|asumir|cumplir|poder|de|la|el|supuesto))* normalidad']; RA.NONORMAL = new RegExp(NONOR.join('|'));
  // señal: expresiones que la encienden. Con «!» delante, cuenta pero no se marca en el texto.
  const P = {
    ic: ['intervalos? de confianza', 'intervalos? (?:de|del|para|con|al)\\b', 'estim\\w+ por intervalo', 'construya un intervalo', '!\\bintervalo\\b'],
    amplitud: ['amplitud', 'precision', '(?:que|como) (?:le |se )?(?:suced|pas|ocurr|cambi|influ|afect|vari)\\w* (?:con |a |en |se )?(?:el|al) (?:error (?!(?:de )?tipo)|margen)', '(?:en lugar|en vez) de \\d+[^.?]{0,50}\\d+[^.?]{0,40}(?:error|intervalo|margen)', 'mas (?:ancho|estrecho|amplio|preciso)', '(?:que|como) (?:le )?(?:suced|pas|ocurr|cambi)\\w* (?:con |a )?(?:el|la|al) intervalo'],
    tam: ['tamano de (?:la )?muestra', 'de que tamano', 'que cantidad de \\w+ (?:debe|hay que|se debe|hace falta|necesit)', 'cuant[oa]s? \\w+ debe (?:ser|tener)', 'debe (?:ser|tener) la muestra', 'tamano (?:minimo|necesario)', 'que tamano (?:debe|tiene|de)', 'que tan grande', 'cuant[oa]s? (?:\\w+ ){1,4}?(?:harian? falta|hacen falta|hay que|habria que|se necesitan?|se requieren?|necesit\\w+|debe\\w* (?:tomar|encuestar|medir|entrevistar|seleccionar|muestrear|observar|analizar|revisar|inspeccionar|probar|registrar|escoger|elegir|incluir|consultar|examinar|estudiar|evaluar|pesar|cronometrar)|tendri\\w+ que)', 'disminuir a la mitad el error', 'reducir el error'],
    errmax: ['error maximo', 'margen (?:de error|maximo|de|del)\\b', 'error (?:sea|no (?:pase|supere|exceda)|menor|de estimacion)'],
    tipoerr: ['tipos? de error', '(?:con|a|en|de|disminuir|reducir|aumentar) (?:el valor de )?(?:β|beta\\b)', '(?:β|\\bbeta) (?:aument|disminu|cambi|vari|baj|sub|crec)\\w*', 'que error', 'error (?:de )?tipo', 'potencias?\\b(?! (?:electric|consumid|nominal|activa|media|instalad|del? (?:l[oa]s? )?(?:motor|equipo|transmisor|senal|bombill|lampar|\\d+(?:[.,]\\d+)? ?(?:k?w|k?watts?|kilowatts?|caballos|hp|dbm?)\\b)))', '(?:test|prueba)s? mas potente', '(?:acept|rechaz)\\w* (?:la hipotesis nula|h ?[\u20800]) (?:cuando|siendo|si) [^.;?]{0,14}(?:fals|verdader|ciert)\\w*'],
    puntual: ['(?:utilizar|usar|emplear|tomar) (?:la |el )?(?:media|mediana|promedio)(?: de la muestra| muestral)?', 'estimador(?:es)?\\b', 'estimacion puntual', 'puntualmente', 'insesgad\\w+', 'para estimar la media'],
    pred: ['(?:proxim|nuev)[ao] (?:observacion|medicion|unidad|objeto|pieza|valor)', '(?:un|cualquier) (?:objeto|individuo|elemento) cualquiera', 'prediccion', 'tolerancia'],
    media: ['(?:valor |tiempo |edad |duracion |velocidad |peso |resistencia )?(?:medi[ao]s?|promedio)\\b(?! hora| docena)', 'dura al menos', 'dura (?:mas|menos) (?:de|que)'],
    prop: ['proporcion(?:es)?\\b', '(?:mas|menos|al menos|a lo sumo) (?:de |del )?(?:el )?\\d+(?:[.,]\\d+)? ?% de (?:los|las)', '\\d+ de (?:los |las |ell[oa]s |cada )?\\d+\\b(?! (?:mediciones|dias|pruebas))', '\\d+ de ell[oa]s', 'mayor cantidad de clientes', 'nivel de satisfaccion', 'mortalidad es superior', '(?:determin|conoc|estim|sab|hall|calcul)\\w* (?:el|que) (?:porcentaje|por ciento)\\b', 'h ?[\u2080\u208101] ?: ?p ?(?:[<>=\u2264\u2265\u2260]|!=)', '!de \\d+ [a-z ]{3,40}(?:encuestad|entrevistad|atendid|consultad)[oa]s?,? \\d+', '!de \\d+ [a-z ]{3,30}, \\d+ [a-z]', '\\ba favor\\b', '\\bde acuerdo\\b', 'moneda (?:esta |es )?(?:cargad|truc|balanc|equilibr|honest)\\w*', '!\\b\\d+ (?:lo |la |los |las |le |se )?[a-z]+(?:aron|ieron)\\b', '!\\b(?:el|un) \\d+(?:[.,]\\d+)? ?% de sus\\b', '!\\bde \\d+ (?:(?!media|promedio|desviaci|varianza)[a-z]+ ){2,9}\\d+\\b(?![.,]\\d)'],
    vari: ['varianzas?\\b', 'desviacion (?:de )?\\d+', 'desviacion(?:es)? (?:estandar|tipica)', 'variabilidad', '\\u03c3', 'sigma\\b', 'variable es estable'],
    razon: ['(?:razon|cociente) (?:de|entre) (?:las )?(?:dos )?varianzas?', '\u03c3[^\\s\\/<>]{0,8} ?\\/ ?\u03c3'],
    phvar: ['(?:desviacion (?:estandar|tipica)|varianza|variabilidad|sigma|\\u03c3)[^.;?]{0,75}?(?:inferior|superior|menor|mayor|a lo sumo|al menos|exced\\w+|supera|no pasa|ha cambiado)', 'estable', 'variabilidad (?:aproximada|cercana|igual|de|en|es)\\b[^.;?\\d]{0,55}\\d', '(?:desviacion(?: (?:estandar|tipica))?|varianza)(?: (?:de|en) (?:los|las|sus?|el|la|cada)(?: [a-z]+){1,4}?)?(?: es| sea)?(?: de)? (?:aproximad[oa](?:mente)?|cercana|debe ser|tiene que ser|de (?:alrededor|aproximadamente|cerca))[^.;?]{0,25}?\\d', 'h ?[\u2080\u208101] ?: ?(?:\u03c3|sigma)'],
    phmed: ['(?:medi[ao](?! hora| docena)|promedio|dura|duran)\\b[^.;?]{0,80}?(?:es mayor|es menor|mayor que|menor que|al menos|a lo sumo|inferior|superior|ha cambiado|menos de lo)', '(?:reduce|aumenta|disminuye|baja|sube) [^.?]{0,25}(?:medi[ao]|promedio)', '(?:menos|mas|menor|mayor) tiempo que', '(?:tarda|demora|dura|rinde|pesa|mide|gasta|consume)\\w* (?:mas|menos) que', 'mas (?:rapid|lent|larg|cort)\\w+ que', 'h ?[\u2080\u208101] ?: ?(?:\u03bc|mu\\b)'],
    ph: ['se puede (?:aceptar|afirmar|considerar|decir|concluir|suponer)', 'puede (?:considerar|afirmar)', '(?:afirma|asegura|sostiene|supone)\\b', 'hay evidencia', '\\bpruebe (?:que|la|si)', 'existen? diferencias?', 'que decision tomaria', 'cambia\\w* (?:su |la )?decision', 'verifique', 'hipotesis', '(?:un |con )?(?:alfa|\\u03b1|\\\\alpha) ?= ?0', 'nivel de signific\\w+', 'signific\\w+ de 0', '!responda nuevamente', '!se rechaza', '\\bhay (?:una )?diferencia', 'puede (?:sostener|asegurar)', 'se puede asegurar', '\\d ?% de signific\\w+', '¿ ?mejoro'],
    pval: ['p[- ]?valor(?:es)?\\b', 'p[- ]?values?\\b', 'valores de p-?\\s?value', 'pvalues?\\b', 'p-?valor(?:es)?\\b'],
    lista: ['siguientes valores de p-?\\s?val\\w+'],
    corr: ['correlacion', 'informacion mutua'],
    dosg: ['existen? diferencias?', 'los dos (?:grupos|metodos|compiladores|tiempos)', 'dos (?:grupos|metodos|compiladores|versiones|marcas|muestras|metodos|lineas|poblaciones)', 'el (?:primer|segundo) (?:metodo|grupo|compilador|estudiante)', 'otros \\d+', 'otr[oa] estudiante', 'version [ab]\\b', 'marca [ab]\\b', 'diferencia de (?:las )?medias', 'las varianzas son iguales', 'varianzas iguales', 'compar\\w+ (?:los |las )?dos \\w+', 'hay (?:una )?diferencias?', 'diferencias? (?:significativas?|entre)'],
    dosn: ['dos (?:rutas|tratamientos|materiales|maquinas|procesos|variedades|tipos|clases|proveedores|turnos|profesores|algoritmos|programas|modelos|equipos|escuelas|lotes)'],
    dosl: ['\\b(?:material|ruta|maquina|linea|grupo|metodo|proceso|tipo|tratamiento|proveedor|planta|turno|variedad|algoritmo|muestra|equipo) (?:[ab]|1|2)\\b'],
    par: ['antes y despues', '\\bantes ?:', '\\bdespues ?:', 'antes[^.]{1,60}despues', 'los mismos \\w+', 'l[oa]s mism[oa]s \\d* ?\\w+', 'pareadas'],
    nopar: ['no parametric\\w+', 'sin suponer (?:la )?normalidad', 'rango con signo', 'prueba del signo', 'suma de rangos', 'mann-?\\s?whitney', 'wilcoxon', 'kruskal', 'friedman', 'no son normales'],
    nonorm: NONOR,
    shap: ['shapiro-?\\s?wilk'],
    normal: ['normal(?:es)?,? (?:con|de) (?:una )?medi', 'distribuye\\w* normalmente', 'distribucion normal', 'normalmente', 'poblacion (?:es )?normal', 'aproximadamente normal'],
    conteo: ['se reparten', 'reparten? por igual', 'por igual', '\\ba razon de', 'razon (?:de )?\\d+ ?: ?\\d+', 'bondad de ajuste', 'distribucion uniforme', '\\bdependen?\\b', 'es independiente de', 'tabla de contingencia', 'balanceado', 'equilibrado', 'esta cargado', 'conteos', 'misma (?:frecuencia|probabilidad|cantidad)', '(?:estan?|son|esta) (?:relacionad|asociad)[oa]s?', 'hay (?:una )?(?:relacion|asociacion)', 'existe (?:una )?(?:relacion|asociacion)'],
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
    single: ['un solo (?:numero|punto|valor)', 'salidas? (?:es |son |vale )?(?:un (?:numero|valor|punto)|(?:valores )?puntual(?:es)?)\\b', '\\d+ si es [a-z]+, \\d+ si es', '\\b\\d+ ?\\/ ?1,? (?:y )?0 (?:en )?otro', 'singletons?', 'funcion(?:es)? puntual(?:es)?', 'funcion dada'],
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
  const USA = { D1: 'frec', D2: 'falta media', D3: 'medid frec media vari', D4: 'homog media vari', D5: 'clasif', P1: 'malas', P2: 'regla causa', P3: 'dem regla', P4: 'sin lote', P5: 'origen causa', P6: 'disc', P7: 'binom', P8: 'pois', P9: 'expo', P10: 'normal area media vari', P11: 'conj', B1: 'sint causa', B2: 'manto', B3: 'prred red', B4: 'red causa', B5: 'indep', E1: 'puntual', E2: 'ic media normal', E3: 'amplitud', E4: 'ic prop errmax', E5: 'tam errmax', E6: 'ic vari', E7: 'ic dosg dosn dosl razon', E8: 'pred', H1: 'ph prop dosg dosn dosl', H2: 'ph phmed media shap pval', H3: 'phvar vari ph', H4: 'tipoerr', H5: 'dosg dosn dosl par phmed razon ph media', PV: 'pval lista corr', H6: 'conteo', H7: 'nopar nonorm shap', F1: 'soporte grado', F2: 'despx grado', F3: 'logica', F4: 'disen', F5: 'si', F6: 'single si' };
  const FLOJAS = { normal: 1, ph: 1, dosg: 1, dosn: 1, dosl: 1, prob: 1, prop: 0 }, META = { H4: 1, E3: 1 };
  // Los nombres de los dos grupos: «equipo B… equipo A», «dos almacenes, Norte y Sur» o «sede Centro… sede Playa».
  // Devuelve { n: 'almacen', L: ['norte', 'sur'] } o null. crudo es el mismo texto con sus mayúsculas, que son las que delatan un nombre propio
  const SINPAR = /^(?:tabla|figura|incisos?|parte|ejercicio|preguntas?|tema|pagina|reglas?|igual|mayor|menor|respecto|frente|media|entre|sobre|junto|cerca|hasta|desde|para|como|segun|donde|cuando|porque|aunque|variables?|sucesos?|eventos?|nodos?|causas?|dados?|monedas?|conjuntos?|entradas?|salidas?|distribucion|prueba|pruebas|test|valor|valores|valen?|toman?|salen?|tienen?|suman?|solo|exactamente|aproximadamente|grados?|nivel|hipotesis|supuesto|supuestos)$/;
  const NOMBRE = /^(?!(?:medi[ao]s?|varianzas?|desviacion(?:es)?|promedios?|normal(?:es)?|independientes?|paread[ao]s?|aleatori[oa]s?|muestras?|proporcion(?:es)?|datos?|valores?|el|la|los|las|de|del|con|se|que|sus?|por|para|en|es|son|una?|uno|dos|tres|amb[oa]s|hay|si|no|n|s|p|h|t|u)$)[a-z][\w-]*$/;
  const veces = (s, w) => (s.match(new RegExp(`\\b${w}\\b(?!\u0304)`, 'g')) || []).length, singular = (s, w) => { const a = w.replace(/s$/, ''), b = w.replace(/es$/, ''); return b !== w && (new RegExp(`\\b${b}\\b`).test(s) || !/[aeiou][a-z]?$/.test(a) || /[lrndz]e$/.test(a) && !new RegExp(`\\b${a}\\b`).test(s)) ? b : a; };
  const GRUPOS = 'turno|grupo|equipo|marca|metodo|maquina|linea|proveedor|planta|escuela|aula|sucursal|laboratorio|almacen|brigada|version|tratamiento|material|algoritmo|fertilizante|variedad|dieta|horario|ruta';
  const NOCOMPL = /^(?:normal\w*|aleatori\w*|independient\w*|cada|otr[oa]s?|mism[oa]s?|distint\w*|diferent\w*|son|es|fue\w*|tien\w*|tuv\w*|tard(?:o|a|an|aron|aba\w*)|dio|dan|tom\w*|hac\w*|con|que|para|por|una?|en|es(?:ta|te|tan)|media\w*|muestra\w*|formad\w*|compuest\w*|trabaj\w*|produ\w*|respect\w*|estudiad\w*|analizad\w*|escogid\w*|seleccionad\w*|necesit\w*|gast\w*|entreg\w*|obtuv\w*|result\w*|mas|menos|sea|sean|siguen?|segun|donde|cuya?|cuando|quiere\w*|plante\w*|afirm\w*|dice\w*|asegur\w*|cree\w*|de|el|la|los|las|sin|pero|como|desde|hasta|entre|sobre|anterior\w*|siguient\w*)$/;
  const pareja = RA.pareja = (s, crudo) => {
    const w = {}; for (const m of s.match(/\b[a-z]{4,} (?:[ab]|[12])\b(?![.,]?\d|\))/g) || []) { const n = m.slice(0, -2), k = n + (/\d$/.test(m) ? '#' : ''); if (SINPAR.test(n) || (n === 'tipo' && /error(?:es)? (?:de )?tipo/.test(s))) continue; w[k] = w[k] || {}; w[k][m.slice(-1)] = 1; if ((w[k].a && w[k].b) || (w[k][1] && w[k][2])) return { n, L: /#$/.test(k) ? ['1', '2'] : ['a', 'b'] }; }
    let m; const vale = (n, a, b) => a !== b && !SINPAR.test(n) && NOMBRE.test(a) && NOMBRE.test(b) && veces(s, a) > 1 && veces(s, b) > 1 ? { n: singular(s, n), L: [a, b] } : null, prueba = (re, txt) => { re.lastIndex = 0; while ((m = re.exec(txt))) { const r = vale(plano(m[1]), plano(m[2]), plano(m[3])); if (r) return r; re.lastIndex = m.index + 1; } return null; };
    const ART = '(?:(?:el|la|los|las|de|del|un|una|otro|otra|llamad[oa]s?|denominad[oa]s?) ){0,2}', r = prueba(new RegExp(`\\bdos ([a-z]{3,}s)(?: [a-z]+){0,3}?[ ,:(]+${ART}([a-z][\\w-]*) y ${ART}([a-z][\\w-]*)\\b`, 'g'), s); if (r || !crudo) return r;
    if ((m = /(?:^|[^\p{L}])[Dd]os (\p{Ll}{4,}s)(?: \p{Ll}+){0,3}?[ ,:(]+(?:(?:el|la) )?(\p{Lu}[\p{L}\d]*) y (?:(?:el|la) )?(\p{Lu}[\p{L}\d]*)/u.exec(crudo)) && !SINPAR.test(plano(m[1])) && m[2] !== m[3]) return { n: singular(s, plano(m[1])), L: [plano(m[2]), plano(m[3])] }; // presentados con mayúscula: basta con una vez
    const j = prueba(new RegExp(`(?:^|[^\\p{L}])(\\p{Ll}{4,}s),?(?: de \\p{Ll}+)?[ ,:(]+(\\p{Lu}[\\p{L}\\d]*) y (?:el |la )?(\\p{Lu}[\\p{L}\\d]*)`, 'gu'), crudo); if (j) return j;
    const g = {}, re = /(?:^|[^\p{L}])(\p{Ll}{4,}) (\p{Lu}[\p{L}\d]*)/gu; while ((m = re.exec(crudo))) { const n = plano(m[1]), q = plano(m[2]); if (SINPAR.test(n) || !NOMBRE.test(q) || /^(?:si|entonces|shapiro|wilk|wilcoxon|student|bayes|markov|poisson)$/.test(q)) continue; g[n] = g[n] || {}; g[n][q] = (g[n][q] || 0) + 1; }
    const c = Object.keys(g).filter(n => Object.keys(g[n]).length === 2).sort((a, b) => Object.values(g[b]).reduce((x, y) => x + y) - Object.values(g[a]).reduce((x, y) => x + y))[0]; if (c) return { n: c, L: Object.keys(g[c]) };
    const h = {}, rc = new RegExp(`\\b(${GRUPOS}) ((?:de(?:l| la| los| las)? )?)([a-z]{4,})\\b`, 'g'); while ((m = rc.exec(s))) { const n = m[1]; if (NOCOMPL.test(m[3]) || !NOMBRE.test(m[3])) continue; h[n] = h[n] || {}; h[n][m[3]] = 1; }
    const k = Object.keys(h).filter(n => Object.keys(h[n]).length === 2)[0]; return k ? { n: k, L: Object.keys(h[k]), c: 1 } : null; // c: el nombre es una palabra corriente y siempre va detrás del sustantivo
  };
  // «¿la media del turno A es menor que 9?»: aunque haya dos turnos, esa pregunta es de un grupo contra un número
  const CONTRA = /(?:mayor|menor|superior|inferior|diferente|distint[oa]|igual|mas|menos|al menos|a lo sumo|exced\w+|supera\w*|sobrepasa)(?: (?:que|de|del|al?|los|las|el|la|o igual))* ?\d/, OTRO = /(?:mayor|menor|mas|menos|superior|inferior|igual|distint\w+|diferente)\b[^.;?\d]{0,40}\b(?:que|al?|del?) (?:en )?(?:el|la|los|las|otr\w+)\b(?! \d)|diferencia|\b(?:los|las) dos\b|\bamb[oa]s\b|\bentre\b|compar/;
  const REP = /\b(?:compruebe|pruebe|verifique|decida|repita|contraste|se puede (?:afirmar|decir|asegurar|concluir|aceptar)|puede (?:afirmar|asegurar)|hay evidencia|existen? diferencias?)\b/;
  // S: señales del inciso; C: del enunciado común; G: hay red en algún inciso; prev: parámetro del inciso anterior; t: texto
  const puntua = (S, C, G, prev, t, np, todo, crudo) => {
    // a(k): fuerza en el inciso; c(k): fuerza en el enunciado común
    const dado = /intervalo[^.?]{0,110}(?:razon|cociente)[^.?]{0,40}varianzas?[^.?\d]{0,40}\d[^.?]{0,14}\d/.test(t) && !/(?:calcul|constru|hall|determin|encuentr|obten)\w* (?:el|un) intervalo/.test(t), a = k => (dado && (k === 'ic' || k === 'razon') ? 0 : Math.min(S[k] || 0, 2)), c = k => (C[k] ? 1 : 0), h = k => a(k) || c(k), R = {}, pon = (id, v) => { if (v > 0) R[id] = Math.max(R[id] || 0, v); };
    const dif = c('grado') + c('si') + c('soporte') + a('grado') + a('si') > 0, red = h('red') || h('manto') || G, conj = h('conj') && !(red && /\bred(?:es)?\b/.test(todo) && !/\bmarginal|covarianza|f ?\( ?x|\bx e y\b|\btabla/.test(todo)); // en una red, «conjunta» es multiplicar siguiendo las flechas
    // qué parámetro: primero lo que dice el inciso, luego el enunciado
    const par = () => { const m = a('media') || a('phmed'), v = a('vari') || a('phvar'), p = a('prop'); if (p && (!m || (!a('phmed') && !v && S.prop > S.media))) return 'p'; if (v && !m) return 'v'; if (m) return a('phvar') && !a('phmed') ? 'v' : 'm'; if (prev) return prev; if (c('phvar') && !c('phmed')) return 'v'; if (c('prop') && !c('phmed')) return 'p'; if (c('media')) return 'm'; return c('vari') ? 'v' : c('prop') ? 'p' : ''; };
    const q = par(), uno = (CONTRA.test(t) && !OTRO.test(t)) || (q === 'v' && h('phvar') && !h('razon') && !a('dosg')), dos = (h('dosg') || h('dosn') || pareja(todo, crudo)) && !uno, pro = q === 'p';
    // difusa
    if (dif) { pon('F1', 3 * a('soporte') + 3 * a('grado') + c('grado') + 1); pon('F3', 8 * (a('logica') ? 1 : 0)); pon('F5', 3 * a('si') + 5 * c('si')); pon('F6', 9 * (h('single') && h('si') ? 1 : 0)); if (a('disen')) pon('F4', 10); }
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
    const sw = t.match(/shapiro[^.;?]{0,60}?(0[.,]\d+)/), pw = sw && parseFloat(sw[1].replace(',', '.')); if (sw && pw < 0.05) pon('H7', 11); if (a('nopar')) pon('H7', 12);
    if (a('nonorm') && !conj && !dif && !a('ic') && !a('tam') && !a('amplitud') && !a('puntual')) pon('H7', (t.match(/(?:\bn ?= ?|muestras? (?:[a-z]+ ){0,3}?de |\ben )(\d{2,})\b/g) || ['0']).every(x => +x.match(/\d+$/)[0] >= 30) ? 4 : 11.5); // con 30 datos o más sigue valiendo z
    if (a('conteo') && !dif) pon('H6', a('nonorm') ? 3 : 9); if (c('conteo') && !Object.keys(S).length) pon('H6', 4);
    if (a('ic')) { const par2 = dos && !(!/diferenc|razon|cociente|\bdos\b|\bamb[oa]s\b|\bcada\b|compar/.test(t) && /\b(?:para|de) (?:la|el)(?: (?:verdader[oa]|real))* (?:proporcion|porcentaje|media|promedio|varianza|desviacion|tiempo medio)\b/.test(t)); if (par2) pon('E7', 9); pon(pro ? 'E4' : q === 'v' ? 'E6' : 'E2', 8 + (par2 ? 0 : 2)); }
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
    const hp = ['H1', 'H2', 'H3', 'H5'].filter(k => R[k] >= 7); const pe = t.search(/error|potencia/); if (R.H4 && hp.length && pe > 40 && (/\?/.test(t.slice(0, pe)) || REP.test(t.slice(0, pe)))) R.H4 = Math.max(...hp.map(k => R[k])) - 1;
    // última opción: una sola palabra suelta
    if (!Object.keys(R).length) { const w = r => new RegExp(r).test(t); if (w('bayes')) pon('P5', 3); if (w('trapecio|difus')) { pon('F1', 3); pon('F5', 2); } if (w('p ?\\( ?[a-z] ?\\|')) pon('P2', 2); if (q === 'p') { pon('E4', 2); pon('H1', 2); } if (q === 'v') { pon('E6', 2); pon('H3', 2); pon('D3', 1); } if (q === 'm') { pon('E2', 2); pon('H2', 2); pon('D3', 1); } }
    return { q: a('prop') + a('media') + a('phmed') + a('vari') + a('phvar') ? q : prev || q, r: Object.entries(R).sort((x, y) => y[1] - x[1]) };
  };
  const cuenta = s => (s.match(/%|\b0[.,]\d|\bel resto\b|\d\/\d|\bmoneda|\bdado\b|por ciento/g) || []).length; // sin tres porcentajes no hay causas que comparar
  // ¿pide algo? Un inciso que solo cuenta datos y trae subincisos (a.1, a.2…) es el enunciado de ellos, no una pregunta
  const PIDE = /[¿?]|\b(?:halle|calcule|determine|encuentre|construya|realice|haga|compruebe|pruebe|verifique|decida|diga|explique|justifique|estime|obtenga|interprete|complete|dibuje|trace|represente|clasifique|demuestre|defina|proponga|disene|modele|compare|repita|plantee|formule|enuncie|indique|escriba|responda|resuelva|analice|escoja|divida|saque|marginal(?:es)?)\b/;
  const suma = (A, B) => { const r = { ...A }; for (const k in B) r[k] = (r[k] || 0) + B[k]; return r; };
  // corta el enunciado: a) b)…, a.1) a.2)…, i) ii)… o «Parte 1.». «el intervalo de a)», «inciso c.1» y «P(A)» no cuentan
  const corta = (texto, t) => {
    const re = /(^|[\s.:;?)])((?:parte \d\.|[a-h][.-]?\d{1,2}(?: ?bis)?(?:\)|\.-?(?=\s)|(?=\s))|\(?[a-h]\)|\(?(?:i{1,3}|iv|vi{0,3})\)))(?=\s|[\p{L}¿¡$«])/gu, cortes = []; let m, ult = 0;
    while ((m = re.exec(t))) {
      const i = m.index + m[1].length, k = m[2].replace(/[()]/g, ''), n = k.length === 1 && k !== 'i' && k !== 'v' ? k.charCodeAt(0) - 96 : 0, sub = /^[a-h][.-]?\d/.test(k), antes = t.slice(0, i), ant = (antes.match(/(\S)\s*$/) || [])[1] || '', raya = /(?:^|\n)[ \t]*$/.test(antes);
      if (/\b(?:incisos?|apartados?)\s*$/.test(antes)) continue;
      if (sub) { const L = k.charCodeAt(0) - 96; if (/[A-Z]/.test(texto[i]) && !(raya && /\)$/.test(m[2]))) continue; if (!/[).]$/.test(m[2]) && !(raya && k[1] === '.')) continue; if (k[1] !== '.' && !(L === ult || L === ult + 1)) continue; if (/[,=(|+*/<>]/.test(ant) || /\b(?:y|e|o|de|del|en|tabla|figura|pregunta)\s*$/.test(antes)) continue; ult = L; cortes.push({ i, f: i + m[2].length, n: L, tipo: 's' }); continue; }
      if (/[A-Z]/.test(texto[i]) || (texto[i] === '(' && /[A-Z]/.test(texto[i + 1]))) { if (!/^parte/.test(k) && (texto[i] === '(' || (/[\p{L}=,]/u.test(ant)))) continue; }
      const letra = /[\p{L}\d]/u.test(ant); if (/[=+−*/<>|-]/.test(ant) && !raya) continue; // «P(b | a)» no es un inciso, pero un renglón que empieza en a) sí
      if (n && !(n === ult + 1 || (!letra && (n > ult || n === 1)))) continue;
      if (n) ult = n; cortes.push({ i, f: i + m[2].length, n, tipo: n ? 'l' : /^parte/.test(k) ? 'p' : 'r', k });
    }
    if (!cortes.length) { const c = [], r = /(^|\n|[.:;?] )[ \t]*\(?([1-9])(?:\)|\.(?=\s))(?=\s*[\p{L}¿¡$«])/gu; let q; while ((q = r.exec(t))) if (+q[2] === c.length + 1) c.push({ i: q.index + q[1].length, f: q.index + q[0].length, n: +q[2], tipo: 'l', k: q[2] }); const z = c.map((x, j) => t.slice(x.f, j + 1 < c.length ? c[j + 1].i : t.length)); if (c.length > 1 && z.every(s => PIDE.test(s) && !/^\s*si\b[^.?]*(?:entonces|,)[^?]*$/.test(s))) cortes.push(...c); }
    if (!cortes.length) return { comun: 0, L: [{ k: '', a: 0, z: t.length, g: null }] };
    // g es el enunciado del grupo al que pertenece el inciso; g.pa, el de más afuera
    const L = [], T = cortes.map((c, j) => ({ ...c, k: texto.slice(c.i, c.f).replace(/^\(/, ''), a: c.f, z: j + 1 < cortes.length ? cortes[j + 1].i : t.length })), dentro = (g, x) => g.de === 's' ? x.tipo === 's' && x.n === g.n : g.de === 'r' ? x.tipo === 'r' : x.tipo !== 'l' || (g.nuevo ? x.n > g.hijo : x.n === g.hijo + 1 && x.n !== g.n + 1); let g = null;
    T.forEach((x, j) => {
      const y = T[j + 1], vuelve = y && y.tipo === 'l' && y.n === 1, s = t.slice(x.a, x.z); while (g && !dentro(g, x)) g = g.pa; if (g && x.tipo === 'l') g.hijo = x.n;
      const de = !y || x.tipo !== 'l' ? '' : y.tipo === 's' && y.n === x.n ? 's' : y.tipo === 'r' && /^i\)/.test(y.k) ? 'r' : vuelve && x.n > 1 ? 'l' : ''; if (de && (!PIDE.test(s) || /^\s*[^.?¿\d]{0,70}:\s*$/.test(s))) { g = { a: x.a, z: x.z, n: x.n, de, k: x.k, hijo: 0, pa: g }; return; }
      // otro problema pegado detrás: su enunciado es el párrafo que queda antes de la nueva a)
      let c = vuelve ? s.search(/\n[ \t]*\n(?=\s*\S)/) : -1; if (vuelve && c < 0) { const q = s.lastIndexOf('?'); if (q >= 0 && !PIDE.test(s.slice(q + 1))) c = q + 1; } if (c >= 0 && s.slice(c).trim().length < 50) c = -1;
      L.push({ k: g && g.de === 'l' && g.k ? `${g.k} ${x.k}` : x.k, a: x.a, z: c < 0 ? x.z : x.a + c, g }); if (c >= 0) g = { a: x.a + c, z: x.z, n: 0, de: 'l', k: '', hijo: 0, pa: null, nuevo: 1 };
    });
    return { comun: cortes[0].i, L };
  };
  RA.detectar = texto => {
    const t = plano(texto), { comun, L } = corta(texto, t), mC = [], C0 = senales(t.slice(0, comun), 0, mC), con = L.map(x => { const mS = []; return { x, mS, S: senales(t.slice(x.a, x.z), x.a, mS) }; }), hayRed = con.some(q => q.S.manto || q.S.indep); let prev = '', ultimo = null, grupo = null;
    // lo que vale para todo el grupo: el enunciado común y el de cada nivel. Un problema nuevo no hereda el anterior
    const nivel = g => { if (!g) return { S: C0, R: [[0, comun]], m: mC }; if (!g.niv) { const m = [], S = senales(t.slice(g.a, g.z), g.a, m), f = g.nuevo ? { S: {}, R: [], m: [] } : nivel(g.pa); g.solo = S; g.niv = { S: suma(f.S, S), R: [...f.R, [g.a, g.z]], m: g.nuevo ? m : [...(g.pa ? f.m : []), ...m] }; } return g.niv; };
    const sal = con.map(({ x, mS, S }) => {
      const g = x.g, { S: C, R, m } = nivel(g), base = R.map(q => t.slice(q[0], q[1])).join(' '), own = t.slice(x.a, x.z);
      if (g !== grupo) { grupo = g; if (g) { const de = t.slice(g.a, g.z); ultimo = null; prev = puntua(g.solo, {}, hayRed, '', de, 0, de, texto.slice(g.a, g.z)).q || (g.nuevo ? '' : prev); } }
      let { r, q } = puntua(S, C, hayRed, prev, own, cuenta(base) + cuenta(own), base + ' ' + own, [...R, [x.a, x.z]].map(q => texto.slice(q[0], q[1])).join(' ')), sigue = false;
      // «¿Y si la confianza baja al 90 %?»: no trae pistas propias, sigue siendo lo del inciso anterior
      if (ultimo && (Object.keys(S).every(k => FLOJAS[k]) || (S.ph && !S.tipoerr && /^[^a-z]*(?:y )?(?:se )?cambi\w* (?:su |la |tu )?(?:decision|conclusion)/.test(own)))) { r = ultimo; sigue = true; }
      if (q) prev = q; if (r[0] && !META[r[0][0]]) ultimo = r;
      // si lo que lo delata está en el enunciado del grupo («variabilidad aproximada de 0,7»), también se enseña
      if (g && r[0]) for (const z of m) if ((USA[r[0][0]] || '').split(' ').includes(z[2]) && !mS.some(w => w[2] === z[2])) mS.push(z);
      return { k: x.k, a: x.a, z: x.z, txt: texto.slice(x.a, x.z).trim(), base: R, r, mS, sigue };
    });
    // solo se marcan las palabras que justifican los temas elegidos
    const usa = new Set(sal.flatMap(x => (x.r[0] ? (USA[x.r[0][0]] || '').split(' ') : []))), todas = [...mC, ...sal.flatMap(x => { const u = new Set(x.r[0] ? (USA[x.r[0][0]] || '').split(' ') : []); return x.mS.filter(q => u.has(q[2])); })].filter(q => usa.has(q[2])).sort((x, y) => x[0] - y[0] || y[1] - x[1]);
    const marcas = []; for (const q of todas) { const u = marcas[marcas.length - 1]; if (u && q[0] <= u[1]) { u[1] = Math.max(u[1], q[1]); } else marcas.push([q[0], q[1]]); }
    return { partes: sal.map(x => ({ k: x.k, a: x.a, z: x.z, txt: x.txt, r: x.r, sigue: x.sigue, base: x.base, pal: [...new Set(x.mS.filter(q => (USA[(x.r[0] || [])[0]] || '').split(' ').includes(q[2])).map(q => texto.slice(q[0], q[1])))].filter((a, i, l) => !l.some((b, j) => j !== i && b.length > a.length && b.includes(a))) })), marcas };
  };
}
