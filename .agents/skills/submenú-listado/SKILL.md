---
name: submenú-listado
description: >-
  Especialización de la skill padre `submenús` para submenús que contienen
  listas de elementos (como Playlists, colecciones o listados editables) con
  formularios internos y acciones secundarias en Pomodoro Tool. Activar junto
  con `submenús` al crear o modificar submenús de tipo listado.
---

# Submenús de Listado (Extiende `submenús`)

> **Prerrequisito:** Aplica primero todas las reglas base de la skill padre [`submenús`](../submenús/SKILL.md) (animación suave de `0.3s`, cierre por las 3 vías, scrollbar personalizado `.custom-scroll` con doble contenedor y contención en el viewport).

Esta skill cubre únicamente las convenciones específicas para submenús que muestran una **lista interactiva de ítems**.

---

## 1. Títulos y disparadores breves

- Usar nombres cortos y directos para el encabezado del submenú y su botón disparador (ej. **Playlist** y **Mi música**), evitando títulos compuestos innecesarios (como *Estaciones / Playlists*).

---

## 2. Separación clara entre el listado y formularios internos

- Dividir la lista de elementos de cualquier formulario o sección auxiliar mediante un separador sólido consistente con el tema:
  ```jsx
  <hr className="my-3 border-t border-[var(--primary-border)]" />
  ```
- Colocar siempre una etiqueta `<label htmlFor="...">` descriptiva encima de los campos del formulario indicando exactamente qué se puede agregar o configurar (ej. *"Agregar música con un enlace de YouTube"*).

---

## 3. Acciones secundarias como texto plano interactivo

- Acciones secundarias o de utilidad al pie del listado (como *Importar estaciones recomendadas* o *Restaurar valores*) no deben llevar caja, borde ni íconos redundantes.
- Renderizarlas como `<button type="button">` en texto plano centrado con resalte claro en color de acento y subrayado al hacer hover:

```jsx
<div className="mt-3 text-center">
  <button
    type="button"
    tabIndex={open ? 0 : -1}
    onClick={handleSecondaryAction}
    className="text-xs opacity-75 transition-colors duration-200 hover:text-accent hover:underline hover:opacity-100 underline-offset-4"
  >
    Importar estaciones recomendadas
  </button>
</div>
```

---

## 4. Eliminación completa y estado vacío

- Permitir al usuario eliminar también los elementos precargados por defecto (guardando los IDs ocultos si existe una acción para volver a importarlos en la cima de la lista sin duplicados).
- Cuando la lista quede vacía, mostrar un mensaje breve y claro en lugar del listado y deshabilitar de forma segura los controles dependientes para evitar errores en consola.

---

## Checklist específico de submenú de listado

- [ ] Cumple la checklist completa de la skill padre `submenús`.
- [ ] Título y botón disparador breves y directos.
- [ ] Separador `<hr>` y `<label>` descriptivo antes de formularios internos.
- [ ] Acciones secundarias en texto plano interactivo con hover en `text-accent` y subrayado, sin caja ni íconos innecesarios.
- [ ] Eliminación habilitada para todos los ítems (incluidos los por defecto) y estado vacío manejado sin errores.
