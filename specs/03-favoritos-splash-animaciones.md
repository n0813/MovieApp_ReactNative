# SPEC 03 — Favoritos, splash, branding y animaciones

> **Estado:** Aprobado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-28
> **Objetivo:** Agregar una pestaña de Favoritos con lista de películas guardadas, el branding de `cinepedia_app` con splash e icono nuevos, y animaciones visibles al abrir el detalle de una película.

## Scope

**In:**

- Cambiar el nombre de la app a `cinepedia_app` en `app.json`, en el encabezado de Home y en el splash.
- Generar y configurar un icono nuevo con temática de cine para iOS, Android y web.
- Configurar el splash nativo con `expo-splash-screen` usando el fondo de marca y el nuevo icono.
- Crear un overlay de splash animado en JS que muestre icono + `cinepedia_app` y haga fade/scale hacia Home.
- Reestructurar las rutas para usar tabs:
  - `Inicio` → `/` con la pantalla actual.
  - `Favoritos` → `/favorites` con la nueva lista.
  - El detalle `/movie/[id]` se mantiene fuera de los tabs y se abre encima de ellos.
- Crear `src/app/(tabs)/_layout.tsx` con `Tabs` de Expo Router.
- Mover la pantalla inicial actual a `src/app/(tabs)/index.tsx` y crear `src/app/(tabs)/favorites.tsx`.
- Implementar la pantalla de favoritos:
  - Lectura de `favorite_movie_ids:v1` existente.
  - Consulta de detalles a TMDB para mostrar los favoritos.
  - Lista vertical con póster, título, año/calificación y botón de corazón para quitar.
  - Tocar una fila abre `/movie/[id]`.
  - Estados de carga, error con **Reintentar** y estado vacío con mensaje de ayuda.
  - Recarga automática al enfocar la pestaña para reflejar favoritos agregados en el detalle.
- Agregar animaciones:
  - Transición de Stack tipo `fade_from_bottom` al abrir `/movie/[id]`.
  - Escala/opacidad del póster con Reanimated al presionar (`onPressIn` / `onPressOut`).
  - Fade de entrada del hero/detalle al montar la pantalla.
- Mantener funcionando Home, detalle, tráiler, favoritos existentes y modo claro/oscuro.

**Out of scope (para futuros specs):**

- Guardar snapshots completos de películas o modo offline de favoritos.
- Búsqueda, filtros, ordenamiento o paginación en favoritos.
- Pantalla de detalle de actor.
- Animación shared-element/hero compleja entre póster y detalle.
- Sincronización de favoritos en la nube o entre dispositivos.
- Rediseño completo de Home o del detalle.
- Cambiar slug, scheme, bundle IDs o configuración de EAS.
- Pruebas automatizadas, CI o publicación en tiendas.

## Data model

```ts
// src/types/movie.ts — se mantienen los tipos actuales

export interface FavoriteMovieRow {
  movie: MovieDetails;
  isRemoving?: boolean;
}

export interface UseFavoriteMoviesResult {
  movies: MovieDetails[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  removeFavorite: (movieId: number) => Promise<void>;
}
```

Convenciones:

- Se mantiene la clave existente `favorite_movie_ids:v1`; no se migran los likes ya guardados.
- La pantalla de favoritos lee los IDs y consulta `fetchMovieDetails(movieId)` para cada uno.
- Si la lista de IDs está vacía, no se hace ninguna petición y se muestra el estado vacío.
- Si una petición individual falla, se omiten las películas que no se puedan cargar; si todas fallan, se muestra el estado de error con **Reintentar**.
- Los favoritos se muestran como lista vertical en el orden guardado.
- El corazón de cada fila llama a `toggleFavoriteMovie(movieId)` y actualiza la lista sin recargar toda la app.
- El nombre visible exacto de la app es `cinepedia_app`.
- Los textos de la interfaz siguen en español.

## Implementation plan

1. **Branding: nombre, constantes y assets**
   - Crear `src/constants/branding.ts` con `APP_NAME = 'cinepedia_app'` y colores base de marca.
   - Actualizar `app.json`: `expo.name` a `cinepedia_app`; mantener slug/scheme actuales para no romper builds/enlaces.
   - Reemplazar `Movie App` por `cinepedia_app` en `src/app/(tabs)/index.tsx` y en el splash.
   - Generar assets temáticos de cine con fondo oscuro y acento rojo/dorado:
     - `assets/images/icon.png` (1024×1024)
     - `assets/images/android-icon-foreground.png`
     - `assets/images/android-icon-background.png`
     - `assets/images/android-icon-monochrome.png`
     - `assets/images/splash-icon.png`
     - `assets/images/favicon.png`
   - Actualizar referencias de icono en `app.json` para usar los nuevos assets, incluido iOS.
   - Verificación: `npx @expo/agent-cli typecheck`; revisar que los PNG existan, tengan dimensiones correctas y estén referenciados en `app.json`.

2. **Splash nativo y overlay animado**
   - Configurar el plugin `expo-splash-screen` en `app.json` con fondo oscuro de marca, `image: "./assets/images/splash-icon.png"`, `imageWidth` adecuado y variante oscura si aplica.
   - En `src/app/_layout.tsx`, llamar `SplashScreen.preventAutoHideAsync()` a nivel de módulo y ocultar el splash nativo cuando el layout esté listo.
   - Crear `src/components/animated-splash-overlay.tsx` con Reanimated:
     - Fondo de marca.
     - Icono centrado + texto `cinepedia_app`.
     - Animación de entrada fade/scale, pausa breve y fade de salida.
     - `pointerEvents="none"` al terminar y timeout de seguridad para no bloquear la app.
   - Verificación: en arranque en frío se ve el splash nativo, luego el overlay animado y finalmente Home; no se queda bloqueada la interacción.

3. **Tabs Inicio / Favoritos**
   - Crear `src/app/(tabs)/_layout.tsx` usando `Tabs` de `expo-router`:
     - `index` con etiqueta `Inicio` e icono de casa.
     - `favorites` con etiqueta `Favoritos` e icono de corazón.
     - `headerShown: false`, colores de tab bar según modo claro/oscuro.
   - Mover `src/app/index.tsx` a `src/app/(tabs)/index.tsx`.
   - Crear `src/app/(tabs)/favorites.tsx` como placeholder inicial.
   - Actualizar `src/app/_layout.tsx` para renderizar `Stack` con `(tabs)` y `movie/[id]`.
   - Verificación: `/` muestra Home, `/favorites` muestra el placeholder, el detalle se abre encima de los tabs y atrás regresa al tab correspondiente.

4. **Pantalla de Favoritos con datos**
   - Crear `src/hooks/use-favorite-movies.ts`:
     - Lee IDs con `getFavoriteMovieIds`.
     - Consulta detalles en paralelo con `fetchMovieDetails`.
     - Expone `movies`, `isLoading`, `error`, `refetch` y `removeFavorite`.
     - Usa `AbortController` y evita actualizar estado tras desmontar o ante peticiones canceladas.
   - Crear `src/components/favorite-movie-row.tsx`:
     - Póster pequeño (`w185`/`w500`), título, año y calificación.
     - Botón corazón para quitar favorito con `accessibilityLabel="Quitar de favoritos"`.
     - Fila clickeable que navega a `/movie/[id]`.
   - Implementar `src/app/(tabs)/favorites.tsx`:
     - Recargar favoritos al enfocar la pestaña con `useFocusEffect`.
     - `FlatList` vertical con las filas.
     - Estado vacío: icono de corazón + `Aún no tienes favoritos` + indicación de tocar el corazón en una película.
     - Estado de carga con `ActivityIndicator`.
     - Estado de error con mensaje y botón **Reintentar**.
     - Respetar modo claro/oscuro y safe area.
   - Verificación: agregar favorito desde detalle, ir a Favoritos y verlo sin reiniciar; quitar desde la fila y verificar que desaparece y que el corazón del detalle queda vacío.

5. **Animaciones de transición**
   - En `src/app/_layout.tsx`, configurar la pantalla `movie/[id]` con `animation: 'fade_from_bottom'`.
   - Actualizar `src/components/movie-poster.tsx` para aplicar escala (~0.96) y opacidad al presionar usando `react-native-reanimated`, manteniendo `onPress` para navegar.
   - En `src/app/movie/[id].tsx`, agregar entrada con fade/scale suave del hero y contenido usando Reanimated.
   - Verificación: al tocar un póster se nota la escala, el detalle entra con fade desde abajo y no se rompe la navegación ni el botón atrás.

6. **Ajustes finales, modo oscuro y cierre**
   - Revisar contraste de marca, tabs, filas de favoritos y splash en claro/oscuro.
   - Verificar que Home conserva sus cuatro secciones y que detalle, tráiler y favorito siguen funcionando.
   - Verificación final: `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint`, prueba en Android Expo Go y revisión de configuración con `npx expo config --type public`.

## Acceptance criteria

- [ ] `npx @expo/agent-cli typecheck` termina sin errores.
- [ ] `npx @expo/agent-cli lint` termina sin errores.
- [ ] `app.json` usa `cinepedia_app` como nombre de la app.
- [ ] El encabezado de Home y el splash muestran `cinepedia_app`.
- [ ] Los nuevos assets de icono y splash existen y están referenciados en `app.json`; no se usa el icono por defecto de Expo.
- [ ] El splash nativo usa fondo de marca y el nuevo icono.
- [ ] Al iniciar la app se muestra el overlay animado con icono + `cinepedia_app`, luego hace fade/scale y termina en Home sin bloquear la interacción.
- [ ] La barra inferior muestra los tabs **Inicio** y **Favoritos**; Inicio corresponde a `/` y Favoritos a `/favorites`.
- [ ] El detalle `/movie/[id]` se abre encima de los tabs y al volver regresa al tab desde el que se abrió.
- [ ] Sin favoritos, la pestaña Favoritos muestra un estado vacío claro con indicación de cómo agregar películas.
- [ ] Con favoritos, la pestaña Favoritos muestra una lista vertical con póster, título, año/calificación y botón de quitar.
- [ ] Tocar una fila de favoritos abre `/movie/[id]` con la película correcta.
- [ ] Quitar un favorito desde la fila lo elimina de AsyncStorage y de la lista; al volver al detalle el corazón aparece vacío.
- [ ] Agregar un favorito desde el detalle aparece en Favoritos al enfocar la pestaña, sin reiniciar la app.
- [ ] La pantalla de Favoritos muestra estado de carga y estado de error con botón **Reintentar** si falla TMDB.
- [ ] Los favoritos siguen usando `favorite_movie_ids:v1` y muestran los likes ya existentes.
- [ ] Tocar un póster de Home ejecuta una animación de escala y navega al detalle con transición `fade_from_bottom`.
- [ ] El hero/contenido del detalle aparece con una animación de fade/scale suave.
- [ ] La pantalla inicial mantiene sus cuatro secciones, el detalle conserva sus datos y el tráiler sigue funcionando.
- [ ] La interfaz de tabs, favoritos y splash respeta el modo claro/oscuro automático.

## Decisions

- **Sí:** tabs inferiores con `Tabs` de Expo Router. Da acceso claro a Favoritos y funciona en iOS, Android y web.
- **Sí:** mantener `favorite_movie_ids:v1` y consultar TMDB para cada favorito. Es compatible con los likes actuales y evita migrar datos.
- **No:** guardar snapshots completos de películas. Se deja para un spec futuro si se quiere modo offline.
- **Sí:** lista vertical de favoritos. El usuario eligió este formato en vez de grid.
- **Sí:** recargar favoritos al enfocar la pestaña. Garantiza que los cambios hechos en detalle se reflejen al volver.
- **Sí:** generar icono/splash temáticos de cine con fondo oscuro y acento rojo/dorado. El usuario eligió propuesta generada.
- **Sí:** splash nativo + overlay animado en JS. El usuario pidió splash con icono + nombre y animación de entrada.
- **Sí:** transición `fade_from_bottom` para el detalle. Fue la opción elegida.
- **Sí:** feedback de escala/opacidad en pósters con Reanimated + fade del hero. Se nota la transición sin introducir shared elements más frágiles.
- **No:** animación shared-element/hero compleja. Aumenta el riesgo en Android/iOS y no es necesaria para el efecto pedido.
- **No:** cambiar slug, scheme ni bundle IDs. Evita romper enlaces, builds y configuración existente.
- **No:** nuevas dependencias. Se usan `expo-splash-screen`, `expo-symbols`, `react-native-reanimated`, `expo-image` y AsyncStorage ya instalados.

## Risks

| Riesgo                                                                       | Mitigación                                                                                                                     |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| El icono/splash nativo no se refleja en Expo Go porque requiere build nativo | Verificar el overlay JS en Expo Go y revisar assets/config; para ver icono y splash nativos usar development build o build EAS |
| Assets generados con texto pequeño o fuera del safe zone adaptativo          | Generar iconos sin texto fino, con padding seguro y revisar foreground/background/monochrome por separado                      |
| El overlay de splash se queda visible o bloquea interacción                  | `pointerEvents="none"` al salir, timeout de seguridad y ocultar splash nativo en `finally`/con manejo de errores               |
| Mover `index.tsx` a `(tabs)` rompe rutas tipadas o enlaces                   | Mantener `/` en `(tabs)/index.tsx`, ejecutar typecheck inmediatamente y comprobar `router.replace('/')` y `/movie/[id]`        |
| Muchas peticiones TMDB al abrir Favoritos                                    | Limitar a los IDs guardados, cargar en paralelo con cancelación y manejar fallos parciales/error con reintento                 |
| Una película favorita falla al consultarse y bloquea toda la lista           | Usar `Promise.allSettled`: mostrar las que carguen; si todas fallan, mostrar error con **Reintentar**                          |
| Animaciones de Reanimated en web/Expo Go con bajo rendimiento                | Usar solo transform y opacity, duraciones cortas y verificar en Android/iOS/web                                                |
| El tab bar tapa contenido inferior                                           | Ajustar padding inferior de las pantallas y verificar con safe area en Android/iOS                                             |

## What is **not** in this spec

- Guardar datos completos de películas para favoritos offline.
- Búsqueda, filtros, ordenamiento o paginación en favoritos.
- Pantalla de detalle de actor.
- Animación shared-element compleja.
- Sincronización en nube o backend de favoritos.
- Rediseño completo de Home o del detalle.
- Cambios de slug, scheme, bundle IDs, CI o tests automatizados.
