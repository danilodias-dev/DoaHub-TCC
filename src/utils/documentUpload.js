/** Persiste cada documento somente após o Storage confirmar o caminho do arquivo. */
export async function uploadAndRegisterDocuments({ slots, upload, persist }) {
  const results = await Promise.all(slots.map(async ({ key, file }) => {
    try {
      const uploaded = await upload(key, file);
      if (!uploaded?.path) throw new Error('Storage não retornou o caminho do arquivo.');
      await persist({ key, path: uploaded.path, status: 'enviado', reason: null });
      return { key, ok: true };
    } catch (error) {
      await persist({ key, path: null, status: 'pendente', reason: error.message || 'Falha no envio.' });
      return { key, ok: false };
    }
  }));
  return results;
}
