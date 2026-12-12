// Isaac 
// Modulo de busqueda del proyecto: consulta indexada sobre registros de longitud fija.
// A diferencia del script de laboratorio, lee el bloque completo del ancla (una sola
// lectura) y busca dentro de el, por lo que admite claves NO consecutivas.
const fs = require('fs');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE = 100;

function formatear({ id, destino, pesoKg }) {
  if (!Number.isInteger(id) || id < 0 || id > 9999999999) throw new Error(`id invalido: ${id}`);
  if (/[|\n]/.test(destino)) throw new Error(`destino con caracteres reservados: ${destino}`);
  const linea = String(id).padStart(10, '0') + '|' + destino.padEnd(30) + '|' +
    pesoKg.toFixed(2).padStart(10);
  const buf = Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1) + '\n', 'utf8');
  if (buf.length !== LONGITUD_REGISTRO) throw new Error(`registro ${id} no mide ${LONGITUD_REGISTRO} bytes`);
  return buf;
}

// Ordena por clave (precondicion), valida duplicados y escribe catalogo + indice
function construirCatalogo(ruta, paquetes) {
  const ordenados = [...paquetes].sort((a, b) => a.id - b.id);
  ordenados.forEach((p, i) => {
    if (i > 0 && ordenados[i - 1].id === p.id) throw new Error(`id duplicado: ${p.id}`);
  });
  const registros = ordenados.map(formatear);
  const indice = [];
  for (let i = 0; i < ordenados.length; i += INTERVALO_INDICE) {
    indice.push({ id: ordenados[i].id, desplazamiento: i * LONGITUD_REGISTRO });
  }
  fs.writeFileSync(ruta, Buffer.concat(registros));
  fs.writeFileSync(ruta + '.idx', JSON.stringify(indice));
}

function abrirBuscador(ruta) {
  const indice = JSON.parse(fs.readFileSync(ruta + '.idx', 'utf8'));
  const fd = fs.openSync(ruta, 'r');
  const bloque = Buffer.alloc(LONGITUD_REGISTRO * INTERVALO_INDICE);

  function buscar(id) {
    let bajo = 0, alto = indice.length - 1, ancla = -1;
    while (bajo <= alto) {
      const medio = (bajo + alto) >> 1;
      if (indice[medio].id <= id) { ancla = medio; bajo = medio + 1; }
      else alto = medio - 1;
    }
    if (ancla === -1) return null; // menor que la primera clave

    const bytes = fs.readSync(fd, bloque, 0, bloque.length, indice[ancla].desplazamiento);
    bajo = 0;
    alto = bytes / LONGITUD_REGISTRO - 1;
    while (bajo <= alto) {
      const medio = (bajo + alto) >> 1;
      const ini = medio * LONGITUD_REGISTRO;
      const [clave, destino, peso] = bloque.toString('utf8', ini, ini + LONGITUD_REGISTRO).split('|');
      if (Number(clave) === id) return { id, destino: destino.trim(), pesoKg: Number(peso) };
      if (Number(clave) < id) bajo = medio + 1;
      else alto = medio - 1;
    }
    return null;
  }
  return { buscar, cerrar: () => fs.closeSync(fd) };
}

module.exports = { construirCatalogo, abrirBuscador };
