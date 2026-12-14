import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Send, RotateCcw, ChevronDown, ChevronUp, Phone } from 'lucide-react';
import { QUICK_PROMPTS, WELCOME_MESSAGE, getChatbotReply } from '../data/chatbotData';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export default function QuickBiteChatWidget({ onClearSearch }) {
  const { itemCount, applyVoucher, openCart, setIsDeliveryModalOpen } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const handleChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Lock background scroll only when open as a mobile bottom sheet
  useBodyScrollLock(isOpen && isMobile);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setInputValue('');
    setIsTyping(false);
    setShowSuggestions(true);
  };

  const sendMessage = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const minDelay = new Promise((resolve) => setTimeout(resolve, 350));
    const [reply] = await Promise.all([getChatbotReply(text), minDelay]);

    setMessages((prev) => [
      ...prev,
      {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        actions: reply.actions || [],
      },
    ]);
    setIsTyping(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const closeOnAction = () => {
    setIsOpen(false);
  };

  const handleActionClick = async (action) => {
    if (!action) return;

    if (action.type === 'applyVoucher') {
      try {
        await applyVoucher(action.code);
        showToast(`Voucher ${action.code} (20% OFF) applied to your cart!`, 'success');
      } catch (error) {
        showToast(error?.response?.data?.message || error.message || 'Could not apply voucher', 'error');
      }
      return;
    }

    if (action.type === 'scrollCategory') {
      if (isMobile) closeOnAction();
      if (onClearSearch) onClearSearch();
      if (location.pathname !== '/') {
        navigate('/', { state: { scrollTo: action.target } });
        return;
      }
      setTimeout(() => {
        const el = document.getElementById(action.target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    if (action.type === 'navigate') {
      if (isMobile) closeOnAction();
      navigate(action.to);
      return;
    }

    if (action.type === 'openDeliveryModal') {
      closeOnAction();
      setIsDeliveryModalOpen(true);
      return;
    }

    if (action.type === 'openCart') {
      closeOnAction();
      openCart();
    }
  };

  return (
    <>
      {/* Floating Bottom-Right Launcher */}
      {!isOpen && (
        <div
          className={`fixed right-3 sm:right-5 z-40 transition-all duration-200 ${
            itemCount > 0 ? 'bottom-20 md:bottom-5' : 'bottom-4 sm:bottom-5'
          }`}
          data-testid="chat-launcher-wrapper"
        >
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group flex items-center gap-1.5 focus:outline-none"
            aria-label="Open QuickBite Help Assistant"
            data-testid="chat-launcher-btn"
          >
            <span className="hidden min-[360px]:inline-flex items-center bg-white text-[#0078AE] border border-blue-100 shadow-lg rounded-l-full rounded-tr-full px-3.5 py-2 text-xs sm:text-sm font-extrabold tracking-tight group-hover:bg-[#E6F3FA]/70 transition-colors">
              QuickBite Help
            </span>

            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-xl border-2 border-[#0078AE]/20 flex items-center justify-center relative group-hover:scale-105 active:scale-95 transition-transform">
              <img
                src="/favicon.png?v=3"
                alt="QuickBite Help"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
              />
              <span
                className="w-3 h-3 bg-emerald-500 border-2 border-white rounded-full absolute -top-0.5 -right-0.5 animate-pulse"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      )}

      {/* Open Chat Drawer / Bottom Sheet */}
      {isOpen && (
        <>
          {/* Mobile Backdrop Overlay */}
          <div
            className="sm:hidden fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-label="QuickBite Assistant"
            data-testid="chat-widget-window"
            className="fixed inset-x-0 bottom-0 z-50 h-[85dvh] rounded-t-2xl bg-white shadow-2xl flex flex-col overflow-hidden animate-sheet-up sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[390px] sm:max-w-[calc(100vw-2rem)] sm:h-[560px] sm:max-h-[82vh] sm:rounded-2xl sm:border sm:border-gray-200 sm:animate-fade-up"
          >
            {/* Header Bar */}
            <header className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#F8F9FA] border border-gray-200 p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/favicon.png?v=3"
                    alt="QuickBite Assistant"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-black tracking-tight text-[#1A1A1A] truncate">
                    QuickBite &middot; Helper
                  </h2>
                  <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 leading-none mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    Online
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-xl text-xs font-bold text-gray-600 hover:text-[#0078AE] hover:bg-[#E6F3FA]/60 transition-colors active:scale-95"
                  title="Reset conversation"
                  data-testid="chat-reset-btn"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full text-gray-500 hover:text-[#E31837] hover:bg-red-50 flex items-center justify-center transition-colors active:scale-90"
                  aria-label="Close chat"
                  data-testid="chat-close-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Messages Feed */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-[#F8F9FA]">
              {messages.map((msg) => {
                const isBot = msg.sender === 'bot';
                if (!isBot) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] bg-[#0078AE] text-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-sm font-medium shadow-sm whitespace-pre-line break-words">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-full bg-white border border-gray-200 p-0.5 shrink-0 mt-0.5 flex items-center justify-center">
                      <img
                        src="/favicon.png?v=3"
                        alt="Bot"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="max-w-[85%] space-y-2">
                      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm text-[#1A1A1A] shadow-sm whitespace-pre-line leading-relaxed break-words">
                        {msg.text}
                      </div>

                      {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.actions.map((action, idx) =>
                            action.type === 'tel' ? (
                              <a
                                key={idx}
                                href={action.href}
                                className="inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-xl border border-[#0078AE] bg-white hover:bg-[#E6F3FA] text-[#0078AE] text-xs font-extrabold transition-colors active:scale-95"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {action.label}
                              </a>
                            ) : (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleActionClick(action)}
                                className={`inline-flex items-center justify-center px-3 min-h-[36px] py-1.5 rounded-xl text-xs font-extrabold transition-colors active:scale-95 ${
                                  action.variant === 'primary'
                                    ? 'bg-[#0078AE] hover:bg-[#006290] text-white shadow-sm'
                                    : 'border border-[#0078AE] bg-white hover:bg-[#E6F3FA] text-[#0078AE]'
                                }`}
                              >
                                {action.label}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-start gap-2" data-testid="chat-typing-indicator">
                  <div className="w-7 h-7 rounded-full bg-white border border-gray-200 p-0.5 shrink-0 flex items-center justify-center">
                    <img
                      src="/favicon.png?v=3"
                      alt="Bot typing"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#0078AE]/70 animate-bounce [animation-delay:0ms]" />
                    <span className="w-2 h-2 rounded-full bg-[#0078AE]/70 animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 rounded-full bg-[#0078AE]/70 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Predefined Quick-Prompt Chips */}
            <div className="px-3 py-2 bg-white border-t border-gray-100 shrink-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                  Quick Questions
                </span>
                <button
                  type="button"
                  onClick={() => setShowSuggestions((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0078AE] hover:underline py-0.5"
                >
                  {showSuggestions ? (
                    <>
                      Hide <ChevronDown className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      Show <ChevronUp className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>

              {showSuggestions && (
                <div
                  className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto no-scrollbar pb-0.5"
                  data-testid="chat-quick-prompts"
                >
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isTyping}
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-[#0078AE]/25 bg-[#E6F3FA]/60 hover:bg-[#0078AE] hover:text-white disabled:opacity-50 text-[#0078AE] text-[11px] sm:text-xs font-semibold px-3 py-1.5 transition-colors active:scale-95 text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Message Input Bar */}
            <form
              onSubmit={handleFormSubmit}
              className="px-3 py-2.5 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about deals, delivery, or type QB-1001..."
                aria-label="Message QuickBite Assistant"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-200 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm text-[#1A1A1A] placeholder:text-gray-400"
                data-testid="chat-input"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="w-11 h-11 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-sm transition-colors active:scale-95"
                aria-label="Send message"
                data-testid="chat-send-btn"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </section>
        </>
      )}
    </>
  );
}
