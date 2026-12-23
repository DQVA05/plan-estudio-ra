// Un chivo por tipo de problema. Es texto: se puede editar sin tocar el resto de la página.
// #código | tema | sección del plan | nombre | ejercicios parecidos | calculadora | páginas de la guía PDF
// v: palabras que lo delatan (separadas por ;)   f: fórmula || cuándo se usa   d: de dónde sale cada valor
// h: un paso por línea   o: el error que más cuesta   t: truco para recordarlo
window.RA = window.RA || {};
RA.TEMAS = {
  1: { n: 'Descriptiva', plan: '2-tema-1--estadística-descriptiva' },
  2: { n: 'Probabilidad', plan: '3-tema-2--probabilidad-clásica-y-distribuciones' },
  3: { n: 'Redes bayesianas', plan: '4-tema-3--inferencia-bayesiana-y-redes-bayesianas' },
  4: { n: 'Estimación y pruebas', plan: '5-tema-4--inferencia-estadística' },
  5: { n: 'Difusa', plan: '6-tema-5--lógica-difusa' },
  7: { n: 'Cuentas a mano', plan: '94-cuentas-sin-calculadora' },
};
RA.CHIVOS_TXT = String.raw`
#D1 | 1 | 2.2 | Completar una tabla de frecuencias | | datos | 82
v: tabla con huecos; «complete la tabla»; f, F, fr y Fr; moda y mediana de una tabla
f: N=\frac{f}{f_r} || con una fila que tenga las dos
f: F_i=F_{i-1}+f_i\qquad f_r=\frac{f}{N}
f: \bar x=\frac{\sum x_i f_i}{N}
d: f es cuántas veces sale x. F es la suma que vas llevando. La última F es N.
h: Busca una fila con f y fr: de ahí sale N. Compruébalo con otra fila.
h: Rellena hacia abajo sumando, o hacia arriba restando dos F seguidas.
h: Moda: la x que tiene la f más grande.
h: Mediana: si N es par, promedia los datos de las posiciones N/2 y N/2 + 1. Mira en qué fila la F llega a esa posición.
o: Si dos filas dan N distinto, hay un dato mal copiado. Dilo y sigue con la fila que cuadra.
t: La última F es N y las fr suman 1.

#D2 | 1 | 2.3 | Hallar un dato que falta sabiendo la media | | datos |
v: «si la media es 2, halle f»; «halle el valor de k»; una frecuencia sin número
f: \bar x=\frac{\sum x_i f_i}{\sum f_i}
h: Escribe la fórmula y sustituye todo, dejando k.
h: Pasa el denominador multiplicando al otro lado.
h: Despeja k y comprueba que la media da lo que decía.
o: Una frecuencia no puede salir negativa. Si pasa, los datos son inconsistentes: escríbelo, porque esa es la respuesta.
t: La media es un reparto justo: total entre cuántos son.

#D3 | 1 | 2.4 | Media, mediana y desviación de una lista | | datos |
v: una lista de números; «rango»; «desviación estándar»; «valor tal que la mitad de los datos son mayores»
f: \bar x=\frac{\sum x_i}{n}
f: s^2=\frac{\sum(x_i-\bar x)^2}{n-1}\qquad s=\sqrt{s^2}
h: Ordena los datos. Rango: el mayor menos el menor.
h: Mediana: el del medio, o el promedio de los dos del medio.
h: Media: suma todo y divide entre n.
h: Haz una columna con cada dato menos la media y otra con su cuadrado. Suma los cuadrados y divide entre n − 1.
h: Saca la raíz para la desviación.
o: Se divide entre n − 1, no entre n.
t: «La media se deja llevar» por los valores raros; «la mediana se queda en el medio».

#D4 | 1 | 2.5 | Qué grupo es más homogéneo o estable | | |
v: «más homogéneo»; «más estable»; «menos variable»; media y desviación de varios grupos
f: CV=\frac{s}{\bar x}
h: Calcula el CV de cada grupo.
h: Gana el más pequeño.
h: Concluye con palabras: «es el que menos varía en relación con su media».
o: No compares solo las desviaciones si las medias son distintas.
t: Menor CV, grupo más parejo.

#D5 | 1 | 2.1 | Clasificar una variable y su escala | | |
v: «clasifique la variable»; «¿qué escala de medición?»; nominal u ordinal; «¿qué gráfico usaría?»
f: \text{nominal}\to\text{ordinal}\to\text{intervalo}\to\text{razón}
h: ¿Son nombres? Cualitativa. Con orden es ordinal; sin orden, nominal.
h: ¿Son números? Cuantitativa. Si se cuenta es discreta; si se mide, continua.
h: Escala de un número: si el cero significa «nada», razón. Si el cero es arbitrario, como en °C, intervalo.
o: Una variable nominal no tiene mediana: sus valores no se pueden ordenar.
t: NOIR: Nominal, Ordinal, Intervalo, Razón. Cada una añade algo a la anterior.

#P1 | 2 | 3.1 | Encontrar el error en afirmaciones de probabilidad | 2 | | 81
v: «encuentre el error»; «explique por qué es incorrecta»; varias probabilidades que alguien afirma
f: \sum P=1\qquad P(A)+P(A^c)=1
f: P(A\cap B)\le\min\{P(A),\,P(B)\}
h: ¿Alguna es menor que 0 o mayor que 1?
h: ¿Todos los casos posibles suman exactamente 1?
h: ¿«Ocurre» y «no ocurre» suman 1?
h: ¿Las dos cosas pueden pasar a la vez? Si no, la probabilidad de «A y B» es 0.
h: ¿«A y B» sale más grande que A sola? Imposible.
o: No basta con decir que está mal: di qué regla rompe y cuánto debería dar.

#P2 | 2 | 3.2 | Uniones, intersecciones e independencia | 1 | | 80
v: «al menos uno de los dos»; «¿son independientes?»; «A pero no B»; «ninguno de los dos»
f: P(A\cup B)=P(A)+P(B)-P(A\cap B)
f: P(A\cap B)=P(A)\,P(B) || solo si son independientes
f: P(A\mid B)=\frac{P(A\cap B)}{P(B)}
h: Saca primero la intersección: casi todo sale de ella.
h: Independientes: compara P(A∩B) con P(A)·P(B). Si no da igual, no lo son.
h: «A pero no B» es P(A) − P(A∩B). «Ninguno» es 1 − P(A∪B).
h: «Si se sabe que B»: divide entre P(B).
o: Excluyentes e independientes no son lo mismo. Si no pueden ocurrir juntos, uno impide al otro: no son independientes.
t: Excluyentes no se tocan. Independientes no se influyen.

#P3 | 2 | 3.3 | Demostrar una fórmula con sucesos independientes | | |
v: «demuestre que P(A) = …»; dos sucesos independientes; «no ocurre ninguno»
f: P(A^c\cap B^c)=\bigl(1-P(A)\bigr)\bigl(1-P(B)\bigr)
h: Escribe con símbolos cada dato: «ninguno» es Aᶜ∩Bᶜ.
h: Como A y B son independientes, sus complementos también: multiplica.
h: Sustituye las letras que te dieron.
h: Despeja lo que piden y termina con la misma expresión del enunciado.
o: Escribe por qué puedes multiplicar. Esa frase es la que da los puntos.

#P4 | 2 | 3.4 | Sacar varios sin devolver | 3 | extracciones | 81
v: «sucesivamente»; «sin reemplazo»; «se escogen 3 a la vez»; un lote con defectuosos
f: P(X=x)=\frac{\binom{m}{x}\binom{N-m}{n-x}}{\binom{N}{n}}
f: \binom{n}{k}=\frac{n!}{k!\,(n-k)!}
d: N: cuántos hay. m: cuántos son del tipo que te interesa. n: cuántos sacas. x: cuántos quieres de ese tipo.
h: Apunta N, m, n y x.
h: Combinaciones arriba, entre todas las posibles abajo.
h: Si prefieres fracciones, multiplica bajando el total en cada paso: 15/20 · 14/19 · 13/18…
h: «Al menos uno» es 1 menos la probabilidad de ninguno.
o: Si el total baja en cada extracción, no es binomial.
t: Hipergeométrica: «se hurta y no se devuelve».

#P5 | 2 | 3.5 | Probabilidad total y Bayes | 4 | bayes | 80
v: varios orígenes con su porcentaje; un porcentaje de fallo en cada uno; «si se sabe que falló»; «¿cuál es la probabilidad de que viniera de…?»
f: P(A)=\sum_i P(B_i)\,P(A\mid B_i) || total: «¿cuál es la probabilidad de que falle?»
f: P(B_r\mid A)=\frac{P(B_r)\,P(A\mid B_r)}{P(A)} || Bayes: «si falló, ¿de cuál era?»
h: Ponle letra a cada causa y al efecto.
h: Dibuja el árbol y multiplica a lo largo de cada rama.
h: Total: suma las ramas que acaban en el efecto.
h: Bayes: la rama que te piden, entre esa suma.
o: Si la condición es «no falló», usa 1 − P en todas las ramas, arriba y abajo.
t: «Mi hoja entre todas las hojas».

#P6 | 2 | 3.6 | Variable discreta: hallar c, media y varianza | 9 | |
v: «halle c para que sea una distribución»; «valor esperado»; «ganancia esperada»; «¿cuánto cobrar de prima?»
f: \sum_x f(x)=1
f: E(X)=\sum_x x\,f(x)\qquad \operatorname{Var}(X)=E(X^2)-\mu^2
h: Haz una tabla con cada x y su probabilidad.
h: La suma tiene que dar 1: de ahí despejas c.
h: Media: multiplica cada x por su probabilidad y suma.
h: Varianza: haz lo mismo con x² y resta la media al cuadrado.
o: Las pérdidas llevan signo menos.

#P7 | 2 | 3.7 | Binomial y «al menos uno» | 5 | distribuciones | 81
v: «de los próximos 8»; «exactamente 3»; «al menos uno»; se repite n veces con la misma probabilidad
f: P(X=x)=\binom{n}{x}p^{x}q^{\,n-x}
f: P(X\ge1)=1-q^{\,n} || «al menos uno»
f: E(X)=np\qquad \operatorname{Var}(X)=npq
d: p es la probabilidad de lo que cuentas y q = 1 − p. La Tabla A.1 da P(X ≤ k).
h: Escribe con palabras qué cuenta X.
h: Apunta n, p y q.
h: Traduce la frase: «al menos k» es 1 − P(X ≤ k − 1); «más de k» es 1 − P(X ≤ k).
h: Usa la fórmula, o la Tabla A.1 si tu p está en ella.
o: Si preguntan por los que NO cumplen, cambia p por 1 − p.
t: «Al menos» es uno menos todo lo de antes.

#P8 | 2 | 3.8 | Poisson: cuántos llegan en un intervalo | 6 | distribuciones | 79
v: «en promedio 6 por hora»; «46 al día»; «¿cuál es la probabilidad de que lleguen…?»
f: P(X=x)=\frac{e^{-\mu}\,\mu^{x}}{x!}\qquad \mu=\lambda t
f: E(X)=\operatorname{Var}(X)=\mu
d: λ es el promedio que te dan, con su unidad. t es el intervalo que preguntan. La Tabla A.2 da P(X ≤ k).
h: Pasa el promedio al intervalo que preguntan: μ = λt.
h: Usa la fórmula, o la Tabla A.2 si piden «al menos» o «a lo sumo».
h: Si μ es grande y no está en la tabla, usa la normal con media μ y desviación √μ, moviendo 0,5 el límite.
o: El fallo más común es no cambiar μ al intervalo. En 20 minutos con 6 por hora, μ es 2.
t: «λ se estira con el tiempo».

#P9 | 2 | 3.9 | Exponencial: cuánto tarda o cuánto dura | 6 | distribuciones | 82
v: «tiempo de vida»; «tiempo hasta que llegue»; «ya lleva 5 años funcionando»; una media de tiempo
f: P(T>t)=e^{-t/\beta}\qquad P(T\le t)=1-e^{-t/\beta}
f: P(T>s+t\mid T>s)=P(T>t) || sin memoria
d: β es la media. Si te dan una tasa («4 por hora»), β = 1/λ.
h: Apunta β con su unidad.
h: «Más de t» es la fórmula directa. «Menos de t» es 1 menos eso.
h: «Entre a y b»: resta las dos de «más de».
h: Si «ya lleva» un tiempo, no lo cuentes: empieza de cero.
o: No sumes lo que ya pasó. Lo vivido no cuenta.
t: «El marcapasos no sabe cuántos años lleva».

#P10 | 2 | 3.10 | Normal: pasar a z y leer la tabla | 7 | distribuciones | 82
v: «se distribuye normalmente»; media y desviación; «más de», «entre»; «¿por debajo de qué valor está el 90 %?»
f: z=\frac{x-\mu}{\sigma}
f: x=\mu+z\,\sigma || al revés: te dan el área y piden el valor
d: La Tabla A.3 da el área a la izquierda de z.
h: Pasa cada valor a z, con dos decimales.
h: «Menos de» es la tabla. «Más de» es 1 menos la tabla. «Entre» es la resta de dos áreas.
h: Al revés: busca el área dentro de la tabla, lee z y despeja x.
h: Si preguntan «¿cuántos de 500?», multiplica 500 por la probabilidad.
o: Dibuja la campana y raya lo que piden. Así no confundes la cola.
t: «La normal mira a la izquierda».

#P11 | 2 | 3.12 | Distribución conjunta de dos variables | 8 9 10 | conjunta | 23 a 28
v: f(x, y); una tabla con x e y; «marginales»; «¿son independientes X e Y?»; «covarianza»
f: g(x)=\sum_y f(x,y)\qquad h(y)=\sum_x f(x,y)
f: f(y\mid x)=\frac{f(x,y)}{g(x)}
f: \sigma_{XY}=E(XY)-\mu_X\,\mu_Y
h: Comprueba que toda la tabla suma 1. Si hay una k, despéjala así.
h: Marginales: los totales de cada columna y de cada fila.
h: Condicional: quédate con una sola columna (o fila) y divide entre su total.
h: Independientes: cada casilla debe ser el producto de sus dos totales. Con una que falle, no lo son.
h: Covarianza: E(XY) menos el producto de las medias.
o: Para decir que sí son independientes hay que comprobar todas las casillas.
t: En las continuas es igual, pero integras donde antes sumabas. Dibuja la región.

#B1 | 3 | 4.2 | Bayes con varios síntomas o pruebas | 13 | bayes | 37
v: «sensibilidad» y «especificidad»; «el test da positivo»; dos síntomas o dos detectores; «independientes dado el diagnóstico»
f: P(d\mid h_1,h_2)=\alpha\,P(d)\,P(h_1\mid d)\,P(h_2\mid d)
d: α es 1 entre la suma de todas las filas. Sensibilidad: P(+ | enfermo). Especificidad: P(− | sano).
h: Haz una fila por cada diagnóstico posible.
h: En cada fila multiplica la probabilidad de entrada por la de cada síntoma observado.
h: Suma las filas.
h: Divide la fila que piden entre esa suma.
o: El falso positivo es 1 − especificidad.
t: Que salga bajo con un solo test no es un error: la enfermedad era muy rara.

#B2 | 3 | 4.3 | Manto de Markov | 11 12 | red | 31 y 35
v: «manto de Markov»; «¿cambia el manto si se incluye…?»; «¿dónde ubicar P5?»
f: \text{manto}=\text{padres}+\text{hijos}+\text{otros padres de los hijos}
h: Flechas que llegan al nodo: padres.
h: Flechas que salen: hijos.
h: Mira cada hijo y apunta sus otros padres.
h: Escribe el conjunto y di qué es cada uno.
h: Variable nueva: ¿entra como padre, hijo u otro padre de un hijo? Si no, el manto no cambia.
o: Los abuelos y los hermanos no entran.
t: «Padres, hijos y parejas».

#B3 | 3 | 4.4 | Conjunta y condicional en una red | 11 | red | 31
v: red con sus tablas; «calcule P(p1, p2)»; P(¬p3 | p1, p2)
f: P(x_1,\dots,x_n)=\prod_i P\bigl(x_i\mid\text{padres}(x_i)\bigr)
h: Conjunta: empieza por el nodo sin padres y multiplica siguiendo las flechas.
h: Condicional: si conoces al padre, lee la tabla del hijo. El abuelo ya no importa.
h: Si el nodo lleva ¬, usa 1 menos lo que dice la tabla.
h: Si falta el nodo del medio, suma sus dos casos.
o: Los nodos de más abajo que nadie nombra no se escriben: suman 1.

#B4 | 3 | 4.5 | Preguntar por la causa sabiendo el efecto | 12 | red | 33 y 36
v: red con tablas; «si aprobó, ¿cuál es la probabilidad de que haya estudiado?»; hay una variable que nadie nombra
f: P(Q\mid e)=\frac{P(Q,\,e)}{P(e)}
h: Separa tres listas: lo que piden (Q), lo que se sabe (e) y lo que nadie nombra (oculto).
h: Dibuja una rama por cada combinación de lo oculto y multiplica las tablas.
h: Suma las ramas donde Q es verdad. Suma también las otras.
h: Divide las primeras entre el total.
o: Calcula también el caso contrario. Si los dos no suman 1, falta una rama.
t: Es Bayes con más ramas.

#B5 | 3 | 4.6 | Qué independencia hay en la red | 12 | red | 30
v: «¿qué tipo de independencia hay?»; «¿se mantiene si se conoce…?»; «separación direccional»
f: P(d\mid c,a)=P(d\mid c) || cadena y causa común
f: P(a\mid b)=P(a) || efecto común, sin conocer el hijo
h: Dibuja solo los tres nodos que nombran.
h: En fila, o con una causa común: son independientes cuando conoces el del medio.
h: Dos flechas que llegan al mismo nodo: son independientes hasta que conoces ese nodo.
o: El efecto común funciona al revés que los otros dos.
t: «Los padres solo se conocen por el hijo».

#E1 | 4 | 5.1 | Si la media o la mediana sirven para estimar | 14 30 | datos | 40 y 45
v: «¿es posible utilizar la media de la muestra?»; «¿se puede usar la mediana?»; «justifique»
f: E(\bar x)=\mu\qquad \operatorname{Var}(\bar x)=\frac{\sigma^2}{n}
h: Responde que sí y di por qué.
h: Media: es insesgada (en promedio acierta) y se acerca a μ al crecer n.
h: Mediana: en una población normal también apunta a μ, porque es simétrica. Pero varía más: la media es mejor.
h: Da el valor calculado con los datos.
o: Si la población no es simétrica, la mediana no apunta a la media.

#E2 | 4 | 5.2 | Intervalo de confianza para la media | 14 15 28 | icmedia | 40 y 47
v: «intervalo de confianza»; «para la media»; «tiempo medio»; «con el 95 %»
f: \bar x\pm z_{\alpha/2}\,\frac{\sigma}{\sqrt n} || σ conocida, o n ≥ 30 usando s
f: \bar x\pm t_{\alpha/2,\,n-1}\,\frac{s}{\sqrt n} || normal, n < 30 y solo tienes s
d: z sale de la Tabla A.3. t sale de la A.4: fila n − 1, columna α/2.
h: Decide z o t con tres preguntas: ¿normal?, ¿σ conocida?, ¿n ≥ 30?
h: Saca α (1 menos la confianza) y busca el valor para α/2.
h: Calcula el error: valor de la tabla por s entre √n.
h: Réstalo y súmalo a la media.
h: Cierra con palabras: «con 95 % de confianza, la media está entre … y …».
o: «Nivel de significación del 5 %» quiere decir α = 0,05, o sea 95 % de confianza.
t: ¿Normal? ¿σ conocida? ¿n ≥ 30?

#E3 | 4 | 5.3 | Qué pasa con la amplitud del intervalo | 14 17 30 | icmedia | 7 y 42
v: «¿qué sucede con la amplitud?»; «¿y con la precisión?»; cambia α, la confianza o n
f: \text{amplitud}=2\,z_{\alpha/2}\,\frac{\sigma}{\sqrt n}
h: Más confianza (α más pequeño): amplitud más grande y menos precisión.
h: Más datos: amplitud más pequeña y más precisión.
h: Calcula las dos amplitudes y ponlas juntas.
o: Para hacerlo más estrecho sin perder confianza hay que aumentar n.
t: «Para estar más seguro, lanza una red más grande».

#E4 | 4 | 5.4 | Intervalo de confianza para una proporción | 16 30 29 | icproporcion | 4 y 44
v: «340 de 500»; «para la proporción real»; «¿cuál es el error máximo?»
f: \hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p\,\hat q}{n}}
d: p̂ = x/n: los que cumplen entre todos. q̂ = 1 − p̂.
h: Calcula p̂ y q̂.
h: Busca z para α/2.
h: El error máximo es lo que va después del ±.
h: Réstalo y súmalo a p̂.
o: En proporciones siempre es z, nunca t. Comprueba que np̂ y nq̂ sean al menos 5. Y no olvides la raíz.
t: Con 98 % es 2,33; 1,96 es solo para 95 %.

#E5 | 4 | 5.5 | Tamaño de muestra | 15 16 30 | tamano | 6 y 44
v: «¿qué tamaño de muestra se requiere?»; «¿cuántas mediciones harían falta?»; «para que el error no pase de…»
f: n=\left(\frac{z_{\alpha/2}\,\sigma}{e}\right)^2 || para una media
f: n=\frac{z_{\alpha/2}^2\,\hat p\,\hat q}{e^2} || para una proporción
h: ¿Es una media o una proporción?
h: Busca z para α/2.
h: Pon en e el error que te piden, en las mismas unidades.
h: Redondea siempre hacia arriba.
o: Si no hay datos previos de la proporción, usa p̂ = 0,5.
t: «No se encuesta a media persona».

#E6 | 4 | 5.6 | Intervalo de confianza para la varianza | 17 | icvarianza | 45
v: «intervalo para la varianza»; «para la desviación estándar»; «para la variabilidad»
f: \frac{(n-1)s^2}{\chi^2_{\alpha/2}}<\sigma^2<\frac{(n-1)s^2}{\chi^2_{1-\alpha/2}}
d: Los dos χ² salen de la Tabla A.5, fila n − 1: columnas α/2 (el grande) y 1 − α/2 (el pequeño).
h: Calcula (n − 1)s².
h: Busca los dos valores de χ².
h: Entre el grande da el límite de abajo; entre el pequeño, el de arriba.
h: Para la desviación, saca la raíz a los dos.
o: Si te dan s, elévala al cuadrado antes de empezar.
t: «Cruzado»: el χ² grande da el límite pequeño.

#E7 | 4 | 5.7 | Intervalo para comparar dos poblaciones | | dosmedias | 48
v: «intervalo para la diferencia de medias»; «razón de varianzas»; dos marcas con media y desviación
f: (\bar x_1-\bar x_2)\pm z_{\alpha/2}\sqrt{\frac{\sigma_1^2}{n_1}+\frac{\sigma_2^2}{n_2}} || σ conocidas o muestras grandes
f: (\bar x_1-\bar x_2)\pm t_{\alpha/2}\;s_p\sqrt{\frac1{n_1}+\frac1{n_2}} || pequeñas y con varianzas iguales
d: Para la t usas n₁ + n₂ − 2 grados de libertad.
h: Resta las medias en el orden que piden.
h: Elige z o t y calcula el error.
h: Réstalo y súmalo.
h: Si el 0 queda dentro del intervalo, no se ve diferencia entre las dos.
o: Escribe primero el límite más pequeño. Con números negativos es fácil ponerlos al revés.

#E8 | 4 | 5.8 | Predecir un caso nuevo o abarcar a casi todos | | | 50
v: «una nueva observación»; «un objeto cualquiera»; «que contenga al 95 % de los individuos»
f: \bar x\pm t_{\alpha/2,\,n-1}\;s\sqrt{1+\frac1n} || predicción: un caso nuevo
f: \bar x\pm k\,s || tolerancia: un porcentaje de todos (k de la Tabla A.7)
h: ¿Hablan de la media? Intervalo de confianza.
h: ¿De un caso nuevo? Predicción.
h: ¿De un porcentaje de los individuos? Tolerancia.
o: El de predicción siempre sale más ancho que el de confianza.

#H1 | 4 | 5.10 | Prueba para una proporción | 18 23 | phproporcion | 54 y 61
v: «afirma que más del 60 %»; «21 de 38 eran hombres»; una afirmación sobre un porcentaje
f: z=\frac{\hat p-p_0}{\sqrt{p_0\,q_0/n}}
f: z=\frac{\hat p_1-\hat p_2}{\sqrt{\hat p\,\hat q\left(\frac1{n_1}+\frac1{n_2}\right)}} || dos proporciones, con p̂ de las dos juntas
h: H₀ lleva el igual: p = p₀. Lo que se quiere demostrar va en H₁.
h: Calcula z con p₀ dentro de la raíz.
h: Compara con la tabla: z > z_α, z < −z_α, o |z| > z_{α/2} si es de dos colas.
h: Decide y cierra con palabras del problema.
o: En la raíz va p₀, no p̂.
t: «Más de la mitad» quiere decir p₀ = 0,5.

#H2 | 4 | 5.11 | Prueba para la media | 19 | phmedia | 56
v: «¿se puede afirmar que la media es mayor que…?»; «al menos 5 años»; Shapiro-Wilk; media, desviación y n
f: z=\frac{\bar x-\mu_0}{s/\sqrt n} || σ conocida, o n ≥ 30
f: t=\frac{\bar x-\mu_0}{s/\sqrt n} || normal y n < 30, con n − 1 gl
h: Si te dan Shapiro-Wilk: p mayor que α, los datos son normales y sigues con t.
h: H₀ con el igual. «Al menos» y «a lo sumo» van en H₀.
h: Calcula z o t.
h: Busca el crítico y mira si tu valor cae en la zona de rechazo.
h: Cierra con palabras: «hay evidencia de que…» o «no hay evidencia suficiente para…».
o: 4 años y 6 meses son 4,5, no 4,6. Y nunca escribas «se acepta H₀».
t: «H₀ siempre lleva el igual».

#H3 | 4 | 5.12 | Prueba para la varianza o la desviación | 20 31 | phvarianza | 9 y 57
v: «si la desviación es inferior a…»; «es estable si…»; «la variabilidad excede…»; «una variabilidad aproximada de…»
f: \chi^2=\frac{(n-1)\,s^2}{\sigma_0^2}
d: Tabla A.5, fila n − 1. Cola derecha: columna α. Cola izquierda: columna 1 − α. Dos colas: 1 − α/2 y α/2.
h: Pon H₀: σ = σ₀, y en H₁ «menor» o «mayor» según el texto. «Una variabilidad aproximada de 0,7» es el igual: H₁ lleva ≠.
h: Calcula χ² con los cuadrados.
h: Cola derecha: rechazas si χ² es mayor que el de la tabla. Cola izquierda: si es menor. Dos colas: si queda fuera de los dos críticos.
h: Cierra con palabras.
o: Van s² y σ₀². Si te dan desviaciones, eleva las dos al cuadrado.

#H4 | 4 | 5.13 | Tipo de error y potencia | 18 20 31 32 | | 53
v: «¿qué tipo de error puede estar cometiendo?»; «una prueba con mayor potencia»; β
f: \text{potencia}=1-\beta
h: ¿Rechazaste H₀? Solo puede ser error tipo I: rechazar algo que era verdad.
h: ¿No la rechazaste? Tipo II: no ver una diferencia que sí existe.
h: Dilo con las palabras del problema, no solo con el nombre.
h: «Probabilidad de aceptar H₀ siendo falsa» es β: la potencia es 1 − β.
h: Entre dos pruebas, escoge la de más potencia: detecta mejor lo que existe.
o: α es la probabilidad del tipo I. β es la del tipo II.
t: Un juicio: tipo I condena a un inocente; tipo II deja libre a un culpable.

#H5 | 4 | 5.14 | Comparar dos medias | 21 22 32 | dosmedias | 10 y 60
v: «¿existen diferencias entre los tiempos medios?»; dos grupos con media y desviación; «antes y después»
f: F=\frac{s_1^2}{s_2^2} || primero: ¿varianzas iguales?
f: t=\frac{\bar x_1-\bar x_2}{s_p\sqrt{\frac1{n_1}+\frac1{n_2}}}\qquad s_p^2=\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2} || iguales
f: t=\frac{\bar d}{s_d/\sqrt n} || los mismos medidos dos veces
h: ¿Los mismos sujetos dos veces? Son pareadas: trabaja con las diferencias.
h: Si son grupos distintos y pequeños, empieza por la F. Si te dan un intervalo para la razón de varianzas y contiene al 1, son iguales.
h: Varianzas iguales: t combinada con n₁ + n₂ − 2 gl. Distintas: Welch.
h: Las dos muestras de 30 o más: z con s₁ y s₂.
o: «Existen diferencias» no dice cuál es mayor: son dos colas, con α/2 en cada una.

#PV | 4 | 5.15 | Usar una lista de p-valores | 23 32 | phproporcion | 13 y 61
v: «utilice los siguientes valores de pvalue»; «¿es significativa la correlación?»; «información mutua»
f: p<\alpha\;\Rightarrow\;\text{se rechaza }H_0
h: Mira qué prueba pide cada pregunta y calcula su estadístico.
h: ¿Pasa del crítico? Toma de la lista un p-valor menor que α. ¿No pasa? Toma uno mayor.
h: Escribe cuál escogiste y por qué. Compáralo con α y decide.
h: Con dos colas el p-valor es el doble que con una.
o: No los tomes a ciegas en el orden en que vienen: puede tocarte uno que contradiga tus propios datos. El p-valor dice si hay correlación. Que sea «fuerte» lo dice r, cerca de 1 o de −1.
t: «p bajo, H₀ abajo».

#H6 | 4 | 5.16 | Prueba con conteos: ajuste e independencia | 24 | conteos | 63
v: cuántos cayeron en cada categoría; «¿se reparten por igual?»; «a razón de 5:2:2:1»; «¿depende de…?»
f: \chi^2=\sum\frac{(o-e)^2}{e}
f: e=\frac{\text{total de fila}\times\text{total de columna}}{\text{total}} || tabla de dos categorías
d: gl: categorías − 1, o (filas − 1)(columnas − 1). Tabla A.5, columna α.
h: Calcula lo que se esperaba en cada casilla si H₀ fuera cierta.
h: En cada una: observado menos esperado, al cuadrado, entre el esperado.
h: Suma todo y compara con la tabla.
h: Rechazas si tu χ² es mayor.
o: Siempre es cola derecha. Se usan los conteos, no los porcentajes.

#H7 | 4 | 5.17 | Cuando los datos no son normales | 22 32 | rangos | 12 y 65
v: Shapiro-Wilk con p menor que α; «sin suponer normalidad»; «prueba del signo»; «rango con signo»; mediana
f: w=\min(w_+,\,w_-)\qquad u=w-\frac{n(n+1)}{2}
d: Signo: Tabla A.1 con p = 0,5. Rango con signo: A.16. Suma de rangos: A.17.
h: Una muestra, o los mismos dos veces: signo o rango con signo.
h: Dos grupos distintos: suma de rangos. Más de dos: Kruskal-Wallis, o Friedman si son los mismos sujetos.
h: Quita las diferencias que valen 0, ordena sin mirar el signo y pon rangos. En los empates, el promedio.
h: Suma los rangos y compara con la tabla.
o: Aquí rechazas cuando el resultado es menor o igual que el de la tabla. Es al revés que en las demás.

#F1 | 5 | 6.2 | Soporte, núcleo y grado de pertenencia | 25 | difusa | 69
v: gráfica con trapecios; «soporte y núcleo»; «grado de pertenencia»; «negación»
f: \mu=\frac{x-A}{B-A} || en la subida
f: \mu=\frac{D-x}{D-C} || en la bajada
f: \mu_{\neg A}(x)=1-\mu_A(x)
h: Escribe cada figura como ⟨A, B, C, D⟩.
h: Soporte: de A a D, donde μ es mayor que 0. Núcleo: de B a C, donde μ vale 1.
h: Traza una vertical en tu x y mira si corta en la subida, el techo o la bajada.
h: Negación: 1 menos el grado. La figura se da la vuelta.
o: Mira bien los números del eje: a veces está escrito al revés.
t: «A–B sube, B–C techo, C–D baja».

#F2 | 5 | 6.3 | Hallar x a partir del grado | 25 | difusa | 69
v: «¿con qué valor el grado es 0,6?»; «¿cuál debe ser el valor de TE si μ = 0,3?»
f: x=A+\mu\,(B-A) || en la subida
f: x=D-\mu\,(D-C) || en la bajada
h: Despeja en la subida y en la bajada: casi siempre hay dos respuestas.
h: Si te dan varios grados a la vez, busca un mismo x que los cumpla todos.
o: Si ningún x los cumple, escribe que los datos son inconsistentes. Detectarlo suma puntos.

#F3 | 5 | 6.4 | Grado de una frase con «y», «o», «no» | 25 27 33 | sistema | 13 y 69
v: «caliente o fría»; «media y alta»; «no muchos»; te dan los grados
f: \text{Y}=\min\qquad \text{O}=\max\qquad \text{NO}=1-\mu
h: Resuelve primero los «no».
h: Después lo que esté entre paréntesis.
h: «Y» es el menor. «O» es el mayor.
o: No se multiplican ni se suman: solo se compara.
t: «Y»: la cadena se rompe por el eslabón más débil. «O»: basta con el más fuerte.

#F4 | 5 | 6.5 | Proponer conjuntos o diseñar un sistema | | |
v: «proponga los conjuntos difusos»; «diseñe un sistema»; «variables lingüísticas»; «universo del discurso»
f: \langle A,\;B,\;C,\;D\rangle
h: Di el universo de cada variable: de qué número a qué número va.
h: Ponle etiquetas: fría, templada, caliente.
h: Dibuja trapecios que se crucen. El valor que se busca va en el núcleo.
h: Haz la tabla de reglas SI… Y… ENTONCES…
o: Cualquier propuesta razonable vale si la justificas y no deja huecos sin etiqueta.

#F5 | 5 | 6.6 | Sistema difuso completo con centro de gravedad | 26 27 | sistema | 72 y 74
v: reglas SI… ENTONCES…; dos entradas con su número; «¿a qué velocidad debe…?»; «centro de gravedad»
f: \text{COG}=\frac{\sum x_i\,\mu_i}{\sum\mu_i}
h: Fuzzifica: el grado de cada entrada en cada etiqueta.
h: Reglas: «y» es el mínimo, «o» el máximo. Si dos reglas dan la misma salida, quédate con el mayor.
h: Corta cada figura de salida a esa altura y júntalas.
h: Tabla con x, μ y x·μ. Avanza con un paso fijo.
h: Divide la suma de x·μ entre la suma de μ.
o: En las rectas inclinadas, μ es el menor entre la recta y el corte.
t: Es una media ponderada: cae donde la figura pesa más.

#F6 | 5 | 6.7 | Sacar el número final de otra manera | 26 33 | sistema | 13 y 76
v: «funciones puntuales»; un solo número por etiqueta; te dan una función para el resultado
f: \frac{\sum x_k\,\mu_k}{\sum\mu_k} || cada etiqueta es un número
h: ¿Te dan una función? Pon los grados y calcula tal cual.
h: ¿Cada etiqueta es un número? Media de esos números pesada con los grados.
h: ¿Son trapecios? Centro de gravedad con tabla.
o: La función que te dan se aplica como está, aunque el resultado quede fuera del rango.

#M1 | 7 | 9.4 | Dividir sin calculadora | 29 | | 15
v: p̂ = x/n; una división con decimales abajo; χ² y F, que siempre acaban dividiendo
f: \frac{17}{25}=\frac{68}{100}=0,68 || el de abajo llega a 100
f: \frac{2,6}{0,45}=\frac{260}{45}=\frac{52}{9}=5,78 || con decimales abajo
h: Simplifica: divide arriba y abajo entre el mismo número.
h: ¿Abajo hay 2, 4, 5, 20, 25 o 50? Multiplica arriba y abajo hasta llegar a 10 o a 100.
h: ¿Abajo hay decimales? Corre la coma los mismos lugares arriba y abajo.
h: Si no sale, divide como en la escuela. Cada vez que bajas un cero escribes una sola cifra.
h: Comprueba: el resultado por el de abajo tiene que dar el de arriba.
o: 9/20 no es 0,405. Compruébalo: 0,405 · 20 = 8,1. Es 45/100 = 0,45.
t: Entre 0,05 es por 20; entre 0,02 es por 50; entre 0,25 es por 4.

#M2 | 7 | 9.4 | Sacar una raíz sin calculadora | 29 | | 15 y 94
v: el error estándar de una proporción; la s cuando te dan la varianza; √n cuando n no es 16, 25 o 36
f: \sqrt{0,0018}\;\to\;\sqrt{18}=4,24\;\to\;0,0424
h: Corre la coma de dos en dos hasta que quede un número entre 1 y 100.
h: Busca entre qué cuadrados está: 18 está entre 16 (4²) y 25 (5²).
h: Prueba con un decimal: 4,2² = 17,64 y 4,3² = 18,49. Es 4,2 y un poco.
h: Regresa la coma la mitad de los lugares que la corriste.
h: Comprueba: el resultado por sí mismo tiene que dar lo de adentro.
o: La raíz de un número menor que 1 es más grande que él: √0,01 es 0,1, no 0,01.
t: La coma sale de dos en dos y regresa de uno en uno.

#M3 | 7 | 9.4 | Decidir sin sacar la raíz | 29 32 | | 17
v: solo te piden decidir; la raíz de abajo es fea; vas a comparar z o t con el valor de la tabla
f: z^2=\frac{(\hat p-p_0)^2}{p_0\,q_0/n}\qquad t^2=\frac{(\bar x-\mu_0)^2}{s^2/n}
f: 1,645^2=2,71\qquad 1,96^2=3,84\qquad 2,33^2=5,43\qquad 2,58^2=6,66
h: ¿La muestra apunta al lado contrario de H₁? No se rechaza, y no hay que calcular nada más.
h: Eleva al cuadrado la resta de arriba.
h: Divídela entre lo que está dentro de la raíz.
h: Compárala con el crítico al cuadrado: si es mayor, se rechaza H₀.
o: Al elevar al cuadrado se pierde el signo. Mira primero de qué lado cae.
t: Los dos al cuadrado, o ninguno.

#M4 | 7 | 9.2 | Qué tabla, qué fila y qué columna | 28 | | 8 y 97
v: «¿de dónde sale 2,131?»; hay que escoger entre z, t y χ²; no sabes si va α o α/2
f: 95\,\%\to0,025\qquad 98\,\%\to0,01\qquad 99\,\%\to0,005 || lo que queda en cada cola de un intervalo
f: t_{0,025;\,15}=2,131\qquad z_{0,025}=1,96
d: La fila de t y de χ² son los grados de libertad: n − 1 con una muestra y n₁ + n₂ − 2 con dos. La columna es el área que queda a la derecha.
h: Proporción: z. Desviación o varianza: χ². Comparar dos varianzas: F.
h: Media: z si te dan σ o si n ≥ 30. Si solo tienes s, n < 30 y la población es normal, t.
h: Intervalo, o H₁ con ≠: columna α/2. Una sola cola: columna α.
h: En χ² la cola izquierda se busca en la columna 1 − α.
o: Con 98 % no va 1,96: ese es el de 95 %.
t: Lo que sobra de la confianza se parte en dos.
`;
