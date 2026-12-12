// Noelia

// APE 07 - Tarea 1: busqueda secuencial O(n) frente a binaria O(log n) en memoria
const { performance } = require('perf_hooks');

function generarCatalogo(cantidad) {
  const catalogo = [];
  for (let i = 0; i < cantidad; i++) {
    catalogo.push({ id: i + 1, destino: 'ruta_' + ((i * 7919) % 500) });
  }
  return catalogo; // generado ya ordenado por id
}

// No exige orden previo. O(n)
function buscarSecuencial(catalogo, id) {
  let comparaciones = 0;
  for (let i = 0; i < catalogo.length; i++) {
    comparaciones++;
    if (catalogo[i].id === id) return { indice: i, comparaciones };
  }
  return { indice: -1, comparaciones };
}

// EXIGE que el arreglo este ordenado por la clave. O(log n)
function buscarBinaria(catalogo, id) {
  let bajo = 0, alto = catalogo.length - 1, comparaciones = 0;
  while (bajo <= alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    comparaciones++; // una comparacion de tres vias por iteracion
    if (catalogo[medio].id === id) return { indice: medio, comparaciones };
    if (catalogo[medio].id < id) bajo = medio + 1;
    else alto = medio - 1;
  }
  return { indice: -1, comparaciones };
}

function medir(fn) {
  const t0 = performance.now();
  const r = fn();
  return { ...r, ms: performance.now() - t0 };
}

const catalogo = generarCatalogo(1000000);
const clave = 999999;
const r1 = medir(() => buscarSecuencial(catalogo, clave));
const r2 = medir(() => buscarBinaria(catalogo, clave));
console.log(`Secuencial | comparaciones: ${r1.comparaciones} | ${r1.ms.toFixed(3)} ms`);
console.log(`Binaria    | comparaciones: ${r2.comparaciones} | ${r2.ms.toFixed(3)} ms`);

// Precondicion incumplida: el mismo contenido, desordenado
const desordenado = catalogo.slice();
let semilla = 12345; // barajado reproducible (Fisher-Yates)
for (let i = desordenado.length - 1; i > 0; i--) {
  semilla = (semilla * 48271) % 2147483647;
  const j = semilla % (i + 1);
  [desordenado[i], desordenado[j]] = [desordenado[j], desordenado[i]];
}
const s = buscarSecuencial(desordenado, clave);
const b = buscarBinaria(desordenado, clave);
console.log('\nSobre el catalogo DESORDENADO:');
console.log(`Secuencial | indice: ${s.indice} (el registro existe)`);
console.log(`Binaria    | indice: ${b.indice}${b.indice === -1 ? ' (falso negativo)' : ''}`);

// Costo amortizado: ordenar una vez frente a consultar muchas veces
const n = catalogo.length;
const teorico = Math.ceil((n * Math.log2(n)) / (n / 2 - Math.log2(n)));
const orden = medir(() => { desordenado.sort((x, y) => x.id - y.id); return {}; });
const claves = Array.from({ length: 200 }, (_, i) => ((i * 7919 * 631) % n) + 1);
const promedio = (buscar) => medir(() => { for (const c of claves) buscar(catalogo, c); return {}; }).ms / claves.length;
const sec = promedio(buscarSecuencial);
// la binaria es tan breve que se repite 100 veces para obtener un promedio estable
const repetida = medir(() => { for (let k = 0; k < 100; k++) for (const c of claves) buscarBinaria(catalogo, c); return {}; }).ms;
const bin = repetida / (100 * claves.length);
console.log('\nCosto amortizado (n = 1000000):');
console.log(`Ordenar una vez: ${orden.ms.toFixed(1)} ms`);
console.log(`Promedio por consulta | secuencial: ${sec.toFixed(4)} ms | binaria: ${bin.toFixed(5)} ms`);
console.log(`Consultas para amortizar | teorico: ${teorico} | medido: ${Math.ceil(orden.ms / (sec - bin))}`);
