import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { calcularProximaExecucao } from "../_shared/recorrencia.js";
const corsHeaders = { "Content-Type": "application/json" };
Deno.serve(async (request) => {
  const url = Deno.env.get('SUPABASE_URL'), service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !service) return new Response(JSON.stringify({ error: 'Configuração indisponível' }), { status: 500, headers: corsHeaders });
  const expected = `Bearer ${service}`;
  if (request.headers.get('Authorization') !== expected) return new Response(JSON.stringify({ error: 'Não autorizado' }), { status: 401, headers: corsHeaders });
  const admin = createClient(url, service);
  const today = new Date().toISOString().slice(0, 10);
  const { data: planos, error } = await admin.from('planos_recorrencia').select('*').eq('status', 'ativo').lte('proxima_execucao', today);
  if (error) return new Response(JSON.stringify({ error: 'Não foi possível carregar planos' }), { status: 500, headers: corsHeaders });
  for (const plano of planos ?? []) {
    const mensagem = `Lembrete de planejamento: faça a destinação estimada de R$ ${Number(plano.valor_estimado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} diretamente ao Fundo Público pelo seu banco. O DoaHub não realiza débito automático nem custódia valores.`;
    await admin.from('notificacoes').upsert({ usuario_id: plano.usuario_id, plano_id: plano.id, titulo: 'Lembrete de destinação planejada', mensagem, referencia_execucao: plano.proxima_execucao }, { onConflict: 'plano_id,referencia_execucao', ignoreDuplicates: true });
    await admin.from('planos_recorrencia').update({ proxima_execucao: calcularProximaExecucao(plano.proxima_execucao, plano.periodicidade) }).eq('id', plano.id);
  }
  return new Response(JSON.stringify({ processados: planos?.length ?? 0 }), { headers: corsHeaders });
});
