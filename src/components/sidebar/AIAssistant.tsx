import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Copy, 
  Cpu,
  Zap,
  Wand2,
  Bot,
  User,
  ExternalLink
} from 'lucide-react';
import { type FileNode } from '../../hooks/useFileSystem';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { clsx } from 'clsx';
import { toast } from 'react-hot-toast';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  codeSuggestion?: string;
}

interface AIAssistantProps {
  activeFile: FileNode | undefined;
  onApplyFix: (content: string) => void;
}

export default function AIAssistant({ activeFile, onApplyFix }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Hello! I'm your **AG-AI** pair programmer. I can help you with:\n\n*   **Refactoring** logic\n*   **Optimizing** performance\n*   **Explaining** complex code\n\nHow can I help you today?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking
    setTimeout(() => {
      let content = "";
      let suggestion = "";
      
      const query = input.toLowerCase();
      if (query.includes('fix') || query.includes('refactor') || query.includes('optimize')) {
        content = "I've analyzed your code in `" + (activeFile?.name || 'current file') + "`. I recommend the following optimizations to improve readability and performance.";
        suggestion = activeFile?.content ? 
          `// Optimized Version\n${activeFile.content.replace(/export/g, '/** @optimized */\nexport')}` : 
          "// No file context found";
      } else if (query.includes('hello') || query.includes('hi')) {
        content = "Hello! I'm ready to assist. You can ask me to **refactor** your code or **write** new components.";
      } else {
        content = "I understand. To implement that effectively, you should consider using a **Design Pattern** like *Observer* or *Factory* depending on your architectural needs.";
      }

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content,
        codeSuggestion: suggestion
      }]);
      setIsTyping(false);
    }, 1200);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Code copied to clipboard', {
        style: { background: '#333', color: '#fff', fontSize: '11px' }
    });
  };

  return (
    <div className="h-full flex flex-col bg-background border-l shadow-2xl relative z-10">
      <div className="h-11 flex items-center justify-between px-4 border-b bg-secondary/30 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider">AG-AI Assistant</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-yellow-500/10 rounded text-[9px] font-bold text-yellow-500 border border-yellow-500/20">
            <Zap className="w-3 h-3 fill-current" />
            TURBO
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6 scroll-smooth scrollbar-hide" ref={scrollRef}>
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={clsx(
                "flex flex-col gap-3",
                msg.role === 'user' ? "items-end" : "items-start"
              )}
            >
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground/50 font-bold uppercase tracking-tighter">
                {msg.role === 'assistant' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                {msg.role}
              </div>
              
              <div className={clsx(
                "text-xs px-4 py-3 rounded-2xl shadow-lg relative max-w-[95%]",
                msg.role === 'user' 
                  ? "bg-primary text-primary-foreground rounded-tr-none shadow-primary/10" 
                  : "bg-secondary/50 text-foreground rounded-tl-none border border-border/50 backdrop-blur-sm"
              )}>
                <div className="prose prose-invert prose-xs leading-relaxed">
                    <ReactMarkdown>
                        {msg.content}
                    </ReactMarkdown>
                </div>
                
                {msg.role === 'assistant' && (
                    <div className="absolute -right-2 -bottom-2 w-6 h-6 bg-background border rounded-full flex items-center justify-center shadow-md">
                        <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                    </div>
                )}
              </div>
              
              {msg.codeSuggestion && (
                <div className="w-full bg-[#0d0d0d] rounded-xl border border-border/50 overflow-hidden shadow-2xl mt-1 group">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 bg-white/5">
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                            <div className="w-2 h-2 rounded-full bg-red-500/50" />
                            <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                            <div className="w-2 h-2 rounded-full bg-green-500/50" />
                        </div>
                        <span className="text-[9px] font-mono text-muted-foreground/60 ml-2 italic">Suggested Changes</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => copyToClipboard(msg.codeSuggestion!)}
                            className="p-1.5 hover:bg-white/10 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <Copy className="w-3 h-3 text-muted-foreground" />
                        </button>
                        <button 
                            onClick={() => onApplyFix(msg.codeSuggestion!)}
                            className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/20 hover:bg-primary/30 text-primary text-[10px] font-bold rounded-lg transition-all active:scale-95"
                        >
                            <Wand2 className="w-3 h-3" />
                            Apply
                        </button>
                    </div>
                  </div>
                  <pre className="p-4 text-[11px] font-mono overflow-x-auto text-blue-400/90 leading-relaxed scrollbar-hide">
                    <code>{msg.codeSuggestion}</code>
                  </pre>
                </div>
              )}
            </motion.div>
          ))}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2 items-center px-4 py-3 bg-secondary/20 rounded-2xl w-fit border border-border/30"
            >
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-duration:0.8s]" />
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.4s]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t bg-secondary/20 backdrop-blur-xl">
        <div className="relative group">
          <textarea 
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
            placeholder="Ask AI to optimize, refactor or debug..."
            className="w-full bg-background/50 border border-border/50 rounded-2xl px-4 py-3 text-xs focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all pr-12 resize-none shadow-inner placeholder:opacity-40"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-3 bottom-3 p-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-50 transition-all active:scale-90 shadow-xl shadow-primary/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between px-1">
            <div className="flex items-center gap-3 text-[9px] text-muted-foreground font-bold tracking-tighter opacity-60">
                <span className="flex items-center gap-1 hover:text-foreground cursor-pointer transition-colors"><Cpu className="w-3 h-3" /> GPT-4o</span>
                <span className="flex items-center gap-1 hover:text-foreground cursor-pointer transition-colors"><ExternalLink className="w-3 h-3" /> Docs</span>
            </div>
            <span className="text-[9px] text-muted-foreground italic opacity-40">Press Enter to send</span>
        </div>
      </div>
    </div>
  );
}
