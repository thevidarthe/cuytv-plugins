# Ecosistema de plugins de Cuy TV

Cuy TV usa un contrato API 35 para sus extensiones. Este repositorio contiene el índice y las instrucciones de desarrollo.

| Repositorio | Función |
| --- | --- |
| [cuytv-android](https://github.com/thevidarthe/cuytv-android) | Aplicación Android y tienda integrada |
| [cuytv-plugin-sdk](https://github.com/thevidarthe/cuytv-plugin-sdk) | Contrato, validación y ejecución de extensiones |
| [cuytv-plugin-archive-audio](https://github.com/thevidarthe/cuytv-plugin-archive-audio) | Catálogo curado de audio |
| [cuytv-plugin-own-server](https://github.com/thevidarthe/cuytv-plugin-own-server) | Catálogo de un servidor propio |
| [cuytv-plugin-archive](https://github.com/thevidarthe/cuytv-plugin-archive) | Catálogo curado de video |
| [cuytv-plugin-resolver](https://github.com/thevidarthe/cuytv-plugin-resolver) | Resolución de enlaces directos autorizados |
| [cuytv-plugin-biblia-audio](https://github.com/thevidarthe/cuytv-plugin-biblia-audio) | Génesis en español grabado por LibriVox |
| [cuytv-plugin-radio-publica](https://github.com/thevidarthe/cuytv-plugin-radio-publica) | Radio Nacional y Radiónica en vivo |
| [cuytv-plugin-tv-publica](https://github.com/thevidarthe/cuytv-plugin-tv-publica) | Señal Colombia y Canal Institucional |
| [cuytv-plugin-documentales](https://github.com/thevidarthe/cuytv-plugin-documentales) | Documentales de dominio público |
| [cuytv-plugin-audio-cultural](https://github.com/thevidarthe/cuytv-plugin-audio-cultural) | Cuentos de la selva en audio |

## Probar un plugin

Clona el SDK y el proveedor que quieras probar en directorios vecinos. Los ejemplos requieren Node.js. Cada proveedor incluye instrucciones y, cuando corresponde, un catálogo de ejemplo vacío para que el operador elija el contenido.

```sh
git clone https://github.com/thevidarthe/cuytv-plugin-sdk.git
git clone https://github.com/thevidarthe/cuytv-plugin-archive.git
node cuytv-plugin-sdk/run.mjs cuytv-plugin-archive home.getRows '{}' cuytv-plugin-archive/catalog.example.json
```

Cada proveedor se versiona en su propio repositorio y declara API 35 en `cuy-plugin.json`. El SDK prueba los paquetes localmente.

## Canal Android

Desde **Plugins → Instalados**, Cuy TV consulta el canal oficial `channel/android-v1.json`. Cuy TV 0.6 consulta `channel/android-community-v2.json` para **Comunidad**. El canal `android-community-v1.json` sigue disponible para 0.5.1. Cada canal tiene su propia revisión y usa la clave pública `channel/android-channel-key.der`.

Las fichas de Comunidad v2 añaden alias de búsqueda y la huella `catalogSha256`. Para publicar contenido, crea `channel/catalogs/<id>/<version>.json`, registra su SHA-256 en la ficha, incrementa la versión y la revisión del canal y vuelve a firmar. Android conserva el plugin previo si falla la validación o la descarga. El código del reproductor y los tipos de fuentes se distribuyen con la app.

Para publicar un cambio del canal, actualiza `channel/android-v1.source.json`, incrementa `revision` y modifica la versión de los plugins que cambien. Firma con la clave del canal conservada fuera del repositorio:

```sh
node channel/sign.mjs sign channel/android-v1.source.json /ruta/privada/android-channel.pem channel/android-v1.json
node channel/sign.mjs verify channel/android-v1.json channel/android-channel-key.der
node channel/sign.mjs verify channel/android-community-v1.json channel/android-channel-key.der
node channel/sign.mjs verify channel/android-community-v2.json channel/android-channel-key.der
```

La app conserva la versión instalada y muestra **Actualizar** cuando el índice anuncia una superior. Las actualizaciones conservan los catálogos importados. El código de nuevos tipos de extensión se distribuye mediante una actualización de la app.

## Funciones de Cuy TV 0.3.0

| Función de referencia | Adaptador de Cuy TV |
| --- | --- |
| TV por listas M3U y grupos | Mi servidor importa JSON y listas M3U, y permite buscar y filtrar canales en **En vivo**. |
| Radio en directo | Mi servidor identifica emisoras M3U por sus metadatos y las muestra en el filtro **Radio**. |
| Resolución de medios | Enlaces directos reproduce HTTPS con HLS, DASH, MP4, WebM y audio. |
| Catálogos por tipo y búsqueda | Archivo de audio y Archivo de video aceptan catálogos curados de Internet Archive. Sus proveedores buscan por título y género con o sin tildes. |

Quedan pendientes las integraciones individuales de catálogos web, la agenda deportiva, las guías EPG, Xtream, los puentes Stremio, los podcasts por proveedor y el lector de libros.

| Función revisada | Adaptación disponible en Comunidad |
| --- | --- |
| Listas de TV de Premium TV y Vampi TV | Televisión pública reproduce las dos señales oficiales de RTVC. Mi servidor admite listas propias. |
| Documentales bajo demanda | Documentales de archivo usa obras identificadas como dominio público. |
| Audio por capítulos | Audio cultural organiza ocho cuentos de LibriVox. |

### Canal de Cuy TV 0.8.0

Los índices oficiales android-v2 y comunitario android-community-v4 conservan los canales de versiones anteriores. El tipo liveCatalog admite proveedores nuevos con un catálogo HTTPS HLS, huella SHA-256 y un índice firmado. Xuper TV incluye una selección de IPTV-SV. Canales de Colombia incluye una selección de IPTV-org. El catálogo completo de películas, series y autenticación de Xuper requiere otros adaptadores.

## Radio y TV por país

El índice android-community-v5 distribuye paquetes por país de hasta 450 señales cada uno. Se consultaron IPTV-org (canales y streams) y la API de Radio Browser (hasta 500 emisoras por país, ordenadas por popularidad). La selección incluye URLs HTTPS de TV HLS y emisoras con una comprobación positiva en el directorio. Un resultado del directorio no garantiza disponibilidad en cada región.

El generador crear-catalogo-mundial.mjs recibe un directorio de fuentes y un directorio de preparación que contiene android-community-v4.source.json. Para publicar una revisión se asignan versiones nuevas a los paquetes modificados, se incrementa revision y se firma con sign.mjs. Los ficheros de versiones ya distribuidas son inmutables.

[Datos IPTV-org](https://github.com/iptv-org/api) · [API Radio Browser](https://api.radio-browser.info/) · [VerPelis](https://github.com/thevidarthe/cuytv-plugin-verpelis)
