<div align="center">

# My Goals

**Aplicación web de gestión financiera personal, ahorro por objetivos y seguimiento de movimientos.**

[![Estado](https://img.shields.io/badge/Estado-En_Producci%C3%B3n-10B981?style=for-the-badge)](https://proyecto-control-definanzas-y-metas.vercel.app)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![Web Components](https://img.shields.io/badge/Web_Components-Nativos-29ABE2?style=for-the-badge&logo=webcomponentsdotorg&logoColor=white)](https://developer.mozilla.org/es/docs/Web/API/Web_components)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[Ver Aplicación en Vivo](https://proyecto-control-definanzas-y-metas.vercel.app) · [Reportar un Problema](https://github.com/SrMiguel-1/Proyecto-ControlDefinanzasYMetas/issues)

</div>

---

## Descripción General

**My Goals** es una plataforma web interactiva diseñada para planificar metas de ahorro personalizadas, realizar abonos progresivos, visualizar movimientos financieros y fomentar hábitos de control económico.

El proyecto combina una arquitectura frontend modular basada en **Vanilla JavaScript (ES6+)** y **Web Components nativos** con un backend en la nube respaldado por **Supabase**, garantizando autenticación real de usuarios y aislamiento estricto de datos mediante políticas de seguridad a nivel de fila (*Row Level Security*).

---

## Funcionalidades Principales

| Módulo | Descripción Técnica |
| :--- | :--- |
| **Autenticación en la Nube** | Registro e inicio de sesión mediante correo y contraseña gestionados con `Supabase Auth`, incluyendo cierre de sesión y limpieza segura de estado local. |
| **Metas Privadas por Usuario** | Operaciones CRUD completas sobre la tabla `goals` en PostgreSQL, protegidas mediante políticas RLS (`auth.uid() = user_id`) para que cada usuario acceda únicamente a sus propios registros. |
| **Gestión y Progreso de Ahorro** | Creación de metas con categoría, monto objetivo en COP, frecuencia de aporte y hora de recordatorio, con cálculo dinámico de porcentaje completado y abonos rápidos. |
| **Celebración Visual y Validación** | Efecto de confeti al alcanzar el 100 % de una meta (`confetti.js`) y filtro de moderación de texto (`profanityFilter.js`) en los formularios de entrada. |
| **Simulador Bancario Local** | Panel de saldo consolidado e historial de movimientos financieros persistidos localmente (`bankService.js`). |
| **Temas Personalizables** | Soporte para modo claro y oscuro con múltiples paletas de color de acento configurables en tiempo real mediante variables CSS (`themes.css`). |

---

## Arquitectura y Stack Tecnológico

* **Frontend:** HTML5 semántico, CSS3 modular (`Custom Properties`, `Grid`, `Flexbox`, `@keyframes`) y JavaScript ES6+ puro.
* **Componentes:** Custom Elements nativos (`HTMLElement`) encapsulados para barra de navegación, tarjetas de metas y ventanas modales.
* **Backend as a Service (BaaS):** Supabase (`@supabase/supabase-js`) para autenticación y base de datos relacional PostgreSQL.
* **Empaquetado y Despliegue:** Vite para compilación de módulos e integración continua (CI/CD) en Vercel desde GitHub.

---

## Estructura del Proyecto

```text
Proyecto-ControlDefinanzasYMetas/
├── public/
│   ├── favicon.svg              # Icono principal de la aplicación
│   └── icons.svg                # Sprite de iconos vectoriales
├── src/
│   ├── components/
│   │   ├── AppNavbar.js         # Barra de navegación y selector de vistas
│   │   ├── GoalCard.js          # Tarjeta interactiva de progreso por meta
│   │   └── GoalModal.js         # Modal de creación y configuración de metas
│   ├── services/
│   │   ├── bankService.js       # Lógica de saldo y movimientos simulados
│   │   └── storageService.js    # Cliente Supabase, Auth y CRUD de metas
│   ├── styles/
│   │   ├── animations.css       # Transiciones y animaciones de interfaz
│   │   ├── main.css             # Estilos base, layout y diseño responsivo
│   │   └── themes.css           # Variables de color para temas claro/oscuro
│   ├── utils/
│   │   ├── confetti.js          # Animación de celebración al completar metas
│   │   └── profanityFilter.js   # Filtro de validación de lenguaje en inputs
│   └── main.js                  # Punto de entrada y orquestación del DOM
├── .env.example                 # Plantilla de variables de entorno requeridas
├── .gitignore                   # Exclusión de dependencias y archivos sensibles
├── index.html                   # Documento HTML principal
├── package.json                 # Dependencias y scripts de Vite
└── README.md                    # Documentación del proyecto
```

---

## Instalación y Ejecución Local

### 1. Clonar el repositorio

```bash
git clone [https://github.com/SrMiguel-1/Proyecto-ControlDefinanzasYMetas.git](https://github.com/SrMiguel-1/Proyecto-ControlDefinanzasYMetas.git)
cd Proyecto-ControlDefinanzasYMetas
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example` y añade las credenciales públicas de tu proyecto en Supabase:

```env
VITE_SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon_de_supabase
```

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación quedará disponible localmente en `http://localhost:5173`.

---

## Configuración de Base de Datos (Supabase)

Para replicar el entorno en la nube, crea la tabla `goals` en el editor SQL de Supabase con seguridad RLS habilitada:

```sql
create table public.goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  category text not null,
  target numeric not null,
  saved numeric default 0 not null,
  frequency text not null,
  "reminderTime" text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.goals enable row level security;

create policy "Usuarios gestionan sus propias metas"
  on public.goals
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

---

## Desarrollado por

**G-3**

* Repositorio: [Proyecto-ControlDefinanzasYMetas](https://github.com/SrMiguel-1/Proyecto-ControlDefinanzasYMetas)
* Producción: [proyecto-control-definanzas-y-metas.vercel.app](https://proyecto-control-definanzas-y-metas.vercel.app)