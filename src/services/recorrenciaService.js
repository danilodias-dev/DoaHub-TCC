import { supabase } from '../lib/supabase';

export const recorrenciaService = {
  async listarPlanos(usuarioId) {
    const { data, error } = await supabase.from('planos_recorrencia').select('*, ongs(nome), campanhas(titulo)').eq('usuario_id', usuarioId).order('proxima_execucao');
    if (error) throw error;
    return data || [];
  },
  async criarPlano(payload) {
    const { data, error } = await supabase.from('planos_recorrencia').insert(payload).select().single();
    if (error) throw error;
    return data;
  },
  async atualizarStatus(id, status) {
    const { data, error } = await supabase.from('planos_recorrencia').update({ status }).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },
  async listarNotificacoes(usuarioId) {
    const { data, error } = await supabase.from('notificacoes').select('*').eq('usuario_id', usuarioId).order('criado_em', { ascending: false }).limit(20);
    if (error) throw error;
    return data || [];
  },
};
