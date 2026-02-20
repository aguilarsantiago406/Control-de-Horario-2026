# ⏱️ RPSoft Control Horario MVP

<div align="center">

![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-2.39-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**Sistema corporativo de registro y control de jornadas laborales en tiempo real.**
Desarrollado en dos sprints consecutivos bajo metodología Scrum, integrando
Supabase MCP como parte del flujo de desarrollo.

[🚀 Demo en vivo](#) · [📋 Tablero Scrum](#) · [🐛 Reportar un bug](#)

</div>

---

## 📑 Tabla de Contenidos

1. [Descripción y Flujo de Usuario](#-descripción-y-flujo-de-usuario)
2. [Arquitectura y Stack Tecnológico](#-arquitectura-y-stack-tecnológico)
3. [Estructura de Archivos](#-estructura-de-archivos)
4. [Configuración de Agentes — MCP y Skills](#-configuración-de-agentes--mcp-y-skills)
5. [Guía de Instalación Local](#-guía-de-instalación-local)
6. [Variables de Entorno](#-variables-de-entorno)
7. [Esquema de Base de Datos](#-esquema-de-base-de-datos)
8. [Metodología Scrum y Aprendizajes](#-metodología-scrum-y-aprendizajes)
9. [Equipo](#-equipo)

---

## 📌 Descripción y Flujo de Usuario

### ¿Qué es RPSoft Control Horario?

RPSoft Control Horario es una aplicación web MVP diseñada para digitalizar
el registro de presencia y jornadas laborales del personal de RPSoft.
Elimina el uso de planillas manuales y hojas de cálculo, reemplazándolas
por un sistema en tiempo real con persistencia en la nube, acceso desde
cualquier dispositivo y trazabilidad completa de horas trabajadas y pausas.

### 🎯 Problema que resuelve

| Antes (proceso manual) | Después (RPSoft Control Horario) |
|---|---|
| Registro en planillas Excel | Registro con un clic desde el navegador |
| Sin control de pausas | Pausas múltiples con motivo y duración |
| Datos dispersos y sin respaldo | Centralizado en Supabase con RLS |
| Sin historial trazable | Historial paginado y expandible por jornada |
| Cálculo manual de horas | Cronómetro en vivo + cálculo automático |

### 🔄 Flujo de Usuario

```

┌─────────────┐
│  REGISTRO   │  El usuario crea su cuenta con nombre, email y contraseña.
│  / LOGIN    │  Supabase Auth gestiona tokens JWT y sesiones persistentes.
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  DASHBOARD  │  El usuario ve su estado actual, el cronómetro en tiempo
│  (sin       │  real y el historial de jornadas previas.
│  jornada)   │
└──────┬──────┘
       │  [Clic en "Iniciar Jornada"]
       ▼
┌─────────────┐
│  JORNADA    │  Se crea un registro en la tabla `jornadas` con estado
│  ACTIVA ✅  │  "activa". El cronómetro comienza a contar.
└──────┬──────┘
       │  [Clic en "Pausar"]
       ▼
┌─────────────┐
│  JORNADA    │  Se crea un registro en `pausas`. El estado de la jornada
│  PAUSADA ⏸ │  cambia a "pausada". El cronómetro se detiene.
└──────┬──────┘
       │  [Clic en "Reanudar"]
       ▼
┌─────────────┐
│  JORNADA    │  Se cierra el registro de pausa con `hora_fin_pausa` y
│  ACTIVA ✅  │  `duracion_minutos`. El cronómetro reanuda.
└──────┬──────┘
       │  [Clic en "Finalizar Jornada"]
       ▼
┌─────────────┐
│  JORNADA    │  Se registra `hora_fin` y se calcula `duracion_minutos`
│ FINALIZADA  │  efectivos (total − tiempo en pausas). El historial
│     🏁      │  se actualiza automáticamente.
└─────────────┘

```

---

## 🏗️ Arquitectura y Stack Tecnológico

RPSoft Control Horario sigue una arquitectura **JAMstack** con separación
total entre el cliente y el backend gestionado como servicio (BaaS).

```

┌─────────────────────────────────────────────────────────────┐
│                     CLIENTE (Browser)                       │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              React 18 + TypeScript 5                │   │
│  │                                                     │   │
│  │  ┌───────────────┐   ┌───────────────────────────┐  │   │
│  │  │ React Router  │   │    React Context API      │  │   │
│  │  │ (Navegación)  │   │  (Estado global de Auth)  │  │   │
│  │  └───────────────┘   └───────────────────────────┘  │   │
│  │                                                     │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │         Tailwind CSS (Sistema de UI)        │    │   │
│  │  │   Paleta corporativa RPSoft (rpsoft-*)      │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  └──────────────────────────┬──────────────────────────┘   │
│                             │ @supabase/supabase-js         │
└─────────────────────────────┼───────────────────────────────┘
                              │ HTTPS / REST / WebSocket
┌─────────────────────────────┼───────────────────────────────┐
│                    SUPABASE (BaaS)          │               │
│                             │               │               │
│  ┌──────────────────┐  ┌────▼──────────┐   │               │
│  │   Supabase Auth  │  │  PostgreSQL   │   │               │
│  │                  │  │               │   │               │
│  │ • JWT Tokens     │  │ • jornadas    │   │               │
│  │ • Sesiones       │  │ • pausas      │   │               │
│  │ • Email confirm  │  │ • RLS activo  │   │               │
│  └──────────────────┘  └───────────────┘   │               │
└─────────────────────────────────────────────────────────────┘

```

### 📦 Stack detallado

| Capa | Tecnología | Versión | Responsabilidad |
|---|---|---|---|
| UI Framework | React | 18.2 | Componentes reactivos y estado local |
| Lenguaje | TypeScript | 5.2 | Tipado estático, interfaces de BD |
| Estilos | Tailwind CSS | 3.4 | Diseño corporativo RPSoft |
| Bundler | Vite | 5.0 | Dev server, HMR, build optimizado |
| Routing | React Router DOM | 6.21 | Navegación SPA |
| Auth + DB | Supabase | 2.39 | BaaS completo con RLS |
| Toasts | react-hot-toast | 2.4 | Notificaciones de usuario |
| Fechas | date-fns | 3.0 | Formateo y cálculo de tiempos |

---

## 📁 Estructura de Archivos

```

rpsoft-control-horario/
│
├── 📄 index.html                  # Entry point HTML — monta el div#root
├── 📄 package.json                # Dependencias y scripts npm
├── 📄 vite.config.ts              # Config de Vite: alias @/ → src/
├── 📄 tailwind.config.js          # Paleta rpsoft-*, animaciones custom
├── 📄 tsconfig.json               # TypeScript strict mode + paths
├── 📄 postcss.config.js           # Pipeline CSS para Tailwind
├── 📄 .env.example                # Plantilla de variables de entorno
├── 📄 .gitignore                  # Excluye .env, node_modules, dist/
│
├── 📁 public/
│   └── favicon.svg                # Ícono de la aplicación
│
├── 📁 src/
│   │
│   ├── 📄 main.tsx                # Punto de entrada: ReactDOM.createRoot()
│   ├── 📄 App.tsx                 # Router principal + AuthProvider + Toaster
│   ├── 📄 index.css               # Directivas @tailwind + overrides globales
│   ├── 📄 vite-env.d.ts           # Tipos de import.meta.env para TypeScript
│   │
│   ├── 📁 types/
│   │   └── index.ts               # Interfaces globales:
│   │                              #   • AppUser       → usuario autenticado
│   │                              #   • Jornada       → mapea tabla jornadas
│   │                              #   • Pausa         → mapea tabla pausas
│   │                              #   • EstadoJornada → union type de estados
│   │                              #   • ServiceResponse<T> → wrapper de errores
│   │
│   ├── 📁 services/
│   │   ├── supabaseClient.ts      # Singleton createClient() con validación .env
│   │   ├── authService.ts         # signUp / signIn / signOut / getCurrentUser
│   │   └── jornadaService.ts      # CRUD completo:
│   │                              #   • iniciarJornada()
│   │                              #   • finalizarJornada() — calcula duración
│   │                              #   • obtenerJornadaActiva()
│   │                              #   • obtenerHistorialJornadas() — paginado
│   │                              #   • iniciarPausa()
│   │                              #   • finalizarPausa() — calcula min pausa
│   │                              #   • obtenerPausasDeJornada()
│   │                              #   • calcularMinutosTotalesPausas()
│   │
│   ├── 📁 context/
│   │   └── AuthContext.tsx        # React Context de autenticación global:
│   │                              #   • AuthProvider → envuelve toda la app
│   │                              #   • useAuth()    → hook de consumo
│   │                              #   • onAuthStateChange listener de Supabase
│   │
│   ├── 📁 pages/
│   │   ├── Login.tsx              # Página pública: tabs Login/Signup
│   │   │                          #   validación de formulario, toasts
│   │   └── Dashboard.tsx          # Página privada: cronómetro en vivo,
│   │                              #   botones de acción, modal de pausa,
│   │                              #   StatCards de resumen, HistoryList
│   │
│   └── 📁 components/
│       ├── PrivateRoute.tsx       # HOC que protege rutas privadas
│       │                          #   redirige a /login si no hay sesión
│       ├── Navbar.tsx             # Header sticky: logo, avatar, logout
│       ├── HistoryList.tsx        # Lista paginada de jornadas con
│       │                          #   expansión de pausas por fila
│       │
│       └── 📁 ui/                 # Sistema de diseño RPSoft
│           ├── Button.tsx         # 5 variantes, 3 tamaños, spinner interno
│           ├── Card.tsx           # Card estándar + StatCard de métricas
│           ├── Input.tsx          # Input con label, error, hint, icono
│           ├── Badge.tsx          # Estado de jornada con punto animado
│           └── LoadingSpinner.tsx # Spinner accesible, 3 tamaños, fullPage
│
├── 📁 .agent/
│   └── 📁 skills/
│       ├── 📁 rpsoft-ui/
│       │   └── skill.md           # Reglas de UI para el agente IA:
│       │                          #   layout, paleta, naming, a11y, Tailwind
│       └── 📁 rpsoft-supabase/
│           └── skill.md           # Reglas de BD para el agente IA:
│                                  #   snake_case, RLS, patrones de query
│
├── 📁 docs/
│   ├── db-standards.md            # SQL completo, índices, políticas RLS
│   └── debug-log.md               # Registro de bugs y resoluciones
│
└── 📁 evidence/                   # Capturas de pantalla de la entrega

```

---

## 🤖 Configuración de Agentes — MCP y Skills

### ¿Qué es el Supabase MCP?

El servidor **Supabase MCP** expone la base de datos del proyecto como un
conjunto de herramientas que el agente puede invocar en lenguaje natural:
ejecutar queries, crear tablas, revisar políticas RLS, etc.

Esto permite que durante el desarrollo, el agente pueda actuar como un
**DBA asistente** sin salir del IDE.

### 🗂️ Carpeta `.agent/skills/`

Las **skills** son archivos Markdown que entrenan al agente con las
convenciones específicas del proyecto RPSoft. Antes de escribir código,
el agente lee estos archivos y aplica las reglas definidas.

```

.agent/
└── skills/
    ├── rpsoft-ui/
    │   └── skill.md     ← Reglas de frontend:
    │                       layout del dashboard, paleta rpsoft-*,
    │                       PascalCase, accesibilidad aria-*, Tailwind
    │
    └── rpsoft-supabase/
        └── skill.md     ← Reglas de base de datos:
                            snake_case, columnas obligatorias,
                            patrones RLS, tipos Supabase → TypeScript

```

### 🛠️ Herramientas disponibles en el agente

| Herramienta MCP | Descripción |
|---|---|
| `supabase_query` | Ejecutar queries SQL arbitrarias |
| `supabase_list_tables` | Listar tablas del schema público |
| `supabase_get_schema` | Obtener estructura de una tabla |
| `supabase_insert` | Insertar registros |
| `supabase_update` | Actualizar registros |
| `supabase_run_migration` | Ejecutar una migración SQL |

---

## 🚀 Guía de Instalación Local

### Prerrequisitos

Asegúrate de tener instalado:

- **Node.js** `>= 18.0` — [descargar](https://nodejs.org)
- **npm** `>= 9.0` (viene con Node.js)
- Una cuenta en **Supabase** — [registrarse gratis](https://supabase.com)

Verifica tu versión con:

```bash
node --version   # debe mostrar v18.x.x o superior
npm --version    # debe mostrar 9.x.x o superior
```

### Paso 1 — Clonar el repositorio

```bash
git clone https://github.com/rpsoft/control-horario-mvp.git
cd control-horario-mvp
```

### Paso 2 — Instalar dependencias

```bash
npm install
```

Esto instalará todas las dependencias definidas en `package.json`,
incluyendo React, Supabase, Tailwind, Vite y demás.

### Paso 3 — Crear el proyecto en Supabase

1. Entra a [app.supabase.com](https://app.supabase.com) y crea un nuevo proyecto.
2. Espera a que el proyecto termine de aprovisionar.
3. Ve al **SQL Editor** de tu proyecto y ejecuta el SQL completo
   que encontrarás en [`/docs/db-standards.md`](./docs/db-standards.md).
   Esto creará las tablas `jornadas` y `pausas` con sus índices y políticas RLS.

### Paso 4 — Configurar variables de entorno

Copia la plantilla de variables de entorno:

```bash
cp .env.example .env
```

Abre el archivo `.env` y rellena tus credenciales:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**¿Dónde encuentro estos valores?**

```
Supabase Dashboard
  └── Tu proyecto
        └── Settings (ícono ⚙️)
              └── API
                    ├── Project URL      → VITE_SUPABASE_URL
                    └── anon (public)    → VITE_SUPABASE_ANON_KEY
```

### Paso 5 — Levantar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en:

```
http://localhost:3000
```

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con HMR |
| `npm run build` | Compila TypeScript y genera el bundle de producción |
| `npm run preview` | Previsualiza el bundle de producción localmente |
| `npm run lint` | Ejecuta ESLint en todos los archivos `.ts` y `.tsx` |
| `npm run type-check` | Verifica tipos TypeScript sin compilar |

---

## 🔐 Variables de Entorno

| Variable | Requerida | Descripción |
|---|---|---|
| `VITE_SUPABASE_URL` | ✅ Sí | URL única de tu proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | ✅ Sí | Clave pública anónima (segura para el frontend) |

> 💡 **Nota de seguridad**: El prefijo `VITE_` es obligatorio para que
> Vite exponga la variable al código del cliente. Variables sin este
> prefijo son accesibles únicamente en el proceso de Node.js del bundler.
> La `anon key` es segura para exponer en el frontend porque Supabase
> la valida junto con las políticas **RLS** de cada tabla.

---

## 🗄️ Esquema de Base de Datos

El sistema usa dos tablas principales con **Row Level Security (RLS)**
activado, garantizando que cada usuario solo accede a sus propios datos.

### Tabla `jornadas`

```sql
CREATE TABLE public.jornadas (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fecha            DATE        NOT NULL,
  hora_inicio      TIMESTAMPTZ NOT NULL,
  hora_fin         TIMESTAMPTZ,
  estado           TEXT        NOT NULL DEFAULT 'activa',
  duracion_minutos INTEGER,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Tabla `pausas`

```sql
CREATE TABLE public.pausas (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  jornada_id        UUID        NOT NULL REFERENCES public.jornadas(id) ON DELETE CASCADE,
  user_id           UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hora_inicio_pausa TIMESTAMPTZ NOT NULL,
  hora_fin_pausa    TIMESTAMPTZ,
  motivo            TEXT,
  duracion_minutos  INTEGER,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Políticas RLS (resumen)

```sql
-- Cada usuario lee, inserta y actualiza solo sus propios registros
ALTER TABLE public.jornadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pausas   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "jornadas_own" ON public.jornadas
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pausas_own" ON public.pausas
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
```

> 📄 El SQL completo con índices, triggers y políticas separadas
> por operación está en [`/docs/db-standards.md`](./docs/db-standards.md).

---

## 📋 Metodología Scrum y Aprendizajes

### 🗓️ Sprints del proyecto

| Sprint | Objetivo | Duración | Estado |
|---|---|---|---|
| Sprint 0 | MVP funcional: Auth + Control de Jornada + Historial | _[x días]_ | ✅ Completado |
| Sprint 1 | Skills de agente + Refactorización UI corporativa | _[x días]_ | ✅ Completado |

### 👥 Equipo y roles

| Nombre | Rol Scrum | Responsabilidades |
|---|---|---|
| _[Nombre]_ | Product Owner | Definición de backlog, criterios de aceptación |
| _[Nombre]_ | Scrum Master | Facilitación de ceremonias, gestión de impedimentos |
| _[Nombre]_ | Developer | Frontend React + TypeScript |
| _[Nombre]_ | Developer | Integración Supabase + Servicios |

### 📌 Backlog — Historias de Usuario completadas

```
✅ US-01: Como empleado, quiero registrarme con mi email corporativo
          para acceder al sistema de forma segura.
          Criterio: Signup con confirmación + Login con JWT persistente.

✅ US-02: Como empleado, quiero iniciar mi jornada laboral con un clic
          para registrar mi hora de entrada automáticamente.
          Criterio: Registro en BD + cronómetro en tiempo real.

✅ US-03: Como empleado, quiero pausar y reanudar mi jornada con motivo
          para registrar correctamente mis descansos.
          Criterio: Múltiples pausas por jornada + cálculo de duración.

✅ US-04: Como empleado, quiero finalizar mi jornada y ver el resumen
          para conocer mis horas efectivas del día.
          Criterio: hora_fin + duracion_minutos calculados y persistidos.

✅ US-05: Como empleado, quiero ver el historial de mis jornadas previas
          para llevar un control de mi asistencia.
          Criterio: Lista paginada con detalle de pausas por jornada.
```

### 🔀 Pull Requests realizados

| PR | Título | Autor | Revisor | Estado |
|---|---|---|---|---|
| #1 | _[ej: feat: inicialización del proyecto con Vite + Supabase]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |
| #2 | _[ej: feat: autenticación completa con Supabase Auth]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |
| #3 | _[ej: feat: control de jornada y pausas múltiples]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |
| #4 | _[ej: feat: historial paginado con expansión de pausas]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |
| #5 | _[ej: feat: skills de agente rpsoft-ui y rpsoft-supabase]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |
| #6 | _[ej: refactor: UI corporativa RPSoft con Tailwind]_ | _[nombre]_ | _[nombre]_ | ✅ Merged |

### 🐛 Bugs documentados y resueltos

> Ver el registro completo en [`/docs/debug-log.md`](./docs/debug-log.md)

| Bug | Descripción | Causa | Resolución |
|---|---|---|---|
| #001 | Cronómetro se reiniciaba al reanudar jornada | Race condition en `useEffect` | Separar carga inicial del estado de cronómetro |
| #002 | Botón "Pausar" invisible en mobile | Z-index roto por `transform` CSS en Card padre | Mover modal fuera del árbol de Cards |
| #003 | Error TS en `import.meta.env` | Faltaba `vite-env.d.ts` con tipos de `ImportMeta` | Crear archivo de declaración de tipos de Vite |

### 🤖 Aprendizajes — Integración de Agentes de IA

Esta sección documenta cómo el equipo integró agentes de IA en el
flujo de desarrollo y qué aprendió del proceso.

#### ¿Cómo usamos el agente durante el Sprint?

```
_[Completar con la experiencia real del equipo. Ejemplo:]_

Durante el Sprint 0, utilizamos Claude como asistente de arquitectura
para definir la estructura de carpetas y las interfaces TypeScript.
El agente leyó el skill rpsoft-supabase/skill.md antes de generar
el esquema SQL, lo que garantizó que todas las tablas siguieran
las convenciones de snake_case y tuvieran RLS activado desde el inicio.
```

#### ¿Qué funcionó bien?

```
_[Completar con observaciones del equipo. Ejemplo:]_

• El agente generó las políticas RLS correctamente al tener contexto
  del skill de Supabase.
• La generación de componentes TypeScript fue más precisa cuando
  se le proporcionaron las interfaces de src/types/index.ts como contexto.
• El debug-log.md sirvió como memoria compartida para el equipo
  y para el agente en sesiones posteriores.
```

#### ¿Qué mejoraríamos?

```
_[Completar con lecciones aprendidas. Ejemplo:]_

• Definir los tipos de TypeScript ANTES de generar los servicios
  evita la mayoría de los errores de inferencia del cliente Supabase.
• El agente tiende a usar librerías que pueden no estar instaladas;
  siempre verificar package.json antes de aceptar código generado.
• Separar los prompts por capa (tipos → servicios → contexto →
  componentes) da resultados más consistentes que prompts generales.
```

#### Configuración MCP utilizada

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest"],
      "env": {
        "SUPABASE_URL": "[configurado localmente]",
        "SUPABASE_SERVICE_ROLE_KEY": "[configurado localmente]"
      }
    }
  }
}
```

### 📊 Retrospectiva del Sprint

| Categoría | Observación |
|---|---|
| ✅ Lo que salió bien | _[completar]_ |
| 🔧 Lo que mejoraríamos | _[completar]_ |
| 💡 Lo que aprendimos | _[completar]_ |
| 🚀 Próximos pasos | _[completar]_ |

---

## 👥 Equipo

Desarrollado por el equipo de ingeniería de **RPSoft** como parte
del programa de digitalización interna — Cohorte 2024.

| Integrante | GitHub | Rol |
|---|---|---|
| _[Nombre completo]_ | [@usuario](#) | _[Rol]_ |
| _[Nombre completo]_ | [@usuario](#) | _[Rol]_ |

---

<div align="center">

**RPSoft Engineering** · Control Horario MVP v1.0

_Construido con ❤️ usando React, TypeScript, Tailwind CSS y Supabase_

© 2026 RPSoft · Todos los derechos reservados

</div>
```