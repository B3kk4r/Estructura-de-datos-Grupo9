# APE 07 - Búsqueda binaria y archivos indexados

Requiere Node.js 20 o superior. No tiene dependencias externas.

    npm run memoria     # Tarea 1
    npm run indice      # Tarea 2 (genera catalogo.dat y catalogo.dat.idx)
    npm run consulta    # Tarea 3 (requiere el paso anterior)
    node app.js 54321   # módulo de búsqueda
    npm test

Para otro volumen: `node lab07_indice.js 1000000`.

## Integración en la aplicación grupal

    const { construirCatalogo, abrirBuscador } = require('./src/modulo_busqueda');
    construirCatalogo('catalogo.dat', paquetes); // [{ id, destino, pesoKg }]
    const buscador = abrirBuscador('catalogo.dat');
    buscador.buscar(123);                        // objeto o null
    buscador.cerrar();

Limitación: `construirCatalogo` ordena en memoria. Si los datos de origen no caben en RAM,
hace falta un ordenamiento externo (por ejemplo, mezcla externa) antes de escribir.
