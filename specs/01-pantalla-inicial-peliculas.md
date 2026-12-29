# SPEC 01 — Pantalla inicial de películas

> **Estado:** Aprobado
> **Depende de:** Ninguno
> **Fecha:** 2026-12-28
> **Objetivo:** Mostrar la pantalla inicial de películas con una fila destacada y las secciones horizontales Populares, Mejor calificadas y Próximamente en cines, alimentadas por la API de TMDB.

## Scope

**In:**

- Dejar `src/app/_layout.tsx` como layout raíz mínimo: importar `@/global.css` y renderizar `<Stack screenOptions={{ headerShown: false }} />`.
- Crear `src/app/index.tsx` con la pantalla inicial.
- Corregir únicamente las referencias rotas de la plantilla que impiden `typecheck`:
  - Restaurar `src/hooks/use-color-scheme.ts`, `src/hooks/use-color-scheme.web.ts` y `src/hooks/use-theme.ts`.
  - Eliminar `src/components/app-tabs.tsx` y `src/components/app-tabs.web.tsx`, que ya no usa el layout y referencian la ruta eliminada `/explore`.
- Crear el cliente/servicio de TMDB usando `fetch`, `EXPO_PUBLIC_MOVIE_DB_URL` y `EXPO_PUBLIC_MOVIE_DB_KEY`.
- Consumir cuatro listados con `language=es-ES` y `page=1`:
  - Fila superior grande sin título: `now_playing`.
  - **Populares:** `popular`.
  - **Mejor calificadas:** `top_rated`.
  - **Próximamente en cines:** `upcoming`.
- Mostrar pósters con `expo-image` en filas horizontales, con scroll vertical general.
- Implementar estado de carga, estado de error con botón **Reintentar** y fallback para pósters nulos o que fallen.
- Soportar modo claro y oscuro automático con NativeWind (`dark:`) y `useColorScheme` cuando se necesite en JS.
- Añadir `.env` a `.gitignore` para no versionar la API key real.

**Out of scope (para futuros specs):**

- Pantalla de detalle al tocar una película.
- Paginación o scroll infinito.
- Buscador, filtros, favoritos, autenticación o reproducción de tráilers.
- Carrusel automático con autoplay, indicadores o dots.
- Limpieza completa de assets/componentes de ejemplo de la plantilla.
- Pruebas automatizadas, CI y configuración de EAS.

## Data model

```ts
// src/types/movie.ts
export type MovieEndpoint =
  | "now_playing"
  | "popular"
  | "top_rated"
  | "upcoming";

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date: string;
}

export interface MovieListResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface HomeMovies {
  nowPlaying: Movie[];
  popular: Movie[];
  topRated: Movie[];
  upcoming: Movie[];
}

export interface UseHomeMoviesResult {
  movies: HomeMovies | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
```

Convenciones:

- URL de póster: `https://image.tmdb.org/t/p/w500${poster_path}`.
- URL de petición: `${EXPO_PUBLIC_MOVIE_DB_URL}/${endpoint}?api_key=${EXPO_PUBLIC_MOVIE_DB_KEY}&language=es-ES&page=1`.
- La API key solo se lee desde `process.env`; nunca se escribe en código ni en logs.
- Si falta alguna variable de entorno, el servicio lanza un error descriptivo que se muestra en el estado de error de la pantalla.
- Si `poster_path` es `null` o la imagen falla, `MoviePoster` muestra un recuadro gris con el título de la película.

## Implementation plan

1. **Base compilable y layout mínimo**
   - Añadir `.env` a `.gitignore`.
   - Restaurar los tres hooks eliminados.
   - Eliminar `app-tabs.tsx` y `app-tabs.web.tsx`.
   - Actualizar `src/app/_layout.tsx` con `import '@/global.css'` y `<Stack screenOptions={{ headerShown: false }} />`.
   - Crear `src/app/index.tsx` con encabezado “Movie App” y contenedor vacío.
   - Verificación: `npx @expo/agent-cli typecheck` sin errores y la app carga sin pantalla roja.

2. **Tipos y servicio TMDB**
   - Crear `src/types/movie.ts` con las interfaces anteriores.
   - Crear `src/services/tmdb.ts` con `fetchMovieList(endpoint, signal?)`.
   - Validar `response.ok`, lanzar error con mensaje legible y devolver `results`.
   - Verificación: `typecheck` y una llamada manual a `now_playing` devuelve películas.

3. **Hook de datos de la pantalla**
   - Crear `src/hooks/use-home-movies.ts`.
   - Cargar los cuatro endpoints en paralelo con `Promise.all`.
   - Exponer `isLoading`, `error`, `refetch`, evitar actualizar estado tras desmontar y cancelar con `AbortController`.
   - Verificación: la pantalla puede consumir el hook sin errores de tipos.

4. **Componentes de póster y sección**
   - Crear `src/components/movie-poster.tsx` con variantes `large` y `regular`, bordes redondeados, `expo-image` y fallback.
   - Crear `src/components/movie-section.tsx` con título y `FlatList` horizontal (`showsHorizontalScrollIndicator={false}`).
   - Verificación: ambas variantes renderizan con datos mock sin errores.

5. **Ensamblar la pantalla inicial**
   - En `src/app/index.tsx`, usar `SafeAreaView` y scroll vertical.
   - Cabecera “Movie App” alineada a la izquierda.
   - Fila superior grande sin título con `now_playing`.
   - Secciones **Populares**, **Mejor calificadas** y **Próximamente en cines** con sus endpoints.
   - Estado de carga: `ActivityIndicator` centrado.
   - Estado de error: mensaje y botón **Reintentar** que llama a `refetch`.
   - Verificación: con la API real se ven las cuatro filas y se puede hacer scroll horizontal y vertical.

6. **Estilos, modo oscuro y cierre**
   - Aplicar fondo claro `#F5F5F5` / oscuro cercano a negro, texto negro/blanco y tarjetas redondeadas con NativeWind.
   - Ajustar tamaños tipo imagen: tarjetas grandes ~230×330 px y normales ~120×180 px, con `gap` y padding horizontal consistente.
   - Añadir padding inferior para safe area.
   - Verificación final: `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y prueba manual en iOS/Android.

## Acceptance criteria

- [ ] `npx @expo/agent-cli typecheck` termina sin errores.
- [ ] `npx @expo/agent-cli lint` termina sin errores.
- [ ] La app abre en `/` y muestra el encabezado **Movie App**.
- [ ] La fila superior muestra pósters grandes de `now_playing`, sin título de sección.
- [ ] Se muestran las secciones **Populares**, **Mejor calificadas** y **Próximamente en cines** con datos de `popular`, `top_rated` y `upcoming`.
- [ ] Cada fila se desplaza horizontalmente y la pantalla completa se desplaza verticalmente.
- [ ] Mientras las peticiones están pendientes se muestra un indicador de carga.
- [ ] Si falla la API o falta una variable de entorno, se muestra un mensaje de error y el botón **Reintentar** vuelve a ejecutar las peticiones.
- [ ] Las peticiones usan `language=es-ES` y `page=1`; no hay paginación.
- [ ] Una película con `poster_path` nulo muestra el placeholder sin romper la pantalla.
- [ ] La interfaz cambia entre claro y oscuro según la apariencia del sistema.
- [ ] Tocar un póster no navega ni ejecuta acciones.
- [ ] `.env` está en `.gitignore` y la API key no aparece en el código fuente.

## Decisions

- **Sí:** NativeWind v5 + Tailwind CSS v4 para estilos. Ya está configurado en el proyecto y es la convención actual.
- **No:** StyleSheet como sistema principal. Se mantiene solo donde NativeWind no aplique; los estilos nuevos usan `className`.
- **Sí:** `fetch` nativo. Evita añadir axios o React Query para una sola pantalla.
- **Sí:** cuatro endpoints separados. La imagen muestra secciones distintas y TMDB ofrece listados específicos.
- **Sí:** fila superior con `now_playing` y cuarta sección con `upcoming`. Evita repetir datos y respeta los títulos de la imagen.
- **No:** scroll infinito o paginación. El pedido inicial es solo la primera pantalla.
- **Sí:** `es-ES` y `page=1`. La imagen está en español y el alcance es una sola carga.
- **Sí:** modo claro y oscuro automático. Decisión confirmada por el usuario.
- **Sí:** `expo-image` en lugar de `Image` de React Native. Ya está instalado y aporta cache y mejor manejo de fallos.
- **Sí:** estado de error global con reintento de las cuatro peticiones. Es simple y suficiente para este alcance.
- **No:** estados de error independientes por sección. Se deja para otro spec si hace falta.
- **Sí:** limpieza mínima de referencias rotas. Se conservan los demás componentes y assets de la plantilla.
- **No:** carrusel automático. La imagen muestra tarjetas en scroll horizontal, sin controles ni autoplay.
- **Sí:** `.env` ignorado por Git. Protege la API key real.

## Risks

| Riesgo                                                                       | Mitigación                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| La API key está en una variable `EXPO_PUBLIC_*` y es visible en el cliente   | Aceptado para esta app; no versionar `.env` y usar `.env.example` como plantilla |
| TMDB devuelve `poster_path` nulo o la imagen no carga                        | Recuadro placeholder con el título                                               |
| Fallo de red o límite de peticiones                                          | Estado de error con botón Reintentar                                             |
| Las variantes `dark:` de NativeWind no se comportan igual en iOS/Android/web | Verificar manualmente en las tres plataformas durante la implementación          |
| Variables de entorno no disponibles al compilar                              | Mostrar error explícito en pantalla; documentar el uso de `EXPO_PUBLIC_*`        |

## What is **not** in this spec

- Pantalla de detalle de película.
- Paginación o scroll infinito.
- Buscador, filtros, favoritos o autenticación.
- Reproducción de tráilers o videos.
- Limpieza completa de componentes/assets de ejemplo.
- Pruebas automatizadas o CI.
- Cambio manual de tema claro/oscuro.
