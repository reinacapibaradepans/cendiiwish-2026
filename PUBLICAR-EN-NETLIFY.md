# Publicar CENDIIWISH

Usa GitHub para el proyecto, Netlify para la web y Supabase para el padrón, los votos y las publicaciones.

1. Descomprime el ZIP. En un repositorio privado de GitHub sube el contenido de la carpeta `cendiiwish`. El archivo `netlify.toml` debe quedar en la raíz del repositorio.
2. En Supabase, crea un proyecto y abre su editor SQL. Copia y ejecuta todo el contenido de `server/schema.sql`. Después ve a **Connect → Session pooler** y copia el URI PostgreSQL con la contraseña de ese proyecto.
3. En Netlify, elige **Add new project → Import an existing project**, conecta el repositorio y conserva el comando `npm run build` con `dist` como carpeta publicada. La configuración del ZIP incluye las funciones necesarias.
4. En **Project configuration → Environment variables**, agrega las tres variables siguientes con alcance **Functions** si tu plan permite elegirlo. Haz un nuevo despliegue después de guardarlas.

| Variable | Qué poner |
| --- | --- |
| `DATABASE_URL` | El URI de Supabase del paso 2 |
| `SESSION_SECRET` | Un valor aleatorio de al menos 32 bytes. Puedes generarlo con `openssl rand -hex 32` |
| `ADMIN_PASSWORD` | Una contraseña larga para el equipo administrador |

5. Abre el enlace que te da Netlify y entra a **Administración** desde el pie de la página. En la vista previa puedes exportar el padrón en **Administración → Integrantes → Exportar padrón**. En el sitio publicado, pega esa lista en **Integrantes → Pegar una lista de nombres**, añade las filas y guarda. Luego abre la votación desde **Administración → Awards**.
6. Prueba el pasaporte con un nombre del padrón. Abre Postular y Votar, comprueba la lista de candidaturas y comparte el enlace `*.netlify.app` con el equipo.

La base de Netlify arranca vacía. El ZIP contiene el código y las ilustraciones. El padrón, las fotos de integrantes, las publicaciones y los votos de la vista previa se mantienen en su base privada. Si quieres invitar a personas fuera del padrón con alias, añade `MEMBER_CODES` con códigos separados por comas.

[Netlify](https://app.netlify.com/start) · [Supabase](https://supabase.com/dashboard)
