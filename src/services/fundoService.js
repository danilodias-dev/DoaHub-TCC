import { supabase } from '../lib/supabase';
import { FALLBACK_FUNDOS_PUBLICOS } from '../data/fiscalFunds';

/**
 * Ordena os fundos colocando 'São Paulo - SP (Capital)' em primeiro lugar
 */
function ordenarFundos(lista = []) {
  return [...lista].sort((a, b) => {
    const isASp = (a.regiao_label || '').toLowerCase().includes('são paulo - sp (capital)');
    const isBSp = (b.regiao_label || '').toLowerCase().includes('são paulo - sp (capital)');
    if (isASp && !isBSp) return -1;
    if (!isASp && isBSp) return 1;
    return (a.regiao_label || '').localeCompare(b.regiao_label || '', 'pt-BR');
  });
}

export const fundoService = {
  /**
   * Lista fundos públicos ativos da tabela public.fundos_publicos
   * com fallback local seguro apenas em caso de falha de rede
   */
  async listarFundosAtivos() {
    try {
      const { data, error } = await supabase
        .from('fundos_publicos')
        .select('*')
        .eq('ativo', true)
        .order('regiao_label', { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) {
        return ordenarFundos(FALLBACK_FUNDOS_PUBLICOS);
      }
      return ordenarFundos(data);
    } catch (err) {
      console.warn('Falha ao carregar fundos_publicos do Supabase, usando fallback local:', err?.message);
      return ordenarFundos(FALLBACK_FUNDOS_PUBLICOS);
    }
  },

  /**
   * Lista todos os fundos públicos para o painel administrativo
   */
  async listarTodosFundos() {
    const { data, error } = await supabase
      .from('fundos_publicos')
      .select('*')
      .order('regiao_label', { ascending: true });

    if (error) throw error;
    return ordenarFundos(data || []);
  },

  /**
   * Cadastra um novo fundo público na tabela public.fundos_publicos
   */
  async cadastrarFundo(dados) {
    const payload = {
      regiao_label: dados.regiao_label?.trim(),
      cidade: dados.cidade?.trim(),
      estado: dados.estado?.trim().toUpperCase(),
      esfera: dados.esfera || 'Municipal',
      eca_nome: dados.eca_nome?.trim(),
      eca_cnpj: dados.eca_cnpj?.trim(),
      eca_banco_info: dados.eca_banco_info?.trim() || null,
      eca_portal_url: dados.eca_portal_url?.trim() || null,
      idoso_nome: dados.idoso_nome?.trim(),
      idoso_cnpj: dados.idoso_cnpj?.trim(),
      idoso_banco_info: dados.idoso_banco_info?.trim() || null,
      idoso_portal_url: dados.idoso_portal_url?.trim() || null,
      ativo: true,
    };

    const { data, error } = await supabase
      .from('fundos_publicos')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
