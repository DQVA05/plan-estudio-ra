# El chivo de Razonamiento Aproximado

Página para estudiar Razonamiento Aproximado: https://dqva05.github.io/plan-estudio-ra/

| Parte | Qué hace |
|---|---|
| Detector | Pegas un enunciado, marca las palabras que lo delatan, dice qué tipo de problema es cada inciso y, si trae los números, lo resuelve paso a paso |
| Chivos | 47, uno por tipo de problema y cuatro de cuentas a mano: cómo reconocerlo, fórmula, qué escribir, el error típico y un truco. Se pueden imprimir |
| Practicar | 33 ejercicios con pistas de una en una, un entrenador de cuentas a mano, «Adivina el tema» y un examen sorpresa con reloj |
| Calculadora | 19 cálculos con los pasos escritos como en la prueba y cada cuenta hecha a mano |
| Tarjetas | Las tarjetas de repaso de la sección 11 del plan |
| Plan | El plan completo, con índice y soluciones que se tapan y destapan |

Funciona sin internet después de abrirla una vez. En el iPad: Compartir, «Agregar a pantalla de inicio».

## Dónde se cambia cada cosa

- El texto del plan está en `index.html`, dentro de `<script type="text/markdown" id="md">`. Es Markdown con fórmulas entre `$` y `$$`. No pegues dos fórmulas seguidas (`$a$$b$`): deja un espacio.
- Los títulos del plan son también las direcciones de sus secciones. Si cambias un título, cambia su enlace.
- Los chivos están en `js/chivos.js`, los ejercicios en `js/ejercicios.js` y el juego en `js/adivina.js`. Son texto; arriba de cada archivo se explica el formato.
- El detector (`js/detector.js`) busca frases. Para que reconozca una nueva, agrégala a su lista, sin tildes.
- El lector (`js/lector.js`) saca los números del enunciado y los pone en la calculadora que toca. Siempre enseña lo que leyó y lo que supuso; si falta un dato, lo dice y no resuelve.
- `js/mano.js` enseña cómo se hace cada cuenta sin calculadora: lee la fórmula de cada paso, la parte de adentro hacia afuera y redondea a cuatro cifras, como en papel. También trae el entrenador de «Practicar».
- `js/conjunta.js` lee las tablas y las fórmulas de distribución conjunta y contesta cada inciso. Las densidades continuas (las de integrar) no las resuelve.
- `js/difuso.js` es la calculadora del sistema difuso completo y también lee las variables, las etiquetas y las reglas del enunciado. Los trapecios casi siempre están en una figura, así que esos números los escribe la persona.
- `js/red.js` es la calculadora de redes bayesianas (probabilidad, manto de Markov e independencia, con el dibujo de la red). También pasa la pregunta del enunciado a símbolos; las flechas y las tablas las escribe la persona, porque están en la figura.
- Los colores y la letra están al principio de `css/estilo.css`.
- `sw.js` guarda la página para usarla sin internet. Si agregas un archivo, ponlo en su lista.

Lo que marcas (ejercicios, tarjetas, ruta) se guarda solo en tu navegador.

Librerías incluidas en `lib/`: marked 12.0.2, KaTeX 0.16.9 y las letras Commissioner y Shantell Sans, con sus licencias.
