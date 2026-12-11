# Ecosistema de plugins de Cuy TV

Cuy TV usa un contrato API 35 para sus extensiones. Este repositorio contiene el índice y las instrucciones de desarrollo.

| Repositorio | Función |
| --- | --- |
| [cuytv-plugin-sdk](https://github.com/thevidarthe/cuytv-plugin-sdk) | Contrato, validación y ejecución de extensiones |
| [cuytv-plugin-archive-audio](https://github.com/thevidarthe/cuytv-plugin-archive-audio) | Catálogo curado de audio |
| [cuytv-plugin-own-server](https://github.com/thevidarthe/cuytv-plugin-own-server) | Catálogo de un servidor propio |
| [cuytv-plugin-archive](https://github.com/thevidarthe/cuytv-plugin-archive) | Catálogo curado de video |
| [cuytv-plugin-resolver](https://github.com/thevidarthe/cuytv-plugin-resolver) | Resolución de enlaces directos autorizados |

## Probar un plugin

Clona el SDK y el proveedor que quieras probar en directorios vecinos. Los ejemplos requieren Node.js. Cada proveedor incluye instrucciones y, cuando corresponde, un catálogo de ejemplo vacío para que el operador elija el contenido.

```sh
git clone https://github.com/thevidarthe/cuytv-plugin-sdk.git
git clone https://github.com/thevidarthe/cuytv-plugin-archive.git
node cuytv-plugin-sdk/run.mjs cuytv-plugin-archive home.getRows '{}' cuytv-plugin-archive/catalog.example.json
```

Cada proveedor se versiona en su propio repositorio y declara API 35 en `cuy-plugin.json`. El SDK prueba los paquetes localmente.

## Canal Android

Cuy TV 0.2.0 consulta `channel/android-v1.json` desde la pestaña **Plugins**. El canal firmado entrega versiones y descriptores de los cuatro complementos oficiales. La aplicación activa las funciones incluidas en su binario y guarda la instalación en el dispositivo.

Para publicar un cambio del canal, actualiza `channel/android-v1.source.json`, incrementa `revision` y modifica la versión de los plugins que cambien. Firma con la clave del canal conservada fuera del repositorio:

```sh
node channel/sign.mjs sign channel/android-v1.source.json /ruta/privada/android-channel.pem channel/android-v1.json
node channel/sign.mjs verify channel/android-v1.json /ruta/android-channel-key.der
```

La app conserva la versión instalada y muestra **Actualizar** cuando el índice anuncia una superior. Las actualizaciones conservan los catálogos importados. El código de nuevos tipos de extensión se distribuye mediante una actualización de la app.
