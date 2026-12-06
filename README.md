# VEGETTA777 x HONIMER777 · VIDEOCLUB

Portafolio fan-made de las series de Minecraft de Vegetta777 con estética VHS:
una tele CRT con un carrusel 3D de cintas, estática al meter cada cinta y la
ficha de cada serie. Hecho con cariño para Honimer.

## Verlo en local

Necesitas Node.js (cualquier versión reciente).

```powershell
npm run dev
```

Abre http://localhost:5177. También funciona abriendo `index.html` directamente
en el navegador, sin servidor.

## Cómo se usa

- **⏻ POWER** (o clic en la pantalla) enciende la tele.
- **◀ ▶**, flechas del teclado, rueda del ratón o deslizar: elegir cinta.
- **Clic / Enter** en la cinta del frente: meterla en el vídeo y ver su ficha.
- **⏏ EJECT** o **Esc**: sacar la cinta.
- **🔇 / 🔊**: efectos de sonido (silenciados al empezar).

## Editar contenido

Todo el contenido está en [`scripts/data.js`](scripts/data.js):

- El **orden** de la lista es el orden del carrusel.
- La **última** serie lleva automáticamente la dedicatoria a Honimer.
- `playlistUrl`: pon aquí el enlace de una playlist; si está en `null`, el
  botón busca la serie dentro del canal de Vegetta777.
- Los campos en `null` se muestran como "por confirmar".

### Añadir una portada nueva

1. Guarda la imagen (2:3, p. ej. 1024×1536) en `assets/covers/` con el nombre
   `0N-nombre-serie.png`.
2. Ejecuta `npm install` (solo la primera vez) y `npm run covers` para generar
   la versión WebP ligera en `assets/covers/web/`.
3. Añade la serie en `scripts/data.js` apuntando a ese `.webp`.

## Estructura

```
index.html
styles/   base.css (fondo y letrero) · crt.css (tele, vídeo, cinta) ·
          carousel.css (carrusel 3D) · ficha.css (ficha de la serie)
scripts/  data.js (contenido) · main.js (orquestador) · carousel.js ·
          effects.js (grano y estática) · sound.js (sonidos con Web Audio)
tools/    serve.mjs (servidor local) · optimize-covers.mjs (PNG → WebP)
assets/   covers/ (originales de Masonry) · covers/web/ (las que usa la web)
```

## Publicar

Es una web estática: sube la carpeta tal cual (sin `node_modules/` ni
`assets/covers/*.png`) a GitHub Pages, Netlify o Vercel.

---

Proyecto fan no oficial. Vegetta777 y Minecraft pertenecen a sus respectivos
dueños. Portadas ilustradas con IA (Masonry).
