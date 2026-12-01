import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularProximaExecucao } from '../supabase/functions/_shared/recorrencia.js';

test('calcula próximas execuções mensal, trimestral e anual', () => {
  assert.equal(calcularProximaExecucao('2026-01-15', 'mensal'), '2026-02-15');
  assert.equal(calcularProximaExecucao('2026-01-15', 'trimestral'), '2026-04-15');
  assert.equal(calcularProximaExecucao('2026-01-15', 'anual'), '2027-01-15');
});
