# Pomodoro Tool

Aplicación web minimalista e interactiva de productividad basada en la técnica Pomodoro, diseñada para estudiar o trabajar sin distracciones en una sola vista, con ambiente musical integrado, gestión de tareas, notas rápidas, personalización visual completa, diseño responsivo para Android y sincronización opcional en la nube.

🌐 **Probar aplicación en vivo:** [https://pomodoro-tool-3ju.pages.dev/](https://pomodoro-tool-3ju.pages.dev/)

---

## Características principales

- **Temporizador de Estudio y Descanso:**
  - Alternancia entre **Estudio** y **Descanso** sin reiniciar el contador activo en segundo plano (con alerta de confirmación antes de reemplazar una sesión en curso).
  - Edición precisa de duración en **Horas, Minutos y Segundos** (`HH:MM:SS`) desde el reloj, además de presets recomendados (**35/5**, **50/10** y **25/5**).
  - Botón rápido **`+5:00 mins`** durante los descansos para recuperar tiempo hasta el tope configurado.
  - Seguimiento en tiempo real desde el título de la pestaña del navegador, alertas sonoras y notificaciones del sistema.
- **Modo Concentración:**
  - Oculta suavemente todos los paneles y controles secundarios, atenúa el fondo y deja únicamente el contador central para eliminar distracciones visuales.
- **Tareas de la sesión y Notas rápidas:**
  - Creación, edición, marcado y seguimiento de sesiones estimadas vs. completadas por tarea.
  - Panel lateral de **Notas rápidas** (*Brain Dump*) que permanece visible mientras controlas el resto de la interfaz.
- **Reproductor ambiental con YouTube:**
  - Estaciones recomendadas integradas, soporte para agregar cualquier video o transmisión de YouTube mediante enlace, control de volumen y pausa automática opcional durante los descansos.
- **Personalización de interfaz:**
  - Galería de fondos predeterminados y carga de múltiples fondos personalizados (por URL o subiendo imágenes desde tu equipo).
  - Selector de **color principal** y **color de acento** con paletas recomendadas, selector libre de color y cálculo automático de contraste y bordes sólidos.
  - Ajustes de opacidad de tarjetas, desenfoque (*blur*) y oscurecimiento del fondo.
- **Sincronización en la nube (Local-First):**
  - Funciona de inmediato sin cuenta guardando todo en el navegador (`localStorage`), y permite iniciar sesión para respaldar y sincronizar apariencia, fondos, tareas, notas y playlists entre dispositivos.

---

## Tecnologías

- **Frontend:** React 18 + Vite 5
- **Estilos e iconografía:** Tailwind CSS 3 + Lucide React
- **Autenticación y sincronización en la nube:** Supabase (`@supabase/supabase-js`)
- **Integraciones:** YouTube IFrame Player API y PayPal Donate SDK

---

## Arquitectura del proyecto

El código fuente sigue una **arquitectura modular orientada a funcionalidades** (*Feature-Based Architecture*) con flujo de dependencias unidireccional (`app → features → shared`):

```text
src/
├── app/                # Composición raíz, proveedores globales, cabecera y pie
├── features/
│   ├── auth/           # Inicio de sesión, menú de cuenta y sincronización
│   ├── music/          # Reproductor ambiental de YouTube y gestión de playlist
│   ├── notes/          # Panel de notas rápidas de la sesión
│   ├── pomodoro/       # Temporizador, estadísticas diarias y alertas de ciclo
│   ├── tasks/          # Panel y lógica de tareas por sesión
│   └── theme/          # Personalización de colores, fondos y parámetros visuales
└── shared/             # Contextos base, hooks reutilizables y capa de almacenamiento
```

---

## Instalación y uso local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone https://github.com/F3rLo18/Pomodoro-Tool.git
   cd Pomodoro-Tool
   npm install
   ```

2. **Variables de entorno (opcionales para modo local):**
   La aplicación funciona localmente sin configuración adicional. Si deseas habilitar la sincronización en la nube y el botón de apoyo, copia `.env.example` a `.env` y completa tus claves públicas:
   ```bash
   cp .env.example .env
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

---

## Flujo de trabajo (Gitflow)

El repositorio se organiza siguiendo **Gitflow**:
- `main`: versión estable lista para producción.
- `develop`: rama de integración de nuevas funcionalidades.
- `feature/*`: desarrollo aislado de cada módulo o mejora.
- `release/*`: preparación de versiones, documentación y ajustes previos al pase a `main`.

Consulta el historial detallado de versiones en [CHANGELOG.md](./CHANGELOG.md).

---

## Licencia

Distribuido bajo la licencia **MIT**. Consulta el archivo [LICENSE](./LICENSE) para más información.
