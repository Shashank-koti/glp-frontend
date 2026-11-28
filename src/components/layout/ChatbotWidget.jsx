import { translateContent } from '../../i18n/content';
import { useTranslation } from 'react-i18next';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  FaRobot,
  FaPaperPlane,
  FaTimes,
  FaCommentDots,
  FaRedo,
  FaExternalLinkAlt,
  FaSearch,
} from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const CHATBOT_API_DIRECT = 'https://chatbot-api.glppharmastandards.com/api/chat';
const CHATBOT_API_PROXY = '/api/chatbot-proxy/api/chat';

// Generate or retrieve unique session ID per user/session
const getOrCreateSessionId = () => {
  try {
    let sid = sessionStorage.getItem('glp_chatbot_session_id');
    if (!sid) {
      sid = 'glp-session-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem('glp_chatbot_session_id', sid);
    }
    return sid;
  } catch (e) {
    return 'glp-session-' + Date.now();
  }
};

const INITIAL_MESSAGE = {
  type: 'bot',
  content:
    'Hello! I am the **GLP Pharma AI Assistant**.\n\nAsk me about pharmaceutical impurity standards, API impurities, catalogue numbers, or CAS numbers.',
};

const SUGGESTED_QUERIES = [
  'Nitroso Impurities',
  'Atenolol Impurities',
  'Paracetamol Impurities',
  'Dabigatran Impurities',
];

export default function ChatbotWidget() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  // Reset chat and create a fresh session
  const handleResetChat = () => {
    const newSid = 'glp-session-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    try {
      sessionStorage.setItem('glp_chatbot_session_id', newSid);
    } catch (e) { }
    setSessionId(newSid);
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  // Dispatch message to GLP Pharma Chatbot API
  const sendChatMessage = async (textToSend) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage = textToSend.trim();
    setInput('');
    setMessages((prev) => [...prev, { type: 'user', content: userMessage }]);
    setIsLoading(true);

    // Determine target API endpoint
    // On www.glppharmastandards.com, direct API is CORS-allowed.
    // On localhost or other environments, proxy through Vite / Vercel to avoid CORS preflight rejection.
    const isProdDomain =
      typeof window !== 'undefined' &&
      window.location.hostname === 'www.glppharmastandards.com';

    const primaryUrl = isProdDomain ? CHATBOT_API_DIRECT : CHATBOT_API_PROXY;
    const fallbackUrl = isProdDomain ? CHATBOT_API_PROXY : CHATBOT_API_DIRECT;

    let responseData = null;

    try {
      // 1. Try primary endpoint
      const response = await fetch(primaryUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': i18n.resolvedLanguage,
        },
        body: JSON.stringify({
          message: userMessage,
          session_id: sessionId,
        }),
      });

      const data = await response.json();
      if (data.success || data.answer) {
        responseData = data;
      } else {
        throw new Error(data.answer || data.message || 'Request was not successful');
      }
    } catch (primaryErr) {
      // 2. Try fallback endpoint if primary fails
      try {
        const fallbackRes = await fetch(fallbackUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          'Accept-Language': i18n.resolvedLanguage,
          },
          body: JSON.stringify({
            message: userMessage,
            session_id: sessionId,
          }),
        });
        const fallbackData = await fallbackRes.json();
        if (fallbackData.success || fallbackData.answer) {
          responseData = fallbackData;
        } else {
          throw new Error(fallbackData.answer || 'Fallback request failed');
        }
      } catch (fallbackErr) {
        console.error('Chatbot API communication error:', primaryErr, fallbackErr);
      }
    }

    if (responseData && (responseData.success || responseData.answer)) {
      setMessages((prev) => [
        ...prev,
        {
          type: 'bot',
          content: responseData.answer || 'Here is the requested information.',
          translations: responseData.translations,
          product: responseData.product || null,
          related_products: responseData.related_products || [],
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          type: 'bot',
          content:
            "Sorry, I encountered an issue connecting to the AI Assistant. Please verify your connection or reach out to our team at **info@glppharmastandards.com**.",
        },
      ]);
    }

    setIsLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendChatMessage(input);
  };

  // Handle clicking a related product: can ask chatbot or navigate
  const handleSelectRelatedProduct = (productName) => {
    sendChatMessage(t('chatbot.tellMeMore', { name: productName }));
  };

  return (
    <div className="fixed bottom-6 right-3.5 sm:bottom-8 sm:right-4 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-[0_12px_45px_rgba(8,69,83,0.18)] w-[calc(100vw-28px)] sm:w-[410px] h-[540px] max-h-[82vh] flex flex-col mb-4 overflow-hidden border border-[#D9E8EC] transform transition-all duration-300 origin-bottom-right">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#084553] via-[#0B7285] to-[#1AA3B6] text-white p-3.5 sm:p-4 flex justify-between items-center shadow-md z-10">
            <div className="flex items-center gap-3">
              <div className="relative bg-white/20 p-2 rounded-xl backdrop-blur-xs">
                <FaRobot className="text-xl text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#084553] rounded-full"></span>
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg leading-tight font-heading">
                  {t('chatbot.glpAssistant')}
                </h3>
                <p className="text-[11px] text-white/90 flex items-center gap-1.5 font-body">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {t('chatbot.aiImpurityProductSearch')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetChat}
                className="p-2 hover:bg-white/20 rounded-full transition-colors text-white/90 hover:text-white"
                title={t('chatbot.startNewChat')}
                aria-label={t('chatbot.startNewChat2')}
              >
                <FaRedo className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                title={t('chatbot.closeChat')}
                aria-label={t('chatbot.closeChat')}
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#F8FBFC] flex flex-col gap-3.5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col max-w-[90%] ${msg.type === 'user' ? 'self-end items-end' : 'self-start items-start'
                  }`}
              >
                <div
                  className={`p-3.5 sm:p-4 rounded-2xl ${msg.type === 'user'
                    ? 'bg-gradient-to-r from-[#1AA3B6] to-[#0B7285] text-white rounded-tr-none shadow-xs'
                    : 'bg-white shadow-xs border border-[#E2EEF1] text-slate-800 rounded-tl-none w-full max-w-full'
                    }`}
                >
                  {msg.type === 'user' ? (
                    <div className="text-sm whitespace-pre-wrap break-words leading-relaxed font-body">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="text-[13.5px] leading-relaxed break-words overflow-hidden font-body">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h2: ({ node, ...props }) => (
                            <h2
                              className="text-sm sm:text-base font-bold mt-2.5 mb-1.5 text-[#084553] font-heading border-b border-slate-100 pb-1"
                              {...props}
                            />
                          ),
                          h3: ({ node, ...props }) => (
                            <h3
                              className="text-xs sm:text-sm font-bold mt-2 mb-1 text-[#0B7285] font-heading"
                              {...props}
                            />
                          ),
                          p: ({ node, ...props }) => (
                            <p className="mb-2 last:mb-0 leading-relaxed" {...props} />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul className="list-disc pl-4 mb-2 space-y-1 text-xs sm:text-sm" {...props} />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol
                              className="list-decimal pl-4 mb-2 space-y-1 text-xs sm:text-sm"
                              {...props}
                            />
                          ),
                          li: ({ node, ...props }) => <li className="mb-0.5" {...props} />,
                          a: ({ node, ...props }) => (
                            <a
                              className="text-[#1AA3B6] hover:text-[#084553] underline font-semibold break-all transition-colors inline-flex items-center gap-1"
                              target="_blank"
                              rel="noopener noreferrer"
                              {...props}
                            />
                          ),
                          strong: ({ node, ...props }) => (
                            <strong className="font-bold text-[#084553]" {...props} />
                          ),
                          em: ({ node, ...props }) => (
                            <em className="italic text-slate-600" {...props} />
                          ),
                          table: ({ node, ...props }) => (
                            <div className="overflow-x-auto my-2 rounded-lg border border-slate-200">
                              <table className="min-w-full text-xs text-left" {...props} />
                            </div>
                          ),
                          th: ({ node, ...props }) => (
                            <th className="bg-slate-100 p-2 font-bold text-[#084553] border-b" {...props} />
                          ),
                          td: ({ node, ...props }) => (
                            <td className="p-2 border-b border-slate-100" {...props} />
                          ),
                        }}
                      >
                        {msg.translations?.[i18n.resolvedLanguage]?.answer || translateContent(t, msg.content)}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Primary Matched Product Card */}
                {msg.product && (
                  <div className="mt-2.5 bg-white p-3.5 rounded-xl shadow-xs border border-[#1AA3B6]/30 w-full text-xs">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B7285] bg-[#E2F5F8] px-2 py-0.5 rounded-full">
                        {t('chatbot.targetProduct')}
                      </span>
                      {msg.product.catalogue_number && (
                        <span className="text-[10px] font-mono text-slate-500">
                          Cat: {msg.product.catalogue_number}
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-[#084553] text-sm mb-1 leading-snug">
                      {msg.product.product_name}
                    </p>
                    {msg.product.cas_number && (
                      <p className="text-slate-500 text-[11px] mb-2 font-mono">
                        CAS: {msg.product.cas_number}
                      </p>
                    )}
                    <a
                      href={
                        msg.product.website_slug
                          ? `/products-view/${msg.product.website_slug}`
                          : `/products-view/${encodeURIComponent(
                            msg.product.product_name.replace(/\s+/g, '-')
                          )}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1AA3B6] hover:text-[#084553] transition-colors"
                    >
                      <span>{t('chatbot.viewProductDetails')}</span>
                      <FaExternalLinkAlt className="text-[10px]" />
                    </a>
                  </div>
                )}

                {/* Related Products Recommendations */}
                {msg.related_products && msg.related_products.length > 0 && (
                  <div className="mt-2.5 w-full bg-white p-3 rounded-xl border border-[#E2EEF1]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center justify-between">
                      <span>{t('chatbot.relatedImpurities')}</span>
                      <span className="text-[10px] font-normal text-slate-400">
                        {t('chatbot.clickToAskAiOrView')}
                      </span>
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {msg.related_products.slice(0, 5).map((rp, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 bg-[#F8FBFC] hover:bg-[#E8F7F9] p-2 rounded-lg border border-[#E2EEF1] transition-colors group"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectRelatedProduct(rp.product_name)}
                            className="text-left text-xs font-semibold text-[#084553] hover:text-[#1AA3B6] transition-colors line-clamp-1 flex-1"
                            title={t('chatbot.askAbout', { name: rp.product_name })}
                          >
                            {rp.product_name}
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {rp.catalogue_number && (
                              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline-block">
                                {rp.catalogue_number}
                              </span>
                            )}
                            {rp.url && (
                              <a
                                href={rp.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-400 hover:text-[#1AA3B6] p-1 transition-colors"
                                title={t('chatbot.openProduct')}
                              >
                                <FaExternalLinkAlt className="text-[10px]" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Quick Suggestions for first turn */}
            {messages.length === 1 && (
              <div className="pt-2">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  {t('chatbot.suggestedQuestions')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUERIES.map((query, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendChatMessage(translateContent(t, query))}
                      className="text-xs bg-white text-[#084553] hover:bg-[#E8F7F9] hover:text-[#1AA3B6] border border-[#D9E8EC] hover:border-[#1AA3B6]/40 px-3 py-1.5 rounded-full transition-all text-left shadow-2xs font-medium"
                    >
                      {translateContent(t, query)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="self-start max-w-[85%] bg-white shadow-xs border border-[#E2EEF1] p-3.5 rounded-2xl rounded-tl-none flex items-center gap-2">
                <div className="flex gap-1 items-center">
                  <div
                    className="w-2 h-2 bg-[#1AA3B6] rounded-full animate-bounce"
                    style={{ animationDelay: '0ms' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-[#1AA3B6] rounded-full animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-[#1AA3B6] rounded-full animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  ></div>
                </div>
                <span className="text-xs text-slate-500 font-body">{t('chatbot.searchingDatabase')}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-[#E2EEF1]">
            <form onSubmit={handleSubmit} className="flex gap-2 items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.askPlaceholder')}
                className="flex-1 bg-[#F8FBFC] text-xs sm:text-sm border border-slate-200 rounded-full px-4 py-2.5 focus:outline-none focus:border-[#1AA3B6] focus:ring-1 focus:ring-[#1AA3B6] transition-shadow min-w-0 font-body text-slate-800 placeholder:text-slate-400"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-[#1AA3B6] hover:bg-[#0B7285] text-white p-3 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 shadow-xs"
                title={t('chatbot.sendMessage')}
                aria-label={t('contact.sendMessage')}
              >
                <FaPaperPlane className="text-xs sm:text-sm" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-[#1AA3B6] to-[#0B7285] text-white p-2.5 sm:p-3 rounded-full shadow-[0_4px_16px_rgba(26,163,182,0.4)] hover:shadow-[0_6px_22px_rgba(26,163,182,0.55)] hover:-translate-y-1 hover:scale-105 transition-all duration-300 flex items-center justify-center group relative cursor-pointer"
          aria-label={t('chatbot.openAiChatbot')}
        >
          <FaCommentDots className="text-[20px] sm:text-[24px]" />

          {/* Tooltip on hover (desktop only) */}
          <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-white text-[#084553] border border-[#D9E8EC] text-xs font-bold py-2 px-3.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap hidden md:flex items-center gap-1.5 font-heading">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {t('chatbot.askGlpAiAssistant')}
            <div className="absolute top-1/2 -translate-y-1/2 -right-1.5 border-y-6 border-y-transparent border-l-6 border-l-white"></div>
          </span>
        </button>
      )}
    </div>
  );
}
