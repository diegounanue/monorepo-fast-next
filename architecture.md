Actúa como un Senior Staff Software Architect experto en Monorepos, Turborepo, Next.js y Node.js. 

Necesito que me diseñes la estructura de un Monorepo completo para una plataforma de MarTech/Adquisición, simulando el siguiente escenario de arquitectura:
- Un monorepo gestionado con Turborepo y pnpm workspaces.
- Dos aplicaciones de Next.js (App Router) actuando como Microfrontends:
  1. `apps/web`: El sitio público / landing pages optimizadas para SEO.
  2. `apps/checkout`: El flujo interactivo de formularios.
- Un servicio Backend for Frontend (BFF):
  3. `apps/bff`: Un servidor en Node.js con Fastify y TypeScript (sin ORM pesado, usando un enfoque de repositorio o query builder ligero).
- Un paquete compartido:
  4. `packages/ui`: Un paquete de componentes de interfaz reutilizables.

Requisitos de lo que necesito que me muestres:
1. La estructura de carpetas y archivos raíz del monorepo (incluyendo `turbo.json` y el `package.json` principal con workspaces).
2. Cómo se comunican las aplicaciones de Next.js con el BFF (ejemplo de un fetch tipado desde un Server Component de Next.js hacia el endpoint del BFF).
3. Cómo se estructuraría el `turbo.json` para que los comandos `dev` y `build` funcionen de manera óptima aprovechando el caché inteligente.

Dame ejemplos de código claros y concisos de los archivos clave para entender cómo conviven el BFF y los microfrontends dentro del mismo repositorio.

my-monorepo/
├── apps/
│   ├── web/               # Next.js (Website público - el microfrontend 1)
│   ├── checkout/          # Next.js (Flujo de declaración - el microfrontend 2)
│   └── bff/               # Node.js + Fastify (El Backend for Frontend)
├── packages/
│   ├── ui/                # Componentes compartidos (Design System)
│   ├── typescript-config/ # Configuración compartida de TS
│   └── eslint-config/     # Configuración compartida de linting
├── turbo.json             # La configuración de orquestación de Turbo
└── package.json           # Dependencias raíz y workspaces

BFF
Actúa como un Ingeniero de Software Senior especializado en Backend. Necesito que me generes la estructura base para un servicio BFF (Backend for Frontend) usando Node.js, Fastify y TypeScript.

Requisitos específicos:
1. No utilices ORMs pesados (como Prisma o TypeORM). Prefiero una estructura limpia usando un enfoque de repositorio o un query builder ligero (puedes usar Knex o SQL crudo simulado) para mantener la máxima velocidad de respuesta.
2. Configura un servidor Fastify con:
   - CORS habilitado para desarrollo.
   - Un plugin de manejo centralizado de errores y logging.
3. Crea un endpoint de ejemplo GET /api/user-profile que simule una llamada intermedia: recibe el token de autorización, hace una consulta simulada a un servicio core o base de datos, y devuelve un JSON optimizado para el frontend (con datos de usuario y estado fiscal).
4. Estructura el proyecto de manera modular (ej. rutas, servicios, repositorios).

Dame el código de los archivos principales (app.ts, server.ts, y una ruta de ejemplo con su servicio) y explica brevemente cómo estructurarlo.
El BFF se comunicara con dos microservicios

Frontend
Actúa como un Frontend Architect experto en Next.js (App Router), TypeScript y SEO técnico. Necesito que me generes un ejemplo de una aplicación de Next.js que funcionará como uno de los microfrontends públicos de una plataforma de impuestos (MarTech / adquisición).

Requisitos específicos:
1. Utiliza Next.js App Router (con Server Components por defecto y Client Components donde sea necesario).
2. Implementa una página de inicio (ej. la landing de impuestos) optimizada para SEO (con sus metadatos dinámicos, open graph y etiquetas semánticas).
3. Crea un componente que realice una petición del lado del servidor (SSR o ISR según convenga) hacia un BFF externo (la API de Node/Fastify que creamos antes) para traer información dinámica y pintarla en la página.
4. Diseña la estructura pensando en que este proyecto vivirá dentro de un Monorepo con Turborepo, importando componentes de UI desde un paquete compartido hipotético ("@repo/ui").

Dame el código de la página principal (page.tsx) y un componente de ejemplo que consuma la API, con buenas prácticas de manejo de errores y tipado estricto en TypeScript.