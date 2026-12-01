/**
 * Utilitários e regras de cálculo fiscal para doações com incentivo fiscal (IRPF / IRPJ).
 * Em conformidade com a Lei Federal nº 8.069/1990 (ECA) e Lei nº 12.213/2010 (Fundo do Idoso).
 */

export function formatBRL(value) {
  if (!value || isNaN(value)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function parseBRL(str) {
  if (!str) return 0;
  const cleaned = String(str).replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

/**
 * Calcula o potencial de dedução no IRPF com base no imposto devido e tipo de declaração.
 */
export function calculateFiscalIncentivePF({ impostoDevido = 0, isCompleta = true, timingMode = 'daa' }) {
  if (!isCompleta) {
    return {
      maxDeductionTotal: 0,
      maxEca: 0,
      maxIdoso: 0,
      eligible: false,
      reason: 'Apenas a declaração por Deduções Legais (Modelo Completo) permite destinação de IR.'
    };
  }

  // Na declaração de ajuste anual (DAA), limite de 3% para ECA e 3% para Idoso (total 6%)
  // Durante o ano-calendário, limite de até 6% global somado a outros incentivos
  const maxPercentPerFund = timingMode === 'daa' ? 0.03 : 0.06;
  const maxTotalPercent = 0.06;

  const maxTotal = impostoDevido * maxTotalPercent;
  const maxPerFund = impostoDevido * maxPercentPerFund;

  return {
    maxDeductionTotal: maxTotal,
    maxEca: maxPerFund,
    maxIdoso: maxPerFund,
    eligible: true
  };
}

/**
 * Distribui a margem fiscal sem ultrapassar o teto legal de cada fundo.
 * Na DAA de PF e no IRPJ Lucro Real, a divisão diferente de 50/50 pode
 * deixar uma parte da margem global sem uso por causa dos tetos individuais.
 */
export function calculateFundAllocation({ owedTax = 0, isPF = true, timingMode = 'daa', ecaRatio = 50 } = {}) {
  const normalizedTax = Number(owedTax);
  const safeTax = Number.isFinite(normalizedTax) && normalizedTax > 0 ? normalizedTax : 0;
  const normalizedRatio = Number(ecaRatio);
  const clampedRatio = Number.isFinite(normalizedRatio)
    ? Math.min(100, Math.max(0, normalizedRatio))
    : 50;
  const limitPct = isPF ? 0.06 : 0.02;
  const totalLimit = safeTax * limitPct;
  const perFundCap = isPF
    ? (timingMode === 'daa' ? safeTax * 0.03 : totalLimit)
    : safeTax * 0.01;
  const requestedEca = totalLimit * (clampedRatio / 100);
  const requestedIdoso = totalLimit - requestedEca;
  const ecaLimit = Math.min(requestedEca, perFundCap);
  const idosoLimit = Math.min(requestedIdoso, perFundCap);
  const usableTotal = ecaLimit + idosoLimit;
  const unusedLimit = Math.max(0, totalLimit - usableTotal);
  const hasIndividualCap = isPF ? timingMode === 'daa' : true;

  return {
    totalLimit,
    perFundCap,
    ecaRatio: clampedRatio,
    ecaLimit,
    idosoLimit,
    usableTotal,
    unusedLimit,
    effectiveEcaPct: safeTax ? ecaLimit / safeTax : 0,
    effectiveIdosoPct: safeTax ? idosoLimit / safeTax : 0,
    maxUtilizationRatioRange: hasIndividualCap ? { min: 50, max: 50 } : { min: 0, max: 100 },
  };
}

/**
 * Determina o modo de doação de uma ONG/Campanha:
 * - Destinação Fiscal (IR): possui fundo_cnpj preenchido e fundo_tipo em 'ECA' ou 'IDOSO'
 * - Redirecionamento Externo (Sem IR): sem fundo vinculado (ou fundo_tipo DIRETO/NENHUM) com website
 */
export function getCampaignDonationMode(ong) {
  const fundoTipo = String(ong?.fundo_tipo || '').trim().toUpperCase();
  const fundoCnpj = String(ong?.fundo_cnpj || '').trim();
  const hasFiscalFund = Boolean(fundoCnpj && (fundoTipo === 'ECA' || fundoTipo === 'IDOSO'));

  const rawWebsite = String(ong?.website || '').trim();
  const externalUrl = rawWebsite
    ? (rawWebsite.startsWith('http://') || rawWebsite.startsWith('https://') ? rawWebsite : `https://${rawWebsite}`)
    : null;

  return {
    hasFiscalDeduction: hasFiscalFund,
    isExternal: !hasFiscalFund && Boolean(externalUrl),
    externalUrl,
    fundoTipo: hasFiscalFund ? fundoTipo : null,
  };
}

const CATEGORY_FALLBACK_IMAGES = {
  educacao: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop',
  saude: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop',
  esporte: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&auto=format&fit=crop',
  idoso: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?w=800&auto=format&fit=crop',
  assistencia: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&auto=format&fit=crop',
  inclusao: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop',
  ambiente: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop',
  default: 'https://images.unsplash.com/photo-1559024094-4a1e4495c3c1?w=800&auto=format&fit=crop',
};

/**
 * Retorna imagem de fallback compatível com a categoria da campanha
 */
export function getCategoryFallbackImage(category = '') {
  const norm = String(category || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (norm.includes('educa')) return CATEGORY_FALLBACK_IMAGES.educacao;
  if (norm.includes('saude')) return CATEGORY_FALLBACK_IMAGES.saude;
  if (norm.includes('esporte') || norm.includes('cultura')) return CATEGORY_FALLBACK_IMAGES.esporte;
  if (norm.includes('idos')) return CATEGORY_FALLBACK_IMAGES.idoso;
  if (norm.includes('assist') || norm.includes('fome') || norm.includes('aliment')) return CATEGORY_FALLBACK_IMAGES.assistencia;
  if (norm.includes('inclus') || norm.includes('digital') || norm.includes('tecnolog')) return CATEGORY_FALLBACK_IMAGES.inclusao;
  if (norm.includes('ambient')) return CATEGORY_FALLBACK_IMAGES.ambiente;
  return CATEGORY_FALLBACK_IMAGES.default;
}
