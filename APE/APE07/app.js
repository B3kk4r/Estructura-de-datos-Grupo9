// Lucas Orellana Martinez
// Uso: node app.js <id> [<id> ...]   (despues de: node lab07_indice.js)
const { abrirBuscador } = require('./src/modulo_busqueda');

const ids = process.argv.slice(2).map(Number);
if (!ids.length) { console.log('Uso: node app.js <id> [<id> ...]'); process.exit(1); }
const buscador = abrirBuscador('catalogo.dat');
for (const id of ids) console.log(id, '->', buscador.buscar(id) ?? 'no encontrado');
buscador.cerrar();
