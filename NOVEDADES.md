# Novedades y próximos pasos — cinepedia_app

Estado actual: la app ya cuenta con pantalla inicial con secciones de TMDB, detalle de película, tráiler, favoritos persistentes, pestaña de Favoritos, tabs Inicio/Favoritos, splash animado, branding `cinepedia_app`, iconos nuevos y animaciones de transición.

---

## 1. Crítico antes de crecer

- **Sacar `.env` de Git y rotar la API key.**
  - Hoy `.env` está trackeado (`git ls-files .env` lo confirma) y contiene la key real.
  - Aunque esté en `.gitignore`, Git lo sigue rastreando.
  - Acción: ejecutar `git rm --cached .env`, commitear y rotar la key en TMDB.
- **Cerrar SPEC 03 correctamente.**
  - El spec sigue en estado **Aprobado**.
  - Verificar sus criterios con el agente verificador, marcarlo como **Implementado** y commitear si falta.
- **Preparar builds nativos reales.**
  - El icono y splash nuevos no se aprecian completos en Expo Go.
  - Hay que probar un development build o `eas build`.
- **Configurar identidad de build.**
  - Faltan `android.package`, `ios.bundleIdentifier`, `eas.json` y perfiles `development / preview / production`.
  - Sin eso no se puede publicar ni distribuir builds.
- **Definir estrategia de API key.**
  - `EXPO_PUBLIC_*` queda expuesta en el cliente.
  - Para producción conviene un backend/BFF o proxy que oculte la key de TMDB.

---

## 2. Producto y UX

- **Búsqueda y filtros.** Buscador de películas y filtros por género, año o calificación usando `/search/movie` y `/discover/movie`.
- **Paginación o scroll infinito.** Actualmente siempre se pide `page=1`; falta cargar más páginas en Home y búsqueda.
- **Favoritos más eficientes.** Hoy Favoritos lee IDs y pide el detalle de cada película. Opciones: guardar un snapshot básico (título, póster, rating) o cachear detalles; añadir contador/badge en el tab.
- **Más detalle de película.** Películas similares/recomendadas, duración, clasificación por edad, reparto completo, ficha de actor, compartir y galería de imágenes.
- **Home más completa.** Pull-to-refresh, skeletons en lugar de spinner, sección “Ver todo” por categoría y estados offline.
- **Tráilers.** Hoy solo abre el primer tráiler; se podría mostrar una lista de tráilers o un reproductor/modal.
- **Personalización.** Tema claro/oscuro manual, idioma configurable y recomendaciones basadas en favoritos.

---

## 3. Calidad y arquitectura

- **Pruebas automatizadas.** No hay runner de tests. Añadir Jest + React Native Testing Library para servicios (`tmdb.ts`, `favorites.ts`), hooks y pantallas clave; probar formato de presupuesto, idioma y estados vacío/error.
- **Integración continua (CI).** GitHub Actions que ejecute `typecheck`, `lint` y tests en cada PR.
- **Caché y data fetching.** Si la app crece, migrar de hooks manuales a TanStack Query o una caché propia para deduplicar peticiones, reintentos, caché y estados más limpios.
- **Estado global de favoritos.** Hoy cada pantalla lee AsyncStorage por su cuenta; un contexto/store ligero haría que Home, Favoritos y Detalle se actualicen instantáneamente sin refetch.
- **Observabilidad.** Sentry/crash reporting, logs controlados y un Error Boundary global.
- **Performance.** `React.memo` en filas/pósters, `getItemLayout` en listas, revisar imágenes y animaciones Reanimated en dispositivos de gama baja.
- **Accesibilidad.** Revisar `accessibilityLabel`, roles, contraste y tamaños táctiles; el tab bar y los corazones ya tienen labels, pero conviene auditar el resto.

---

## 4. Publicación y operación

- **EAS Build / Submit / Update** con perfiles por entorno.
- **Variables de entorno por build** (preview, production) sin compartir `.env` por repo.
- **Fichas de tienda.** Iconos finales, splash real, capturas, políticas de privacidad y textos de App Store / Google Play.
- **Monetización o backend.** Si el proyecto deja de ser demo: autenticación, sincronización de favoritos, suscripción, etc.

---

## Prioridad recomendada

1. **Seguridad:** desrastrear y rotar `.env`.
2. **Builds reales:** `eas.json`, `android.package`, `ios.bundleIdentifier` y probar icono/splash en build nativo.
3. **Cerrar SPEC 03** y commitear.
4. **Búsqueda + paginación** como siguiente feature visible.
5. **Tests básicos + CI** para poder iterar sin miedo.

El siguiente paso más lógico y de mayor impacto inmediato sería **asegurar `.env` + configuración de build/EAS**.
