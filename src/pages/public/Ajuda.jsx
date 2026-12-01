import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Heart, ShieldCheck, CreditCard, Users, MessageCircle, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { motionTokens } from '../../utils/motion';

const faqData = [
  {
    category: "Sobre as Doações",
    icon: Heart,
    questions: [
      { q: "O DoaHub recebe ou repassa o dinheiro?", a: "Não. O DoaHub ajuda a encontrar causas, simular limites fiscais e organizar registros. O recolhimento é feito pelo próprio contribuinte no banco ou no canal oficial indicado pelo Fundo Público. Para apoio sem vínculo fiscal, o pagamento ocorre no canal oficial da instituição." },
      { q: "Como faço o recolhimento do DARF?", a: "O simulador apresenta os dados e orientações para a destinação. A emissão oficial do DARF deve ser concluída no programa da Receita Federal ou no canal oficial aplicável. O pagamento é feito diretamente pelo contribuinte, fora do DoaHub." },
      { q: "Qual é a diferença entre ano-calendário e DAA?", a: "No ano-calendário, a destinação é feita ao longo do ano, observados os limites aplicáveis. Na Declaração de Ajuste Anual (DAA), a destinação é informada durante o preenchimento da declaração. Confira sempre as condições vigentes com a Receita Federal ou um contador." },
      { q: "O que é o planejamento recorrente?", a: "É uma forma de organizar lembretes mensais, trimestrais ou anuais. O DoaHub não armazena cartão nem realiza débito automático: você faz cada recolhimento diretamente no seu banco ou no canal do Fundo Público." }
    ]
  },
  {
    category: "Segurança e privacidade",
    icon: ShieldCheck,
    questions: [
      { q: "O DoaHub cobra taxas sobre as destinações?", a: "O DoaHub não processa nem retém valores de destinações. O recolhimento é realizado diretamente pelo contribuinte ao Fundo Público ou à instituição, conforme o canal indicado." },
      { q: "Como meus dados do simulador são tratados?", a: "Os valores de renda e imposto devido usados na simulação são calculados no navegador e não são gravados nas tabelas do sistema. Não solicitamos dados de cartão nem fazemos cobrança." },
      { q: "O PDF do DoaHub é o recibo fiscal oficial?", a: "Não. O comprovante do DoaHub registra a simulação e a destinação no sistema. O recibo fiscal oficial dedutível é emitido pelo Fundo Público ou Conselho de Direitos após a compensação bancária." }
    ]
  },
  {
    category: "Para ONGs",
    icon: Users,
    questions: [
      { q: "Como cadastrar minha ONG?", a: "Acesse 'Cadastrar ONG' e informe os dados da instituição, o CNPJ e, quando houver, o vínculo com Fundo Público. O fluxo solicita documentos institucionais e certificado do Conselho de Direitos para análise administrativa." },
      { q: "Como envio comprovantes?", a: "No painel de destinações, consulte o registro correspondente e use a opção de anexar documento, quando disponível. O comprovante fiscal oficial continua sendo emitido pelo Fundo Público ou Conselho após a compensação." }
    ]
  }
];

function AccordionItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-graphite/5 last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-6 flex items-center justify-between text-left group"
      >
        <span className={`text-lg font-bold transition-colors ${isOpen ? 'text-emerald' : 'text-graphite-dark group-hover:text-emerald'}`}>{question}</span>
        <ChevronDown className={`w-5 h-5 text-graphite-light transition-transform duration-default ${isOpen ? 'rotate-180 text-emerald' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ ...motionTokens.default, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-graphite-light font-medium leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Ajuda() {
  const [activeTab, setActiveTab] = useState(0);

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={motionTokens.page}
      className="flex flex-col w-full"
    >

      {/* Search Hero */}
      <section className="bg-emerald pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="max-w-4xl mx-auto text-center flex flex-col gap-8 relative z-10">
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl md:text-6xl font-display font-extrabold text-white tracking-tight">Como podemos ajudar?</h1>
            <p className="text-white/80 text-lg font-medium">Encontre respostas rápidas para suas dúvidas sobre doações, segurança e gestão.</p>
          </div>

          <div className="relative max-w-2xl mx-auto w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-graphite-light" />
            <input
              type="text"
              placeholder="Ex: Como baixar meu recibo, Taxas da plataforma..."
              className="w-full py-5 pl-16 pr-6 rounded-[2rem] bg-white shadow-2xl shadow-emerald-dark/20 text-graphite-dark font-medium focus:ring-4 focus:ring-white/20 outline-none transition-all"
            />
          </div>
        </div>
      </section>

      {/* Category Icons */}
      <section className="py-12 bg-ice px-6 border-b border-graphite/5">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {faqData.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTab(idx)}
              className={`p-6 rounded-[2rem] border transition-all flex flex-col items-center gap-4 group ${activeTab === idx ? 'bg-white border-emerald shadow-lg' : 'bg-white/50 border-transparent hover:bg-white hover:shadow-md'}`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${activeTab === idx ? 'bg-emerald text-white' : 'bg-ice text-graphite-light group-hover:bg-emerald/5 group-hover:text-emerald'}`}>
                <cat.icon className="w-6 h-6" />
              </div>
              <span className={`text-sm font-bold tracking-tight ${activeTab === idx ? 'text-graphite-dark' : 'text-graphite-light'}`}>{cat.category}</span>
            </button>
          ))}
          <div className="p-6 rounded-[2rem] bg-white border border-transparent shadow-sm flex flex-col items-center gap-4 opacity-50 cursor-not-allowed hidden md:flex">
            <div className="w-12 h-12 rounded-2xl bg-ice text-graphite-light flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <span className="text-sm font-bold tracking-tight text-graphite-light">Financeiro</span>
          </div>
        </div>
      </section>

      {/* Accordion List */}
      <section className="py-20 px-6 bg-white min-h-[500px]">
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-emerald rounded-full"></div>
            <h2 className="text-2xl font-display font-bold text-graphite-dark">{faqData[activeTab].category}</h2>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-graphite/5 px-8 md:px-10 shadow-sm">
            {faqData[activeTab].questions.map((item, idx) => (
              <AccordionItem key={idx} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Support CTA */}
      <section className="py-24 bg-ice px-6">
        <div className="max-w-4xl mx-auto rounded-[3rem] bg-graphite-dark p-10 md:p-16 flex flex-col items-center text-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10">
            <MessageCircle className="w-40 h-40 text-emerald" />
          </div>
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald flex items-center justify-center shadow-lg shadow-emerald/30 mb-2">
              <HelpCircle className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white">Ainda não encontrou o que procura?</h3>
            <p className="text-white/60 text-lg max-w-xl">Nossa equipe está disponível 24/7 para ajudar você. Resposta média em menos de 1 hora.</p>
          </div>
          <div className="relative z-10 flex flex-wrap justify-center gap-4">

            <PremiumButton variant="glass" size="lg" className="border-white/10 hover:bg-white/5 text-white">Enviar E-mail</PremiumButton>
          </div>
        </div>
      </section>

    </motion.div>
  );
}
