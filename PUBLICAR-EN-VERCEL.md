# Publicar CENDIIWISH en Vercel

1. Descomprime el ZIP. Sube el contenido de `cendiiwish` a un repositorio privado de GitHub. `package.json`, `vercel.json` y la carpeta `api/` deben quedar en la raíz del repositorio.
2. En Vercel, elige **Add New → Project** e importa el repositorio. El proyecto incluye la función `/api/community` y el comando de compilación de Vite.
3. Añade `DATABASE_URL`, `SESSION_SECRET` y `ADMIN_PASSWORD` como variables de entorno de **Production** antes de pulsar **Deploy**. Usa la URL **Session pooler** del proyecto Supabase que ya contiene la tabla `public.cendii_state`, la clave larga de sesiones y la contraseña de administración.
4. En el enlace público `*.vercel.app`, abre `/api/community`. Debe responder con JSON y estado `200`. Si la respuesta muestra `rosterReady: false`, carga el padrón desde **Administración → Integrantes**. En **Administración → Awards**, comprueba que la votación esté abierta.
5. Prueba **Mi pasaporte** con un nombre del padrón y revisa los apartados de postulaciones y votación antes de compartir el enlace.

El padrón, las publicaciones, las fotos y los votos se guardan en Supabase. Si cambias de URL, los usuarios vuelven a entrar en Mi pasaporte desde el sitio nuevo.
