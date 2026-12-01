import { useState } from 'react';
import { ShieldCheck, Search, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function VerificarComprovante() {
  const [hash, setHash] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('verificar-comprovante', { body: { hash: hash.trim().toLowerCase() } });
      if (error) throw error;
      setResult(data);
    } catch {
      setResult({ valido: false, erro: 'Não foi possível verificar este código agora.' });
    } finally {
      setLoading(false);
    }
  };

  return <main className="min-h-screen bg-ice pt-28 px-6 pb-16"><section className="max-w-2xl mx-auto bg-white rounded-3xl p-8 shadow-sm border border-graphite/10">
    <div className="flex gap-3 items-center mb-5"><ShieldCheck className="text-emerald w-8 h-8" /><div><h1 className="text-2xl font-display font-bold">Verificar comprovante</h1><p className="text-sm text-graphite-light">Informe o hash SHA-256 registrado no comprovante.</p></div></div>
    <form onSubmit={handleSubmit} className="flex gap-2"><input value={hash} onChange={(e) => setHash(e.target.value)} placeholder="64 caracteres hexadecimais" className="flex-1 px-4 py-3 rounded-xl border border-graphite/20 font-mono text-xs" required /><button className="px-4 rounded-xl bg-emerald text-white font-bold disabled:opacity-50" disabled={loading}><Search className="w-4 h-4" /></button></form>
    {result && <div className={`mt-5 p-4 rounded-xl text-sm ${result.valido ? 'bg-emerald/10 text-emerald-dark' : 'bg-red-50 text-red-700'}`}>{result.valido ? <>Comprovante autêntico. Emitido em {new Date(result.comprovante.emitido_em).toLocaleString('pt-BR')} · versão {result.comprovante.versao}.</> : <span className="flex gap-2"><AlertTriangle className="w-4 h-4" />{result.erro || 'Hash não encontrado.'}</span>}</div>}
  </section></main>;
}
