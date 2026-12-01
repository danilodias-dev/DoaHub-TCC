import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Copy,
  Check,
  Printer,
  Users,
  Heart,
  ShieldCheck,
  ChevronDown,
  MapPin,
  Calendar,
  Building,
  Building2,
  Landmark,
  FileCheck,
  BookmarkPlus,
  ExternalLink,
} from 'lucide-react';
import { DARF_CODES, FALLBACK_FUNDOS_PUBLICOS, getDarfCode } from '../../data/fiscalFunds';
import { useDonor } from '../../contexts/DonorContext';
import { useAuth } from '../../contexts/AuthContext';

function formatBRL(value) {
  if (!value || isNaN(value)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function DarfInstructionCard({
  calc,
  isPF,
  timingMode, // 'daa' | 'annual'
  onSelectTimingMode,
  fundosPublicos = FALLBACK_FUNDOS_PUBLICOS,
  selectedRegionId,
  onSelectRegionId,
  ongVinculada = null,
  campanhaVinculada = null,
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [salvoMsg, setSalvoMsg] = useState(null);
  const { registrarDestinacao } = useDonor();
  const { isAuthenticated } = useAuth();

  const listaFundos = fundosPublicos?.length > 0 ? fundosPublicos : FALLBACK_FUNDOS_PUBLICOS;
  const fundoSelecionado =
    listaFundos.find(r => String(r.id) === String(selectedRegionId)) || listaFundos[0];

  // Roteamento Híbrido: se houver ONG vinculada, prioriza fundo_nome e fundo_cnpj da ONG no tipo correspondente
  const ongFundoTipo = (ongVinculada?.fundo_tipo || '').toUpperCase();
  const isOngEca = Boolean(ongVinculada && ongFundoTipo === 'ECA');
  const isOngIdoso = Boolean(ongVinculada && ongFundoTipo === 'IDOSO');

  const ecaFund = {
    name: (isOngEca && ongVinculada?.fundo_nome) ? ongVinculada.fundo_nome : (fundoSelecionado.eca_nome || 'Fundo Municipal da Criança e do Adolescente (ECA)'),
    cnpj: (isOngEca && ongVinculada?.fundo_cnpj) ? ongVinculada.fundo_cnpj : (fundoSelecionado.eca_cnpj || 'Não informado'),
    bancoInfo: fundoSelecionado.eca_banco_info || 'Consulte a guia oficial do município',
    portalUrl: fundoSelecionado.eca_portal_url || null,
    esfera: fundoSelecionado.esfera || 'Municipal',
    isFromOng: isOngEca && Boolean(ongVinculada?.fundo_nome),
  };

  const idosoFund = {
    name: (isOngIdoso && ongVinculada?.fundo_nome) ? ongVinculada.fundo_nome : (fundoSelecionado.idoso_nome || 'Fundo Municipal do Idoso (FMI)'),
    cnpj: (isOngIdoso && ongVinculada?.fundo_cnpj) ? ongVinculada.fundo_cnpj : (fundoSelecionado.idoso_cnpj || 'Não informado'),
    bancoInfo: fundoSelecionado.idoso_banco_info || 'Consulte a guia oficial do município',
    portalUrl: fundoSelecionado.idoso_portal_url || null,
    esfera: fundoSelecionado.esfera || 'Municipal',
    isFromOng: isOngIdoso && Boolean(ongVinculada?.fundo_nome),
  };

  // Força 'annual' para PJ caso esteja selecionado 'daa'
  const effectiveTimingMode = isPF ? timingMode : 'annual';
  const timingKey = effectiveTimingMode === 'annual' ? 'ANO_CALENDARIO' : 'DAA';

  // Regra Fixa de Códigos de Receita DARF
  const ecaDarfCode = getDarfCode('ECA', effectiveTimingMode, isPF); // sempre '3351'
  const idosoDarfCode = getDarfCode('IDOSO', effectiveTimingMode, isPF); // '9090' (DAA PF) ou '6023' (Ano-Calendário / PJ)

  const ecaInfo = DARF_CODES.ECA[timingKey];
  const idosoInfo = DARF_CODES.IDOSO[timingKey];

  const handleSalvarDestinacao = async (fundoTipo, valor, darfCodigo, fundoNome, fundoCnpj) => {
    if (!isAuthenticated) {
      setSalvoMsg('Faça login para salvar esta guia no seu histórico!');
      setTimeout(() => setSalvoMsg(null), 3500);
      return;
    }
    setSalvando(true);
    try {
      const fundoLabel = `${fundoNome || `Fundo ${fundoTipo}`} (${fundoCnpj || 'CNPJ não informado'})`;
      await registrarDestinacao({
        ong_id: ongVinculada?.id || null,
        campanha_id: campanhaVinculada?.id || null,
        valor: Number(valor || 0),
        fundo_governamental: fundoLabel,
        codigo_darf: String(darfCodigo),
        status: 'Pendente',
      });
      setSalvoMsg(`Guia ${fundoTipo} (DARF ${darfCodigo}) registrada no seu painel com sucesso!`);
    } catch (err) {
      console.error(err);
      setSalvoMsg('Erro ao registrar no histórico.');
    } finally {
      setSalvando(false);
      setTimeout(() => setSalvoMsg(null), 4000);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const generateFullSummaryText = () => {
    return `=== DOAHUB - INSTRUÇÕES DE DESTINAÇÃO FISCAL ===
Exercício: ${new Date().getFullYear()} | Modalidade: ${isPF ? 'Pessoa Física (IRPF)' : 'Pessoa Jurídica (IRPJ Lucro Real)'}
Momento: ${effectiveTimingMode === 'annual' ? 'No Decorrer do Ano-Calendário / Apuração' : 'Diretamente na Declaração (DAA)'}
Região / Fundo: ${fundoSelecionado.regiao_label}${ongVinculada ? `\nONG Beneficiária: ${ongVinculada.nome} (${ongVinculada.fundo_tipo} - ${ongVinculada.fundo_nome})` : ''}

1. FUNDO DA CRIANÇA E DO ADOLESCENTE (ECA):
- Valor a Destinar: ${formatBRL(calc.ecaLimit)}
- Forma de Repasse / Código: ${isPF ? `DARF Cód. ${ecaDarfCode}` : `DARF Cód. ${ecaDarfCode} ou Depósito Bancário`}
- CNPJ do Fundo: ${ecaFund.cnpj}
- Beneficiário: ${ecaFund.name}
- Dados Bancários: ${ecaFund.bancoInfo}
- Base Legal: Art. 260 da Lei Federal nº 8.069/90 (ECA)

2. FUNDO DO IDOSO (FMI):
- Valor a Destinar: ${formatBRL(calc.idosoLimit)}
- Forma de Repasse / Código: ${isPF ? (effectiveTimingMode === 'annual' ? `DARF Cód. ${idosoDarfCode}` : `DARF Cód. ${idosoDarfCode} (DAA)`) : `DARF Cód. ${idosoDarfCode} ou Depósito Bancário`}
- CNPJ do Fundo: ${idosoFund.cnpj}
- Beneficiário: ${idosoFund.name}
- Dados Bancários: ${idosoFund.bancoInfo}
- Base Legal: Lei Federal nº 12.213/2010

VALOR TOTAL DA DESTINAÇÃO: ${formatBRL(calc.usableTotal ?? calc.totalLimit)}
* Comprovação: ${isPF ? 'Recolhimento via DARF abatido no ajuste do IRPF' : 'Recibo de Doação Incentivada emitido pelo Conselho para escrituração no LALUR / ECF.'}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-[2.5rem] border border-graphite/10 shadow-xl overflow-hidden mt-6"
    >
      {/* ─── Top Header Oficial ────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-graphite-dark via-graphite to-graphite-dark text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald/20 border border-emerald/40 flex items-center justify-center text-emerald flex-shrink-0">
            {isPF ? <FileText className="w-7 h-7" /> : <Building className="w-7 h-7" />}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald/25 text-emerald-light px-2.5 py-0.5 rounded-full border border-emerald/30">
                RF04 · Roteamento Fiscal {isPF ? '(PF)' : '(PJ Lucro Real)'}
              </span>
              <span className="text-xs text-white/50 hidden sm:inline">Modelo Non-Custodial</span>
            </div>
            <h3 className="text-xl md:text-2xl font-display font-extrabold tracking-tight">
              {isPF ? 'Instrução Oficial de Emissão de DARF' : 'Instrução de Destinação de IRPJ (Lucro Real)'}
            </h3>
            <p className="text-xs text-white/70">
              {isPF
                ? 'Parametrização exata para preenchimento na Declaração de Imposto de Renda (IRPF).'
                : 'Instruções para depósito bancário direto ao Fundo e lançamento contábil no LALUR / ECF.'}
            </p>
          </div>
        </div>

        {/* Botões de Ação Topo */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => copyToClipboard(generateFullSummaryText(), 'all')}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15"
          >
            {copiedKey === 'all' ? (
              <>
                <Check className="w-4 h-4 text-emerald" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar Todos os Dados
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald hover:bg-emerald-dark text-white transition-all shadow-md shadow-emerald/20"
          >
            <Printer className="w-4 h-4" />
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {/* ─── Banner de ONG Beneficiária (Cenário B: Roteamento Híbrido) ─── */}
      {ongVinculada && (
        <div className="mx-6 mt-5 p-4 rounded-2xl bg-emerald/10 border border-emerald/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald text-white flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-dark">
                Roteamento Direcionado · ONG Beneficiária
              </span>
              <p className="text-sm font-bold text-graphite-dark">
                {ongVinculada.nome}
                {campanhaVinculada?.titulo ? ` — ${campanhaVinculada.titulo}` : ''}
              </p>
              <p className="text-xs text-graphite-light mt-0.5">
                Fundo Público Vinculado: <strong className="text-graphite-dark">{ongVinculada.fundo_tipo || 'ECA'}</strong> ·{' '}
                {ongVinculada.fundo_nome || 'Fundo Municipal'} · CNPJ:{' '}
                <span className="font-mono font-semibold text-graphite-dark">{ongVinculada.fundo_cnpj || 'Não informado'}</span>
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white border border-emerald/20 text-emerald-dark text-xs font-bold self-start sm:self-center whitespace-nowrap">
            Prioridade no Fundo {ongVinculada.fundo_tipo || 'ECA'}
          </span>
        </div>
      )}

      {/* ─── Controles de Contexto Fiscal ─────────────────────────────── */}
      {salvoMsg && (
        <div className="mx-6 mt-4 p-3 bg-emerald/10 border border-emerald/20 text-emerald-dark text-xs font-bold rounded-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald flex-shrink-0" />
          <span>{salvoMsg}</span>
        </div>
      )}
      <div className="p-6 md:p-8 bg-ice/40 border-b border-graphite/5 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Seletor de Momento de Destinação */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-graphite-light flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-emerald" />
            Momento da Destinação Tributária
          </label>
          <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-graphite/10">
            <button
              type="button"
              disabled={!isPF}
              onClick={() => isPF && onSelectTimingMode('daa')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                !isPF
                  ? 'bg-graphite/5 text-graphite-light/50 cursor-not-allowed border border-graphite/5'
                  : timingMode === 'daa'
                  ? 'bg-emerald text-white shadow-sm'
                  : 'text-graphite hover:bg-ice'
              }`}
            >
              <span>Na Declaração (DAA)</span>
              <span className={`text-[10px] font-normal ${!isPF ? 'text-graphite-light/40' : timingMode === 'daa' ? 'text-white/80' : 'text-graphite-light'}`}>
                {isPF ? 'Exclusivo PGD IRPF (3351 / 9090)' : 'Não aplicável a PJ'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTimingMode('annual')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                effectiveTimingMode === 'annual'
                  ? 'bg-emerald text-white shadow-sm'
                  : 'text-graphite hover:bg-ice'
              }`}
            >
              <span>No Ano-Calendário / Apuração</span>
              <span className={`text-[10px] font-normal ${effectiveTimingMode === 'annual' ? 'text-white/80' : 'text-graphite-light'}`}>
                {isPF ? 'Códigos 3351 & 6023' : 'Recolhimento Corporativo'}
              </span>
            </button>
          </div>

          <span className="text-[11px] text-graphite-light">
            {isPF ? (
              timingMode === 'daa'
                ? 'Destinação direta durante a entrega do IRPF (março/abril) com emissão de DARF pelo próprio programa da Receita.'
                : 'Destinação antecipada ao longo do ano corrente com recolhimento via DARF ou guia bancária do fundo.'
            ) : (
              <strong className="text-emerald font-semibold">
                Pessoas Jurídicas (Lucro Real) efetuam a destinação exclusivamente no ano-calendário/período de apuração.
              </strong>
            )}
          </span>
        </div>

        {/* Seletor de Fundo Público / Região (dinâmico de public.fundos_publicos) */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-graphite-light flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald" />
            Fundo Público e Região Beneficiária
          </label>
          <div className="relative">
            <select
              value={fundoSelecionado.id}
              onChange={(e) => onSelectRegionId(e.target.value)}
              className="w-full bg-white border border-graphite/10 rounded-2xl py-3 pl-4 pr-10 text-xs md:text-sm font-bold text-graphite-dark outline-none focus:border-emerald focus:ring-2 focus:ring-emerald/10 cursor-pointer appearance-none"
            >
              {listaFundos.map(fundo => (
                <option key={fundo.id} value={fundo.id}>
                  {fundo.regiao_label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light pointer-events-none" />
          </div>
          <span className="text-[11px] text-graphite-light">
            Os valores são creditados exclusivamente na conta bancária oficial do fundo vinculado ao município/estado.
          </span>
        </div>
      </div>

      {/* ─── Cards das Guias DARF (ECA & Idoso) ────────────────────────── */}
      <div className="p-6 md:p-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* 1. GUIA DARF - ECA */}
          <div className={`border rounded-3xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden ${
            ecaFund.isFromOng ? 'border-blue-400 bg-blue-50/70 ring-2 ring-blue-400/20' : 'border-blue-200 bg-blue-50/40'
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0 shadow-md shadow-blue-500/20">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded-md">
                      Guia 1 · Infância e Juventude
                    </span>
                    {ecaFund.isFromOng && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        Fundo da ONG
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-graphite-dark mt-1">
                    Fundo dos Direitos da Criança (ECA)
                  </h4>
                </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-[10px] text-graphite-light uppercase font-bold">
                  {isPF ? 'Cód. Receita' : 'Forma de Repasse'}
                </span>
                <span className="text-sm md:text-base font-black font-display text-blue-700 bg-white border border-blue-200 px-2.5 py-0.5 rounded-lg shadow-sm">
                  {isPF ? ecaDarfCode : `DARF ${ecaDarfCode} / Depósito`}
                </span>
              </div>
            </div>

            {/* Dados Parametrizados */}
            <div className="bg-white rounded-2xl p-4 border border-blue-100/80 flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-graphite/5">
                <span className="text-graphite-light">Valor a Destinar:</span>
                <span className="font-display font-black text-blue-900 text-lg">
                  {formatBRL(calc.ecaLimit)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-graphite-light">CNPJ do Fundo:</span>
                <div className="flex items-center gap-1.5 font-mono font-bold text-graphite-dark">
                  <span>{ecaFund.cnpj}</span>
                  <button
                    type="button"
                    title="Copiar CNPJ"
                    onClick={() => copyToClipboard(ecaFund.cnpj, 'cnpj-eca')}
                    className="p-1 hover:bg-ice rounded text-graphite-light hover:text-blue-600 transition-colors"
                  >
                    {copiedKey === 'cnpj-eca' ? <Check className="w-3.5 h-3.5 text-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-start gap-2">
                <span className="text-graphite-light flex-shrink-0">Beneficiário:</span>
                <span className="text-right font-medium text-graphite-dark line-clamp-2" title={ecaFund.name}>
                  {ecaFund.name}
                </span>
              </div>

              {/* Dados Bancários Oficiais */}
              <div className="flex justify-between items-center gap-2 bg-blue-50/60 p-2 rounded-xl border border-blue-100">
                <span className="text-graphite-light flex items-center gap-1 flex-shrink-0">
                  <Landmark className="w-3.5 h-3.5 text-blue-600" />
                  Conta Oficial:
                </span>
                <span className="font-mono font-bold text-blue-950 text-right">
                  {ecaFund.bancoInfo}
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px] pt-1 text-graphite-light/80">
                <span>Base Normativa:</span>
                <span className="italic">{ecaInfo?.law}</span>
              </div>

              {!isPF && (
                <div className="bg-emerald/5 p-2 rounded-xl border border-emerald/10 text-[11px] text-emerald-dark font-medium flex items-center gap-1.5 mt-1">
                  <FileCheck className="w-3.5 h-3.5 text-emerald flex-shrink-0" />
                  <span>Comprovação via Recibo de Doação Incentivada (CMDCA) para lançamento no LALUR.</span>
                </div>
              )}

              {/* Link discreto para Emissão Oficial no Portal ECA */}
              {ecaFund.portalUrl && (
                <a
                  href={ecaFund.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/70 text-blue-700 font-semibold text-[11px] transition-colors"
                >
                  <span>Emitir Guia no Portal Oficial (ECA)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Ação rápida da guia */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-blue-200/50">
              <span className="text-[11px] text-blue-800 font-medium">
                {isPF ? ecaInfo?.programSection : 'Depósito Direto ou Guia de Arrecadação'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSalvarDestinacao('ECA', calc.ecaLimit, ecaDarfCode, ecaFund.name, ecaFund.cnpj)}
                  disabled={salvando}
                  className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 transition-colors"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Salvar Guia
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(
                    `FUNDO ECA: ${ecaFund.name} | CNPJ ${ecaFund.cnpj} | ${ecaFund.bancoInfo} | DARF ${ecaDarfCode} | Valor: ${formatBRL(calc.ecaLimit)}`,
                    'guide-eca'
                  )}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
                >
                  {copiedKey === 'guide-eca' ? <Check className="w-3.5 h-3.5 text-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  {isPF ? 'Copiar Dados DARF' : 'Copiar Dados Bancários'}
                </button>
              </div>
            </div>
          </div>

          {/* 2. GUIA DARF - IDOSO (FMI) */}
          <div className={`border rounded-3xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden ${
            idosoFund.isFromOng ? 'border-rose-400 bg-rose-50/70 ring-2 ring-rose-400/20' : 'border-rose-200 bg-rose-50/40'
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-bold flex-shrink-0 shadow-md shadow-rose-500/20">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                      Guia 2 · Terceira Idade
                    </span>
                    {idosoFund.isFromOng && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        Fundo da ONG
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-graphite-dark mt-1">
                    Fundo Municipal do Idoso (FMI)
                  </h4>
                </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-[10px] text-graphite-light uppercase font-bold">
                  {isPF ? 'Cód. Receita' : 'Forma de Repasse'}
                </span>
                <span className="text-sm md:text-base font-black font-display text-rose-700 bg-white border border-rose-200 px-2.5 py-0.5 rounded-lg shadow-sm">
                  {isPF ? idosoDarfCode : `DARF ${idosoDarfCode} / Depósito`}
                </span>
              </div>
            </div>

            {/* Dados Parametrizados */}
            <div className="bg-white rounded-2xl p-4 border border-rose-100/80 flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-graphite/5">
                <span className="text-graphite-light">Valor a Destinar:</span>
                <span className="font-display font-black text-rose-900 text-lg">
                  {formatBRL(calc.idosoLimit)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-graphite-light">CNPJ do Fundo:</span>
                <div className="flex items-center gap-1.5 font-mono font-bold text-graphite-dark">
                  <span>{idosoFund.cnpj}</span>
                  <button
                    type="button"
                    title="Copiar CNPJ"
                    onClick={() => copyToClipboard(idosoFund.cnpj, 'cnpj-idoso')}
                    className="p-1 hover:bg-ice rounded text-graphite-light hover:text-rose-600 transition-colors"
                  >
                    {copiedKey === 'cnpj-idoso' ? <Check className="w-3.5 h-3.5 text-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-start gap-2">
                <span className="text-graphite-light flex-shrink-0">Beneficiário:</span>
                <span className="text-right font-medium text-graphite-dark line-clamp-2" title={idosoFund.name}>
                  {idosoFund.name}
                </span>
              </div>

              {/* Dados Bancários Oficiais */}
              <div className="flex justify-between items-center gap-2 bg-rose-50/60 p-2 rounded-xl border border-rose-100">
                <span className="text-graphite-light flex items-center gap-1 flex-shrink-0">
                  <Landmark className="w-3.5 h-3.5 text-rose-600" />
                  Conta Oficial:
                </span>
                <span className="font-mono font-bold text-rose-950 text-right">
                  {idosoFund.bancoInfo}
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px] pt-1 text-graphite-light/80">
                <span>Base Normativa:</span>
                <span className="italic">{idosoInfo?.law}</span>
              </div>

              {!isPF && (
                <div className="bg-emerald/5 p-2 rounded-xl border border-emerald/10 text-[11px] text-emerald-dark font-medium flex items-center gap-1.5 mt-1">
                  <FileCheck className="w-3.5 h-3.5 text-emerald flex-shrink-0" />
                  <span>Comprovação via Recibo de Doação Incentivada (CMI) para lançamento no LALUR.</span>
                </div>
              )}

              {/* Link discreto para Emissão Oficial no Portal FMI */}
              {idosoFund.portalUrl && (
                <a
                  href={idosoFund.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/70 text-rose-700 font-semibold text-[11px] transition-colors"
                >
                  <span>Emitir Guia no Portal Oficial (FMI)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Ação rápida da guia */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-rose-200/50">
              <span className="text-[11px] text-rose-800 font-medium">
                {isPF ? idosoInfo?.programSection : 'Depósito Direto ou Guia de Arrecadação'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSalvarDestinacao('IDOSO', calc.idosoLimit, idosoDarfCode, idosoFund.name, idosoFund.cnpj)}
                  disabled={salvando}
                  className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 transition-colors"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Salvar Guia
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(
                    `FUNDO IDOSO: ${idosoFund.name} | CNPJ ${idosoFund.cnpj} | ${idosoFund.bancoInfo} | DARF ${idosoDarfCode} | Valor: ${formatBRL(calc.idosoLimit)}`,
                    'guide-idoso'
                  )}
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 hover:underline"
                >
                  {copiedKey === 'guide-idoso' ? <Check className="w-3.5 h-3.5 text-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                  {isPF ? 'Copiar Dados DARF' : 'Copiar Dados Bancários'}
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* ─── Passo a Passo Dinâmico (PF vs PJ) ─────────────────── */}
        <div className="bg-graphite-dark/5 rounded-2xl p-5 border border-graphite/10 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-graphite-dark font-bold text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald" />
            {isPF
              ? 'Passo a Passo de Preenchimento no Programa da Receita Federal (PGD IRPF)'
              : 'Passo a Passo Corporativo para Destinação de IRPJ (Lucro Real)'}
          </div>

          {isPF ? (
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-graphite leading-relaxed list-decimal list-inside">
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>1. Localize a Ficha:</strong> No menu lateral esquerdo do IRPF, clique em <em>"Doações Diretamente na Declaração"</em> e escolha a aba (Criança/Adolescente ou Idoso).
              </li>
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>2. Selecione o Fundo:</strong> Clique em <em>"Novo"</em>, selecione o Tipo de Fundo (<strong>{ecaFund.esfera}</strong>), UF (<strong>{fundoSelecionado.estado || 'SP'}</strong>) e confirme o CNPJ <strong>{ecaFund.cnpj}</strong>.
              </li>
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>3. Emita e Pague o DARF:</strong> No menu <em>"Imprimir" &gt; "DARF - Doações Diretamente na Declaração"</em>, pague a guia até o último dia útil de abril. O valor abaterá do seu imposto a pagar ou aumentará sua restituição!
              </li>
            </ol>
          ) : (
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-graphite leading-relaxed list-decimal list-inside">
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>1. Efetue a Transferência:</strong> Realize a transferência do valor (respeitando o teto de 1% IRPJ por fundo) diretamente para a conta bancária oficial do Fundo Municipal (FUMCAD/FMID) até o final do período de apuração.
              </li>
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>2. Obtenha o Recibo Oficial:</strong> Após a compensação bancária, solicite ao Fundo Público ou Conselho de Direitos (CMDCA/CMI) o recibo de destinação incentivada em nome da empresa. O comprovante gerado pelo DoaHub registra a simulação e não substitui esse documento fiscal.
              </li>
              <li className="bg-white p-3 rounded-xl border border-graphite/5">
                <strong>3. Lançamento no LALUR / ECF:</strong> Entregue o recibo oficial à equipe contábil para registro de dedução do IRPJ no LALUR e transmissão na ECF (Escrituração Contábil Fiscal).
              </li>
            </ol>
          )}
        </div>

      </div>
    </motion.div>
  );
}
