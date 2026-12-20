# Puentes y caminos de Nueva Alborada

Mapa del distrito de Nueva Alborada (Itapúa, Paraguay) para relevar el estado de puentes, tramos de caminos y edificios públicos.

- **Funciona sin señal**: la página, el fondo satelital y los registros quedan guardados en el teléfono. Las evaluaciones y fotos que cargás sin señal se guardan en el teléfono y se suben solas a la nube cuando vuelve internet.
- **GPS**: botón de ubicación en el mapa y "Usar mi GPS" al agregar un puente, edificio o puntos de un camino.
- **Fotos** en cada evaluación (se achican a 1600 px antes de guardarlas).
- **Instalable**: en el celular, menú del navegador → "Agregar a pantalla de inicio".

## Cómo está armado

- Página estática (`index.html`, sin compilar) publicada con GitHub Pages.
- `items.json`: registros iniciales (puentes, tramos, escuelas, edificios). `base.geojson`: calles, arroyos y límite (OpenStreetMap).
- `satpk/`: mosaicos satelitales Esri World Imagery para usar sin señal.
- `sw.js`: service worker que guarda todo para uso sin conexión.
- Nube: Supabase, tabla `na_items` (cada fila pisa al registro de `items.json` con el mismo `id`; `borrado=true` lo oculta) y bucket público `na-fotos`.
- Cualquiera puede ver el mapa; solo las cuentas listadas en `na_editores` pueden guardar.

## Agregar a otra persona como editora

1. Crear su usuario en Supabase → Authentication → Users → *Add user* (correo y contraseña).
2. En el SQL Editor:

```sql
insert into public.na_editores (email, nombre) values ('correo@ejemplo.com', 'Nombre');
```
