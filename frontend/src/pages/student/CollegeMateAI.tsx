import { FormEvent, useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
}

export default function CollegeMateAI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hello! I'm your CollegeMate AI Assistant for Government Polytechnic Washim.\nAsk me anything about branches, subjects, study materials, upcoming exams, assignments, or official notices!",
    },
  ]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setLoading(true);
    try {
      const res = await api.post('/ai/chat', { message: trimmed, sessionId });
      setSessionId(res.data.data.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.data.reply, sources: res.data.data.sources },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I could not reach the CollegeMate AI service right now. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const suggestions = [
    'What are the branches in our college?',
    'Show my upcoming exams',
    'List latest notices',
    'Available study materials',
  ];

  return (
    <div className="gpw-card flex flex-col h-[calc(100vh-10rem)] min-h-[500px] overflow-hidden">
      <div className="px-6 py-4 border-b border-purple-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg">College AI Assistant</h1>
            <p className="text-xs text-slate-500">Verified RAG-grounded answers from GP Washim Portal</p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-brand-600" />
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF8FF] dark:bg-slate-950/50">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed shadow-sm ${
                m.role === 'user'
                  ? 'bg-brand-700 text-white rounded-br-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-purple-100 dark:border-slate-800 rounded-bl-sm'
              }`}
            >
              {m.content}
              {m.sources && m.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-purple-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                  {m.sources.map((s) => (
                    <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-purple-200 font-medium">
                      Source: {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-slate-500 animate-pulse">CollegeMate AI is thinking...</div>}
      </div>

      <div className="p-4 border-t border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendMessage(s)}
              className="text-xs px-3 py-1.5 rounded-full bg-brand-50 hover:bg-brand-100 text-brand-800 dark:bg-slate-800 dark:text-purple-200 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            className="gpw-input flex-1"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="gpw-btn-primary px-5">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
