import React, { useEffect, useState } from 'react';
import { ArrowUp, Bot, X, Send } from 'lucide-react';

export const FloatingActions = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your TN SPARK AI assistant. How can I help you today?',
    },
  ]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      text: input,
    };

    const botMessage = {
      role: 'assistant',
      text: 'Thanks for your message. AI chatbot backend can be connected next.',
    };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInput('');
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            type="button"
            className="w-14 h-14 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 hover:scale-105 transition-all duration-300 flex items-center justify-center"
          >
            <ArrowUp className="w-6 h-6" />
          </button>
        )}

        <button
          onClick={() => setIsChatOpen((prev) => !prev)}
          aria-label="Open AI chatbot"
          type="button"
          className="w-16 h-16 rounded-full bg-primary text-white shadow-xl hover:bg-primary/90 hover:scale-105 transition-all duration-300 flex items-center justify-center"
        >
          {isChatOpen ? <X className="w-7 h-7" /> : <Bot className="w-7 h-7" />}
        </button>
      </div>

      {isChatOpen && (
        <div className="fixed bottom-28 right-6 z-50 w-[350px] max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-primary text-white px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base">TN SPARK AI</h3>
              <p className="text-xs text-white/80">Your smart learning assistant</p>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              type="button"
              aria-label="Close chatbot"
              className="p-2 rounded-full hover:bg-white/10 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="h-80 overflow-y-auto px-4 py-4 bg-slate-50 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-white rounded-br-md'
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-slate-200 bg-white">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="Type your message..."
                className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                onClick={handleSend}
                type="button"
                aria-label="Send message"
                className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
