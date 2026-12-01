import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  ChevronLeft,
  CheckCircle2,
  User,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Landmark,
  AlertTriangle,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { ProfileSwitcher } from '../../components/auth/ProfileSwitcher';
import { useAuth } from '../../contexts/AuthContext';
import { validarCNPJ } from '../../../supabase/functions/_shared/cnpj.js';

const STEPS = [
  { id: 1, label: 'Dados da ONG', path: '/ong/onboarding/1' },
  { id: 2, label: 'Documentação', path: '/ong/onboarding/2' },
  { id: 3, label: 'Aprovação', path: '/ong/onboarding/sucesso' }
];

const CATEGORIAS = [
  'Educação',
  'Saúde',
  'Esporte e Cultura',
  'Pessoa Idosa',
  'Assistência Social',
  'Inclusão Digital',
];

const FUNDOS_PUBLICOS = [
  { value: 'ECA', label: 'ECA — Fundo da Criança e do Adolescente' },
  { value: 'IDOSO', label: 'IDOSO — Fundo da Pessoa Idosa' },
];

const onlyDigits = (v = '') => v.replace(/\D/g, '');

const maskCNPJ = (value = '') => {
  const digits = onlyDigits(value).slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

const maskPhone = (value = '') => {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
};

let cachedForm = {
  nome: '',
  cnpj: '',
  email: '',
  telefone: '',
  password: '',
  website: '',
  cidade: '',
  estado: '',
  endereco: '',
  categoria: 'Educação',
  fundo_tipo: 'ECA',
  fundo_nome: '',
  fundo_cnpj: '',
  bio: '',
};

export function OnboardingStep1() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState(() => ({
    ...cachedForm,
    nome: location.state?.nome || location.state?.name || cachedForm.nome || '',
    email: location.state?.email || user?.email || cachedForm.email || '',
  }));

  useEffect(() => {
    cachedForm = form;
  }, [form]);

  useEffect(() => {
    if (location.state?.nome || location.state?.name || location.state?.email || user?.email) {
      setForm(prev => ({
        ...prev,
        nome: location.state?.nome || location.state?.name || prev.nome,
        email: location.state?.email || prev.email || user?.email || '',
      }));
    }
  }, [location.state, user?.email]);

  const handleChange = (field, value) => {
    setFormError('');
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleRoleChange = (role) => {
    if (role === 'donor') {
      navigate('/cadastro', { state: { name: form.nome, email: form.email } });
    }
  };

  const handleNext = (e) => {
    e.preventDefault();
    setFormError('');

    if (!validarCNPJ(form.cnpj)) {
      setFormError('Informe um CNPJ válido, incluindo os dígitos verificadores.');
      return;
    }

    const phoneDigits = onlyDigits(form.telefone);
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setFormError('Informe um telefone válido com DDD ((00) 00000-0000).');
      return;
    }

    if (!user && (!form.password || form.password.length < 6)) {
      setFormError('A senha de acesso deve ter no mínimo 6 caracteres.');
      return;
    }

    if (!form.fundo_tipo) {
      setFormError('Selecione o Fundo Público Vinculado (ECA ou IDOSO).');
      return;
    }

    if (!form.fundo_nome.trim()) {
      setFormError('Informe o Nome do Conselho / Fundo.');
      return;
    }

    if (!validarCNPJ(form.fundo_cnpj)) {
      setFormError('Informe um CNPJ válido para o Fundo Público, incluindo os dígitos verificadores.');
      return;
    }

    if (!form.bio.trim()) {
      setFormError('Preencha o resumo da causa / bio da instituição.');
      return;
    }

    navigate('/ong/onboarding/2', { state: { step1: form } });
  };

  const inputClass =
    'w-full px-5 py-4 bg-ice rounded-2xl border border-graphite/5 text-graphite-dark font-medium placeholder:text-graphite-light/60 focus:outline-none focus:ring-4 focus:ring-emerald/20 focus:border-emerald/30 transition-all min-h-[48px]';

  return (
    <div className="min-h-screen bg-ice">
      <div className="h-20"></div>

      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {STEPS.map((step, index) => {
            const isCompleted = index < 0;
            const isCurrent = index === 0;
            return (
              <div key={step.id} className="flex items-center gap-3">
                <div
                  onClick={() => isCompleted && navigate(step.path)}
                  className={`flex items-center gap-2 ${isCompleted ? 'cursor-pointer hover:opacity-70 transition-opacity' : 'pointer-events-none'}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                    isCompleted ? 'bg-emerald text-white' :
                    isCurrent ? 'bg-emerald text-white shadow-lg shadow-emerald/30' :
                    'bg-graphite/10 text-graphite-light'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                  </div>
                  <span className={`hidden md:block text-sm font-bold ${isCompleted || isCurrent ? 'text-emerald' : 'text-graphite-light font-medium'}`}>
                    {step.label}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`w-12 h-0.5 ${isCompleted ? 'bg-emerald' : 'bg-graphite/10'}`}></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-graphite/5 border border-graphite/5 flex flex-col gap-8"
        >
          {/* Header e Profile Switcher */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald/10 text-emerald flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-display font-extrabold text-graphite-dark">Cadastre sua ONG</h1>
                  <p className="text-graphite-light font-medium text-sm mt-0.5">Dados da instituição e vínculo fiscal para roteamento DARF.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRoleChange('donor')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald hover:text-emerald-dark hover:underline self-start sm:self-auto py-2 px-3 rounded-xl hover:bg-emerald/5 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                Voltar para cadastro de doador
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-graphite-light uppercase tracking-widest ml-1">
                Tipo de conta selecionado
              </label>
              <ProfileSwitcher activeRole="ong" onSelectRole={handleRoleChange} />
            </div>
          </div>

          <form
            id="panel-ong"
            role="tabpanel"
            aria-labelledby="tab-ong"
            onSubmit={handleNext}
            className="flex flex-col gap-5"
          >
            {formError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-semibold text-red-700">{formError}</p>
              </div>
            )}

            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-bold text-graphite-dark ml-1">Nome da Instituição *</label>
              <input
                type="text"
                placeholder="Ex: Instituto Esperança Viva"
                required
                value={form.nome}
                onChange={(e) => handleChange('nome', e.target.value)}
                className={inputClass}
              />
            </div>

            {/* CNPJ + Categoria */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">CNPJ da Instituição *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="00.000.000/0000-00"
                  required
                  value={form.cnpj}
                  onChange={(e) => handleChange('cnpj', maskCNPJ(e.target.value))}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Área de Atuação / Categoria *</label>
                <select
                  value={form.categoria}
                  required
                  onChange={(e) => handleChange('categoria', e.target.value)}
                  className={inputClass}
                >
                  {CATEGORIAS.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Email + Tel Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">E-mail Institucional *</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light" />
                  <input
                    type="email"
                    placeholder="contato@ong.org.br"
                    required
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Telefone *</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="(00) 00000-0000"
                    required
                    value={form.telefone}
                    onChange={(e) => handleChange('telefone', maskPhone(e.target.value))}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>
            </div>

            {/* Senha de Acesso (apenas quando não autenticado) */}
            {!user && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Senha de Acesso *</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    className={`${inputClass} pl-12 pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-graphite-light hover:text-graphite transition-colors"
                    aria-label="Mostrar ou ocultar senha"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Cidade + Estado Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Cidade *</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light" />
                  <input
                    type="text"
                    placeholder="Ex: São Paulo"
                    required
                    value={form.cidade}
                    onChange={(e) => handleChange('cidade', e.target.value)}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Estado *</label>
                <select
                  value={form.estado}
                  required
                  onChange={(e) => handleChange('estado', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Selecione...</option>
                  {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Website */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-bold text-graphite-dark ml-1">Website</label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-graphite-light" />
                <input
                  type="url"
                  placeholder="https://seusite.org.br"
                  value={form.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  className={`${inputClass} pl-12`}
                />
              </div>
            </div>

            {/* Vínculo Fiscal para Roteamento DARF */}
            <div className="mt-2 p-6 rounded-3xl bg-emerald/5 border border-emerald/15 flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-5 h-5 text-emerald flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-graphite-dark text-sm">Vínculo com Fundo Público (Roteamento DARF)</h3>
                  <p className="text-xs text-graphite-light">Obrigatório para habilitação de destinação via Imposto de Renda.</p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-graphite-dark ml-1">Fundo Público Vinculado *</label>
                <select
                  value={form.fundo_tipo}
                  required
                  onChange={(e) => handleChange('fundo_tipo', e.target.value)}
                  className={`${inputClass} bg-white`}
                >
                  {FUNDOS_PUBLICOS.map(f => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-graphite-dark ml-1">Nome do Conselho / Fundo *</label>
                  <input
                    type="text"
                    placeholder="Ex: FUMCAD SP ou FMID SP"
                    required
                    value={form.fundo_nome}
                    onChange={(e) => handleChange('fundo_nome', e.target.value)}
                    className={`${inputClass} bg-white`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-graphite-dark ml-1">CNPJ do Fundo Público *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="00.000.000/0000-00"
                    required
                    value={form.fundo_cnpj}
                    onChange={(e) => handleChange('fundo_cnpj', maskCNPJ(e.target.value))}
                    className={`${inputClass} bg-white`}
                  />
                </div>
              </div>
            </div>

            {/* Resumo da Causa / Bio */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-bold text-graphite-dark ml-1">Resumo da Causa / Bio *</label>
              <textarea
                placeholder="Descreva brevemente o impacto e os projetos sociais da instituição..."
                required
                value={form.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between mt-8 pt-8 border-t border-graphite/5">
              <button
                type="button"
                onClick={() => handleRoleChange('donor')}
                className="flex items-center gap-1 font-medium text-graphite-light hover:text-emerald transition-colors text-sm"
              >
                <ChevronLeft className="w-5 h-5" /> Voltar para Doador
              </button>
              <PremiumButton type="submit" size="lg" className="px-10 gap-2 min-h-[48px]">
                Próxima Etapa <ArrowRight className="w-5 h-5" />
              </PremiumButton>
            </div>
          </form>
        </motion.div>

      </div>
    </div>
  );
}
