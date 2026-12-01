import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import { DonorProvider } from './contexts/DonorContext';
import { CampaignProvider } from './contexts/CampaignContext';
import { NavHeader, Footer } from './layouts';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

const lazyPage = (loader, exportName) => lazy(() => loader().then((module) => ({ default: module[exportName] })));
const Landing = lazyPage(() => import('./pages/public/Landing'), 'Landing');
const QuemSomos = lazyPage(() => import('./pages/public/QuemSomos'), 'QuemSomos');
const Transparencia = lazyPage(() => import('./pages/public/Transparencia'), 'Transparencia');
const Ajuda = lazyPage(() => import('./pages/public/Ajuda'), 'Ajuda');
const SimuladorIR = lazyPage(() => import('./pages/public/SimuladorIR'), 'SimuladorIR');
const VerificarComprovante = lazyPage(() => import('./pages/public/VerificarComprovante'), 'VerificarComprovante');
const Login = lazyPage(() => import('./pages/auth/Login'), 'Login');
const Cadastro = lazyPage(() => import('./pages/auth/Cadastro'), 'Cadastro');
const DoadorHome = lazyPage(() => import('./pages/doador/DoadorHome'), 'DoadorHome');
const Campanha = lazyPage(() => import('./pages/doador/Campanha'), 'Campanha');
const ExplorarCampanhas = lazyPage(() => import('./pages/doador/ExplorarCampanhas'), 'ExplorarCampanhas');
const Checkout = lazyPage(() => import('./pages/doador/Checkout'), 'Checkout');
const Obrigado = lazyPage(() => import('./pages/doador/Obrigado'), 'Obrigado');
const Historico = lazyPage(() => import('./pages/doador/Historico'), 'Historico');
const MinhasDoacoes = lazyPage(() => import('./pages/doador/MinhasDoacoes'), 'MinhasDoacoes');
const PlanejamentoRecorrencia = lazyPage(() => import('./pages/doador/PlanejamentoRecorrencia'), 'PlanejamentoRecorrencia');
const OnboardingStep1 = lazyPage(() => import('./pages/ong/OnboardingStep1'), 'OnboardingStep1');
const OnboardingStep2 = lazyPage(() => import('./pages/ong/OnboardingStep2'), 'OnboardingStep2');
const DashboardONG = lazyPage(() => import('./pages/ong/DashboardONG'), 'DashboardONG');
const PerfilInstituicao = lazyPage(() => import('./pages/ong/PerfilInstituicao'), 'PerfilInstituicao');
const OnboardingSuccess = lazyPage(() => import('./pages/ong/OnboardingSuccess'), 'OnboardingSuccess');
const AdminDashboard = lazyPage(() => import('./pages/admin/AdminDashboard'), 'AdminDashboard');
const AdminHomologacao = lazyPage(() => import('./pages/admin/AdminHomologacao'), 'AdminHomologacao');
const AdminRelatorios = lazyPage(() => import('./pages/admin/AdminRelatorios'), 'AdminRelatorios');
const Configuracoes = lazyPage(() => import('./pages/shared/Configuracoes'), 'Configuracoes');
const NotFound = lazyPage(() => import('./pages/shared/NotFound'), 'NotFound');

function PageLoading() {
  return <div className="min-h-[60vh] flex items-center justify-center text-emerald font-semibold">Carregando…</div>;
}

function SafePage({ children }) {
  return <ErrorBoundary><Suspense fallback={<PageLoading />}>{children}</Suspense></ErrorBoundary>;
}

/**
 * Utility to scroll to TOP on every route change
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route path="/" element={<SafePage><Landing /></SafePage>} />
        <Route path="/quem-somos" element={<SafePage><QuemSomos /></SafePage>} />
        <Route path="/transparencia" element={<SafePage><Transparencia /></SafePage>} />
        <Route path="/ajuda" element={<SafePage><Ajuda /></SafePage>} />
        <Route path="/simulador-ir" element={<SafePage><SimuladorIR /></SafePage>} />
        <Route path="/simulador" element={<SafePage><SimuladorIR /></SafePage>} />
        <Route path="/verificar-comprovante" element={<SafePage><VerificarComprovante /></SafePage>} />

        {/* Auth */}
        <Route path="/login" element={<SafePage><Login /></SafePage>} />
        <Route path="/cadastro" element={<SafePage><Cadastro /></SafePage>} />
        <Route path="/cadastrar-ong" element={<SafePage><OnboardingStep1 /></SafePage>} />

        {/* Doador e Exploração */}
        <Route path="/doador" element={<ProtectedRoute allowedRoles={['doador', 'admin']}><SafePage><DoadorHome /></SafePage></ProtectedRoute>} />
        <Route path="/explorar" element={<SafePage><ExplorarCampanhas /></SafePage>} />
        <Route path="/campanhas" element={<SafePage><ExplorarCampanhas /></SafePage>} />
        <Route path="/campanha/:id" element={<SafePage><Campanha /></SafePage>} />
        <Route path="/checkout/:id" element={<ProtectedRoute allowedRoles={['doador', 'admin']}><SafePage><Checkout /></SafePage></ProtectedRoute>} />
        <Route path="/obrigado" element={<SafePage><Obrigado /></SafePage>} />
        <Route path="/doador/historico" element={<ProtectedRoute allowedRoles={['doador', 'admin']}><SafePage><Historico /></SafePage></ProtectedRoute>} />
        <Route path="/doador/doacoes" element={<ProtectedRoute allowedRoles={['doador', 'admin']}><SafePage><MinhasDoacoes /></SafePage></ProtectedRoute>} />
        <Route path="/doador/planejamento" element={<ProtectedRoute allowedRoles={['doador', 'admin']}><SafePage><PlanejamentoRecorrencia /></SafePage></ProtectedRoute>} />

        {/* ONG e Instituição */}
        <Route path="/instituicao/:id" element={<SafePage><PerfilInstituicao /></SafePage>} />
        <Route path="/ong/onboarding/1" element={<SafePage><OnboardingStep1 /></SafePage>} />
        <Route path="/ong/onboarding/2" element={<SafePage><OnboardingStep2 /></SafePage>} />
        <Route path="/ong/onboarding/sucesso" element={<SafePage><OnboardingSuccess /></SafePage>} />
        <Route path="/ong/dashboard" element={<ProtectedRoute allowedRoles={['ong', 'admin']}><SafePage><DashboardONG /></SafePage></ProtectedRoute>} />
        
        {/* Admin RBAC Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><SafePage><AdminDashboard /></SafePage></ProtectedRoute>} />
        <Route path="/admin/homologacao" element={<ProtectedRoute allowedRoles={['admin']}><SafePage><AdminHomologacao /></SafePage></ProtectedRoute>} />
        <Route path="/admin/relatorios" element={<ProtectedRoute allowedRoles={['admin']}><SafePage><AdminRelatorios /></SafePage></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><SafePage><AdminDashboard /></SafePage></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/configuracoes" element={<ProtectedRoute><SafePage><Configuracoes /></SafePage></ProtectedRoute>} />
        <Route path="*" element={<SafePage><NotFound /></SafePage>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DonorProvider>
        <CampaignProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex flex-col min-h-screen">
              <NavHeader />
              <main className="flex-grow">
                <AppRoutes />
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </CampaignProvider>
      </DonorProvider>
    </AuthProvider>
  );
}

