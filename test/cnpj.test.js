import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarCNPJ, validarCNPJ } from '../supabase/functions/_shared/cnpj.js';

test('aceita CNPJ válido com e sem máscara', () => {
  assert.equal(validarCNPJ('04.252.011/0001-10'), true);
  assert.equal(validarCNPJ('04252011000110'), true);
  assert.equal(normalizarCNPJ('04.252.011/0001-10'), '04252011000110');
});

test('rejeita CNPJ inválido, repetido ou incompleto', () => {
  assert.equal(validarCNPJ('04.252.011/0001-11'), false);
  assert.equal(validarCNPJ('11.111.111/1111-11'), false);
  assert.equal(validarCNPJ('042520110001'), false);
});
