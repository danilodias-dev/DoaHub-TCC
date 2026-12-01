import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateFundAllocation } from '../src/utils/fiscalRules.js';

const RATIOS = [0, 30, 50, 70, 100];
const SCENARIOS = [
  { name: 'PF DAA', isPF: true, timingMode: 'daa', total: 600, cap: 300 },
  { name: 'PF ano-calendário', isPF: true, timingMode: 'annual', total: 600, cap: 600 },
  { name: 'PJ Lucro Real', isPF: false, timingMode: 'annual', total: 200, cap: 100 },
];

for (const scenario of SCENARIOS) {
  for (const ratio of RATIOS) {
    test(`${scenario.name}: proporção ${ratio}/${100 - ratio} respeita todos os tetos`, () => {
      const result = calculateFundAllocation({ owedTax: 10000, isPF: scenario.isPF, timingMode: scenario.timingMode, ecaRatio: ratio });
      assert.equal(result.totalLimit, scenario.total);
      assert.equal(result.perFundCap, scenario.cap);
      assert.ok(result.ecaLimit + result.idosoLimit <= result.totalLimit);
      assert.ok(result.ecaLimit <= result.perFundCap);
      assert.ok(result.idosoLimit <= result.perFundCap);
      assert.equal(result.unusedLimit, result.totalLimit - result.usableTotal);
    });
  }
}

test('PF DAA em 30/70 deixa margem sem uso pelo teto individual', () => {
  const result = calculateFundAllocation({ owedTax: 10000, isPF: true, timingMode: 'daa', ecaRatio: 30 });
  assert.deepEqual({ eca: result.ecaLimit, idoso: result.idosoLimit, usable: result.usableTotal, unused: result.unusedLimit }, { eca: 180, idoso: 300, usable: 480, unused: 120 });
});

test('PF ano-calendário permite alocação integral em um único fundo', () => {
  const result = calculateFundAllocation({ owedTax: 10000, isPF: true, timingMode: 'annual', ecaRatio: 100 });
  assert.deepEqual({ eca: result.ecaLimit, idoso: result.idosoLimit, usable: result.usableTotal, unused: result.unusedLimit }, { eca: 600, idoso: 0, usable: 600, unused: 0 });
});

test('valores inválidos e proporções fora da faixa são normalizados', () => {
  const negative = calculateFundAllocation({ owedTax: -1, ecaRatio: 30 });
  assert.equal(negative.totalLimit, 0);
  const clamped = calculateFundAllocation({ owedTax: 10000, isPF: false, ecaRatio: 200 });
  assert.equal(clamped.ecaRatio, 100);
  assert.equal(clamped.ecaLimit, 100);
  const fallback = calculateFundAllocation({ owedTax: Number.NaN, ecaRatio: Number.NaN });
  assert.equal(fallback.ecaRatio, 50);
  assert.equal(fallback.usableTotal, 0);
});
