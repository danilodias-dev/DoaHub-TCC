import test from 'node:test';
import assert from 'node:assert/strict';
import { uploadAndRegisterDocuments } from '../src/utils/documentUpload.js';

test('falha de upload deixa documento pendente e nunca enviado', async () => {
  const persisted = [];
  const result = await uploadAndRegisterDocuments({
    slots: [{ key: 'estatuto', file: {} }, { key: 'ata', file: {} }],
    upload: async (key) => {
      if (key === 'ata') throw new Error('Storage indisponível');
      return { path: 'ongs/user/estatuto.pdf' };
    },
    persist: async (documento) => persisted.push(documento),
  });
  assert.deepEqual(result, [{ key: 'estatuto', ok: true }, { key: 'ata', ok: false }]);
  assert.deepEqual(persisted, [
    { key: 'estatuto', path: 'ongs/user/estatuto.pdf', status: 'enviado', reason: null },
    { key: 'ata', path: null, status: 'pendente', reason: 'Storage indisponível' },
  ]);
});
