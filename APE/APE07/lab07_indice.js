// APE 07 - Tarea 2: registros de longitud fija e indice disperso
// Uso: node lab07_indice.js [cantidad]   (por defecto 200000)
const fs = require('fs');

// Parametros estructurales: tamaño fijo por registro y frecuencia de anclaje
const LONGITUD_REGISTRO = 64; // bytes por registro
const INTERVALO_INDICE = 100; // un ancla cada 100 registros

// Formatea los campos a una linea de ancho exacto (64 bytes) para calcular posiciones por offset
function formatearRegistro(id, destino, pesoKg) {
  const linea = String(id).padStart(10, '0') + '|' +
    destino.padEnd(30, ' ') + '|' +
    pesoKg.toFixed(2).padStart(10, ' ');
  return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n', 'utf8');
}

// Genera el catalogo secuencial en disco y construye en paralelo el indice disperso
function construirCatalogo(ruta, cantidad) {
  const fd = fs.openSync(ruta, 'w');
  const indiceDisperso = [];

  for (let i = 0; i < cantidad; i++) {
    const id = i + 1; // las claves se escriben en orden ascendente

    // Registra un ancla cada 100 elementos con su desplazamiento exacto en bytes
    if (i % INTERVALO_INDICE === 0) {
      indiceDisperso.push({ id, desplazamiento: i * LONGITUD_REGISTRO });
    }

    fs.writeSync(fd, formatearRegistro(id, 'ruta_' + (i % 500), (i % 950) + 0.5));
  }

  fs.closeSync(fd);
  fs.writeFileSync(ruta + '.idx', JSON.stringify(indiceDisperso));
  return indiceDisperso.length;
}

// Validacion del argumento de entrada recibido por linea de comandos
const cantidad = Number(process.argv[2] ?? 200000);
if (!Number.isInteger(cantidad) || cantidad < 1) {
  console.error('La cantidad debe ser un entero positivo.');
  process.exit(1);
}

// Ejecucion de la escritura del catalogo y resumen de anclas creadas
const anclas = construirCatalogo('catalogo.dat', cantidad);
console.log(`Catalogo escrito: ${cantidad} registros de ${LONGITUD_REGISTRO} bytes.`);
console.log(`Anclas en el indice disperso: ${anclas} (1 de cada ${INTERVALO_INDICE}).`);

// Medicion del tamaño en disco para contrastar el peso del indice frente al catalogo
const datos = fs.statSync('catalogo.dat').size;
const idx = fs.statSync('catalogo.dat.idx').size;
console.log(`catalogo.dat     : ${datos} bytes`);
console.log(`catalogo.dat.idx : ${idx} bytes (${((idx / datos) * 100).toFixed(2)} % del catalogo)`);
