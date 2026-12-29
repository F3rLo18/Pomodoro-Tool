---
name: diseño-contenedor-de-botones
description: >-
  Guía de diseño e interacción para crear contenedores agrupados que alojan
  múltiples botones interactuables dentro de una misma cápsula o contenedor
  compartido (selectores segmentados, pestañas de modo, conmutadores).
  No aplicar a botones independientes en línea; activar únicamente para botones
  contenidos dentro de un mismo contenedor.
---

# Diseño de Contenedor de Botones Agrupados

Esta skill define cómo diseñar e implementar contenedores que agrupan varios botones interactuables dentro de una misma superficie (por ejemplo, selectores de modo como *Estudio / Descanso* o controles segmentados). **No aplica a botones sueltos en línea**, sino exclusivamente a botones contenidos dentro de un mismo contenedor.

---

## 1. Contenedor exterior con borde ligeramente más grueso

El contenedor es el único elemento que lleva borde, enmarcando con claridad el grupo completo de opciones para que no se pierda ante distintas combinaciones de color principal y acento.

- Usar `.glass` con borde sólido de alto contraste ligeramente más grueso que las tarjetas estándar: `!border-[2.5px]` (frente al `1.5px` base).
- Usar forma de cápsula o contenedor limpio (`rounded-full` o `rounded-xl`) con relleno compacto (`p-1`) y separación ligera entre botones (`gap-1`).
- Evitar saltos de línea no deseados en pantallas medianas/grandes (`sm:flex-nowrap`).

---

## 2. Botones internos sin bordes + animación de color por énfasis

Los botones dentro del contenedor **no deben tener bordes propios** (`border: none`) para evitar ruido visual y doble enmarcado. La interactividad se comunica mediante animaciones suaves de color alineadas con el color de énfasis (`--accent-color` / `--accent-rgb`).

- **Estado reposo (no seleccionado):** fondo transparente, sin borde, heredando el texto del contenedor.
- **Estado hover (no seleccionado):** transición suave (`250ms ease-out`) hacia un tono translúcido derivado del color de énfasis (`rgb(var(--accent-rgb) / 0.28)`), indicando claramente que el botón es interactuable.
- **Estado activo / seleccionado:** transición suave al color de énfasis completo (`var(--accent-color)`) con texto de contraste automático (`var(--accent-ink)`).
- **Feedback táctil:** ligera contracción al presionar (`active:scale-95`).

### Patrón CSS (`src/index.css`)

```css
.mode-tab {
  @apply rounded-full px-4 py-2 text-sm font-medium active:scale-95;
  border: none;
  background: transparent;
  transition: background-color 250ms ease-out, color 250ms ease-out, transform 150ms ease-out;
}
.mode-tab:hover {
  background: rgb(var(--accent-rgb) / 0.28);
}
.mode-tab-active,
.mode-tab-active:hover {
  background: var(--accent-color);
  color: var(--accent-ink);
}
```

> Requiere que el tema exponga `--accent-rgb` (canales RGB separados por espacio, p. ej. `196 190 252`) junto con `--accent-color` y `--accent-ink`.

### Patrón JSX

```jsx
<nav className="glass flex flex-wrap justify-center gap-1 rounded-full !border-[2.5px] p-1 sm:flex-nowrap">
  {options.map(({ key, label }) => {
    const isSelected = selected === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(key)}
        className={`mode-tab flex items-center gap-1.5 ${isSelected ? 'mode-tab-active' : ''}`}
      >
        <span>{label}</span>
      </button>
    );
  })}
</nav>
```

---

## 3. Estabilidad de posición y accesibilidad

- **Sin saltos de posición:** cambiar entre opciones del contenedor nunca debe desplazar vertical u horizontalmente el propio contenedor ni los elementos adyacentes. Si aparece contenido condicional debajo (como mensajes o ayudas), reservar un espacio fijo (`min-h-[...]`) y alternar solo su opacidad.
- **Etiquetas breves y claras:** usar nombres cortos y directos para cada opción (ej. `Estudio`, `Descanso`).
- **Accesibilidad:** declarar siempre `type="button"`, `aria-pressed={isSelected}` (o `role="tab"` + `aria-selected` si actúa como pestaña) y respetar `:focus-visible` y `prefers-reduced-motion`.

---

## Checklist de verificación final

- [ ] El contenedor exterior tiene borde sólido más grueso (`!border-[2.5px]`) y relleno compacto (`p-1`, `gap-1`).
- [ ] Ningún botón interno tiene borde (`border: none`).
- [ ] Al pasar el mouse sobre un botón no seleccionado, su fondo cambia suavemente (`250ms ease-out`) a un tono derivado del color de énfasis (`rgb(var(--accent-rgb) / 0.28)`).
- [ ] El botón seleccionado muestra `--accent-color` con contraste `--accent-ink`.
- [ ] Alternar opciones no mueve de lugar el contenedor ni provoca scroll o saltos de layout.
