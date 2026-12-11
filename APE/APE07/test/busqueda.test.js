const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { construirCatalogo, abrirBuscador } = require('../src/modulo_busqueda');

test('consulta indexada con datos desordenados y claves no consecutivas', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ape07-'));
  const ruta = path.join(dir, 'c.dat');
  const datos = Array.from({ length: 1050 }, (_, i) => ({ id: (i + 1) * 3, destino: 'ruta_' + i, pesoKg: 1.5 })).reverse();
  construirCatalogo(ruta, datos);
  const b = abrirBuscador(ruta);
  for (const p of datos) assert.deepStrictEqual(b.buscar(p.id), p);
  for (const id of [0, 1, 4, 301, 3151, 999999]) assert.strictEqual(b.buscar(id), null);
  b.cerrar();
  fs.rmSync(dir, { recursive: true });
});

test('rechaza ids duplicados', () => {
  const p = { id: 1, destino: 'a', pesoKg: 1 };
  assert.throws(() => construirCatalogo(path.join(os.tmpdir(), 'dup.dat'), [p, p]), /duplicado/);
});
