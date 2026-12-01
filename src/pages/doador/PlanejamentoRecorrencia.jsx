import { useEffect, useState } from 'react';
import { Bell, CalendarClock, Pause, Play, XCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { recorrenciaService } from '../../services/recorrenciaService';

const hoje = () => new Date().toISOString().slice(0, 10);
export function PlanejamentoRecorrencia() {
  const { user } = useAuth();
  const [planos, setPlanos] = useState([]), [notificacoes, setNotificacoes] = useState([]), [error, setError] = useState('');
  const [form, setForm] = useState({ valor_estimado: '', periodicidade: 'mensal', canal_notificacao: 'in_app', proxima_execucao: hoje() });
  const carregar = async () => {
    if (!user?.id) return;
    const [p, n] = await Promise.all([recorrenciaService.listarPlanos(user.id), recorrenciaService.listarNotificacoes(user.id)]);
    setPlanos(p); setNotificacoes(n);
  };
  useEffect(() => { carregar().catch(() => setError('Não foi possível carregar o planejamento.')); }, [user?.id]);
  const criar = async (event) => {
    event.preventDefault(); setError('');
    try { await recorrenciaService.criarPlano({ ...form, usuario_id: user.id, valor_estimado: Number(form.valor_estimado) }); setForm({ ...form, valor_estimado: '' }); await carregar(); }
    catch (err) { setError(err.message || 'Não foi possível salvar o plano.'); }
  };
  const mudarStatus = async (id, status) => { await recorrenciaService.atualizarStatus(id, status); await carregar(); };
  return <main className="min-h-screen bg-ice pt-28 pb-16 px-6"><div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_.8fr] gap-6">
    <section className="bg-white rounded-3xl p-7 border border-graphite/10"><div className="flex gap-3"><CalendarClock className="text-emerald w-7 h-7" /><div><h1 className="text-2xl font-display font-bold">Planejar destinações</h1><p className="text-sm text-graphite-light mt-1">Sem custódia e sem débito automático: o DoaHub apenas agenda lembretes para você recolher diretamente ao Fundo Público.</p></div></div>
      <form onSubmit={criar} className="grid sm:grid-cols-2 gap-4 mt-6"><label className="text-sm font-semibold">Valor estimado<input required min="0.01" step="0.01" type="number" value={form.valor_estimado} onChange={e => setForm({ ...form, valor_estimado: e.target.value })} className="mt-1 w-full border rounded-xl px-3 py-2" /></label><label className="text-sm font-semibold">Periodicidade<select value={form.periodicidade} onChange={e => setForm({ ...form, periodicidade: e.target.value })} className="mt-1 w-full border rounded-xl px-3 py-2"><option value="mensal">Mensal</option><option value="trimestral">Trimestral</option><option value="anual">Anual</option></select></label><label className="text-sm font-semibold">Próximo lembrete<input required type="date" value={form.proxima_execucao} onChange={e => setForm({ ...form, proxima_execucao: e.target.value })} className="mt-1 w-full border rounded-xl px-3 py-2" /></label><label className="text-sm font-semibold">Canal<select value={form.canal_notificacao} onChange={e => setForm({ ...form, canal_notificacao: e.target.value })} className="mt-1 w-full border rounded-xl px-3 py-2"><option value="in_app">No aplicativo</option><option value="email">E-mail</option></select></label><button className="sm:col-span-2 bg-emerald text-white font-bold rounded-xl py-3">Criar planejamento</button></form>
      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
      <div className="mt-8 space-y-3">{planos.map(plano => <article key={plano.id} className="rounded-2xl bg-ice p-4 flex justify-between gap-3"><div><strong>R$ {Number(plano.valor_estimado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong><p className="text-sm text-graphite-light">{plano.periodicidade} · próximo: {new Date(`${plano.proxima_execucao}T12:00:00`).toLocaleDateString('pt-BR')} · {plano.status}</p></div><div className="flex gap-2">{plano.status === 'ativo' ? <button onClick={() => mudarStatus(plano.id, 'pausado')} title="Pausar"><Pause className="w-5 h-5" /></button> : <button onClick={() => mudarStatus(plano.id, 'ativo')} title="Retomar"><Play className="w-5 h-5" /></button>}<button onClick={() => mudarStatus(plano.id, 'cancelado')} title="Cancelar"><XCircle className="w-5 h-5 text-red-600" /></button></div></article>)}</div>
    </section><aside className="bg-white rounded-3xl p-7 border border-graphite/10"><div className="flex gap-2 items-center"><Bell className="w-5 h-5 text-emerald" /><h2 className="font-display font-bold text-xl">Lembretes</h2></div><div className="mt-5 space-y-3">{notificacoes.length ? notificacoes.map(n => <div key={n.id} className="text-sm bg-ice rounded-xl p-3"><strong>{n.titulo}</strong><p className="text-graphite-light mt-1">{n.mensagem}</p></div>) : <p className="text-sm text-graphite-light">Nenhum lembrete emitido ainda.</p>}</div></aside>
  </div></main>;
}
