// Juego «Adivina el tema». Una línea por enunciado: código del chivo | otras tres opciones | enunciado con [[las palabras que lo delatan]]
window.RA = window.RA || {};
RA.ADIVINA_TXT = String.raw`
E4 | E2 H1 E6 | De 500 fotos, el sistema acertó en 340. Encuentre un [[intervalo de confianza]] para la [[proporción]] real de aciertos.
E2 | E4 E6 H2 | Errores en 10 días: 2, 3, 4, 5, 4… La población es normal. Obtenga un [[intervalo de confianza]] para la [[media]].
E5 | E4 E3 E2 | [[¿Cuántas personas]] hay que encuestar para que el [[error no pase]] de 0,02?
H2 | E2 H3 H1 | Compra los equipos si duran [[al menos 5 años]] como [[promedio]]. En 9 equipos la media fue de 4,5. ¿Los compra?
H3 | E6 H2 H5 | El algoritmo es estable si la [[desviación estándar es inferior]] a 0,5 segundos. En 16 pruebas salió 0,3.
E6 | H3 E2 E3 | Con 12 mediciones, obtenga un [[intervalo]] para la [[varianza]] del voltaje.
H1 | E4 H2 P7 | El jefe [[afirma]] que [[más del 60 %]] está satisfecho. De 150 usuarios, 102 dijeron que sí.
H5 | H2 H7 E7 | Trece programas con un compilador y [[otros 10]] con otro. [[¿Existen diferencias]] entre los tiempos medios?
H7 | H2 H5 H3 | Shapiro-Wilk dio [[p = 0,003]] y solo hay [[9 datos]]. ¿Con qué prueba sigues?
H6 | H1 P11 D1 | Una lata mezcla cuatro tipos de nueces [[a razón de 5:2:2:1]]. Se [[contaron]] 500. ¿Se cumple?
H6 | P11 H5 PV | Tabla con [[cuántos]] estudiantes y profesores usan cada navegador. [[¿Depende]] uno del otro?
H4 | H2 PV E3 | No se rechazó la hipótesis nula. [[¿Qué error]] se puede estar cometiendo?
E3 | E2 E5 H4 | Si la confianza sube del 95 % al 99 %, [[¿qué pasa con la amplitud]]?
E1 | E2 D3 H2 | ¿Es posible [[utilizar la mediana de la muestra]] para [[estimar]] la media de la población?
E8 | E2 E5 P10 | Con esos datos, ¿entre qué valores estará [[la próxima medición]], con 95 %?
PV | H1 H4 H2 | [[Utilice los siguientes valores de pvalue]]: {0,060; 0,030}. ¿Es diferente la proporción? ¿Es mayor?
E7 | H5 E2 E6 | Dos marcas de hilo, con su media y su desviación. Construya un [[intervalo]] para la [[diferencia de las medias]].
P5 | P2 P7 B4 | El ascensor 1 se usa [[el 45 %]] de las veces y falla [[el 5 %]]; el otro, el resto, y falla el 8 %. [[Si falló]], ¿cuál era?
P7 | P8 P4 P5 | El 20 % de los mensajes trae adjunto. [[De los próximos 8]], ¿cuál es la probabilidad de que [[exactamente 3]] lo traigan?
P8 | P7 P9 P10 | Llegan, [[en promedio, 6 visitantes por hora]]. ¿Cuál es la probabilidad de que lleguen 4 en media hora?
P9 | P8 P10 P7 | La [[vida media]] de un marcapasos es de 16 años. [[Ya lleva]] 5. ¿Qué probabilidad hay de que dure 20 más?
P4 | P7 P2 P5 | De 20 litros de leche, 5 están malos. Se sacan 4 [[sucesivamente y sin reemplazo]]. ¿Probabilidad de que los 4 sean buenos?
P10 | P9 E2 P8 | El llenado [[se distribuye normalmente]], con media 200 y desviación 15. ¿Probabilidad de que pase de 224?
P2 | P1 P5 P3 | P(A) = 0,4; P(B) = 0,6; [[P(A∪B)]] = 0,7. [[¿Son independientes]] A y B?
P1 | P2 P6 D1 | «Vende 0, 1, 2 o 3 autos con probabilidades 0,19; 0,38; 0,29 y 0,15». [[¿Dónde está el error?]]
P3 | P2 P5 P1 | A y B son independientes y P(ninguno) = a. [[Demuestre]] que P(A) = (1 − b − a)/(1 − b).
P11 | P6 H6 P2 | [[f(x, y)]] = (x + y)/30. Halle las [[marginales]] y diga si X e Y son independientes.
P6 | P11 P7 D2 | f(x) = c(x² + 4), para x = 0, 1, 2 y 3. [[Halle c]] para que sea una distribución de probabilidad.
B2 | B5 B3 B4 | [[Defina el manto]] de Tuberculosis. ¿Cambia si se añade otra causa del cáncer?
B1 | B4 P5 P2 | [[Sensibilidad]] 0,99 y [[especificidad]] 0,999. El paciente tiene fiebre [[y además]] el test da positivo.
B3 | B4 P5 B2 | Con las tablas de la [[red]], calcule la [[conjunta]] P(p1, p2).
B4 | B3 P5 B5 | En la [[red]], se sabe que el estudiante aprobó. ¿Probabilidad de que [[haya estudiado]]? De la dificultad nadie dice nada.
B5 | B2 P2 B3 | A → C ← B. ¿Qué [[tipo de independencia]] hay entre A y B? ¿Se mantiene [[si se conoce C]]?
F1 | F2 F3 F5 | Con la gráfica de «frío», «templado» y «caliente»: si hay 25 grados, ¿cuál es el [[grado de pertenencia]] a cada uno?
F2 | F1 F3 F6 | [[¿Con qué temperatura]] el [[grado]] de «templado» es 0,9?
F3 | F1 F5 F2 | «Caliente» vale 0,3 y «fría» vale 0,82. ¿Cuánto vale [[«caliente o fría»]]?
F5 | F1 F6 F3 | [[SI]] la temperatura es baja Y la humedad es media, [[ENTONCES]] las RPM son bajas… ¿A qué velocidad va el motor?
F6 | F5 F1 F4 | Las salidas son [[un solo número]] cada una: 30, 38, 45 y 50. ¿Qué talla le toca?
F4 | F1 F5 D5 | [[Proponga los conjuntos difusos]] para un termostato que debe mantener entre 18 y 22 grados.
D1 | D3 D2 P11 | A la tabla le [[faltan valores]] de [[f, F y fr]]. Complétela y diga la moda y la mediana.
D4 | D3 H5 H3 | De cuatro navegadores se da la media y la desviación del tiempo. ¿Cuál es el [[más estable]]?
D2 | D1 D3 P6 | [[Si la media es 2]], ¿cuánto vale [[la frecuencia que falta]]?
D5 | D1 D3 D4 | Se anota el navegador que usa cada persona. [[¿Qué tipo de variable]] es? ¿Tiene mediana?
D3 | D1 D4 E2 | Tiempos de búsqueda: 0,84; 0,79; 0,81… Halle la [[media]], la [[mediana]] y la [[desviación estándar]].
E4 | E2 H1 E5 | De 25 reparaciones, 10 demoraron más de tres días. La media fue de 2,8 días. Calcule un [[intervalo de confianza]] para la [[proporción]] real.
E5 | E3 E4 H1 | ¿Qué [[tan grande debería ser la muestra]] para que el estimado esté [[dentro del 0,05]] de la verdadera proporción?
E3 | E5 E2 H4 | Si aumenta el tamaño de la muestra y se mantiene la confianza, [[¿cómo cambia la precisión]]?
H3 | E6 H2 H5 | Para que el servicio sea estable, los tiempos deben tener [[una variabilidad aproximada]] de 0,8 días. Decida si el equipo cumple.
H4 | PV H2 E3 | La [[probabilidad de aceptar la hipótesis nula cuando es falsa]] es de 0,05. ¿Cuál es la [[potencia]] de la prueba?
H5 | H2 H7 E7 | El equipo B plantea que, como [[promedio]], repara [[en menos tiempo que el equipo A]]. Los tiempos de los dos son normales.
H7 | H5 H2 H3 | Hay que comparar los [[dos equipos]], pero se demuestra que los tiempos [[no se distribuyen normalmente]].
F6 | F5 F1 F4 | La prioridad es [[10 si es baja, 50 si es media y 90 si es alta]]. Con los grados de cada regla, ¿qué prioridad sale?
`;
