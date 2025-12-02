# PWA Calculator - Documentación Técnica

Este documento detalla la arquitectura y el funcionamiento de la aplicación Calculadora como una Progressive Web App (PWA). El objetivo principal del proyecto es garantizar que la interfaz de la calculadora (su App Shell) esté siempre disponible de forma instantánea y fiable, independientemente del estado de la conexión de red del usuario.

---

## Part 1: Análisis Técnico 

Esta sección describe los componentes principales de la PWA y su interacción, asumiendo un conocimiento previo de desarrollo web y sus tecnologías asociadas.

### 1. Arquitectura General

El proyecto está estructurado como una PWA centrada en la estrategia *offline-first*. Los componentes clave que habilitan esta capacidad son:

* **App Shell**: La interfaz de usuario mínima pero funcional.
* **Service Worker**: El script que actúa como proxy de red para gestionar el almacenamiento en caché y el acceso sin conexión.
* **Web App Manifest**: El archivo JSON que proporciona los metadatos para la experiencia de "instalación" de la aplicación.

### 2. El App Shell

El **App Shell** es el núcleo de la interfaz de usuario. No es una API o un framework, sino el conjunto de recursos mínimos necesarios para renderizar el esqueleto de la aplicación. En este proyecto, está compuesto por:

* `index.html`: La estructura semántica de la calculadora.
* `style.css`: Los estilos que definen el layout y la presentación visual.
* `app.js`: La lógica del lado del cliente que maneja las interacciones del usuario (entrada de dígitos, operaciones, etc.) mediante la manipulación del DOM.
* `/icons/calculadora.png`: Recursos de imagen esenciales para la interfaz y el manifest.

El propósito del App Shell es cargar de forma inmediata en la pantalla del usuario, proporcionando una experiencia nativa y consistente. El contenido dinámico (en este caso, los números y resultados de los cálculos) se gestiona dentro de este shell.

### 3. El Service Worker (`sw.js`)

El Service Worker es el pilar de la funcionalidad offline. Es un proxy de red programable que se ejecuta en un hilo separado del hilo principal del navegador.

#### **Ciclo de Vida y Estrategia de Caché**

1.  **Registro**: El `index.html` registra el Service Worker (`sw.js`). Una vez registrado, el navegador inicia el proceso de instalación en segundo plano.

2.  **Instalación (`install` event)**: Durante esta fase, el Service Worker ejecuta la lógica de pre-caché.
    * Se abre una instancia de la Cache Storage API con un nombre versionado (`STATIC_CACHE_NAME`).
    * El método `cache.addAll(ASSETS)` se utiliza para realizar peticiones de red para cada recurso del array `ASSETS` y almacenar las respuestas en la caché.
    * `event.waitUntil()` asegura que el evento `install` no se complete (y el Service Worker no pase a la fase `activated`) hasta que todos los assets del App Shell hayan sido cacheados con éxito.

3.  **Activación (`activate` event)**: (No implementado en este `sw.js`). Esta fase es ideal para gestionar cachés antiguas y realizar limpiezas.

4.  **Intercepción de Peticiones (`fetch` event)**:
    * Una vez activado, el Service Worker intercepta todas las peticiones `fetch` que se originan desde la aplicación.
    * La estrategia implementada es **Cache Only**. Para cada petición, la URL es parseada y se comprueba si el `pathname` corresponde a uno de los assets pre-cacheados.
    * Si hay una coincidencia, `event.respondWith()` responde inmediatamente con el recurso encontrado en la caché a través de `caches.match()`, evitando por completo la red.
    * **Nota importante**: Esta implementación no contempla un fallback a la red (`Network Fallback`) ni una estrategia `Cache First, then Network`. Es deliberadamente simple para garantizar que el App Shell siempre se sirva desde la caché. No gestiona peticiones para recursos que no estén en el array `ASSETS`.

### 4. El Web App Manifest (`manifest.json`)

Este archivo JSON proporciona los metadatos necesarios para que el navegador trate el sitio web como una aplicación "instalable".

* `name` y `short_name`: Identificadores de la aplicación.
* `start_url`: El punto de entrada cuando se lanza desde el icono en la pantalla de inicio.
* `display: "standalone"`: Oculta la UI del navegador (barra de direcciones, botones) para que la aplicación se sienta nativa.
* `background_color` y `theme_color`: Definen colores para la pantalla de bienvenida (splash screen) y la barra de estado del sistema operativo.
* `icons`: Un array de iconos para diferentes resoluciones, utilizados en la pantalla de inicio, el selector de aplicaciones, etc.

---

## Parte 2: Explicación del Proyecto 

Esta sección explica los mismos conceptos de una manera más sencilla, usando analogías para facilitar la comprensión.

### 1. ¿Qué es este Proyecto?

Imagina una página web normal. Ahora, imagina que puedes "descargar" esa página web en tu teléfono o computadora para que funcione como una aplicación de verdad: tiene su propio icono, se abre en su propia ventana y, lo más importante, **funciona incluso si no tienes internet**.

Eso es exactamente lo que hace este proyecto. Es una calculadora web con "superpoderes" que la hacen rápida, fiable e instalable. A esta tecnología se le llama **Progressive Web App (PWA)**.

### 2. ¿Cómo Funciona sin Internet? El Asistente Personal

La magia detrás de la funcionalidad offline se debe a un script especial llamado **Service Worker**.

Piensa en el Service Worker como un **asistente personal muy eficiente** que vive dentro de tu navegador.

* **Paso 1: La Primera Visita (El Asistente Toma Notas)**
    * La primera vez que visitas la página de la calculadora, el navegador le presenta a tu nuevo asistente (`sw.js`).
    * La primera tarea del asistente es descargar una "caja de herramientas" con todo lo esencial para que la calculadora funcione: la estructura HTML (los planos), los estilos CSS (la pintura y el diseño) y el código JavaScript (el cerebro que hace los cálculos).
    * El asistente guarda esta caja de herramientas en un almacén especial y seguro dentro de tu navegador llamado **caché**.

* **Paso 2: Visitas Futuras (El Asistente Usa las Herramientas)**
    * La próxima vez que abras la calculadora, tu navegador está a punto de pedirle los archivos al servidor de internet, pero ¡el asistente lo detiene!
    * Intercepta la petición y dice: "No te molestes en ir a internet. Ya tengo todo lo que necesitas aquí mismo, en la caja de herramientas que guardé".
    * Inmediatamente te entrega la calculadora desde el almacén local. Por eso carga al instante y funciona perfectamente aunque estés en modo avión.

### 3. El "App Shell": El Cuerpo de la Calculadora

Hemos hablado de la "caja de herramientas" que el asistente guarda. El contenido de esa caja es lo que llamamos el **App Shell** (o "esqueleto de la aplicación").

El App Shell es la **estructura básica y vacía de la calculadora**: la pantalla, la carcasa y todos los botones en su sitio. Aunque no hayas introducido ningún número, la interfaz completa está ahí, lista para ser usada.

Este esqueleto es lo que se carga instantáneamente desde la caché, dando la sensación de una app nativa que se abre al momento.

### 4. Haciendo que Parezca una App Real

El último ingrediente es un archivo de configuración llamado `manifest.json`. Es como la **"tarjeta de identidad"** de la aplicación. Le dice a tu teléfono o computadora información clave como:

* "Mi nombre es 'Calculadora PWA'".
* "Usa este icono para mi acceso directo en la pantalla de inicio".
* "Cuando me abras, por favor, hazlo en mi propia ventana, sin la barra de direcciones del navegador".

Gracias a este archivo, cuando guardas la web en tu pantalla de inicio, se ve y se siente como cualquier otra aplicación que descargarías de una tienda de apps.