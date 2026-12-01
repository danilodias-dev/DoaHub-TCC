import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Users,
  Heart,
  Share2,
  CheckCircle2,
  ChevronLeft,
  Calendar,
  ShieldCheck,
  Calculator,
  Landmark,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { motionTokens } from '../../utils/motion';
import { campaignService } from '../../services/campaignService';
import { useCampaigns } from '../../contexts/CampaignContext';
import { getCampaignDonationMode, getCategoryFallbackImage } from '../../utils/fiscalRules';

export function Campanha() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selecionarCampanha } = useCampaigns();
  const [activeTab, setActiveTab] = useState('sobre');
  const [campanha, setCampanha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverSrc, setCoverSrc] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    campaignService.buscarCampanhaPorId(id)
      .then((data) => {
        if (mounted) {
          setCampanha(data);
          const fallback = getCategoryFallbackImage(data?.categoria);
          setCoverSrc(data?.imagem_url || fallback);
        }
      })
      .catch(() => {
        if (mounted) setCampanha(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [id]);

  const proj = campanha ? {
    id: campanha.id,
    title: campanha.titulo || 'Campanha Social',
    category: campanha.categoria || 'Impacto Social',
    ongName: campanha.ongs?.nome || 'Organização Verificada',
    ong: campanha.ongs || null,
    location: campanha.localizacao || (campanha.ongs ? `${campanha.ongs.cidade}, ${campanha.ongs.estado}` : 'Brasil'),
    fallbackCover: getCategoryFallbackImage(campanha.categoria),
    raisedAmount: Number(campanha.valor_arrecadado || 0),
    goalAmount: Number(campanha.meta || 1) || 1,
    donorsCount: Number(campanha.total_doadores || 0),
    daysLeft: campanha.data_encerramento
      ? Math.max(0, Math.ceil((new Date(campanha.data_encerramento) - new Date()) / (1000 * 60 * 60 * 24)))
      : 30,
    description: campanha.descricao || 'Projeto social auditado e habilitado para captação via DoaHub.',
    transparencyTokens: ['ONG Verificada (RF06)', 'Transparência Auditada', 'Impacto Mensurável'],
  } : null;

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ice pt-32 flex items-center justify-center">
        <p className="text-graphite-light font-medium animate-pulse">Carregando detalhes da campanha...</p>
      </div>
    );
  }

  if (!proj) {
    return (
      <div className="min-h-screen bg-ice pt-32 px-6 flex flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-display font-bold text-graphite-dark">Campanha não encontrada</h1>
        <Link to="/explorar" className="text-emerald font-bold hover:underline">Voltar para Explorar Campanhas</Link>
      </div>
    );
  }

  const progressPercentage = Math.min(Math.round((proj.raisedAmount / proj.goalAmount) * 100), 100);
  const donationMode = getCampaignDonationMode(proj.ong);

  const handleGoToSimulator = (modo) => {
    selecionarCampanha(campanha);
    navigate(`/simulador?campanhaId=${proj.id}&modo=${modo}`, {
      state: {
        ong: proj.ong,
        campanha,
      },
    });
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={motionTokens.page}
      className="w-full min-h-screen bg-ice pb-24"
    >
      <div className="h-20 bg-white"></div>

      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/explorar" className="flex items-center gap-2 text-graphite-light hover:text-emerald font-medium transition-colors">
          <ChevronLeft className="w-5 h-5" /> Voltar para Campanhas
        </Link>
        <div className="flex gap-2">
          <button className="w-10 h-10 rounded-full glass flex items-center justify-center text-graphite-light hover:text-emerald ease-out duration-default"><Share2 className="w-4 h-4" /></button>
          <button className="w-10 h-10 rounded-full glass flex items-center justify-center text-graphite-light hover:text-red-500 ease-out duration-default"><Heart className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Col */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full aspect-video md:aspect-[21/9] bg-white rounded-3xl overflow-hidden shadow-sm"
          >
            <img
              src={coverSrc || proj.fallbackCover}
              alt={proj.title}
              onError={() => {
                if (coverSrc !== proj.fallbackCover) setCoverSrc(proj.fallbackCover);
              }}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 bg-emerald/10 text-emerald text-sm font-bold rounded-full uppercase tracking-wider">{proj.category}</span>
              {donationMode.hasFiscalDeduction ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Dedução IR (DARF)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Site Externo • Sem Dedução de IR
                </span>
              )}
              <p className="text-sm text-graphite-light font-medium flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {proj.location}
              </p>
            </div>

            <h1 className="text-4xl md:text-5xl font-display font-extrabold text-graphite-dark leading-tight">{proj.title}</h1>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald/20 rounded-full flex items-center justify-center font-bold text-emerald">
                {proj.ongName.charAt(0).toUpperCase()}
              </div>
              <p className="font-semibold text-graphite-dark text-lg">
                Criado por <span className="text-emerald">{proj.ongName}</span>
              </p>
            </div>

            {donationMode.hasFiscalDeduction ? (
              <div className="p-4 rounded-2xl bg-white border border-emerald/20 flex items-start gap-3">
                <Landmark className="w-5 h-5 text-emerald flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-graphite-dark">
                    Fundo Público Vinculado ({proj.ong.fundo_tipo}): {proj.ong.fundo_nome || 'Fundo Público Oficial'}
                  </p>
                  <p className="text-graphite-light font-mono mt-0.5">CNPJ: {proj.ong.fundo_cnpj}</p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <p className="font-bold">Apoio Direto no Site Oficial da Instituição (Sem Dedução de IR)</p>
                  <p className="mt-0.5">
                    Esta instituição não possui fundo público ECA/IDOSO vinculado para emissão de DARF. A doação é realizada diretamente no canal oficial da ONG, sem abatimento no Imposto de Renda.
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          <div className="h-px w-full bg-graphite/10 my-2"></div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <div className="flex gap-6 border-b border-graphite/10 mb-6">
              {['sobre', 'auditoria', 'galeria'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 px-2 font-medium capitalize transition-colors ${activeTab === tab ? 'border-b-2 border-emerald text-emerald' : 'text-graphite-light hover:text-graphite'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="prose prose-lg text-graphite-light max-w-none">
              <p className="leading-relaxed">{proj.description}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              {proj.transparencyTokens.map((t, idx) => (
                <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-graphite/5 text-sm font-medium text-graphite shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald" /> {t}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Col */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-[100px] bg-white rounded-3xl p-6 shadow-xl shadow-graphite/5 border border-graphite/5 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <span className="text-4xl font-display font-bold text-graphite-dark">R$ {proj.raisedAmount.toLocaleString('pt-BR')}</span>
              <p className="font-medium text-graphite-light">
                arrecadados da meta de <span className="text-graphite">R$ {proj.goalAmount.toLocaleString('pt-BR')}</span>
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <div
                role="progressbar"
                aria-valuenow={progressPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${progressPercentage}% da meta de arrecadação`}
                className="w-full h-3 rounded-full bg-ice-dark overflow-hidden"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ ...motionTokens.slow, ease: 'easeOut', delay: 0.3 }}
                  className="h-full bg-emerald relative"
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                </motion.div>
              </div>
              <p className="text-emerald font-bold text-right text-sm">{progressPercentage}% financiado</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-ice rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                <Users className="w-6 h-6 text-emerald mb-1" />
                <span className="font-bold text-lg text-graphite-dark">{proj.donorsCount}</span>
                <span className="text-xs font-medium text-graphite-light">Doadores</span>
              </div>
              <div className="bg-ice rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                <Calendar className="w-6 h-6 text-graphite-light mb-1" />
                <span className="font-bold text-lg text-graphite-dark">{proj.daysLeft}</span>
                <span className="text-xs font-medium text-graphite-light">Dias Restantes</span>
              </div>
            </div>

            <hr className="border-graphite/10" />

            {donationMode.hasFiscalDeduction ? (
              <div className="flex flex-col gap-3">
                <PremiumButton
                  size="lg"
                  onClick={() => handleGoToSimulator('darf')}
                  className="w-full shadow-emerald/30 shadow-2xl hover:-translate-y-1 gap-2"
                >
                  <Calculator className="w-5 h-5" />
                  Destinar via IR (DARF)
                </PremiumButton>
                <button
                  type="button"
                  onClick={() => handleGoToSimulator('pix')}
                  className="w-full py-3 rounded-2xl border border-graphite/15 text-sm font-bold text-graphite-dark hover:bg-ice transition-colors"
                >
                  Doação Direta via PIX
                </button>
                <p className="text-center text-xs font-medium text-graphite-light mt-1 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Roteamento Oficial para Fundo Público
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {donationMode.externalUrl ? (
                  <a
                    href={donationMode.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-4 px-5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm text-center inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    <span>Apoiar no Site Oficial</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <div className="p-3 rounded-xl bg-gray-100 text-xs text-gray-600 text-center font-medium">
                    Site oficial não informado pela instituição.
                  </div>
                )}
                <p className="text-center text-xs font-medium text-amber-700 mt-1">
                  Redirecionamento externo • Sem dedução fiscal no IR.
                </p>
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
