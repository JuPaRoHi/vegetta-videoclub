# VEGETTA777 x HONIMER777 · VIDEOCLUB — Especificaciones

> Portafolio fan-made con estética VHS retro de las series de Minecraft de Vegetta777 (Samuel de Luque).
> Versión 0.3 · 2026-12-05 · Estado: **web terminada en local**, pendiente de publicar

---

## 1. Objetivo

Una web de una sola página que se sienta como **encender una tele vieja de los 90 y elegir una cinta del videoclub**. Cada serie de Minecraft de Vegetta777 es una cinta VHS; el usuario las gira en un carrusel 3D dentro de una tele CRT y, al "meter" una cinta, ve su ficha.

**Éxito =** carga rápida, se entiende sin instrucciones, funciona en móvil y da nostalgia en los primeros 3 segundos.

## 2. Alcance

| Incluye (v1) | No incluye (por ahora) |
|---|---|
| 1 página, sin backend | CMS / panel de edición |
| Carrusel 3D de cintas dentro de la tele | Reproductor de vídeo propio (usamos enlaces/embeds de YouTube) |
| Ficha de cada serie al abrirla | Login, comentarios, analítica |
| Portadas generadas con Masonry | Multi-idioma (solo español) |
| Dedicatoria sutil a Honimer | Tienda / merch |

## 3. Experiencia (flujo)

1. **Encendido** — pantalla negra → "clic" de encendido CRT (línea blanca que se expande) → estática breve → aparece el menú. Botón "▶ POWER" para que el audio cumpla la política de autoplay del navegador.
2. **Carrusel** — las cintas giran en círculo 3D dentro de la pantalla de la tele. Se navega con flechas ◀ ▶, teclado (← →), swipe en móvil y la rueda del ratón. La cinta del frente se ilumina y muestra su título en tipografía OSD ("CH 03 · KARMALAND").
3. **Abrir una cinta** — clic/Enter en la cinta del frente → la cinta "entra" en el reproductor → **ráfaga de estática + grano + tracking roto (~0,6 s)** → aparece la ficha.
4. **Ficha de la serie** — portada grande, título, años, compañeros de serie, sinopsis corta (2–3 líneas), nº de episodios, botón "▶ VER EN YOUTUBE" (abre la playlist oficial). Botón "⏏ EJECT" para volver al carrusel (con estática inversa).
5. **Dedicatoria** — ver §7.

## 4. Dirección visual

- **Época:** videoclub español 1988–1996. Cajas VHS con lomo, pegatina de "REBOBINAR", etiqueta de precio de alquiler, logo "HI-FI STEREO".
- **La tele:** CRT de madera/plástico beige con botonera, pantalla curva (viñeta + abombado), líneas de escaneo, leve aberración cromática RGB.
- **Efectos permanentes (suaves):** grano de película animado, scanlines, parpadeo leve. **Efectos fuertes** solo en transiciones (estática al abrir/cerrar).
- **Paleta:** negro CRT `#0b0b0c`, verde fósforo OSD `#7CFF6B`, azul pantalla VHS `#1d2bff`, magenta/cian de las cajas, beige carcasa `#d8cdb3`. El morado de Vegetta (`#8a3ffc`) como acento.
- **Tipografías (Google Fonts):** `VT323` para el OSD/menú de la tele; `Bungee` o `Monoton` para títulos tipo carátula; texto de fichas en una sans legible (`Space Grotesk`).
- **Fondo de la página:** estantería de videoclub desenfocada / pared con moqueta, la tele en el centro.

## 5. Contenido — series ✅ CONFIRMADAS

Orden de más favorita a menos favorita (es el orden del carrusel):

| # | Serie | Notas para la portada |
|---|---|---|
| 1 | Wigetta | Dúo de amigos, aventura mágica, colores vivos |
| 2 | Karmaland | Pueblo, amigos, aventura caótica |
| 3 | Planeta Vegetta | Mundo propio, épica, el "planeta" |
| 4 | Apocalipsis Minecraft | Supervivencia, ciudad en ruinas, tono oscuro |
| 5 | Minecraft con Noobs | Comedia, caos, tono desenfadado · **lleva la dedicatoria a Honimer** |

Datos por serie (un único archivo `scripts/data.js`, así la web funciona sin servidor): `id, titulo, años, compañeros, sinopsis, episodios, playlistUrl, portada, colorAcento`. Años, sinopsis y enlaces de playlist: los completo yo y tú los revisas.

**Nota:** con 5 cintas, el carrusel será un poco más cerrado (radio menor) para que no se vea vacío.

## 6. Portadas con Masonry

✅ **Estilo elegido por Honimer: "C · VHS infantil de los 80"** — caja de plástico crema amarillenta, banda superior de color con título hecho de cubos, ilustración tipo dibujo animado en marco redondeado, etiqueta de edad, "HI-FI STEREO" y pegatina "REBOBINAR". Cada serie tiene su color de banda (Wigetta rojo, Karmaland verde, Planeta Vegetta azul, Apocalipsis gris oscuro, Noobs amarillo).
Archivos finales: `assets/covers/01-wigetta.png … 05-minecraft-con-noobs.png` (las pruebas A/B se conservan como referencia).

- **Formato:** vertical 2:3 (proporción real de caja VHS), generar a ~1024×1536, exportar WebP.
- **Estilo común (plantilla de prompt):** *"Carátula de cinta VHS de los 90, ilustración pintada estilo póster de videoclub, mundo de bloques voxel, [ESCENA DE LA SERIE], título grande en tipografía retro cromada, pegatina 'REBOBINAR', desgaste, esquinas gastadas, colores saturados, grano"* → mismo estilo base para que todas parezcan de la misma colección.
- **Proceso:** 1 portada de prueba → la apruebas → generamos el resto en una sola tanda → `upscale` solo de las elegidas. Así cuidamos los créditos.
- **Extra opcional:** lomo de la cinta (tira estrecha) y la textura de la etiqueta de la propia cinta.
- **Cuidado legal/ético (fan-made):**
  - No usar el rostro real de Samuel ni logos oficiales de Minecraft/Mojang; personajes estilo voxel genéricos y paisajes de bloques.
  - Texto en el pie: *"Proyecto fan no oficial. Vegetta777 y Minecraft pertenecen a sus respectivos dueños."*

## 7. Dedicatoria a Honimer

✅ **Decidido — Opción A:** etiqueta escrita a mano con rotulador en el lomo de **la última cinta del carrusel, sea cual sea**: *"Para Honimer, el mejor fan de Vegetta777"*. Se aplica por código a la última serie de `scripts/data.js`, así si cambia el orden la dedicatoria se mueve sola.

## 8. Sonido (solo efectos, nada de música)

✅ **Decidido:** solo efectos de sonido, silenciados por defecto, con botón 🔇/🔊 en la botonera de la tele.

- Efectos: clic de encendido CRT, "clac" de la cinta al entrar, estática, "⏏ eject".
- ✅ **Sin gastar créditos de Masonry:** los efectos se generan por código con Web Audio (ruido blanco para la estática, osciladores para el clic y el "clac"). Los créditos se reservan para imágenes.

## 9. Requisitos técnicos (ligeros)

- **Stack:** HTML + CSS + JS vanilla (o Vite si crece). Carrusel 3D con CSS `transform: rotateY / translateZ` — sin librerías 3D pesadas.
- **Efectos:** grano y estática con `<canvas>` (ruido generado), scanlines y viñeta con CSS.
- **Responsive:** en móvil la tele ocupa todo el ancho y el carrusel se vuelve 2.5D (menos profundidad) con swipe.
- **Accesibilidad:** respetar `prefers-reduced-motion` (sin estática fuerte ni parpadeo → fundido simple); navegación completa por teclado; `alt` en portadas; contraste legible en las fichas.
- **Rendimiento:** portadas WebP < 200 KB, carga diferida salvo las 3 visibles; objetivo Lighthouse ≥ 90.
- **Hosting:** estático (GitHub Pages / Netlify / Vercel).

## 10. Estructura de archivos

```
vegetta-vhs/
├─ index.html
├─ styles/  (base.css, crt.css, carousel.css, ficha.css)
├─ scripts/ (main.js, carousel.js, effects.js, sound.js)
├─ scripts/data.js  (series + dedicatoria)
├─ tools/ (serve.mjs = servidor local, optimize-covers.mjs = portadas a WebP)
└─ assets/ (covers/, spines/, sfx/, fonts si hace falta)
```

## 11. Fases

1. ✅ Especificaciones (este documento) → **tu aprobación**
2. ✅ Lista de series + dedicatoria
3. ✅ Portadas en Masonry (estilo C)
4. ✅ Maqueta: tele CRT + carrusel con portadas
5. ✅ Efectos (encendido, estática, grano) + ficha
6. ✅ Responsive, accesibilidad, pulido, sonido
7. Publicar

## 12. Decisiones abiertas

- [ ] **Lista final de series y orden** — la trae el PO; *no se empieza el desarrollo hasta tenerla*
- [x] Dedicatoria → Opción A (lomo de la última cinta)
- [x] Sonido → solo efectos, sin música, tras las portadas y si hay créditos
- [x] Nombre → **VEGETTA777 x HONIMER777 · VIDEOCLUB**
- [ ] Dominio (cuando toque publicar)
