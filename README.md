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

Cada proveedor se versiona en su propio repositorio y declara API 35 en `cuy-plugin.json`. El SDK prueba los paquetes localmente. La instalación y las actualizaciones desde la aplicación Android requieren integrar este índice en su gestor de plugins.
