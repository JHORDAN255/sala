# Sala de duelo (tipo Kahoot) - versión Render

Servidor Node.js con WebSockets. Los jugadores entran desde cualquier celular con un PIN y un apodo, sin cuenta de Claude.

## Archivos
- `server.mjs`  -> arranca el servidor (usa el puerto de Render)
- `sala.mjs`    -> la sala completa (página + juego en vivo)
- `package.json`

## Probar en tu PC
1. `npm install`
2. `npm start`
3. Abre `http://localhost:3000` (o la dirección de Wi-Fi que muestra la terminal).

## Subir a Render
1. Sube estos archivos a GitHub (sin `node_modules`).
2. Render > New > Web Service > elige el repositorio.
3. Build Command: `npm install`  |  Start Command: `npm start`  |  Instance Type: Free
4. Advanced > Health Check Path: `/healthz`
5. Cuando diga "Live", copia la URL (https://tu-sala.onrender.com) y pégala en tu app Práctica > Sala > "Dirección de tu Sala".

## Importante
- Las partidas viven en memoria: si Render reinicia el servidor, se pierden.
- En el plan Free el servidor se duerme tras ~15 min sin uso y tarda ~1 min en despertar: ábrelo antes de jugar.
