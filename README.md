# Backend Nube — Hidroponía Pro

Backend mínimo que expone las dos rutas que tu app Flutter necesita en Modo Nube:

- `GET /lecturas/ultima` — la app lo consulta cada 5 segundos.
- `POST /lecturas` — la app lo llama desde "Registrar lectura manual".

## Probarlo en tu computadora primero (opcional pero recomendado)

```bash
cd hidroponia-backend
npm install
npm start
```

Abre `http://localhost:3000` en el navegador — deberías ver un JSON confirmando que el servidor está vivo.

Prueba mandar una lectura de ejemplo:

```bash
curl -X POST http://localhost:3000/lecturas \
  -H "Content-Type: application/json" \
  -d '{"valores": {"ph": 6.2, "conductividad_ce": 1.5, "nitrogeno_n": 45, "fosforo_p": 20, "potasio_k": 60, "temperatura": 22, "humedad": 75}}'
```

Y luego confirma que la puedas leer de vuelta:

```bash
curl http://localhost:3000/lecturas/ultima
```

Si ambas responden bien, ya está listo para subir a Railway.

## Estructura y pruebas

- `server.js`: rutas Express y manejo de errores. Importar `createApp` no abre un puerto.
- `readings.js`: filtra los campos numéricos y reemplaza la última lectura mediante un archivo temporal.
- `npm test`: pruebas unitarias y HTTP después de instalar dependencias. Con Node 18+ puedes ejecutar solo `node --test readings.test.js` sin instalar nada.

Si aún no hay archivo, GET responde 404. Si falla la lectura del JSON o la escritura, el servidor responde 500, no una confirmación falsa.

## Despliegue y Flutter

Despliega el repositorio completo con `npm start` y el puerto indicado por PORT. Configura la URL base en Ajustes de Red → Nube. Envía una lectura antes de comprobar GET.

El archivo local no conserva historial y puede perderse al redesplegar sin volumen persistente. Usa una sola instancia. La API no autentica peticiones: úsala en una red controlada o añade control de acceso antes de exponerla.

Envía `fecha` como texto ISO 8601 o déjala fuera para usar la hora del servidor. Una fecha no reconocida genera HTTP 400. Las pruebas de GitHub Actions usan Node 22, un puerto local y datos temporales.
