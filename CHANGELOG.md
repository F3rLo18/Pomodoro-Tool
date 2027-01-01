# Changelog

Todos los cambios relevantes de **Pomodoro Tool** se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/), el proyecto sigue [Versionado Semántico](https://semver.org/lang/es/) y el desarrollo se gestiona mediante **Gitflow** (`feature/*` → `develop` → `release/*` → `main`).

---

## [1.3.0] - 2027-01-01

Versión centrada en la experiencia de bienvenida con un tour guiado interactivo para nuevos usuarios (`release/1.3.0`, PR #14).

### Agregado
- **Tour guiado interactivo de primer acceso** (`feature/userTour`, PR #14):
  - Nuevo módulo independiente `src/features/onboarding/` con recorrido **Spotlight** animado de 7 pasos que ilumina en vivo cada sección principal de la interfaz (Cronómetro, Tareas de la sesión, Notas rápidas, Música ambiental, Personalización + Modo concentración y Sincronización en la nube).
  - Detección automática de primer acceso por navegador/dispositivo en `localStorage` sin requerir cuenta ni modificar esquemas de base de datos.
  - Nuevo botón discreto **`Guía de uso`** en la esquina superior izquierda (debajo de `Pomodoro Tool` y oculto en *Modo concentración*) para consultar el recorrido en cualquier momento.
  - Adaptación completa tanto para escritorio como para pantallas móviles Android, con resolución automática del elemento visible por *breakpoint*, desplazamiento suave hacia cada objetivo, tarjeta explicativa acotada al viewport y navegación por botones o teclado (`←`, `→` y `Escape`).

---

## [1.2.0] - 2027-01-01

Versión enfocada en posicionamiento en buscadores (SEO), previsualizaciones enriquecidas al compartir enlaces e indexación en Google Search Console (`release/1.2.0`, PR #11).

### Agregado
- **Optimización SEO técnica y descubrimiento web** (`feature/mejoras-seo`, PR #11):
  - Metadatos completos en `index.html` (`description`, `robots`, URL `canonical`, `theme-color`, `color-scheme`, `preconnect` para fuentes y bloque semántico `<noscript>` para rastreadores sin JavaScript).
  - Datos estructurados **JSON-LD (`Schema.org` — `WebApplication`)** describiendo formalmente la aplicación y sus funcionalidades en español.
  - Tarjetas sociales **Open Graph (`og:*`)** y **Twitter/X Cards** acompañadas de imagen de vista previa dedicada en `1200×630` (`public/og-image.png`).
  - Archivos `public/robots.txt`, `public/sitemap.xml` y manifiesto web `public/site.webmanifest`.
  - Etiqueta de verificación de propiedad para indexación en **Google Search Console**.

### Cambiado
- Mejoras de accesibilidad semántica (`aria-label` en navegación de modos) y carga diferida (`loading="lazy"`) en miniaturas de fondos dentro del panel de personalización.

---

## [1.1.0] - 2026-12-30

Versión centrada en responsividad completa y experiencia móvil nativa para pantallas Android (`release/1.1.0`, PR #8), preservando intacta la vista de escritorio.

### Agregado
- **Visualización y experiencia móvil para Android:**
  - Flujo vertical adaptativo sin desbordamiento horizontal (`overflow-x-hidden`) con soporte para áreas seguras del dispositivo (`viewport-fit=cover` y `env(safe-area-inset-bottom)`).
  - Cabecera móvil compacta con acciones rápidas solo-ícono (*Personalizar* y *Modo concentración*), menú de cuenta acotado al ancho de pantalla y contador diario de pomodoros centrado.
  - Barra de acciones rápidas bajo los controles del reloj en móvil agrupando **Editar duración** y **Notas rápidas** lado a lado.
  - Variante móvil flotante centrada para **Notas rápidas** compartiendo estado en tiempo real con escritorio y sincronización en la nube.
  - Conversión del panel **Personalizar espacio** en un *Bottom Sheet* deslizable desde abajo en pantallas móviles con indicador superior (*handle*) y selectores de color adaptados al tacto.
  - Barra inferior fija de una sola fila para el reproductor musical en móvil (manteniendo una única instancia activa de YouTube sin cortes al redimensionar) y submenú **Playlist** desplegable a ancho completo sobre el reproductor.

### Cambiado
- Ajuste responsivo del diámetro del cronómetro y del subcírculo **`+5:00 mins`** en descansos para caber con holgura en pantallas estrechas desde `360px` sin provocar scroll lateral.
- Etiqueta explícita **"Salir del modo concentración"** unificada tanto en móvil como en escritorio para mejorar la claridad al volver a la vista completa.

### Eliminado
- Limpieza de archivo de configuración huérfano (`eslint.config.js`) de la raíz del repositorio y refuerzo preventivo de exclusiones locales en `.gitignore`.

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
