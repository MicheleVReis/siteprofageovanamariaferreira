import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  MessageCircle,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Tag
} from 'lucide-react';
import { EbookItem, EbookSubject } from '../types';
import {
  createInfinitePayCheckoutLink,
  getStoredEbooks,
  INFINITEPAY_TAG
} from '../services/storage';

interface EbooksSectionProps {
  isTeacher?: boolean;
  onOpenManageEbooks: () => void;
  onOpenContact?: (courseName?: string) => void;
}

const SUBJECT_FILTERS: ('Todos' | EbookSubject)[] = [
  'Todos',
  'Matemática',
  'Física',
  'ENEM & Vestibulares',
  'Geral'
];

export const EbooksSection: React.FC<EbooksSectionProps> = ({
  isTeacher = false,
  onOpenManageEbooks
}) => {
  const [ebooks, setEbooks] = useState<EbookItem[]>(() =>
    getStoredEbooks().filter((item) => item.active)
  );
  const [selectedSubject, setSelectedSubject] = useState<'Todos' | EbookSubject>('Todos');
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    const syncEbooks = () => {
      setEbooks(getStoredEbooks().filter((item) => item.active));
    };
    window.addEventListener('geo:ebooks-updated', syncEbooks);
    window.addEventListener('storage', syncEbooks);
    return () => {
      window.removeEventListener('geo:ebooks-updated', syncEbooks);
      window.removeEventListener('storage', syncEbooks);
    };
  }, []);

  const filteredEbooks = ebooks.filter((ebook) =>
    selectedSubject === 'Todos' ? true : ebook.subject === selectedSubject
  );

  const handleBuyEbook = async (ebook: EbookItem) => {
    if (ebook.checkoutUrl && ebook.checkoutUrl.trim()) {
      window.open(ebook.checkoutUrl.trim(), '_blank', 'noopener,noreferrer');
      return;
    }

    setOpeningId(ebook.id);
    try {
      const url = await createInfinitePayCheckoutLink({
        courseId: ebook.id,
        courseTitle: `E-book: ${ebook.title}`,
        amountReais: ebook.price,
        orderNsu: `ebook-${ebook.id}-${Date.now()}`
      });
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setOpeningId(null);
    }
  };

  const getSubjectStyle = (subject: EbookSubject) => {
    switch (subject) {
      case 'Matemática':
        return {
          pill: 'bg-[#F2EEFF] text-[#3B14E2] border-[#DDD0FE]',
          coverGradient: 'from-[#1C0A5C] via-[#3B14E2] to-[#5B2EFF]'
        };
      case 'Física':
        return {
          pill: 'bg-[#FAF5FF] text-[#7C3AED] border-[#E9D5FF]',
          coverGradient: 'from-[#2A0B5E] via-[#6D28D9] to-[#9333EA]'
        };
      case 'ENEM & Vestibulares':
        return {
          pill: 'bg-amber-50 text-amber-800 border-amber-200',
          coverGradient: 'from-[#0D0B24] via-[#26166A] to-[#B45309]'
        };
      default:
        return {
          pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          coverGradient: 'from-[#064E3B] via-[#047857] to-[#0D9488]'
        };
    }
  };

  const formatPriceBR = (value: number) =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

  return (
    <section
      id="ebooks"
      className="w-full max-w-[1560px] py-16 sm:py-24 px-6 sm:px-10 lg:px-12 xl:px-14 relative bg-white scroll-mt-10"
    >
      {/* Luzes de fundo sutis */}
      <div className="absolute top-10 right-1/4 w-[480px] h-[300px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-10 left-1/4 w-[480px] h-[300px] bg-[#3B14E2]/5 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Cabeçalho da Seção */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[13px] sm:text-[14px] font-bold uppercase tracking-wider mb-5 shadow-xs">
          <BookOpen className="w-4 h-4 text-emerald-600" />
          <span>BIBLIOTECA DIGITAL • E-BOOKS EM PDF</span>
        </div>

        <h2 className="text-[32px] sm:text-[44px] lg:text-[50px] font-extrabold font-heading text-[#0D0B24] leading-[1.12] tracking-tight mb-4">
          E-books Exclusivos da{' '}
          <span className="bg-gradient-to-r from-[#3B14E2] via-[#5B2EFF] to-emerald-600 bg-clip-text text-transparent">
            Profa. Geovana
          </span>
        </h2>

        <p className="text-[16px] sm:text-[18.5px] text-[#0D0B24]/80 leading-relaxed font-body max-w-3xl">
          Guias práticos, resumos ilustrados, mapas mentais e listas comentadas em PDF para você estudar em qualquer lugar no seu celular, tablet ou computador.
        </p>

        {isTeacher && (
          <button
            type="button"
            onClick={onOpenManageEbooks}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B14E2] hover:bg-[#2509A6] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#3B14E2]/25 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F5A300]" />
            <span>Gerenciar / Adicionar E-books</span>
          </button>
        )}

        {/* Filtros por categoria (aparecem quando houver e-books publicados) */}
        {ebooks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center p-1.5 mt-8 bg-[#F8F7FD] rounded-full border border-slate-200/80 shadow-xs gap-1.5">
            {SUBJECT_FILTERS.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setSelectedSubject(subject)}
                className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                  selectedSubject === subject
                    ? 'bg-[#3B14E2] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#3B14E2] hover:bg-white'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Conteúdo: Lista de E-books ou Estado Vazio para a Professora Cadastrar */}
      <div className="relative z-10 max-w-6xl mx-auto">
        {ebooks.length === 0 ? (
          <div className="rounded-[32px] bg-gradient-to-br from-[#FAF8FF] via-white to-emerald-50/40 border-2 border-dashed border-[#3B14E2]/25 p-8 sm:p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3B14E2] to-[#2509A6] text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#3B14E2]/25">
              <BookOpen className="w-8 h-8 text-[#F5A300]" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-black uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Espaço Dedicado aos E-books</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-heading text-[#0D0B24] mb-2.5">
              Novos E-books da Profa. Geovana em Breve!
            </h3>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed mb-7">
              Esta vitrine já está pronta para receber os e-books, apostilas e guias em PDF da professora. Assim que forem cadastrados no Painel da Professora, eles aparecerão automaticamente aqui com capa, descrição e botão de download ou compra.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`https://wa.me/5535984121944?text=${encodeURIComponent(
                  'Olá Profa. Geovana! Gostaria de saber sobre os seus e-books de Matemática e Física.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-700 hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar sobre E-books no WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onOpenManageEbooks}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F2EEFF] hover:bg-[#EAE3FB] text-[#3B14E2] border border-[#DDD0FE] font-extrabold text-xs sm:text-sm transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Área da Professora: Cadastrar E-books</span>
              </button>
            </div>
          </div>
        ) : filteredEbooks.length === 0 ? (
          <div className="rounded-3xl bg-[#F8F7FD] border border-slate-200 p-10 text-center">
            <p className="text-sm font-bold text-slate-600">
              Nenhum e-book publicado na categoria <strong>{selectedSubject}</strong> ainda.
            </p>
            <button
              type="button"
              onClick={() => setSelectedSubject('Todos')}
              className="mt-3 text-xs font-extrabold text-[#3B14E2] hover:underline cursor-pointer"
            >
              Ver todos os e-books
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredEbooks.map((ebook) => {
              const style = getSubjectStyle(ebook.subject);
              const isFree = ebook.price <= 0;

              return (
                <article
                  key={ebook.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#3B14E2]/30 transition-all duration-300 overflow-hidden flex flex-col group"
                >
                  {/* Capa do E-book */}
                  <div className="relative h-56 overflow-hidden bg-slate-900">
                    {ebook.coverUrl ? (
                      <img
                        src={ebook.coverUrl}
                        alt={`Capa do e-book ${ebook.title}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${style.coverGradient} p-6 flex flex-col justify-between text-white relative`}
                      >
                        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#F5A300]">
                            E-BOOK OFICIAL • GEO
                          </span>
                          <BookOpen className="w-5 h-5 text-white/80" />
                        </div>
                        <div>
                          <h4 className="text-lg font-black font-heading leading-snug line-clamp-3">
                            {ebook.title}
                          </h4>
                          <p className="text-[11px] text-white/75 mt-1.5 font-semibold">
                            Profa. Geovana Ferreira
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Selo superior esquerdo */}
                    {(ebook.badge || isFree) && (
                      <span
                        className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[10.5px] font-black uppercase tracking-wider shadow-md ${
                          isFree
                            ? 'bg-emerald-500 text-white'
                            : 'bg-[#F5A300] text-[#0D0B24]'
                        }`}
                      >
                        {ebook.badge || 'GRATUITO'}
                      </span>
                    )}
                  </div>

                  {/* Corpo do Card */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${style.pill}`}
                        >
                          <Tag className="w-3 h-3" />
                          <span>{ebook.subject}</span>
                        </span>

                        {ebook.pages && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            <span>{ebook.pages}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-extrabold font-heading text-[#0D0B24] leading-snug mb-2 group-hover:text-[#3B14E2] transition-colors">
                        {ebook.title}
                      </h3>

                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        {ebook.description}
                      </p>
                    </div>

                    {/* Rodapé: Preço e Botões de Ação */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-baseline justify-between">
                        {isFree ? (
                          <span className="text-xl font-black font-heading text-emerald-600">
                            Gratuito
                          </span>
                        ) : (
                          <div>
                            {ebook.oldPrice && ebook.oldPrice > ebook.price && (
                              <span className="text-xs text-slate-400 line-through block">
                                De {formatPriceBR(ebook.oldPrice)}
                              </span>
                            )}
                            <span className="text-2xl font-black font-heading text-[#3B14E2]">
                              {formatPriceBR(ebook.price)}
                            </span>
                          </div>
                        )}
                        <span className="text-[10.5px] font-bold text-slate-400 uppercase">
                          Formato PDF
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        {isFree ? (
                          ebook.fileUrl ? (
                            <a
                              href={ebook.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={ebook.fileName || undefined}
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Download className="w-4 h-4" />
                              <span>Baixar E-book (PDF)</span>
                            </a>
                          ) : (
                            <a
                              href={`https://wa.me/5535984121944?text=${encodeURIComponent(
                                `Olá Profa. Geovana! Gostaria de receber o e-book gratuito "${ebook.title}".`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>Receber no WhatsApp</span>
                            </a>
                          )
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={openingId === ebook.id}
                              onClick={() => handleBuyEbook(ebook)}
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#3B14E2] via-[#320EC9] to-[#2509A6] hover:brightness-110 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#3B14E2]/25 transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              <ShoppingBag className="w-4 h-4 text-[#F5A300]" />
                              <span>
                                {openingId === ebook.id
                                  ? 'Abrindo Pagamento...'
                                  : `Comprar E-book (${INFINITEPAY_TAG})`}
                              </span>
                              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                            </button>

                            <a
                              href={`https://wa.me/5535984121944?text=${encodeURIComponent(
                                `Olá Profa. Geovana! Tenho interesse no e-book "${ebook.title}" (${formatPriceBR(ebook.price)}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Tirar dúvidas / Pedir no WhatsApp</span>
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

