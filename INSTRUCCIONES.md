# PlanSalud CRP — Página Web con Bot

## Archivos incluidos
- `index.html`  → la página web completa
- `server.js`   → el servidor backend (maneja el bot de forma segura)

---

## Requisitos
Solo necesitas tener **Node.js** instalado.
Descárgalo gratis en: https://nodejs.org  (versión LTS recomendada)

---

## Configuración (1 sola vez)

1. Abre el archivo `server.js` con cualquier editor de texto.
2. Busca esta línea cerca del inicio:
   ```
   const ANTHROPIC_API_KEY = 'sk-ant-XXXXXXXXXXXXXXXXXXXXXXXX';
   ```
3. Reemplaza el valor con tu API Key real de Anthropic.
   Obtenla en: https://console.anthropic.com

---

## Cómo usar

1. Abre una terminal (símbolo del sistema / PowerShell) en esta carpeta.
2. Ejecuta:
   ```
   node server.js
   ```
3. Abre tu navegador en:
   ```
   http://localhost:3000
   ```

¡Listo! El bot ya funciona.

Para detener el servidor: presiona **Ctrl + C** en la terminal.

---

## Para publicar en internet

Sube ambos archivos (`index.html` y `server.js`) a cualquier servicio que soporte Node.js:
- **Railway** (https://railway.app) — muy fácil, gratis para empezar
- **Render** (https://render.com) — gratis con límites
- **Heroku**, **DigitalOcean App Platform**, **Fly.io**, etc.

En el servidor en la nube, configura la variable de entorno:
```
ANTHROPIC_API_KEY=sk-ant-tu-clave-aqui
```
Y en `server.js` cambia la línea de la API key por:
```javascript
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
```

---

## Número de WhatsApp del botón

En `index.html`, busca el botón flotante verde y reemplaza el `href` con tu número:
```
https://wa.me/51XXXXXXXXX
```
(51 es el código de Perú, seguido de tu número de 9 dígitos)
