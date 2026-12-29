# SPEC 02 — Detalle de película

> **Estado:** Aprobado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-28
> **Objetivo:** Permitir abrir el detalle de una película desde cualquier póster de la pantalla inicial, mostrando su información, reparto en carrusel horizontal, favorito persistente y tráiler.

## Scope

**In:**

- Hacer clickeables los pósters de las cuatro filas de la pantalla inicial para navegar a `/movie/[id]`.
- Crear la ruta `src/app/movie/[id].tsx`.
- Crear la pantalla de detalle con scroll vertical:
  - Imagen de cabecera a ancho completo usando `poster_path`.
  - Botón atrás personalizado en la parte superior izquierda.
  - Botón de corazón para favorito en la parte superior derecha.
  - Título original, título localizado, calificación con 3 decimales y géneros.
  - Sección **Historia**.
  - Sección **Presupuesto**.
  - Botón **Ver tráiler** debajo de la metadata.
  - Sección **Actores** con carrusel horizontal.
- Consumir el detalle de TMDB con una sola petición:
  - `${EXPO_PUBLIC_MOVIE_DB_URL}/${movieId}?api_key=${EXPO_PUBLIC_MOVIE_DB_KEY}&language=es-ES&append_to_response=credits,videos`.
- Implementar estado de carga, estado de error con botón **Reintentar** y validación de `id` inválido o película inexistente.
- Implementar favorito persistente con `@react-native-async-storage/async-storage` usando la clave `favorite_movie_ids:v1`.
- Implementar apertura del primer tráiler de YouTube con `expo-web-browser`, usando `videos` incluido en la respuesta de detalle.
- Soportar modo claro y oscuro automático con NativeWind (`dark:`).
- Mantener el diseño y funcionamiento actual de la pantalla inicial, salvo convertir los pósters en navegables.

**Out of scope (para futuros specs):**

- Pantalla o pestaña de películas favoritas en la pantalla inicial.
- Pantalla de detalle de actor.
- Búsqueda, filtros, paginación o scroll infinito.
- Galería de imágenes, reparto completo, reseñas, recomendaciones o películas similares.
- Reproducción de tráiler embebido dentro de la app.
- Compartir o descargar contenido.
- Pruebas automatizadas, CI y configuración de EAS.
- Migración de datos pendientes de SPEC 01.

## Data model

```ts
// src/types/movie.ts

export interface MovieGenre {
  id: number;
  name: string;
}

export interface MovieCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface MovieVideo {
  id: string;
  key: string;
  site: string;
  type: string;
  name: string;
}

export interface MovieCredits {
  cast: MovieCastMember[];
}

export interface MovieVideos {
  results: MovieVideo[];
}

export interface MovieDetails extends Movie {
  original_title: string;
  budget: number;
  genres: MovieGenre[];
  credits?: MovieCredits;
  videos?: MovieVideos;
}

export interface UseMovieDetailsResult {
  movie: MovieDetails | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
```

Convenciones:

- URL del póster de detalle: `https://image.tmdb.org/t/p/w500${poster_path}`.
- URL de fotos de actores: `https://image.tmdb.org/t/p/w342${profile_path}`.
- La API key solo se lee desde `process.env.EXPO_PUBLIC_MOVIE_DB_KEY`; nunca se escribe en código ni en logs.
- Calificación: `vote_average.toFixed(3)`.
- Géneros: nombres unidos con `, `.
- Presupuesto: formato en dólares con dos decimales y separadores, por ejemplo `$200,000,000.00` usando `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.
- Favoritos: `number[]` serializado como JSON en AsyncStorage bajo `favorite_movie_ids:v1`.
- Si el valor almacenado no es un JSON válido o no es un arreglo de números, se usa `[]`.

## Implementation plan

1. **Tipos, servicio de detalle y persistencia de favoritos**
   - Instalar `@react-native-async-storage/async-storage` con `npx @expo/agent-cli install`.
   - Extender `src/types/movie.ts` con `MovieGenre`, `MovieCastMember`, `MovieVideo`, `MovieCredits`, `MovieVideos`, `MovieDetails` y `UseMovieDetailsResult`.
   - Agregar `fetchMovieDetails(movieId: number, signal?: AbortSignal): Promise<MovieDetails>` en `src/services/tmdb.ts` reutilizando la validación de variables de entorno y errores legibles de TMDB.
   - Crear `src/services/favorites.ts` con `getFavoriteMovieIds()`, `toggleFavoriteMovie(movieId: number)` y la constante `FAVORITES_STORAGE_KEY = 'favorite_movie_ids:v1'`.
   - Verificación: `npx @expo/agent-cli typecheck`; llamada manual al detalle de una película devuelve título, presupuesto, géneros, cast y videos.

2. **Hooks de detalle y favorito**
   - Crear `src/hooks/use-movie-details.ts` con `movieId`, `movie`, `isLoading`, `error` y `refetch`, usando `AbortController` y evitando actualizar estado tras desmontar.
   - Crear `src/hooks/use-favorite.ts` para leer el estado inicial de favoritos, exponer `isFavorite`, `isLoading` y `toggleFavorite`, y persistir el cambio en AsyncStorage.
   - Verificación: `typecheck` y `lint` sin errores.

3. **Navegación desde los pósters**
   - Actualizar `src/components/movie-poster.tsx` para que cada póster sea un `Pressable` accesible que navegue a `/movie/${movie.id}` usando `router.push`, conservando tamaños, bordes redondeados, fallback y accesibilidad actuales.
   - Crear `src/app/movie/[id].tsx` como pantalla mínima que lea `id` con `useLocalSearchParams`, muestre un botón atrás y un contenido temporal.
   - Verificación: tocar un póster desde cualquier fila abre la ruta correcta y el botón atrás vuelve a la pantalla inicial.

4. **Pantalla de detalle**
   - Implementar el hero con imagen de cabecera, `contentFit="cover"`, esquinas inferiores redondeadas y fallback a `backdrop_path` o placeholder si no hay póster.
   - Superponer botón atrás arriba a la izquierda y corazón de favorito arriba a la derecha usando safe area.
   - Mostrar `original_title` si existe y es distinto de `title`, luego `title`, línea de calificación y géneros.
   - Mostrar **Historia** con `overview` o `Sin sinopsis disponible.` si está vacío.
   - Mostrar **Presupuesto** solo si `budget > 0`, formateado como moneda.
   - Crear `src/components/actor-card.tsx` con foto o placeholder, nombre en negrita y personaje en gris.
   - Renderizar **Actores** solo si hay cast, usando un `FlatList` horizontal con los primeros 15 integrantes y `showsHorizontalScrollIndicator={false}`.
   - Implementar carga con `ActivityIndicator` y error con mensaje y botón **Reintentar** que llama a `refetch`, manteniendo el botón atrás disponible.
   - Verificación: abrir el detalle de una película como _IntensaMente 2_ y comprobar imagen, títulos, géneros, historia, presupuesto y carrusel de actores.

5. **Favoritos y tráiler**
   - Conectar el corazón con `use-favorite` para alternar entre estado lleno/vacío, con `accessibilityLabel` adecuado y sin navegar.
   - Agregar botón **Ver tráiler** debajo de la metadata cuando exista un video de TMDB con `site === 'YouTube'`; preferir `type === 'Trailer'` y usar el primero de la lista como fallback.
   - Abrir `https://www.youtube.com/watch?v=${key}` con `WebBrowser.openBrowserAsync` de `expo-web-browser`.
   - Verificación: marcar/desmarcar favorito permanece tras recargar la app; el botón de tráiler abre YouTube; la app no falla si no hay tráiler.

6. **Estilos, modo oscuro y cierre**
   - Aplicar fondo `#F5F5F5` / oscuro cercano a negro, texto negro/blanco, títulos bold y espaciados consistentes con NativeWind.
   - Añadir padding inferior según safe area en el scroll del detalle.
   - Verificar que la pantalla inicial conserva sus cuatro filas y que el detalle se ve bien en claro y oscuro.
   - Verificación final: `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y prueba manual en iOS/Android.

## Acceptance criteria

- [x] `npx @expo/agent-cli typecheck` termina sin errores.
- [x] `npx @expo/agent-cli lint` termina sin errores.
- [x] Tocar un póster de cualquiera de las cuatro filas abre `/movie/[id]` con el `id` correcto.
- [x] El botón atrás del detalle regresa a la pantalla anterior o a la home si no hay historial.
- [x] La cabecera muestra el póster de la película a ancho completo con esquinas inferiores redondeadas; si no hay póster muestra placeholder sin romper la pantalla.
- [x] El detalle muestra `original_title` cuando existe y es distinto de `title`, el título localizado, `vote_average` con 3 decimales y los géneros separados por coma.
- [x] La sección **Historia** muestra `overview` o el texto `Sin sinopsis disponible.` cuando está vacío.
- [x] La sección **Presupuesto** se muestra solo con `budget > 0` y con formato tipo `$200,000,000.00`; se oculta si es 0 o nulo.
- [x] La sección **Actores** se muestra solo si hay cast y presenta un carrusel horizontal con los primeros 15 actores.
- [x] Cada tarjeta de actor muestra foto o placeholder, nombre y personaje; tocar una tarjeta no navega.
- [x] La pantalla de detalle hace scroll vertical y el carrusel de actores hace scroll horizontal.
- [x] El corazón de favorito cambia de estado al tocarlo y el estado persiste tras recargar o reabrir la app.
- [x] El botón **Ver tráiler** abre el primer tráiler de YouTube en el navegador y se oculta si no existe un video de YouTube.
- [x] La petición de detalle usa `language=es-ES` y `append_to_response=credits,videos`; la API key solo proviene de variables de entorno.
- [x] Mientras carga el detalle se muestra un indicador de carga.
- [x] Si falla la API o el `id` es inválido, se muestra un mensaje de error y el botón **Reintentar** vuelve a ejecutar la petición.
- [x] La pantalla respeta el modo claro y oscuro automático.
- [x] La pantalla inicial mantiene sus cuatro secciones y sigue cargando datos sin regresiones.
- [x] Los favoritos se guardan en AsyncStorage bajo `favorite_movie_ids:v1` y un valor vacío o corrupto se interpreta como lista vacía.

## Decisions

- **Sí:** `append_to_response=credits,videos` en una sola petición. Reduce latencia y mantiene un único estado de carga/error para todo el detalle.
- **Sí:** `poster_path` vertical como imagen de cabecera. Coincide con la composición de la captura y se recorta a ancho completo; si falta se usa `backdrop_path` o placeholder.
- **Sí:** ruta `/movie/[id]` en `src/app/movie/[id].tsx`. Sigue la convención actual de Expo Router y permite compartir enlaces por id.
- **Sí:** botón atrás personalizado sobre la imagen. El Stack raíz ya tiene `headerShown: false` y la captura muestra un botón atrás propio.
- **Sí:** `@react-native-async-storage/async-storage` para persistir ids de favoritos. No existen datos de usuario ni backend y es suficiente para el alcance.
- **Sí:** clave versionada `favorite_movie_ids:v1`. Permite futuras migraciones sin mezclar formatos.
- **No:** sección de favoritos en Home. Se deja para otro spec.
- **Sí:** `expo-web-browser` para abrir YouTube. Ya está instalado en el proyecto y evita implementar un reproductor embebido.
- **Sí:** primeros 15 actores por `order`. Mantiene el carrusel ligero y coincide con la captura.
- **Sí:** ocultar **Presupuesto** cuando es 0 y **Actores** cuando no hay cast. Evita mostrar secciones vacías.
- **Sí:** placeholder de texto en **Historia** cuando no hay sinopsis. Mantiene la estructura visual comprensible.
- **No:** actores clickeables. La ficha de actor queda fuera de alcance.
- **Sí:** los pósters de Home ahora navegan. Esto reemplaza el criterio de SPEC 01 que indicaba que tocar un póster no navegaba.
- **No:** estado global de favoritos con Context/Redux. Un hook con AsyncStorage es suficiente para una sola pantalla y no introduce estado compartido innecesario.

## Risks

| Riesgo                                                                   | Mitigación                                                                                                                       |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `@react-native-async-storage/async-storage` no es compatible con Expo Go | Verificar con `npx @expo/agent-cli status` después de instalar y, si requiere development build, documentarlo antes de continuar |
| El `id` de la ruta es inválido o la película no existe                   | Validar que sea entero positivo y mostrar estado de error con botón atrás y **Reintentar**                                       |
| TMDB devuelve `poster_path`, `profile_path` o `videos` vacíos            | Placeholder visual para imágenes y ocultar el botón de tráiler cuando no exista video de YouTube                                 |
| `budget` en cero o sin géneros                                           | Ocultar **Presupuesto** y omitir géneros sin dejar separadores sueltos                                                           |
| Favoritos corruptos o formato futuro distinto                            | Parsear con validación y usar `[]` como fallback; mantener clave versionada `favorite_movie_ids:v1`                              |
| `Intl.NumberFormat` con locale distinto en algún dispositivo             | El formato se construye explícitamente con locale `en-US` y moneda `USD`; verificar en iOS/Android                               |
| El carrusel de actores degrada el rendimiento con mucho reparto          | Limitar a 15 elementos y usar `expo-image` con cache                                                                             |

## What is **not** in this spec

- Pantalla o pestaña de favoritos en Home.
- Pantalla de detalle de actor.
- Búsqueda, filtros, paginación o scroll infinito.
- Galería de imágenes, reparto completo, reseñas, recomendaciones o similares.
- Reproductor de tráiler embebido dentro de la app.
- Compartir o descargar contenido.
- Pruebas automatizadas o CI.
- Migración de datos pendientes de SPEC 01.
