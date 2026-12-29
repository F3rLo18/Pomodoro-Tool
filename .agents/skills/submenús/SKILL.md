---
name: submenús
description: >-
  Skill padre con las reglas base obligatorias para cualquier submenú, popover
  o panel desplegable (de configuración, de listado, selectores flotantes, etc.)
  en React + Tailwind dentro de Pomodoro Tool. Activar siempre que se cree o
  modifique cualquier submenú.
---

# Reglas Base para Submenús (Skill Padre)

Esta skill establece el comportamiento y diseño base que **todo submenú o popover** del proyecto debe cumplir, sin importar si es un submenú de configuración, selector flotante o submenú de listado (que extiende esta skill mediante `submenú-listado`).

---

## 1. Despliegue y cierre con animación suave (`0.3s`)

Todo submenú debe abrirse y cerrarse con una transición fluida y rápida, nunca apareciendo o desapareciendo de golpe.

- **Mantener montado el panel** en el DOM (evitar `{open && ...}`) para que la animación funcione tanto al abrir como al cerrar.
- Aplicar `transition-all duration-300 ease-out` combinando opacidad, escala (`scale-95` → `scale-100`) y desplazamiento ligero (`translate-y-2` → `translate-y-0`).
- Desactivar foco e interacción al cerrarse: `aria-hidden={!open}`, `pointer-events-none` y `tabIndex={open ? 0 : -1}` en controles internos.
- Si el submenú se abre desde un botón disparador, animar también el botón (`transition-all duration-300 ease-out`).

### Patrón JSX

```jsx
<div
  ref={menuRef}
  aria-hidden={!open}
  className={`glass transition-all duration-300 ease-out ${
    open
      ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
      : 'pointer-events-none translate-y-2 scale-95 opacity-0'
  }`}
>
  {/* Contenido */}
</div>
```

---

## 2. Cierre obligatorio por las 3 vías

Todo submenú debe poder cerrarse simultáneamente de las 3 maneras:

1. **Botón `X`** visible en la cabecera del submenú.
2. **Tecla `Escape`** (usando `useEscape` o un listener `keydown` en fase de captura con `e.stopPropagation()` cuando el submenú convive con otro modal o drawer).
3. **Clic fuera del submenú** mediante `pointerdown` en `document`, ignorando únicamente los clics dentro del propio submenú (`menuRef`) y de su botón disparador (`triggerRef`).

### Patrón React

```jsx
useEffect(() => {
  if (!open) return undefined;
  const onPointerDown = (e) => {
    if (menuRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
    onClose();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    }
  };
  document.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown, true);
  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('keydown', onKeyDown, true);
  };
}, [open, onClose]);
```

---

## 3. Scroll vertical personalizado (cuando el submenú tiene scroll)

Si un submenú puede superar su altura máxima (`max-h-[...]`) y requiere scroll vertical, **nunca** debe usar el scrollbar cuadrado por defecto ni solaparse con los bordes redondeados o elementos internos.

- **Doble contenedor:** contenedor exterior con `overflow-hidden rounded-2xl` y contenedor interior con `.custom-scroll overflow-y-auto p-3.5 pr-2`.
- **Canal reservado:** usar `scrollbar-gutter: stable` para evitar saltos de ancho.

### Patrón CSS (`src/index.css`)

```css
.custom-scroll {
  scrollbar-width: thin;
  scrollbar-color: var(--primary-border) transparent;
  scrollbar-gutter: stable;
}
.custom-scroll::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
.custom-scroll::-webkit-scrollbar-track {
  background: transparent;
  margin: 8px 0;
}
.custom-scroll::-webkit-scrollbar-thumb {
  background-color: var(--primary-border);
  border-radius: 9999px;
  border: 2px solid transparent;
  background-clip: content-box;
}
.custom-scroll::-webkit-scrollbar-thumb:hover {
  background-color: var(--accent-color);
}
```

---

## 4. Sin oscurecimiento de fondo por defecto

- **Mantener la interfaz visible:** los submenús **no deben agregar un fondo oscurecido ni difuminado** (backdrop) detrás de sí por defecto. El usuario debe poder ver la interfaz en vivo mientras interactúa con el submenú (especialmente en paneles de personalización o configuración).
- Para cerrar al hacer clic fuera sin usar backdrop, emplear siempre un listener `pointerdown` en `document` (ignorando el propio panel, su disparador y cualquier sub-popover hijo renderizado en portal).
- Si un submenú específico llegara a necesitar oscurecer el fondo, esa excepción se definirá únicamente en su skill hija.

---

## 5. Contención en el viewport y prevención de colisiones (`z-index` / `transform`)

- **Nunca atrapar elementos `fixed` dentro de padres con `transform`:** incluso `translate-y-0` crea un nuevo bloque contenedor y contexto de apilamiento que recorta submenús/modales y altera su `z-index`.
- **Popovers cerca de bordes de ventana:** usar `createPortal(..., document.body)` y calcular coordenadas con `getBoundingClientRect()` acotando `top` y `left` dentro del viewport con margen mínimo de `12px` en los cuatro lados, recalculando en `resize` y `scroll`.

---

## Checklist base para todo submenú

- [ ] Animación suave de `0.3s` (`duration-300 ease-out`) al abrir y cerrar manteniendo el panel montado.
- [ ] Cierre habilitado por botón `X`, tecla `Escape` y clic fuera (`pointerdown`).
- [ ] Si tiene scroll vertical: doble contenedor (`overflow-hidden rounded-2xl` exterior + `.custom-scroll` interior con `pr-2` y `scrollbar-gutter: stable`).
- [ ] Sin fondo oscurecido ni difuminado detrás del submenú (salvo que una skill hija lo indique explícitamente).
- [ ] Contenido dentro del viewport (margen `12px`) y libre de colisiones de `z-index` o `transform` en contenedores padres.
