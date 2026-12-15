# Tanlib Niort

Disponibilidad en directo de las bicis compartidas Tanlib en Niort: bicis y anclajes libres de cada estación.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Tanlib Niort** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración lee el feed público de bicis Tanlib (nube, sin cuenta ni clave de API, solo Francia). En la pestaña **Configuración**, ajuste el intervalo de actualización (mínimo un minuto) y el umbral de «pocas bicis», y use **Probar el feed de Tanlib** para comprobar la conexión.

## Uso

Inicie una búsqueda: cada estación de la red se ofrece como un dispositivo con dos sensores, **Bicis disponibles** y **Anclajes libres**. Añada las estaciones que usa a sus paneles.

## Escenas y paneles

**Disparadores**: _Pocas bicis en una estación_ (una estación baja al umbral o menos) y _Estación llena_ (sin anclajes libres). Ambos se filtran por estación y aportan nombre, bicis y anclajes como variables. **Acción**: _Leer la disponibilidad de una estación_ devuelve el nombre, las bicis, los anclajes y si la estación está abierta. **Widget**: _Bicis Tanlib_ muestra en directo las bicis y anclajes de la estación elegida en sus ajustes, y los totales de la red.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tanlib-niort/issues).
