# CENDIIWISH 2026

Experiencia navideña de CENDII XP para el voluntariado de Arequipa. La interfaz usa React y Vite, el juego de fusión usa Canvas y el servicio compartido usa SQLite en la vista local y PostgreSQL en Netlify.

## Abrir el proyecto

Instala Node.js 22 o superior y ejecuta:

```sh
npm ci
npm run dev
```

Abre `http://localhost:3000`. Se crea `.data/cendii.sqlite` para el modo demostración. La base conserva alias, récords, confesiones, memes y votos si reinicias el proceso. El acceso de demostración crea un pasaporte por navegador. Las invitaciones individuales se exigen en producción.

Para probar el panel administrativo local, define una contraseña elegida por ti en la terminal que arranca el servidor:

```sh
read -rsp 'Contraseña local: ' ADMIN_PASSWORD
export ADMIN_PASSWORD
npm run dev
```

Abre `/#/admin` o usa el enlace del pie. El servidor valida la sesión y el rol en cada operación de administración.

## Preparar Netlify y PostgreSQL

Para el paso a paso de publicación, abre [PUBLICAR-EN-NETLIFY.md](PUBLICAR-EN-NETLIFY.md).

1. Crea una base PostgreSQL, por ejemplo un proyecto en Supabase. Ejecuta `server/schema.sql` en su editor SQL. La tabla del servicio deniega acceso público. No configures políticas públicas para ella.
2. Obtén la URI de conexión TLS del usuario PostgreSQL propietario de la tabla o de un rol propio que tenga permisos de lectura y escritura sobre `public.cendii_state`. Para Supabase puedes usar el pool de sesiones o transacciones. La función desactiva los prepared statements y trabaja con transacciones de servidor.
3. Importa el repositorio en Netlify. `netlify.toml` fija `npm run build`, el directorio publicado `dist` y la función `/api/community`.
4. Configura estas variables de entorno en el ámbito de **Functions** de Netlify y redepliega. Evita prefijos `VITE_` y deja los valores fuera del repositorio.

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | URI PostgreSQL con TLS, incluida la contraseña de conexión |
| `SESSION_SECRET` | Cadena aleatoria de al menos 32 bytes, generable con `openssl rand -hex 32` |
| `ADMIN_PASSWORD` | Contraseña larga y exclusiva del equipo administrador |
| `MEMBER_CODES` | Invitaciones opcionales para pasaportes con alias. Los miembros del padrón entran con su nombre |

5. Comprueba que `/api/community` devuelve `demo: false`, carga el padrón desde Administración y revisa el flujo de postulación y votación antes de compartir el sitio. El sitio funciona localmente sin esas variables. En Netlify, el servicio de comunidad devuelve 503 hasta que se configure la base y la clave de sesión.
6. Conserva las copias de seguridad de PostgreSQL que ofrece el proveedor. Los datos de la vista previa SQLite son independientes. En particular, los votos de demostración no se copian a producción.

## Publicar durante un mes

Importa este proyecto desde un repositorio en [Netlify](https://app.netlify.com/start) y conecta [Supabase](https://supabase.com/dashboard/new) siguiendo los pasos anteriores. Comparte la URL `*.netlify.app` generada por Netlify. Las funciones de Netlify deben desplegarse junto con la web para que los votos se guarden entre dispositivos. Si prefieres subir desde la terminal, ejecuta `npx netlify-cli login`, vincula o crea un proyecto con `npx netlify-cli init` y ejecuta `npx netlify-cli deploy --build --prod` después de definir las variables en Netlify.

Al terminar el mes, cierra la votación, exporta los resultados desde Administración y despublica el proyecto en Netlify. Conserva o elimina los datos de Supabase según lo que haya acordado tu equipo con sus participantes.

## Arcade

- **¿Quién es ese voluntario?** Rondas de 16 segundos con fotos autorizadas y puntuación por rapidez. Se puede practicar con los atuendos del perrito al margen de la clasificación del equipo.
- **2048.** Tablero numérico de 4 por 4, flechas y deslizamiento táctil, récord local y opción de deshacer el último movimiento.
- **Fusión navideña.** Suelta adornos con el puntero, los botones o el teclado. Los pares iguales se juntan y desbloquean atuendos de CENDII.

## Página y herramientas

La portada presenta los módulos en secciones desplegables. El Oráculo de Diago contiene tarot ilustrado, horóscopo y bola de cristal. El taller prepara la postal con foto y el perrito en el navegador. El recorte y la descarga no envían la foto al servidor.

## Administrar contenido

- **Integrantes.** Carga nombres y fotos de personas que autoricen su participación. El juego de reconocimiento requiere al menos tres participantes activos y una foto. Usa un nombre reconocible y fotos JPG, PNG o WebP de hasta 800 KB. Los medios de la comunidad se sirven únicamente mediante una sesión autenticada.
- **Confesiones y memes.** Se publican en cuanto el integrante pulsa Publicar. Una confesión anónima se muestra con «Anónimo». El equipo puede retirar publicaciones desde Moderación y los memes admiten reportes y favoritos.
- **Awards.** Las siete categorías originales vienen visibles. En Administración → Integrantes, pega el padrón con un nombre por línea. Si hay homónimos, añade un distintivo como un equipo o una inicial. Desde la vista previa privada, «Exportar padrón» descarga el listado para importarlo en producción. El listado queda en la base de datos y fuera del código fuente y de los recursos públicos.
- **Postulaciones y votación.** Los integrantes entran en Mi pasaporte buscando unas letras de su nombre o apellido y eligiendo una coincidencia del padrón. La coincidencia con el padrón habilita la participación. Este acceso por nombre no verifica quién está usando el dispositivo. Los miembros usan pestañas separadas para postular y para ver y votar por las personas postuladas. Una postulación aparece una vez por categoría y admite una foto autorizada. Cada integrante guarda un voto por categoría aunque recargue la página o entre desde otro dispositivo. En Moderación se puede retirar una foto o rechazar una postulación sin votos. Después del cierre, puedes revelar los ganadores y exportar los resultados en CSV.
- **Recursos oficiales.** Los nombres de archivo se reservan en `public/assets/official`. Coloca la mascota y el logo originales allí y actualiza `src/official.mjs`. También se pueden registrar rutas locales o URL HTTPS desde el panel. Activa CORS para medios externos que deban dibujarse en una postal descargable. Las claves de atuendos son `santa`, `arbol`, `reno`, `capa` y `corona`. Puedes usar `gala` para un atuendo formal aprobado. Los huecos utilizan el recurso oficial Santa si está configurado.
- **Pistas y aviso.** En Música y recursos, añade un título y el enlace de un video individual de YouTube o de un archivo de audio. YouTube se abre en su reproductor de video tras una acción del usuario. Si el autor desactivó la reproducción insertada, el enlace «Abrir en YouTube» lleva al video original. Las tres pistas propias siguen disponibles en el mismo selector. Desde el reproductor, cada persona puede pegar videos de YouTube y guardarlos en su lista local. El valor `note` muestra un aviso en la portada.
- **Puntuaciones.** Los récords compartidos requieren una partida iniciada en el servidor. El servidor comprueba propiedad, reutilización, límites del juego y tiempo transcurrido. Son controles básicos, el juego sigue ejecutándose en el navegador. Un administrador puede retirar un récord. Los XP no afectan los votos.

El almacenamiento está diseñado para la escala de un voluntariado. Guarda los metadatos y medios en una fila transaccional de PostgreSQL y entrega las imágenes en solicitudes separadas. Para una galería de gran volumen conviene migrar los medios a almacenamiento de objetos y separar las tablas.

## Validar

```sh
npm test
npm run test:browser
npm run build
```

Las pruebas de navegador usan Chromium en `/usr/bin/chromium`. Usa `CHROMIUM_PATH` si tu instalación está en otra ruta. Usan una base SQLite temporal en el puerto 3101 y no tocan el entorno de demostración habitual.

`src/` contiene navegación, experiencias, juegos y estilos. `server/` contiene la lógica compartida y el esquema. `netlify/functions/` contiene la función de producción. `public/assets/` contiene ilustraciones originales del entorno, tipografías con licencias OFL y las pistas originales. Los atuendos del perrito CENDII se prepararon a partir de las referencias compartidas. El registro del logo admite el archivo original.
