# Intercambios

Juegos para intercambiar regalos sorpresa en grupo, con un solo móvil o en la tele.

Cada persona empieza con una bolsa cerrada. La app va diciendo cómo se mueven las bolsas y, al final, se abren todas por orden de edad.

- **Frases**: sale una frase al azar y dice quién cambia.
- **Ruleta**: por turnos, se gira la rueda.
- **El cuento**: un cuento completo, de principio a fin, que va moviendo las bolsas.
- **Bingo**: si sale tu número, cambias.
- **Dados**: cada cara es una orden para todo el grupo.
- **Duelos**: dos personas, un reto; quien gana decide.
- **Cartas**: una carta secreta por persona, además de una orden en cada ronda.

En todos los juegos, antes de abrir, quien siga con la bolsa con la que empezó puede cambiarla. «Tienen que» es obligatorio y «pueden» es opcional.

Los nombres, las edades y las partidas se guardan solo en el navegador del dispositivo; no se envían a ningún sitio.

## Desarrollo

Son archivos estáticos, sin dependencias. Para probarla: `python3 -m http.server` y abrir <http://localhost:8000>. Las pruebas: `node test.js`.

| Archivo | Qué contiene |
| --- | --- |
| `engine.js` | Frases, ruleta, edades y orden para abrir |
| `cuento.js` | Los seis cuentos |
| `juegos.js` | Bingo, dados, duelos y cartas |
| `app.js` | Pantallas y botones |

La tipografía es Gabarito, con licencia OFL (`FONT-LICENSE.txt`).
