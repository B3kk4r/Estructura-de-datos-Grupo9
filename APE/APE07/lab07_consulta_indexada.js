// APE 07 - Tarea 3: consulta por acceso aleatorio y medicion del ahorro
// Requiere haber ejecutado antes: node lab07_indice.js
const fs = require('fs');
const { performance } = require('perf_hooks');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;
const indice = JSON.parse(fs.readFileSync('catalogo.dat.idx', 'utf8'));
const total = fs.statSync('catalogo.dat').size / LONGITUD_REGISTRO;

// Cada leer() es una llamada de lectura posicionada
function leer(fd, posicion, contador) {
  const buffer = Buffer.alloc(LONGITUD_REGISTRO);
  const bytes = fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion);
  contador.lecturas++;
  return bytes === LONGITUD_REGISTRO ? buffer.toString('utf8').trim() : null;
}
const claveDe = (registro) => Number(registro.slice(0, 10));

// Devuelve el ancla anterior o igual a la clave
function anclaPrevia(id, contador) {
  let bajo = 0, alto = indice.length - 1, resultado = 0;
  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    contador.comparaciones++;
    if (indice[medio].id <= id) { resultado = medio; bajo = medio + 1; }
    else alto = medio - 1;
  }
  return indice[resultado];
}

// Metodo 1: indice en memoria + una unica lectura (claves consecutivas)
function consultarIndexada(fd, id, c) {
  const ancla = anclaPrevia(id, c);
  const salto = id - ancla.id;
  if (salto < 0 || salto >= INTERVALO_INDICE) return null;
  return leer(fd, ancla.desplazamiento + salto * LONGITUD_REGISTRO, c);
}

// Metodo 2: recorrido secuencial, una lectura por registro
function consultarSecuencial(fd, id, c) {
  for (let i = 0; i < total; i++) {
    const registro = leer(fd, i * LONGITUD_REGISTRO, c);
    c.comparaciones++;
    if (claveDe(registro) === id) return registro;
  }
  return null;
}

// Metodo 3: busqueda binaria directamente en disco, sin indice
function consultarBinariaDisco(fd, id, c) {
  let bajo = 0, alto = total - 1;
  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    const registro = leer(fd, medio * LONGITUD_REGISTRO, c);
    c.comparaciones++;
    if (claveDe(registro) === id) return registro;
    if (claveDe(registro) < id) bajo = medio + 1;
    else alto = medio - 1;
  }
  return null;
}

const fd = fs.openSync('catalogo.dat', 'r');
const claves = [1, 54321, 123456, 199999];

let t0 = performance.now();
for (const id of claves) {
  console.log(`id ${id} -> ${consultarIndexada(fd, id, { comparaciones: 0, lecturas: 0 }) ?? 'no encontrado'}`);
}
console.log(`4 consultas en ${(performance.now() - t0).toFixed(3)} ms, con 1 lectura de disco cada una.`);

// Las claves se escalan al volumen para que la comparacion represente todo el archivo
const muestra = claves.map((k) => Math.max(1, Math.round((k * total) / 200000)));
console.log(`\nComparativa (n = ${total}, promedio por consulta sobre las claves ${muestra.join(', ')})`);
console.log('Metodo             | Comparaciones |  Lecturas | Tiempo (ms)');
const resultados = [];
for (const [nombre, fn] of [
  ['Secuencial disco', consultarSecuencial],
  ['Binaria en disco', consultarBinariaDisco],
  ['Indice + 1 lectura', consultarIndexada],
]) {
  const c = { comparaciones: 0, lecturas: 0 };
  t0 = performance.now();
  for (const id of muestra) fn(fd, id, c);
  const r = {
    metodo: nombre,
    comparaciones: c.comparaciones / claves.length,
    lecturas: c.lecturas / claves.length,
    ms: (performance.now() - t0) / claves.length,
  };
  resultados.push(r);
  console.log(`${nombre.padEnd(18)} | ${String(r.comparaciones).padStart(13)} | ${String(r.lecturas).padStart(9)} | ${r.ms.toFixed(4).padStart(11)}`);
}
fs.closeSync(fd);
fs.writeFileSync('resultados.json', JSON.stringify({ total, resultados }, null, 2));
