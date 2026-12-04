# Despliegue de ETHOS GYM en Vercel

Este proyecto ya incluye toda la configuración lista para subir a **Vercel**:

- `vercel.json`: Configura el build de Vite (`dist/`) y redirige las rutas `/api/*` a la función serverless `api/index.ts`.
- `api/index.ts` y `server/app.ts`: Ejecutan toda la API de ETHOS GYM en Vercel Serverless Functions.

## Opción 1: Subir desde GitHub (Recomendado)
1. Sube este proyecto a un repositorio en GitHub.
2. Entra a [vercel.com](https://vercel.com) y selecciona **Add New > Project**.
3. Importa tu repositorio; Vercel detectará `vercel.json` automáticamente.
4. Haz clic en **Deploy**.

## Opción 2: Subir directo desde tu terminal con Vercel CLI
```bash
npm install
npx vercel --prod
```

> Nota: En modo serverless de Vercel, la base JSON temporal (`/tmp/ethos-db.json`) conserva los cambios mientras la instancia esté activa. Para persistencia permanente multi-sucursal en producción se recomienda conectar una base de datos en la nube (PostgreSQL / Supabase / Firebase).
