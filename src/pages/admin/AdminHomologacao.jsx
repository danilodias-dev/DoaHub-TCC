import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ongService } from '../../services/ongService';
import { fundoService } from '../../services/fundoService';
import {
  CheckCircle2,
  XCircle,
  Building2,
  Mail,
  Phone,
  AlertCircle,
  RefreshCw,
  MapPin,
  ShieldAlert,
  Landmark,
  Plus,
  ExternalLink,
  X,
} from 'lucide-react';

const maskCNPJ = (value = '') => {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

const INITIAL_FUNDO_FORM = {
  regiao_label: '',
  cidade: '',
  estado: '',
  esfera: 'Municipal',
  eca_nome: '',
  eca_cnpj: '',
  eca_banco_info: '',
  eca_portal_url: '',
  idoso_nome: '',
  idoso_cnpj: '',
  idoso_banco_info: '',
  idoso_portal_url: '',
};

export function AdminHomologacao() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'fundos' ? 'fundos' : 'ongs';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Estado ONGs
  const [ongs, setOngs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState(null);

  // Estado Fundos Públicos
  const [fundos, setFundos] = useState([]);
  const [loadingFundos, setLoadingFundos] = useState(false);
  const [showFundoModal, setShowFundoModal] = useState(false);
  const [fundoForm, setFundoForm] = useState(INITIAL_FUNDO_FORM);
  const [savingFundo, setSavingFundo] = useState(false);

  const carregarOngs = async () => {
    setLoading(true);
    try {
      const data = await ongService.listarOngsPendentes();
      setOngs(data);
    } catch (err) {
      console.error('Erro ao listar ONGs pendentes:', err);
    } finally {
      setLoading(false);
    }
  };

  const carregarFundos = async () => {
    setLoadingFundos(true);
    try {
      const data = await fundoService.listarTodosFundos();
      setFundos(data);
    } catch (err) {
      console.error('Erro ao listar fundos públicos:', err);
    } finally {
      setLoadingFundos(false);
    }
  };

  useEffect(() => {
    carregarOngs();
    carregarFundos();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'fundos' ? { tab: 'fundos' } : {});
  };

  const handleHomologar = async (ongId, aprovar) => {
    setActionLoading(ongId);
    try {
      await ongService.homologarOng(ongId, aprovar);
      setMessage({
        type: 'success',
        text: aprovar ? 'ONG homologada e verificada com sucesso! Já está visível na vitrine pública.' : 'ONG reprovada/arquivada.',
      });
      setOngs(prev => prev.filter(o => o.id !== ongId));
    } catch (err) {
      console.error('Erro ao homologar ONG:', err);
      setMessage({ type: 'error', text: 'Não foi possível atualizar o status da ONG.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCadastrarFundo = async (e) => {
    e.preventDefault();
    setSavingFundo(true);
    setMessage(null);
    try {
      const novo = await fundoService.cadastrarFundo(fundoForm);
      setFundos(prev => [novo, ...prev]);
      setFundoForm(INITIAL_FUNDO_FORM);
      setShowFundoModal(false);
      setMessage({
        type: 'success',
        text: `Fundo público "${novo.regiao_label}" cadastrado com sucesso! Já está disponível no Simulador de IR.`,
      });
    } catch (err) {
      console.error('Erro ao cadastrar fundo público:', err);
      setMessage({ type: 'error', text: err.message || 'Erro ao cadastrar fundo público.' });
    } finally {
      setSavingFundo(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500';

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-amber-600" />
              Homologação de ONGs & Fundos Públicos
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Validação cadastral (RF06), conferência do vínculo fiscal (ECA/IDOSO) e gestão de fundos públicos municipais/estaduais.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFundoModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Cadastrar Fundo Público (ECA / FMI)
            </button>
            <button
              onClick={() => (activeTab === 'ongs' ? carregarOngs() : carregarFundos())}
              disabled={loading || loadingFundos}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${(loading || loadingFundos) ? 'animate-spin' : ''}`} />
              Recarregar
            </button>
          </div>
        </div>

        {/* Abas de Navegação */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleTabChange('ongs')}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'ongs'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            ONGs Pendentes ({ongs.length})
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('fundos')}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'fundos'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Landmark className="w-4 h-4" />
            Fundos Públicos (ECA / FMI) ({fundos.length})
          </button>
        </div>

        {message && (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-3">
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <p className="text-sm font-medium">{message.text}</p>
            </div>
            <button onClick={() => setMessage(null)} className="p-1 hover:opacity-70">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ABA 1: ONGs Pendentes */}
        {activeTab === 'ongs' && (
          loading ? (
            <div className="text-center py-16">
              <RefreshCw className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Buscando instituições pendentes de análise...</p>
            </div>
          ) : ongs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">Tudo em dia!</h3>
              <p className="text-slate-500 text-sm mt-1">
                Nenhuma organização pendente de homologação no momento.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {ongs.map((ong) => (
                <div key={ong.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                        <Building2 className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">{ong.nome}</h3>
                          {ong.categoria && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                              {ong.categoria}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono">CNPJ da ONG: {ong.cnpj || 'Não informado'}</p>
                      </div>
                    </div>

                    {ong.bio && <p className="text-sm text-slate-600 line-clamp-2">{ong.bio}</p>}

                    {/* Bloco/Selo de Vínculo Fiscal para Conferência do Admin */}
                    <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex flex-wrap items-center gap-x-6 gap-y-2">
                      <div className="flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                          Vínculo Fiscal:
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                          ong.fundo_tipo === 'IDOSO'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {ong.fundo_tipo || 'Não definido'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700">
                        <strong>Conselho / Fundo:</strong> {ong.fundo_nome || 'Não informado'}
                      </div>
                      <div className="text-xs text-slate-700 font-mono">
                        <strong>CNPJ do Fundo:</strong> {ong.fundo_cnpj || 'Não informado'}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {ong.cidade || 'São Paulo'} - {ong.estado || 'SP'}
                      </span>
                      {ong.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" />
                          {ong.email}
                        </span>
                      )}
                      {ong.telefone && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" />
                          {ong.telefone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex md:flex-col justify-end gap-3 min-w-[190px]">
                    <button
                      onClick={() => handleHomologar(ong.id, true)}
                      disabled={actionLoading === ong.id}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Aprovar / Homologar
                    </button>
                    <button
                      onClick={() => handleHomologar(ong.id, false)}
                      disabled={actionLoading === ong.id}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 font-semibold text-sm transition-all disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Reprovar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* ABA 2: Fundos Públicos (ECA / FMI) */}
        {activeTab === 'fundos' && (
          loadingFundos ? (
            <div className="text-center py-16">
              <RefreshCw className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Carregando fundos públicos cadastrados...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {fundos.map((fundo) => (
                <div key={fundo.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {fundo.esfera || 'Municipal'} · {fundo.estado}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{fundo.regiao_label}</h3>
                      <p className="text-xs text-slate-500">{fundo.cidade} - {fundo.estado}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${fundo.ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                      {fundo.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-blue-800">ECA (DARF 3351)</span>
                        {fundo.eca_portal_url && (
                          <a href={fundo.eca_portal_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                            Portal <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="font-semibold text-slate-800">{fundo.eca_nome}</p>
                      <p className="font-mono text-slate-600">CNPJ: {fundo.eca_cnpj}</p>
                      {fundo.eca_banco_info && <p className="text-slate-500">{fundo.eca_banco_info}</p>}
                    </div>

                    <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-rose-800">FMI / Idoso (DARF 9090 / 6023)</span>
                        {fundo.idoso_portal_url && (
                          <a href={fundo.idoso_portal_url} target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:underline inline-flex items-center gap-1">
                            Portal <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="font-semibold text-slate-800">{fundo.idoso_nome}</p>
                      <p className="font-mono text-slate-600">CNPJ: {fundo.idoso_cnpj}</p>
                      {fundo.idoso_banco_info && <p className="text-slate-500">{fundo.idoso_banco_info}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Modal: Cadastrar Novo Fundo Público (ECA / FMI) */}
      {showFundoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-6 h-6 text-emerald-600" />
                <h2 className="text-xl font-bold text-slate-900">Cadastrar Fundo Público (ECA / FMI)</h2>
              </div>
              <button onClick={() => setShowFundoModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCadastrarFundo} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rótulo da Região (Dropdown do Simulador) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Campinas - SP"
                    value={fundoForm.regiao_label}
                    onChange={e => setFundoForm(p => ({ ...p, regiao_label: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cidade *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Campinas"
                    value={fundoForm.cidade}
                    onChange={e => setFundoForm(p => ({ ...p, cidade: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">UF *</label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      placeholder="SP"
                      value={fundoForm.estado}
                      onChange={e => setFundoForm(p => ({ ...p, estado: e.target.value.toUpperCase() }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Esfera *</label>
                    <select
                      value={fundoForm.esfera}
                      onChange={e => setFundoForm(p => ({ ...p, esfera: e.target.value }))}
                      className={inputClass}
                    >
                      <option value="Municipal">Municipal</option>
                      <option value="Estadual">Estadual</option>
                      <option value="Nacional">Nacional</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Dados ECA */}
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800">Dados do Fundo da Criança (ECA)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nome oficial do fundo ECA *"
                    value={fundoForm.eca_nome}
                    onChange={e => setFundoForm(p => ({ ...p, eca_nome: e.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    placeholder="CNPJ do fundo ECA *"
                    value={fundoForm.eca_cnpj}
                    onChange={e => setFundoForm(p => ({ ...p, eca_cnpj: maskCNPJ(e.target.value) }))}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    placeholder="Dados bancários (Banco · Ag · C/C)"
                    value={fundoForm.eca_banco_info}
                    onChange={e => setFundoForm(p => ({ ...p, eca_banco_info: e.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="url"
                    placeholder="URL Portal Oficial ECA (https://...)"
                    value={fundoForm.eca_portal_url}
                    onChange={e => setFundoForm(p => ({ ...p, eca_portal_url: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Dados FMI */}
              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-800">Dados do Fundo do Idoso (FMI)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nome oficial do fundo FMI *"
                    value={fundoForm.idoso_nome}
                    onChange={e => setFundoForm(p => ({ ...p, idoso_nome: e.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    placeholder="CNPJ do fundo FMI *"
                    value={fundoForm.idoso_cnpj}
                    onChange={e => setFundoForm(p => ({ ...p, idoso_cnpj: maskCNPJ(e.target.value) }))}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    placeholder="Dados bancários (Banco · Ag · C/C)"
                    value={fundoForm.idoso_banco_info}
                    onChange={e => setFundoForm(p => ({ ...p, idoso_banco_info: e.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="url"
                    placeholder="URL Portal Oficial FMI (https://...)"
                    value={fundoForm.idoso_portal_url}
                    onChange={e => setFundoForm(p => ({ ...p, idoso_portal_url: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFundoModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingFundo}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm disabled:opacity-50"
                >
                  {savingFundo ? 'Salvando...' : 'Salvar Fundo Público'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
