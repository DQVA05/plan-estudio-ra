// Los 33 ejercicios con sus pistas y respuestas. Es texto: se puede editar sin tocar el resto de la página.
// #ej número | título, después el enunciado   @f dibujo de ayuda   @p pista   @c a qué se parece
// @g página de la guía PDF | título   @w sección del plan | ejemplo   @s respuesta, con **a)** **b)**…   @m cómo se hacen esas cuentas sin calculadora
window.RA = window.RA || {};
RA.TEMA_EJ = n => n <= 10 ? 2 : n <= 13 ? 3 : n <= 24 ? 4 : n <= 27 ? 5 : n === 29 ? 7 : n <= 32 ? 4 : 5;
RA.PRIMERO = [28, 29, 30, 31, 32, 33, 8, 26, 18, 14, 11, 24];
RA.EJ_TXT = String.raw`
#ej 1 | Memoria y disco
En un laboratorio, la probabilidad de que una computadora tenga problemas de memoria es 0,35 y la de que tenga problemas de disco es 0,20. La probabilidad de que tenga al menos uno de los dos problemas es 0,45.

a) ¿Son independientes los dos problemas? Justifique.

b) ¿Cuál es la probabilidad de que tenga problemas de memoria, pero no de disco?

c) ¿Y la de que no tenga ninguno de los dos?

d) Si se sabe que tiene problemas de disco, ¿cuál es la probabilidad de que también los tenga de memoria?
@f h_venn
@p Son reglas de probabilidad con dos sucesos. «Al menos uno de los dos» es la unión: $P(M\cup D)=0,45$.
@p Saca primero la intersección: $P(M\cap D)=P(M)+P(D)-P(M\cup D)$. Con ese número respondes los cuatro incisos.
@p Son independientes solo si $P(M\cap D)=P(M)\,P(D)$. En d), divides entre lo que va después de «si se sabe».
@c 3ra convocatoria 2023, pregunta 1
@g 80 | Uniones, intersecciones e independencia
@w 3.2 | ejemplos B y C
@s $P(M\cap D)=0,35+0,20-0,45=0,10$. **a)** $0,35\cdot0,20=0,07$ y no $0,10$: no son independientes. **b)** $0,35-0,10=0,25$. **c)** $1-0,45=0,55$. **d)** $0,10/0,20=0,50$.

#ej 2 | Cuatro afirmaciones
Encuentre el error que hay en cada afirmación y explique por qué es un error.

a) La probabilidad de que un estudiante apruebe es 0,65 y la de que no apruebe es 0,25.

b) En un día, una impresora se atasca 0, 1, 2 o más de 2 veces con probabilidades 0,50; 0,30; 0,15 y 0,10.

c) Al lanzar un dado, la probabilidad de sacar un número par es 1/2, la de sacar un 5 es 1/6 y la de sacar un número par que sea 5 es 1/12.

d) La probabilidad de que un programa tenga errores de sintaxis es 0,30 y la de que tenga errores de sintaxis y de lógica es 0,40.
@p Son las reglas básicas de la probabilidad. No hay que calcular nada nuevo, solo comparar cada frase con ellas.
@p En a) y b), suma: los casos posibles, todos juntos, deben dar exactamente 1.
@p En c), pregúntate si las dos cosas pueden pasar a la vez. En d), piensa si «A y B» puede ser más probable que «A» sola.
@c 1ra convocatoria 2023, pregunta 2
@g 81 | Errores en afirmaciones y sacar sin devolver
@w 3.1 | -
@s **a)** Suman $0,65+0,25=0,90$; un suceso y su complemento deben sumar 1. **b)** Suman $1,05$: pasa de 1. **c)** 5 es impar, así que «par y 5» es imposible y su probabilidad es 0. Multiplicar solo vale con sucesos independientes. **d)** «Sintaxis y lógica» está dentro de «sintaxis»: no puede ser más probable, y $0,40>0,30$.

#ej 3 | Memorias del lote
Un lote de 15 memorias USB tiene 4 defectuosas. Un técnico escoge 3 sucesivamente, sin devolverlas al lote. Calcule la probabilidad de que:

a) ninguna sea defectuosa;

b) exactamente una sea defectuosa;

c) al menos una sea defectuosa.
@p Son extracciones sin devolver: el total baja en cada paso, 15, 14, 13. Por eso no es binomial.
@p En a) multiplicas tres fracciones. Arriba van las buenas, que también bajan: 11, 10, 9.
@p En b), la defectuosa puede salir en primer, segundo o tercer lugar: son tres órdenes con la misma probabilidad. En c), usa el complemento de a).
@c 1ra convocatoria 2023, pregunta 3
@g 81 | Errores en afirmaciones y sacar sin devolver
@w 3.4 | ejemplo A
@s **a)** $\frac{11}{15}\cdot\frac{10}{14}\cdot\frac{9}{13}=0,363$. **b)** $3\cdot\frac{4}{15}\cdot\frac{11}{14}\cdot\frac{10}{13}=0,484$. **c)** $1-0,363=0,637$. Con combinaciones sale igual: $\binom{11}{3}/\binom{15}{3}$ y $\binom41\binom{11}{2}/\binom{15}{3}$.
@m Multiplica todo arriba y todo abajo, y simplifica al final: $\frac{11\cdot10\cdot9}{15\cdot14\cdot13}=\frac{990}{2730}=\frac{33}{91}=0,363$. En b), $\frac{3\cdot4\cdot11\cdot10}{2730}=\frac{1320}{2730}=\frac{44}{91}=0,484$.

#ej 4 | Copias de seguridad
Una empresa reparte sus copias de seguridad entre tres servidores: el primero recibe el 50 % de las copias, el segundo el 30 % y el tercero el resto. Fallan el 2 % de las copias del primero, el 4 % de las del segundo y el 5 % de las del tercero.

a) ¿Cuál es la probabilidad de que falle una copia?

b) Si se sabe que una copia falló, ¿cuál es la probabilidad de que estuviera en el tercer servidor?

c) Si una copia no falló, ¿cuál es la probabilidad de que estuviera en el primero?
@f h_arbol3
@p Hay varios orígenes y un porcentaje de fallo dentro de cada uno: a) es probabilidad total; b) y c) son Bayes.
@p Completa el árbol. «El resto» es lo que falta para 1. Multiplica a lo largo de cada rama.
@p En b), divides la rama que te piden entre la suma de las ramas de fallo. En c) la condición es «no falló»: usas 0,98; 0,96 y 0,95.
@c 2da convocatoria 2023, pregunta 2; 3ra convocatoria 2023, pregunta 3
@g 80 | Dos ascensores: total y Bayes
@w 3.5 | ejemplos A y B
@s Ramas de fallo: $0,5\cdot0,02=0,010$; $0,3\cdot0,04=0,012$; $0,2\cdot0,05=0,010$. **a)** $0,032$. **b)** $0,010/0,032=0,3125$. **c)** $0,5\cdot0,98/0,968=0,506$.
@m Quita los decimales antes de dividir: $\frac{0,010}{0,032}=\frac{10}{32}=\frac{5}{16}=0,3125$ y $\frac{0,49}{0,968}=\frac{490}{968}=0,506$. Comprueba: la mitad de 968 es 484, así que sale algo más de un medio.

#ej 5 | Mensajes no deseados
El 15 % de los mensajes que llegan a un correo son no deseados.

a) De los próximos 6 mensajes, ¿cuál es la probabilidad de que exactamente 2 sean no deseados?

b) ¿Y la de que al menos uno de los 6 sea no deseado?

c) ¿Cuántos mensajes hay que revisar para que la probabilidad de encontrar al menos uno no deseado pase de 0,95?

d) Halle la media y la varianza del número de mensajes no deseados en 40 mensajes.
@p Repites lo mismo n veces y cuentas cuántas veces ocurre: es una binomial, con $n=6$, $p=0,15$ y $q=0,85$.
@p Fórmula: $P(X=x)=\binom nx p^x q^{n-x}$. «Al menos uno» es $1-P(\text{ninguno})=1-q^n$.
@p En c) la incógnita es $n$: prueba valores hasta que $0,85^n$ baje de 0,05. En d), media $np$ y varianza $npq$.
@c 2da convocatoria 2023, pregunta 3; 3ra convocatoria 2023, pregunta 2
@g 81 | Repetir n veces: binomial y «al menos uno»
@w 3.7 | ejemplos A y C
@s **a)** $15\cdot0,15^2\cdot0,85^4=0,176$. **b)** $1-0,85^6=0,623$. **c)** 19 mensajes: $0,85^{18}=0,054$ y $0,85^{19}=0,046$. **d)** Media $40\cdot0,15=6$; varianza $6\cdot0,85=5,1$.
@m Las potencias salen elevando al cuadrado lo que ya tienes: $0,85^2=0,7225$; $0,85^4=0,7225^2=0,522$; $0,85^6=0,522\cdot0,7225=0,377$. En a), $15\cdot0,0225=0,3375$ y $0,3375\cdot0,522=0,176$. En c), $0,85^8=0,522^2=0,2725$; $0,85^{16}=0,2725^2=0,0743$; por $0,7225$ da $0,0537$, y por $0,85$ otra vez, $0,0456$.

#ej 6 | Solicitudes de soporte
A un centro de soporte llegan, en promedio, 4 solicitudes por hora.

a) ¿Cuántas solicitudes se esperan en una hora y media?

b) ¿Cuál es la probabilidad de que en una hora y media lleguen exactamente 5?

c) ¿Y la de que en media hora llegue al menos una?

d) El tiempo entre una solicitud y la siguiente tiene distribución exponencial. ¿Cuál es su media, en minutos? Si ya pasaron 10 minutos sin que llegue ninguna, ¿cuál es la probabilidad de que la próxima tarde más de 15 minutos adicionales?
@f h_intervalos
@p Contar cuántas llegan en un intervalo es Poisson. Medir cuánto tarda la próxima es exponencial.
@p Cambia la media al intervalo que preguntan, $\mu=\lambda t$, y usa $P(X=x)=e^{-\mu}\mu^x/x!$
@p La exponencial no tiene memoria: los 10 minutos que ya pasaron no cuentan. $P(T>t)=e^{-t/\beta}$, con $\beta$ igual a la media.
@c Colección, capítulo 2, ejercicio 16; PP1 2023, pregunta 5
@g 79 | Qué dice y qué haces (fórmula de Poisson)
@g 82 | Normal y exponencial
@g 96 | Tabla de $e^{-x}$, para no calcularla
@w 3.8 | ejemplo del sitio Lexus
@w 3.9 | ejemplo del marcapasos
@s **a)** $4\cdot1,5=6$. **b)** $e^{-6}\,6^5/5!=0,161$. **c)** $\mu=2$; $1-e^{-2}=0,865$. **d)** Media: $60/4=15$ minutos. Como no tiene memoria, $P(T>15)=e^{-15/15}=0,368$.
@m La tabla de $e^{-x}$ está en la p. 96 de tu guía: $e^{-1}=0,368$ y $e^{-2}=0,135$. Llega hasta 5,9; para $e^{-6}$ eleva al cuadrado $e^{-3}=0,050$, que da $0,0025$. Y $\frac{6^5}{5!}=\frac{7776}{120}=64,8$, así que $64,8\cdot0,0025=0,16$.

#ej 7 | Tiempo de respuesta
El tiempo de respuesta de un servidor se distribuye normalmente, con media de 120 milisegundos y desviación estándar de 15.

a) ¿Cuál es la probabilidad de que una respuesta tarde más de 150 milisegundos?

b) ¿Y la de que tarde entre 105 y 135?

c) ¿Por debajo de qué tiempo está el 90 % de las respuestas?

d) De 500 respuestas, ¿cuántas se espera que tarden más de 150 milisegundos?
@f h_normal
@p Es una normal. Pasa cada valor a $z=(x-\mu)/\sigma$ y busca en la tabla $z$, que da el área a la izquierda.
@p «Más de» es $1-\text{tabla}$. «Entre» es la resta de dos áreas.
@p En c) vas al revés: busca 0,90 dentro de la tabla, lee $z$ y despeja $x=\mu+z\sigma$. En d), multiplica 500 por lo que salió en a).
@c Clase práctica 5, ejercicio 6.11
@g 82 | Normal y exponencial (la tabla z está en la p. 97)
@w 3.10 | ejemplo de la máquina de refrescos
@s **a)** $z=2$: $1-0,9772=0,0228$. **b)** $z=-1$ y $z=1$: $0,8413-0,1587=0,6826$. **c)** $z=1,28$: $120+1,28\cdot15=139,2$ ms. **d)** $500\cdot0,0228=11,4$: unas 11.
@m $1,28\cdot15$ son 10 veces más 5 veces: $12,8+6,4=19,2$. $500\cdot0,0228$ es la mitad de $22,8$: $11,4$.

#ej 8 | Errores de un programa
Sea X el número de errores de sintaxis e Y el número de errores de lógica que tiene el programa de un estudiante. Su distribución conjunta es la siguiente:

:tabla c tj
| y \ x | 0 | 1 | 2 |
|---|---|---|---|
| **0** | 0,20 | 0,15 | 0,05 |
| **1** | 0,10 | 0,30 | 0,20 |

a) Calcule las distribuciones marginales de X y de Y.

b) Calcule $P(Y=1\,|\,X=2)$.

c) ¿Son independientes X e Y? Justifique.

d) Calcule $P(X+Y\le1)$.

e) Calcule la covarianza y diga qué significa su signo.
@f h_margen
@p Dos variables a la vez y una tabla que suma 1: distribución conjunta. Las marginales son los totales de cada columna y de cada fila.
@p En b) trabajas solo en la columna $x=2$ y divides entre su total. En d), marca las casillas que cumplen y súmalas.
@p En c) basta una casilla donde $f(x,y)\ne g(x)\,h(y)$. En e), $\sigma_{XY}=E(XY)-\mu_X\,\mu_Y$; las casillas con un 0 no aportan nada a $E(XY)$.
@c Colección, capítulo 2, ejercicio 19; clase práctica 6, ejercicio 3.49
@g 23 | Una tabla con variables independientes
@g 25 | Una tabla con variables dependientes
@w 3.12 | ejemplo de la colección 2.19
@s **a)** $g(x)$: 0,30; 0,45; 0,25. $h(y)$: 0,40; 0,60. **b)** $0,20/0,25=0,80$. **c)** No: $f(0,\ 0)=0,20$, pero $g(0)\,h(0)=0,30\cdot0,40=0,12$. **d)** $0,20+0,15+0,10=0,45$. **e)** $\mu_X=0,95$; $\mu_Y=0,60$; $E(XY)=0,30+2\cdot0,20=0,70$; $\sigma_{XY}=0,70-0,57=0,13$. Es positiva: con más errores de sintaxis suele haber más de lógica.
@m $\frac{0,20}{0,25}=\frac{20}{25}=\frac{80}{100}$. Y $0,95\cdot0,60$ es $0,60$ menos su 5 %: $0,60-0,03=0,57$.

#ej 9 | Una función con k
La función $f(x,y)=kxy$, para $x=1,\ 2$ e $y=1,\ 2,\ 3$, es la distribución de probabilidad conjunta de las variables X e Y.

a) Halle el valor de $k$.

b) Halle las distribuciones marginales.

c) Calcule $P(X=2,\ Y\ge2)$.

d) Calcule $P(Y=3\,|\,X=1)$.

e) ¿Son independientes X e Y? Justifique.
@p Es una conjunta, pero la tabla la haces tú: 2 columnas (x) por 3 filas (y), y en cada casilla el resultado de $k\cdot x\cdot y$.
@p Las seis casillas juntas deben sumar 1. De ahí despejas $k$.
@p Con $k$ conocida, marginales y condicional salen como siempre. Para decir que **sí** son independientes hay que comprobar todas las casillas, no una.
@c Clase práctica 6, ejercicios 3.38 y 3.46
@g 83 | Simulacro, pregunta 1 (se resuelve en la p. 85)
@w 3.12 | CP6 3.38 y 3.46
@w 3.6 | ejemplo CP4-3.5
@s Los valores de $xy$ suman 18. **a)** $k=1/18$. **b)** $g(1)=1/3$, $g(2)=2/3$; $h(1)=1/6$, $h(2)=1/3$, $h(3)=1/2$. **c)** $(4+6)/18=0,556$. **d)** $(3/18)/(6/18)=1/2$. **e)** Sí: $g(x)\,h(y)=\frac x3\cdot\frac y6=\frac{xy}{18}$ en las seis casillas. Por eso d) da lo mismo que $h(3)$.
@m Deja las fracciones hasta el final: $\frac{10}{18}=\frac{5}{9}=0,556$.

#ej 10 | Densidad en un cuadrado
La densidad de probabilidad conjunta de X e Y es $f(x,y)=x+y$ para $0\le x\le1$, $0\le y\le1$, y vale 0 en cualquier otro caso.

a) Halle las marginales de X y de Y.

b) Calcule $P(X\le1/2,\ Y\le1/2)$.

c) ¿Son independientes X e Y? Justifique.

d) Calcule $P(Y\le1/2\,|\,X=1/2)$.
@f h_cuadrado
@p Es una conjunta continua: donde antes sumabas casillas, ahora integras. Dibuja la región y marca el pedazo que piden.
@p Para $g(x)$ integras en $y$ desde 0 hasta 1, con $x$ como si fuera un número. Para $h(y)$, al revés.
@p En d), primero $f(y\,|\,x)=f(x,y)/g(x)$. Sustituye $x=1/2$ y después integra en $y$ desde 0 hasta $1/2$.
@c Clase práctica 6, ejercicios 3.43 y 3.47
@g 26 | Densidad continua sobre un cuadrado
@g 27 | Densidad sobre un triángulo: marginales y condicional
@w 3.12 | CP6 3.47
@s **a)** $g(x)=\int_0^1(x+y)\,dy=x+\frac12$ y $h(y)=y+\frac12$. **b)** $\int_0^{1/2}\int_0^{1/2}(x+y)\,dx\,dy=\frac18$. **c)** No: $(x+\frac12)(y+\frac12)$ no es $x+y$. Que la región sea un cuadrado no basta. **d)** $g(\frac12)=1$, así que $f(y\,|\,\frac12)=y+\frac12$, y $\int_0^{1/2}(y+\frac12)\,dy=\frac38$.

#ej 11 | La computadora lenta
Dada la red bayesiana de la figura:

:fig e_redv

:cols
a) Calcule $P(v,l)$.

b) Calcule $P(\neg r\,|\,v,l)$.
:col
c) Calcule $P(v,r)$.

d) Calcule $P(l\,|\,v,r)$.
:end

e) Defina el manto de Markov de L.

f) Se incluye la variable «disco lleno», que también causa lentitud. ¿Cambia el manto de Markov de V? ¿Y el de R? Justifique.
@f h_arbolvr
@p Nodos, flechas y tablas: red bayesiana. En a) y b) conoces al padre, así que lees la tabla del hijo.
@p En c) falta L, que está en medio: suma sus dos casos. En d), divide la rama de $l$ entre esa suma.
@p Manto: padres, hijos y otros padres de sus hijos. Dibuja «disco lleno» y mira qué papel hace para V y para R.
@c PP2 2023, pregunta 1
@g 31 | Conjunta, condicional y dónde poner P5
@w 4.4 | ejemplo de la PP2
@w 4.3 | -
@s **a)** $0,3\cdot0,9=0,27$. **b)** $1-0,6=0,4$; con L conocida, R no depende de V. **c)** $0,3\,(0,9\cdot0,6+0,1\cdot0,1)=0,165$. **d)** $0,162/0,165=0,982$. **e)** {V, R, Q}. **f)** El de V sí: pasa de {L} a {L, disco lleno}, porque «disco lleno» es otro padre de su hijo L. El de R no: sigue siendo {L}.
@m $\frac{0,162}{0,165}=\frac{162}{165}=\frac{54}{55}$. Le falta $\frac{1}{55}=0,018$ para llegar a 1: $1-0,018=0,982$.

#ej 12 | El examen difícil
La red relaciona si un estudiante estudió (E), si el examen es difícil (D), si aprueba (A) y si obtiene la beca (B).

:fig e_rede

a) ¿Cuál es la probabilidad de que un estudiante apruebe?

b) Si aprobó, ¿cuál es la probabilidad de que haya estudiado?

c) ¿Y si además se sabe que el examen era difícil?

d) Defina el manto de Markov de E.

e) ¿Qué tipo de independencia hay entre E y D? ¿Se mantiene cuando se sabe que aprobó?
@f h_arbol4
@p Red bayesiana. En b) preguntan por una causa sabiendo el efecto: es un cociente, con la evidencia abajo.
@p Calcula las cuatro ramas. Su suma es a); las dos que llevan $e$ van arriba en b). La beca nadie la nombra: no entra en la cuenta.
@p En c) ya conoces D: solo quedan las dos ramas con $d$. Para e), mira la forma: dos flechas que llegan al mismo nodo.
@c PP2 2024, pregunta 1; colección, capítulo 3, ejercicio 5
@g 33 | El infarto y el fumador
@g 30 | Las tres formas de conectar tres nodos
@w 4.5 | ejemplos B y C
@w 4.6 | -
@s Ramas: $0,168$; $0,399$; $0,012$; $0,090$. **a)** Suman $0,669$. **b)** $(0,168+0,399)/0,669=0,848$. **c)** $0,168/(0,168+0,012)=0,933$. **d)** {A, D}: su hijo y el otro padre de su hijo. **e)** Independencia a priori: ninguno tiene padres. No se mantiene: al conocer el efecto común A, se vuelven dependientes.
@m $0,42\cdot0,95$ es $0,42$ menos su 5 %: $0,42-0,021=0,399$. En b), resta lo que falta para 1: $\frac{567}{669}=1-\frac{102}{669}=1-0,152=0,848$. En c), $\frac{168}{180}=\frac{14}{15}=0,933$.

#ej 13 | Dos detectores
En una red, el 2 % de las conexiones son ataques. El detector 1 avisa en el 90 % de los ataques, pero también en el 5 % de las conexiones normales. El detector 2 avisa en el 80 % de los ataques y en el 10 % de las normales. Cuando se sabe si hay ataque o no, los avisos de los dos detectores son independientes.

a) Dibuje la red bayesiana.

b) El detector 1 avisa. ¿Cuál es la probabilidad de que sea un ataque?

c) Avisan los dos detectores. ¿Cuál es ahora esa probabilidad?

d) ¿Cuál es el manto de Markov del detector 1?
@p Es Bayes con dos síntomas. La causa es el ataque (A) y los avisos son sus efectos ($D_1$ y $D_2$): las flechas van de la causa al efecto.
@p Haz dos filas, «ataque» y «normal». En cada una multiplicas la probabilidad a priori por lo que dice cada detector que avisó.
@p Divide la fila de ataque entre la suma de las dos. Que b) salga bajo no es un error: hay muy pocos ataques.
@c Colección, capítulo 3, ejercicio 3
@g 37 | Bayes con uno o dos síntomas
@w 4.2 | ejemplo A
@s **a)** De A salen dos flechas, una a $D_1$ y otra a $D_2$ (causa común). **b)** $0,02\cdot0,90=0,018$ y $0,98\cdot0,05=0,049$; $0,018/0,067=0,269$. **c)** $0,018\cdot0,80=0,0144$ y $0,049\cdot0,10=0,0049$; $0,0144/0,0193=0,746$. **d)** {A}: su padre; no tiene hijos.
@m Quita los decimales: $\frac{0,018}{0,067}=\frac{18}{67}=0,269$ y $\frac{0,0144}{0,0193}=\frac{144}{193}=0,746$. Comprueba: 18 de 67 es algo más de la cuarta parte, y 144 de 193 es casi tres cuartos.

#ej 14 | Encender la laptop
El tiempo que tarda en encender un modelo de laptop se distribuye normalmente. En 8 pruebas se obtuvieron estos tiempos, en segundos: 12, 15, 11, 14, 13, 16, 12, 11.

a) ¿Es posible utilizar la media de la muestra para estimar la media de la población? Justifique.

b) Obtenga un intervalo de confianza para el tiempo medio con un nivel de significación del 5 %.

c) ¿Qué sucede con la amplitud del intervalo si se usa un nivel de significación del 1 %? Calcúlela.
@f h_t2
@p Estimación por intervalo. Es una media, la población es normal, hay pocos datos y no dan $\sigma$: ¿$z$ o $t$?
@p Saca primero $\bar x$ y $s$ de la lista. En $s^2$ divides entre $n-1$, que también son los grados de libertad.
@p $\bar x\pm t_{\alpha/2}\,s/\sqrt n$. Significación del 5 % quiere decir $\alpha/2=0,025$ en cada cola. La amplitud es el doble de lo que va después del ±.
@c 2da convocatoria 2023, pregunta 4
@g 40 | Errores de conexión: intervalo para la media con datos sueltos
@g 94 | Raíces cuadradas ya hechas
@w 5.2 | ejemplo A
@w 5.3 | -
@s $\bar x=104/8=13$; $s^2=24/7=3,43$; $s=1,852$. **a)** Sí: es un estimador insesgado de $\mu$. **b)** $t_{0,025;\,7}=2,365$; $E=2,365\cdot1,852/\sqrt8=1,55$; $11,45<\mu<14,55$. **c)** $t_{0,005;\,7}=3,499$; $E=2,29$; $10,71<\mu<15,29$. La amplitud aumenta de 3,10 a 4,58.
@m Las distancias a 13 son $-1,\ 2,\ -2,\ 1,\ 0,\ 3,\ -1,\ -2$, y sus cuadrados suman $1+4+4+1+0+9+1+4=24$. Con una sola raíz basta: $\sqrt{\frac{s^2}{n}}=\sqrt{\frac{3,43}{8}}=\sqrt{0,429}=0,655$. Después, $2,365\cdot0,655=1,55$ y $3,499\cdot0,655=2,29$.

#ej 15 | Velocidad de descarga
En 49 mediciones de la velocidad de descarga de una red se obtuvo una media de 18 Mb/s y una desviación estándar de 3,5 Mb/s.

a) Construya un intervalo de confianza del 90 % para la velocidad media.

b) ¿Hace falta que las velocidades tengan distribución normal? Justifique.

c) ¿Cuántas mediciones harían falta para que el error no pase de 0,5 Mb/s, con la misma confianza?
@p Otro intervalo para una media, pero ahora $n=49$. ¿Qué cambia cuando $n\ge30$?
@p $\bar x\pm z_{\alpha/2}\,s/\sqrt n$. Con 90 % de confianza quedan 0,05 en cada cola.
@p En c), el error es dato y la incógnita es $n$: despeja $n=(z_{\alpha/2}\,s/E)^2$ y redondea siempre hacia arriba.
@c PP2 2024, pregunta 2, incisos e y f
@g 47 | Tiempo de respuesta: reducir el error a la mitad
@w 5.2 | ejemplo C
@w 5.5 | -
@s **a)** $E=1,645\cdot3,5/7=0,82$; $17,18<\mu<18,82$. **b)** No: con $n=49$ basta el teorema central del límite. **c)** $(1,645\cdot3,5/0,5)^2=132,6$: hacen falta 133.
@m $\frac{3,5}{7}=0,5$, así que $E$ es la mitad de $1,645$. En c), $\frac{3,5}{0,5}=7$ y queda $(1,645\cdot7)^2=11,515^2=132,6$. Comprueba: $11,5^2=132,25$.

#ej 16 | La biblioteca digital
De 400 estudiantes encuestados, 260 usan la biblioteca digital.

a) Encuentre un intervalo de confianza del 95 % para la proporción real de estudiantes que la usan.

b) ¿Cuál es el error máximo cometido?

c) ¿Qué tamaño de muestra se requiere para tener 95 % de confianza de que el error sea menor o igual a 0,03?

d) ¿Y si no se hubiera hecho la encuesta?
@p «260 de 400» no es una media: es una proporción, $\hat p=x/n$. En proporciones se usa $z$.
@p El error máximo es lo que va después del ±: $E=z_{\alpha/2}\sqrt{\hat p\hat q/n}$.
@p En c), despeja $n=z_{\alpha/2}^2\,\hat p\hat q/E^2$. Sin datos previos se toma $\hat p=0,5$. Redondea siempre hacia arriba.
@c 1ra convocatoria 2023, pregunta 4
@g 44 | Fotos de rostros: proporción, error y tamaño de muestra
@g 96 | Error de una proporción y $z^2/E^2$, ya hechos
@w 5.4 | -
@w 5.5 | -
@s $\hat p=260/400=0,65$. **a)** $0,603<p<0,697$. **b)** $E=1,96\sqrt{0,65\cdot0,35/400}=0,047$. **c)** $1,96^2\cdot0,65\cdot0,35/0,03^2=971,1$: 972 estudiantes. **d)** Con $\hat p=0,5$ sale $1067,1$: 1068 estudiantes.
@m $\frac{260}{400}=\frac{65}{100}$ y $0,65\cdot0,35=0,2275$. Saca la raíz por separado: $\sqrt{0,2275}=0,477$ y $\sqrt{400}=20$; $\frac{0,477}{20}=0,0239$ y $1,96\cdot0,0239=0,047$. En c), la p. 96 de tu guía trae $\frac{z^2}{E^2}=4268,4$ para 95 % y 0,03: $4268,4\cdot0,2275=971,1$. En d), $\frac{4268,4}{4}=1067,1$.

#ej 17 | El voltaje
El voltaje de una fuente se distribuye normalmente. En 12 mediciones, la desviación estándar de la muestra fue de 0,4 V.

a) Obtenga un intervalo de confianza del 95 % para la varianza.

b) Obtenga el intervalo para la desviación estándar.

c) ¿Qué sucede con la amplitud del intervalo de a) si la confianza sube al 99 %?
@f h_chi2
@p Estimación, pero de una varianza: la tabla es $\chi^2$, con $n-1$ grados de libertad.
@p Te dan $s$, no $s^2$: elévala al cuadrado. Necesitas dos valores de la tabla, uno para 0,025 y otro para 0,975.
@p Divide $(n-1)s^2$ entre el valor grande para el límite de abajo y entre el pequeño para el de arriba. Para $\sigma$, saca raíz a los dos límites.
@c 3ra convocatoria 2023, pregunta 4
@g 45 | Errores de conexión: intervalo para la varianza
@w 5.6 | ejemplo de la 3ra convocatoria
@s $(n-1)s^2=11\cdot0,16=1,76$. **a)** $1,76/21,920=0,080$ y $1,76/3,816=0,461$: $0,080<\sigma^2<0,461$. **b)** $0,283<\sigma<0,679$ V. **c)** $1,76/26,757=0,066$ y $1,76/2,603=0,676$: la amplitud aumenta de 0,38 a 0,61.
@m $\frac{1,76}{21,92}$: como $22\cdot0,08=1,76$, sale $0,080$. $\frac{1,76}{3,816}=\frac{1760}{3816}=0,461$. Para las raíces corres la coma dos lugares: $\sqrt{8,0}=2,83$ da $0,283$, y $\sqrt{46,1}=6,79$ da $0,679$.

#ej 18 | Usuarios satisfechos
El jefe de un laboratorio afirma que más del 60 % de los usuarios está satisfecho con el servicio. De 150 usuarios encuestados, 102 dijeron estar satisfechos.

a) ¿Se puede aceptar su afirmación con un nivel de significación de 0,05?

b) ¿Qué tipo de error puede estar cometiendo?

c) Calcule el p-valor.

d) ¿Cambia la decisión con $\alpha=0,01$?
@f h_zder
@p «¿Se puede aceptar su afirmación?» pide una prueba de hipótesis. Cada usuario dice sí o no: es una proporción.
@p Lo que quiere demostrar va en $H_1$: $p>0,60$, cola derecha. En la raíz va $p_0$, no $\hat p$: $$z=\dfrac{\hat p-p_0}{\sqrt{p_0q_0/n}}$$
@p El p-valor es el área a la derecha de tu $z$. Si rechazaste, el error solo puede ser tipo I; si no, tipo II.
@c 1ra convocatoria 2023, pregunta 5
@g 54 | Mortalidad y edad: una proporción y una media
@g 52 | Tipos de error y potencia
@w 5.10 | ejemplo de la mortalidad
@w 5.13 | -
@s $\hat p=0,68$; $z=0,08/\sqrt{0,6\cdot0,4/150}=0,08/0,04=2,00$. **a)** $2,00>1,645$: se rechaza $H_0$; se puede afirmar que más del 60 % está satisfecho. **b)** Tipo I. **c)** $1-0,9772=0,0228$. **d)** Sí: $2,00<2,326$ (o $0,0228>0,01$), ya no se rechaza.
@m $\frac{102}{150}=\frac{68}{100}$. $\frac{0,24}{150}=0,0016$, y su raíz es exacta, $0,04$, porque $4^2=16$.

#ej 19 | La batería
Un fabricante asegura que la batería de su laptop dura al menos 6 horas. En 9 laptops se obtuvo una duración media de 5 horas y 30 minutos, con una varianza de 0,36 h². La prueba de Shapiro-Wilk dio un p-valor de 0,41.

a) Con $\alpha=0,05$, ¿hay evidencia para decir que la batería dura menos de lo que asegura el fabricante?

b) ¿Cambia la decisión con $\alpha=0,01$?

c) ¿Qué haría si la prueba de Shapiro-Wilk hubiera dado 0,02?
@f h_tizq
@p Prueba de hipótesis para una media. Ojo: 5 horas y 30 minutos no son 5,30. Y de la varianza sacas $s$ con la raíz.
@p «Al menos 6» incluye el igual, así que va en $H_0$. $H_1:\mu<6$, cola izquierda. Como $0,41>0,05$, aceptas que los datos son normales.
@p Con $n=9$ y solo $s$, usas la $t$ con 8 grados de libertad. Rechazas si $t<-t_\alpha$. $$t=\dfrac{\bar x-\mu_0}{s/\sqrt n}$$
@c 2da convocatoria 2023, pregunta 5
@g 56 | Compra de equipos: «al menos» y Shapiro-Wilk
@w 5.11 | ejemplo t con normalidad
@s $\bar x=5,5$; $s=\sqrt{0,36}=0,6$; $t=-0,5/(0,6/3)=-2,5$. **a)** $-2,5<-1,860$: se rechaza $H_0$; hay evidencia de que dura menos de 6 horas. **b)** Sí: $-2,5$ no es menor que $-2,896$, ya no se rechaza. **c)** Los datos no serían normales y $n<30$: una prueba no paramétrica (signo o rango con signo), y haría falta la lista de datos.
@m $\sqrt9=3$ y $\frac{0,6}{3}=0,2$. Dividir entre $0,2$ es multiplicar por 5: $0,5\cdot5=2,5$.

#ej 20 | ¿Es estable?
Un algoritmo se considera estable si la desviación estándar de su tiempo de ejecución es inferior a 0,5 segundos. En 16 ejecuciones se obtuvo $s=0,3$ segundos. El tiempo se distribuye normalmente.

a) ¿Se puede considerar estable con $\alpha=0,05$?

b) ¿Qué tipo de error puede estar cometiendo?

c) ¿Cambia la decisión con $\alpha=0,01$?

d) Para repetir el estudio puede escoger entre dos pruebas, con potencias de 0,80 y 0,92. ¿Cuál escogería? ¿Por qué?
@f h_chiizq
@p Prueba de hipótesis que compara una desviación con un número. Van los cuadrados, no $s$: $$\chi^2=\dfrac{(n-1)s^2}{\sigma_0^2}$$
@p «Inferior a 0,5» va en $H_1$: cola izquierda. La tabla da el área a la derecha, así que busca $1-\alpha$ con 15 grados de libertad.
@p Rechazas si tu $\chi^2$ queda por debajo del crítico. Potencia es la probabilidad de rechazar $H_0$ cuando es falsa.
@c PP2 2023, pregunta 2, incisos c y d; 3ra convocatoria 2023, pregunta 5
@g 59 | Tecleo: una desviación y dos medias (incisos c y d)
@g 52 | Tipos de error y potencia
@w 5.12 | ejemplos de la PP2 y de la 3ra convocatoria
@w 5.13 | -
@s $\chi^2=15\cdot0,09/0,25=5,4$. **a)** $5,4<\chi^2_{0,95;\,15}=7,261$: se rechaza $H_0$; se puede considerar estable. **b)** Tipo I: decir que es estable cuando no lo es. **c)** Sí: $\chi^2_{0,99;\,15}=5,229$ y $5,4$ no es menor, ya no se rechaza. **d)** La de 0,92: tiene más probabilidad de rechazar $H_0$ cuando es falsa.
@m Dividir entre $0,25$ es multiplicar por 4: $15\cdot0,09=1,35$ y $1,35\cdot4=5,4$.

#ej 21 | Dos compiladores
Se midió el tiempo de compilación, en segundos, de dos compiladores. Con el primero se compilaron 13 programas y se obtuvo una media de 8,4 y una desviación estándar de 1,2. Con el segundo se compilaron otros 10 programas, con media 7,1 y desviación estándar 1,0. Los tiempos se distribuyen normalmente.

a) ¿Se puede suponer que las varianzas son iguales? Use $\alpha=0,05$.

b) ¿Existen diferencias significativas entre los tiempos medios, con $\alpha=0,05$?

c) ¿Cambia la decisión con $\alpha=0,01$?

d) ¿Qué prueba usaría si los dos hubieran compilado los mismos programas?
@f h_fbanda
@p Prueba de hipótesis con dos medias. «Otros 10 programas» quiere decir muestras independientes. Antes de las medias, compara las varianzas: $F=s_1^2/s_2^2$.
@p Si $F$ queda entre los dos límites, usas la $t$ combinada: $$s_p^2=\dfrac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}$$
@p «Existen diferencias» no dice cuál es mayor: dos colas, $\alpha/2$ en cada una. $$t=\dfrac{\bar x_1-\bar x_2}{s_p\sqrt{1/n_1+1/n_2}}$$
@c PP2 2023, pregunta 2, incisos e y f
@g 60 | Tecleo, incisos e y f: ¿tardan distinto?
@g 101 | Tabla F con α = 0,025
@g 17 | Decidir sin terminar la cuenta
@w 5.14 | ejemplo de la PP2
@s **a)** $F=1,44/1,00=1,44$; está entre $1/f_{0,025}(9,\ 12)=1/3,44=0,29$ y $f_{0,025}(12,\ 9)=3,87$: varianzas iguales. **b)** $s_p^2=(12\cdot1,44+9\cdot1)/21=1,251$; $s_p=1,119$; $t=1,3/(1,119\sqrt{1/13+1/10})=2,76$. Con 21 gl, $2,76>2,080$: hay diferencias. **c)** Sí: $t_{0,005;\,21}=2,831$, ya no se rechaza. **d)** La $t$ pareada, con la diferencia de cada programa.
@m $\frac{1}{13}+\frac{1}{10}=0,0769+0,1=0,1769$. Compara cuadrados y te ahorras las dos raíces: $t^2=\frac{1,3^2}{1,251\cdot0,1769}=\frac{1,69}{0,2213}=7,64$. Pasa de $2,080^2=4,33$ y no llega a $2,831^2=8,01$: por eso la decisión cambia. Si quieres el número, $\sqrt{7,64}=2,76$.

#ej 22 | Antes y después
Seis estudiantes resolvieron el mismo tipo de ejercicio antes y después de un curso. Estos fueron sus tiempos, en minutos:

:tabla c
| Estudiante | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Antes | 20 | 18 | 25 | 22 | 19 | 24 |
| Después | 17 | 17 | 21 | 20 | 19 | 22 |

a) Suponga que las diferencias son normales. ¿Reduce el curso el tiempo medio? Use $\alpha=0,05$.

b) Responda la misma pregunta sin suponer normalidad, con la prueba de rango con signo.
@p Son los mismos estudiantes medidos dos veces: muestras pareadas. Trabaja solo con las diferencias $d=\text{antes}-\text{después}$.
@p a) es una prueba $t$ de una sola media, con las seis $d$ como datos: $t=\dfrac{\bar d}{s_d/\sqrt n}$ y $n-1$ grados de libertad. Si el curso reduce el tiempo, $d$ sale positiva: $H_1:\mu_D>0$.
@p En b), quita la diferencia que vale 0. Ordena las demás sin mirar el signo y ponles rango; a los empates, el promedio. Suma los rangos de las negativas ($w_-$) y rechaza si $w_-$ es menor o igual que el valor de la tabla.
@c Clase práctica 10, ejercicio 16.10
@g 91 | Fórmula de la $t$ pareada; la cuenta es como la de la p. 56
@g 66 | Rango con signo (16.10); su tabla está en la p. 102
@w 5.14 | batería A, muestras pareadas
@w 5.17 | rango con signo
@s $d$: 3, 1, 4, 2, 0, 2. **a)** $\bar d=12/6=2$; $s_d^2=10/5=2$; $t=2/(\sqrt2/\sqrt6)=3,46$. Con 5 gl, $3,46>2,015$: se rechaza $H_0$; el curso reduce el tiempo. **b)** Sin el 0 quedan $n=5$. Rangos: el 1 tiene 1; los dos 2, 2,5 cada uno; el 3, 4; el 4, 5. No hay negativas: $w_-=0$. El crítico ($n=5$, una cola, 0,05) es 1 y $0\le1$: se rechaza, igual que en a).
@m Compara cuadrados: $t^2=\frac{2^2}{2/6}=\frac{4}{0,333}=12$, y $2,015^2=4,06$. Pasa de sobra. Si quieres el número, $\sqrt{12}=3,46$.

#ej 23 | Dos versiones
Utilice los siguientes valores de pvalue de ser necesario: {0,060; 0,030}.

Se prueban dos versiones de una página web. De 250 visitantes de la versión A se registraron 45, y de 250 visitantes de la versión B se registraron 30.

a) ¿Se puede considerar que la proporción de registros es diferente, con una confianza del 95 %?

b) ¿Se puede considerar que la versión A consigue más registros, con la misma confianza?

c) ¿Qué tipo de error puede estar cometiendo en cada caso?
@f h_dosuna
@p Prueba de hipótesis con dos grupos, y en cada uno cuentas cuántos se registran: dos proporciones.
@p Si $H_0$ es cierta, las dos muestras son una sola, $\hat p=(x_1+x_2)/(n_1+n_2)$, y esa va en la raíz: $$z=\dfrac{\hat p_1-\hat p_2}{\sqrt{\hat p\hat q\,(1/n_1+1/n_2)}}$$
@p El $z$ es el mismo en a) y en b). Cambia la cola, y con ella el crítico y el p-valor: el de dos colas es el doble del de una. De la lista toma el que diga lo mismo que tu $z$.
@c PP2 2024, pregunta 2
@g 61 | Dos métodos de servicio: dos proporciones y lista de p-valores
@g 17 | Decidir sin terminar la cuenta
@w 5.10 | dos proporciones
@w 5.15 | -
@s $\hat p_1=0,18$; $\hat p_2=0,12$; $\hat p=75/500=0,15$; $z=0,06/\sqrt{0,15\cdot0,85\cdot2/250}=1,88$. **a)** Dos colas: $1,88<1,96$ y $0,060>0,05$; no se rechaza: no se puede afirmar que sea diferente. **b)** Una cola: $1,88>1,645$ y $0,030<0,05$; se rechaza: A consigue más registros. **c)** En a), tipo II; en b), tipo I.
@m $0,15\cdot0,85=0,1275$ y $\frac{2}{250}=0,008$; $0,1275\cdot0,008=0,00102$. Para la raíz corres cuatro lugares, $\sqrt{10,2}=3,19$, y regresas dos: $0,0319$. Sin raíz también se decide: $z^2=\frac{0,06^2}{0,00102}=3,53$, más que $1,645^2=2,71$ y menos que $1,96^2=3,84$.

#ej 24 | Llamadas y navegadores
**Parte 1.** Una central recibió 100 llamadas en una semana: 28 el lunes, 16 el martes, 14 el miércoles, 18 el jueves y 24 el viernes. Con $\alpha=0,05$, ¿se puede afirmar que las llamadas no se reparten por igual entre los cinco días?

**Parte 2.** Se preguntó a 200 personas qué navegador usan. Con $\alpha=0,05$, ¿depende el navegador del tipo de usuario?

:tabla c
| | Firefox | Chrome | Otro |
|---|---|---|---|
| Estudiantes | 50 | 60 | 10 |
| Profesores | 40 | 20 | 20 |
@f h_barras
@p Prueba de hipótesis con conteos: no hay medias, solo cuántos caen en cada casilla. $$\chi^2=\sum\dfrac{(o-e)^2}{e}$$
@p En la parte 1, si se reparten por igual, cada día espera 100/5. Grados de libertad: $k-1$.
@p En la parte 2, cada casilla espera $$e=\dfrac{\text{total de fila}\cdot\text{total de columna}}{\text{total}}$$ Grados de libertad: (filas − 1)(columnas − 1).
@c Clase práctica 10, ejercicios 10.79 y 10.86
@g 63 | Conteos contra una razón, y tablas de dos categorías
@w 5.16 | -
@s **Parte 1.** $e=20$; $\chi^2=(64+16+36+4+16)/20=6,8$. Con 4 gl, $6,8<9,488$: no se rechaza; no se puede afirmar. **Parte 2.** Esperados: 54, 48, 18 y 36, 32, 12. $\chi^2=0,30+3,00+3,56+0,44+4,50+5,33=17,13$. Con 2 gl, $17,13>5,991$: se rechaza; el navegador depende del tipo de usuario.
@m En la parte 1 todos se dividen entre 20: suma primero y divide una sola vez, $\frac{136}{20}=6,8$. En la parte 2 puedes parar en cuanto pases del crítico: solo con dos casillas, $\frac{12^2}{48}+\frac{12^2}{32}=3+4,5=7,5$, que ya es mayor que $5,991$.

#ej 25 | Velocidad de un auto
La figura representa las funciones de pertenencia de los conjuntos difusos de la variable velocidad.

:fig e_vel

a) Determine el soporte y el núcleo de cada conjunto.

b) Si la velocidad es 65 km/h, ¿cuál es el grado de pertenencia a cada conjunto?

c) ¿Cuál es el grado de «no media» para 65 km/h?

d) ¿Con qué velocidades el grado de «media» es 0,6?

e) ¿Cuál es el grado de «media y alta» para 65 km/h? ¿Y el de «media o alta»?
@p Conjuntos difusos. Escribe cada figura como $\langle A,B,C,D\rangle$: sube de A a B, vale 1 de B a C y baja de C a D. Soporte: donde $\mu>0$. Núcleo: donde $\mu=1$.
@p Traza una vertical en 65. En «media» está en la bajada, $(D-x)/(D-C)$; en «alta» está en la subida, $(x-A)/(B-A)$.
@p «No» es $1-\mu$, «y» es el menor y «o» es el mayor. En d) hay dos respuestas, una en la subida y otra en la bajada.
@c 2da convocatoria 2023, pregunta 6
@g 69 | Temperatura: soporte, núcleo, grado, negación y despeje
@w 6.2 | -
@w 6.3 | -
@s **a)** Baja: soporte de 0 a 40 y núcleo de 0 a 20. Media: de 20 a 80 y de 40 a 60. Alta: de 60 a 120 y de 80 a 120. **b)** Baja 0; media $(80-65)/20=0,75$; alta $(65-60)/20=0,25$. **c)** $1-0,75=0,25$. **d)** $20+0,6\cdot20=32$ y $80-0,6\cdot20=68$ km/h. **e)** «Y»: 0,25. «O»: 0,75.
@m Dividir entre 20 es multiplicar por 5 y dividir entre 100: $\frac{15}{20}=\frac{75}{100}$ y $\frac{5}{20}=\frac{25}{100}$.

#ej 26 | El riego
Un sistema decide cuántos minutos regar según la humedad del suelo y la temperatura.

:fig e_riego

:tabla c tr
| Humedad \ Temperatura | fría | templada | caliente |
|---|---|---|---|
| seca | medio | largo | largo |
| normal | corto | medio | medio |
| húmeda | corto | corto | corto |

La humedad es de 35 % y la temperatura, de 28 °C.

a) ¿Cuántos minutos debe regar? Use el centro de gravedad con paso 10.

b) ¿Y si cada etiqueta de salida fuera un solo número: corto 10, medio 30 y largo 55?
@p Sistema difuso completo. Traza una vertical en cada dato y lee qué etiquetas corta: son dos en cada gráfica.
@p Dos por dos son cuatro reglas activas. En cada una, el mínimo. Si dos reglas dan la misma salida, te quedas con el máximo.
@p $\text{COG}=\sum x\mu/\sum\mu$. Corta cada salida a su altura y haz la tabla con $x=0,\ 10,\ \dots,\ 60$. En b) no se corta nada: usas la misma fórmula con tres números.
@c 1ra convocatoria 2023, pregunta 6; 3ra convocatoria 2023, pregunta 6
@g 74 | El seguro: riesgo financiero
@g 77 | La talla de pantalón, inciso d (funciones puntuales)
@w 6.6 | ejemplo A, el galpón
@w 6.7 | inciso d
@s Seca $0,25$; normal $0,75$; templada $0,7$; caliente $0,3$. Largo: $\max(0,25;\ 0,25)=0,25$. Medio: $\max(0,7;\ 0,3)=0,7$. **a)** $\mu$ para 0, 10, …, 60: 0; 0; 0,7; 0,7; 0,7; 0,25; 0,25. $\sum\mu=2,6$; $\sum x\mu=90,5$; COG $=34,8$ minutos. **b)** $(0,7\cdot30+0,25\cdot55)/0,95=36,6$ minutos.
@m Junta los que tienen el mismo grado: $0,7\cdot(20+30+40)=63$ y $0,25\cdot(50+60)=27,5$. Suman $90,5$, y $\frac{90,5}{2,6}=\frac{905}{26}=34,8$. En b), $\frac{21+13,75}{0,95}=\frac{34,75}{0,95}=36,6$.

#ej 27 | Riesgo de un cliente
Un banco calcula el riesgo de un cliente según su antigüedad y sus atrasos en los pagos.

:fig e_riesgo

R1: SI la antigüedad es poca O los atrasos son muchos, ENTONCES el riesgo es alto.

R2: SI la antigüedad es mucha Y los atrasos NO son muchos, ENTONCES el riesgo es bajo.

R3: SI la antigüedad es mucha Y los atrasos son muchos, ENTONCES el riesgo es medio.

Un cliente tiene 5 años de antigüedad y 3 atrasos. ¿Cuál es su riesgo? Use el centro de gravedad con paso 10.
@p Sistema difuso con tres operaciones: «Y» es el mínimo, «O» es el máximo y «NO» es 1 menos el grado.
@p Lee primero los grados de entrada: 5 años en «poca» y «mucha», 3 atrasos en «muchos». Después resuelve cada regla.
@p En la tabla del COG, el grado de cada $x$ es el menor entre la altura del trapecio y el corte de su regla. Donde se cruzan dos salidas, tomas la mayor. Fíjate bien en $x=30$.
@c Colección, capítulo 5, ejercicios 1 y 3
@g 76 | La talla de pantalón (reglas con Y y O)
@g 69 | Operaciones
@w 6.4 | -
@w 6.6 | ejemplo A, el galpón
@s Poca $0,25$; mucha $0,75$; muchos $0,4$; no muchos $0,6$. R1: $\max(0,25;\ 0,4)=0,4$, alto. R2: $\min(0,75;\ 0,6)=0,6$, bajo. R3: $\min(0,75;\ 0,4)=0,4$, medio. $\mu$: 0,6 en 0, 10 y 20; 0,5 en 30; 0,4 de 40 a 100. $\sum\mu=5,1$; $\sum x\mu=229$; COG $=44,9$ %: un riesgo medio.
@m Junta los que tienen el mismo grado: $0,6\cdot(0+10+20)=18$; $0,5\cdot30=15$; de 40 a 100 los números suman 490, y $0,4\cdot490=196$. En total, $18+15+196=229$, y $\frac{229}{5,1}=\frac{2290}{51}=44,9$.

#ej 28 | ¿Qué tabla, qué fila y qué columna?
Para cada caso escriba qué distribución usa ($z$, $t$ o $\chi^2$), los grados de libertad si los lleva y el valor que sale de la tabla. No hay que calcular nada más.

:cols
a) Intervalo de confianza del 95 % para una media. La población es normal, $n=16$ y $s=4$.

b) Intervalo de confianza del 98 % para una proporción: 18 de 30 clientes.

c) Intervalo de confianza del 90 % para una media, con $n=64$ y $s=5$. No dicen si la población es normal.

d) $H_1:\mu<8$ con $\alpha=0,01$. Población normal, $n=10$ y $s=1,5$.
:col
e) $H_1:\sigma\ne2$ con $\alpha=0,05$. Población normal y $n=20$.

f) $H_1:\sigma<2$ con $\alpha=0,05$. Población normal y $n=20$.

g) $H_1:p>0,40$ con $\alpha=0,05$ y $n=100$.

h) ¿Hay diferencia entre dos medias? $\alpha=0,05$. Grupos distintos de 12 y 10, normales y con varianzas iguales.
:end
@f h_tabla
@p Primero mira qué se estima o se compara: una proporción lleva $z$; una desviación o una varianza, $\chi^2$; una media puede llevar $z$ o $t$.
@p En una media va $z$ si te dan $\sigma$ o si $n\ge30$. Va $t$ si solo tienes $s$, la muestra es pequeña y la población es normal. La fila es $n-1$ con un grupo y $n_1+n_2-2$ con dos.
@p La columna es el área que queda a la derecha: $\alpha/2$ en un intervalo o con «distinto», y $\alpha$ con una cola. En $\chi^2$, la cola izquierda se busca en $1-\alpha$.
@c PP2 2026-2027, el valor crítico de cada inciso
@g 8 | De dónde sale cada número: t, $\hat q$ y z
@g 97 | Tabla z; la t está en la p. 98 y la χ², en la p. 99
@w 5.2 | -
@w 9.2 | -
@s **a)** $t$ con 15 gl, columna 0,025: $2,131$. **b)** $z$, porque hay 18 que cumplen y 12 que no, las dos 5 o más; columna 0,01: $2,33$. **c)** $z$, porque $n\ge30$; con 90 % quedan 0,05 en cada cola: $1,645$. **d)** $t$ con 9 gl, columna 0,01, y en la cola izquierda va negativo: $-2,821$. **e)** $\chi^2$ con 19 gl, columnas 0,975 y 0,025: $8,907$ y $32,852$. **f)** $\chi^2$ con 19 gl, columna 0,95: $10,117$. **g)** $z$: $1,645$. **h)** $t$ con $12+10-2=20$ gl, columna 0,025: $2,086$.

#ej 29 | Las cuentas, sin calculadora
Haga todo a mano y con tres cifras.

a) Divida: $17/25$; $33/150$; $2,6/0,45$.

b) En una encuesta, 138 de 200 clientes están satisfechos. ¿Cuánto valen $\hat p$ y $\hat q$, y qué mide cada uno?

c) Saque las raíces: $\sqrt{0,0225}$; $\sqrt{0,0018}$; $\sqrt{150}$.

d) Con $\hat p=0,40$ y $n=150$, calcule un intervalo de confianza del 95 % para la proporción.

e) Sin sacar la raíz, diga si $z=0,08/\sqrt{0,0018}$ pasa de 1,96 y si pasa de 1,645.

f) Encuentre el error de cada cuenta. La primera: $9/20=0,405$. La segunda: el error estándar con $\hat p=0,3$ y $n=21$ es $0,01$. La tercera: el intervalo con $\hat p=0,30$ y error estándar 0,1 va de $(1,96-0,30)\cdot0,1$ a $(1,96+0,30)\cdot0,1$.
@f h_coma
@p Para dividir, lleva el de abajo a 100 o quítale los decimales: $17/25$ se multiplica por 4 arriba y abajo, y $2,6/0,45$ es lo mismo que $260/45$.
@p Para la raíz, corre la coma de dos en dos hasta un número entre 1 y 100, saca esa raíz y regresa la coma la mitad de los lugares. Y $\hat q$ es lo que le falta a $\hat p$ para llegar a 1.
@p En e), compara cuadrados: $\dfrac{0,08^2}{0,0018}$ contra $1,96^2$ y $1,645^2$. En f), devuelve cada cuenta: cociente por divisor, y raíz por sí misma.
@c PP2 2026-2027, las cuentas del inciso a
@g 15 | Dividir, multiplicar y sacar raíces a mano
@g 94 | Raíces y múltiplos de z, ya hechos
@w 5.4 | -
@s **a)** $\frac{17}{25}=\frac{68}{100}=0,68$; $\frac{33}{150}=\frac{11}{50}=0,22$; $\frac{260}{45}=5,78$. **b)** $\hat p=\frac{138}{200}=\frac{69}{100}=0,69$, los satisfechos; $\hat q=1-0,69=0,31$, los que no lo están (62 de 200). **c)** $0,15$, porque $15^2=225$; $\sqrt{18}=4,243$ y regresas dos lugares: $0,0424$; $\sqrt{1,5}=1,225$ y regresas uno: $12,25$. **d)** $\frac{0,40\cdot0,60}{150}=0,0016$; la raíz es $0,04$; $E=1,96\cdot0,04=0,078$; $0,322<p<0,478$. **e)** $z^2=\frac{0,0064}{0,0018}=\frac{64}{18}=3,56$. Es menor que $1,96^2=3,84$ y mayor que $1,645^2=2,71$: no pasa del primero y sí del segundo. **f)** La primera es $0,45$: $0,405\cdot20$ da 8,1 y no 9. A la segunda le falta la raíz: $\sqrt{0,3\cdot0,7/21}=\sqrt{0,01}=0,1$. En la tercera, primero multiplicas, $1,96\cdot0,1=0,196$, y al final sumas y restas a $0,30$: de $0,104$ a $0,496$.

#ej 30 | Taller de laptops: el porcentaje
Un taller repara laptops con dos equipos de técnicos, A y B. Los tiempos de reparación se distribuyen de forma aproximadamente normal. El jefe del equipo A desea conocer el porcentaje de reparaciones que demoran más de tres días. Para eso se toma al azar una muestra de 25 reparaciones de su equipo, con $\bar x=2,8$ días y $s=0,6$ días.

a) Diez de las 25 demoraron más de tres días. Haga una estimación puntual de la proporción. Justifique.

b) Calcule un intervalo de confianza del 98 % para la proporción real.

c) ¿Qué tan grande debería ser la muestra para tener un 98 % de confianza en que el estimado esté dentro del 0,05 de la verdadera proporción?

d) Si aumenta el tamaño de la muestra y se mantiene la confianza, ¿cómo cambia la precisión? Justifique.
@f h_ic98
@p Te dan una media y una desviación, pero aquí no se usan: «porcentaje» y «diez de las 25» son una proporción. Tampoco hay una afirmación que probar, así que es estimación.
@p $\hat p\pm z_{\alpha/2}\sqrt{\hat p\,\hat q/n}$. Con 98 % sobra 2 %, la mitad en cada cola: buscas la $z$ que deja 0,01 a su derecha.
@p En c), el error es dato: $n=z_{\alpha/2}^2\,\hat p\,\hat q/E^2$, y redondeas hacia arriba. En d), mira dónde está $n$ en la fórmula del error.
@c PP2 2026-2027, batería A, inciso a
@g 4 | La PP2 de este curso, inciso a
@g 7 | Los errores más fáciles de cometer aquí
@w 5.4 | -
@w 5.5 | -
@w 5.3 | -
@s **a)** $\hat p=\frac{10}{25}=0,40$. Es un estimador insesgado de $p$: $E(\hat p)=p$. **b)** $\hat q=0,60$ y $z_{0,01}=2,33$; $E=2,33\sqrt{0,40\cdot0,60/25}=0,228$; $0,172<p<0,628$. **c)** $\frac{2,33^2\cdot0,24}{0,05^2}=521,2$: 522 reparaciones. Con $z=2,326$ salen 520; escribe cuál usaste. **d)** Mejora: $n$ está abajo en $E=z\sqrt{\hat p\hat q/n}$, así que el error baja y el intervalo se acorta.
@m $\frac{0,24}{25}=\frac{0,96}{100}=0,0096$. Para la raíz corres cuatro lugares, $\sqrt{96}=9,80$, y regresas dos: $0,098$. $2,33\cdot0,098=0,228$. En c), dividir entre $0,0025$ es multiplicar por 400: $5,4289\cdot0,24=1,303$ y $1,303\cdot400=521,2$.

#ej 31 | Taller de laptops: la variabilidad
En el taller del ejercicio 30 los tiempos de reparación se distribuyen de forma aproximadamente normal. Para que el servicio sea estable, los tiempos deben tener una variabilidad aproximada de 0,8 días. El jefe del equipo A plantea que su equipo cumple. En su muestra de 25 reparaciones, $\bar x=2,8$ días y $s=0,6$ días.

a) Con un nivel de significancia de 0,05, decida si la afirmación es válida.

b) ¿Cuál es la probabilidad de cometer un error de tipo I en esta prueba?

c) Con la decisión que tomó, ¿qué tipo de error puede estar cometiendo?
@f h_chidos
@p La variabilidad se mide en días, igual que $s$: es una desviación estándar. «Aproximada de 0,8» es el signo igual, y el igual va en $H_0$.
@p $H_0:\sigma=0,8$ y $H_1:\sigma\ne0,8$: dos colas. $$\chi^2=\dfrac{(n-1)s^2}{\sigma_0^2}$$
@p Con 24 grados de libertad, busca las columnas 0,975 y 0,025. Rechazas solo si tu valor queda fuera de los dos críticos.
@c PP2 2026-2027, batería A, inciso b
@g 9 | ¿La variabilidad es de 0,7 días?
@g 99 | Tabla χ²
@w 5.12 | -
@w 5.13 | -
@s **a)** $\chi^2=\frac{24\cdot0,36}{0,64}=13,5$. Está entre $\chi^2_{0,975;\,24}=12,401$ y $\chi^2_{0,025;\,24}=39,364$: no se rechaza $H_0$. La afirmación se puede dar por válida, porque la muestra no la contradice. **b)** Es $\alpha=0,05$. **c)** Tipo II: no rechazar $H_0$ cuando es falsa. El tipo I solo se puede cometer cuando rechazas.
@m Simplifica antes de elevar: $\frac{0,6}{0,8}=\frac{3}{4}$, y $24\cdot\left(\frac{3}{4}\right)^2=24\cdot\frac{9}{16}=13,5$. Aquí no vale acotar a ojo: 13,5 pasa de 12,401 por poco.

#ej 32 | Taller de laptops: ¿B repara más rápido?
Los técnicos del equipo B plantean que, como promedio, reparan en menos tiempo que los del equipo A. De B se toma una muestra de 17 reparaciones, con $\bar x=2,3$ días y $s=0,5$ días. De A ya se tenían 25 reparaciones, con $\bar x=2,8$ días y $s=0,6$ días. Los tiempos son aproximadamente normales, y un intervalo de confianza para la razón de varianzas dio $0,55<\sigma_A^2/\sigma_B^2<3,47$.

a) Compruebe la afirmación con un nivel de significancia de 0,01.

b) Si la probabilidad de aceptar la hipótesis nula cuando es falsa es de 0,05, ¿cuál es la potencia de la prueba?

c) Después se demuestra que los tiempos no se distribuyen normalmente. ¿Qué prueba corresponde ahora? Decida con uno de estos p-valores: {0,27; 0,008; 0,41}.
@f h_razon
@p Son dos medias de grupos distintos: muestras independientes. «Menos tiempo que A» no lleva el igual, así que va en $H_1$. Restas A menos B: $H_1:\mu_A>\mu_B$.
@p El intervalo de la razón contiene al 1: varianzas iguales. Usas la $t$ combinada, con $n_A+n_B-2$ grados de libertad: $$s_p^2=\dfrac{(n_A-1)s_A^2+(n_B-1)s_B^2}{n_A+n_B-2}$$
@p La potencia es $1-\beta$. En c), sin normalidad y con muestras pequeñas pasas a una prueba no paramétrica de dos grupos. De la lista toma el p-valor que diga lo mismo que la muestra.
@c PP2 2026-2027, batería A, incisos c y d
@g 10 | ¿El equipo B tarda menos?
@g 12 | Lo mismo, pero sin normalidad
@w 5.14 | -
@w 5.17 | -
@s **a)** $s_p^2=\frac{24\cdot0,36+16\cdot0,25}{40}=\frac{12,64}{40}=0,316$; error estándar $\sqrt{0,316\left(\frac{1}{25}+\frac{1}{17}\right)}=0,1767$; $t=\frac{2,8-2,3}{0,1767}=2,83$. Con 40 gl, $2,83>t_{0,01}=2,423$: se rechaza $H_0$. Se puede afirmar que B repara en menos tiempo. **b)** $\beta=0,05$; potencia $=1-0,05=0,95$. **c)** La suma de rangos (Wilcoxon o Mann-Whitney), porque son dos grupos independientes. La muestra favorece con claridad a B, así que tomo $p=0,008$: es menor que $0,01$ y se rechaza $H_0$.
@m $\frac{1}{25}+\frac{1}{17}=0,04+0,0588=0,0988$ y $0,316\cdot0,0988=0,0312$. Compara cuadrados y te ahorras la raíz: $t^2=\frac{0,5^2}{0,0312}=8,01$, mayor que $2,423^2=5,87$. Si quieres el número, $\sqrt{8,01}=2,83$.

#ej 33 | Taller de laptops: la prioridad
El taller decide la prioridad de una reparación, de 0 a 100, según los días que lleva esperando, con un sistema de inferencia difusa. Cada salida es un solo número: baja 10, media 50 y alta 90.

R1: SI la espera es poca, ENTONCES la prioridad es baja.

R2: SI la espera NO es poca Y NO es mucha, ENTONCES la prioridad es media.

R3: SI la espera es regular, ENTONCES la prioridad es media.

R4: SI la espera es regular O mucha, ENTONCES la prioridad es alta.

a) Halle la prioridad de una laptop con $\mu(\text{poca})=0,3$, $\mu(\text{regular})=0,6$ y $\mu(\text{mucha})=0,2$.

b) ¿Cambia el resultado si se elimina la regla R3? Justifique.
@f h_puntos
@p Los tres grados ya están dados, así que no hay ninguna gráfica que leer: empiezas por las reglas. «No» es $1-\mu$, «y» es el menor y «o» es el mayor.
@p Dos reglas llegan a la prioridad media. Te quedas con la mayor de las dos, no con la suma.
@p Como cada salida es un solo número, no hay trapecios que cortar. Multiplicas cada número por su grado, sumas y divides entre la suma de los grados.
@c PP2 2026-2027, batería A, inciso e
@g 13 | El nivel de seguridad
@g 77 | La talla de pantalón, inciso d (funciones puntuales)
@w 6.7 | inciso d
@w 6.4 | -
@s R1: baja $0,3$. R2: $\min(1-0,3;\ 1-0,2)=0,7$, media. R3: $0,6$, media. R4: $\max(0,6;\ 0,2)=0,6$, alta. **a)** Media se queda con $\max(0,7;\ 0,6)=0,7$. Prioridad $=\frac{10\cdot0,3+50\cdot0,7+90\cdot0,6}{0,3+0,7+0,6}=\frac{92}{1,6}=57,5$. **b)** No cambia: media ya vale $0,7$ por R2, y R3 solo le daba $0,6$.
@m $3+35+54=92$, y $\frac{92}{1,6}=\frac{920}{16}=57,5$. Comprueba: tiene que caer entre 10 y 90.
`;
