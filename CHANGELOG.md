# Changelog

Todos los cambios relevantes de **Pomodoro Tool** se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/), el proyecto sigue [Versionado Semántico](https://semver.org/lang/es/) y el desarrollo se gestiona mediante **Gitflow** (`feature/*` → `develop` → `release/*` → `main`).

---

## [1.0.0] - 2026-12-29

Primera versión estable lista para despliegue público (`release/1.0.0`).

### Agregado
- **Temporizador e interfaz base** (`feature/interfazInicialPomodoro`, PR #1):
  - Cronómetro circular con progreso visual SVG, avisos sonoros mediante Web Audio API y notificaciones del navegador.
  - Arquitectura modular por funcionalidades (`app`, `features`, `shared`) con persistencia local inmediata.
  - Protección de sesiones activas al cambiar entre modos para evitar reinicios accidentales, incluyendo diálogo de confirmación al iniciar un modo distinto.
  - Panel de **Tareas de la sesión** con creación, edición en línea, conteo de sesiones completadas/estimadas y meta diaria de pomodoros.
- **Música ambiental, notas y personalización avanzada** (`feature/musica-yauth`, PR #2):
  - Reproductor ambiental integrado con YouTube, playlist editable, adición de enlaces personalizados, reimportación de estaciones recomendadas y pausa automática opcional en descansos.
  - Panel de **Notas rápidas** persistente para apuntes durante la sesión.
  - **Modo concentración** con transiciones suaves que atenúa el fondo y oculta controles secundarios dejando únicamente el contador activo (y la extensión rápida de descanso).
  - Configuración detallada de duración en **Horas, Minutos y Segundos** tanto en **Estudio** como en **Descanso**, presets recomendados (`35/5`, `50/10`, `25/5`) y botón **`+5:00 mins`** en descansos.
  - Cajón de **Personalización de interfaz/tiempos** con fondos predeterminados locales, galería de fondos personalizados (por URL o carga de imagen local), selector de color principal y color de acento con contraste automático, bordes sólidos adaptativos y controles de opacidad/desenfoque.
- **Cuentas de usuario y sincronización en la nube** (`feature/Integracion-DB`, PR #4):
  - Registro, inicio y cierre de sesión reales integrados con Supabase Auth.
  - Sincronización reactiva *Local-First* que respalda y restaura configuración visual, tiempos, tareas, notas rápidas, playlists y fondos personalizados entre dispositivos sin perder soporte offline/invitado.
- **Apoyo al proyecto** (`feature/donativos`, PR #5):
  - Botón discreto **Apoyar el proyecto** integrado con el modal flotante oficial de PayPal Donate SDK y parametrizado mediante variable de entorno (`VITE_PAYPAL_HOSTED_BUTTON_ID`).

### Cambiado
- Unificación de los modos del temporizador en **Estudio** y **Descanso** con diseño de cápsula sin saltos de posición y actualización continua del estado y tiempo en la pestaña del navegador (`Pomodoro · MM:SS · Modo`).
- Diseño sin scroll global ajustado al viewport (`dvh`) con barras de desplazamiento internas redondeadas (`.custom-scroll`) en listas y paneles.

### Seguridad
- Aislamiento de variables sensibles, credenciales públicas de entorno y archivos auxiliares locales mediante `.gitignore` y plantilla `.env.example`.
