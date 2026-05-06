import React, { useState } from 'react';
import { 
  Trash2, 
  ChevronRight,
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  Command
} from 'lucide-react';
import { clsx } from 'clsx';

interface Log {
  type: 'info' | 'error' | 'warn';
  message: string;
}

interface TerminalProps {
  logs: Log[];
}

export default function Terminal({ logs: initialLogs }: TerminalProps) {
  const [localLogs, setLocalLogs] = useState<Log[]>([]);
  const [command, setCommand] = useState('');
  
  const allLogs = [...localLogs, ...initialLogs];

  const handleCommand = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && command.trim()) {
      const cmd = command.toLowerCase();
      setLocalLogs(prev => [...prev, { type: 'info', message: `$ ${command}` }]);
      
      if (cmd === 'clear') {
        setLocalLogs([]);
      } else if (cmd === 'ls') {
        setLocalLogs(prev => [...prev, { type: 'info', message: 'src/  public/  package.json  vite.config.ts' }]);
      } else if (cmd === 'help') {
        setLocalLogs(prev => [...prev, { type: 'info', message: 'Available: clear, ls, help, run, git' }]);
      } else {
        setLocalLogs(prev => [...prev, { type: 'warn', message: `Command not found: ${cmd}` }]);
      }
      setCommand('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-background border-t">
      <div className="h-9 flex items-center justify-between px-4 border-b bg-secondary/20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 border-b-2 border-primary h-9 px-1">
            <span className="text-[10px] font-bold uppercase tracking-widest cursor-pointer">Terminal</span>
          </div>
          <div className="flex items-center gap-2 h-9 px-1 text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/50">Output</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          <Command className="w-3.5 h-3.5" />
          <div className="w-px h-3 bg-border mx-1" />
          <Trash2 
            className="w-3.5 h-3.5 cursor-pointer hover:text-foreground transition-colors" 
            onClick={() => setLocalLogs([])}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 font-mono text-[12px] space-y-1.5 bg-[#0d0d0d]/40 selection:bg-primary/20">
        <div className="flex items-start gap-2 text-muted-foreground/60 mb-4 opacity-50">
            <ChevronRight className="w-3.5 h-3.5 mt-0.5" />
            <span>AG-SHELL v1.0.4 (x64-mingw32)</span>
        </div>
        
        {allLogs.map((log, i) => (
          <div key={i} className="flex items-start gap-3 group animate-in fade-in slide-in-from-left-1 duration-200">
            <span className="text-[10px] opacity-20 select-none w-5 pt-0.5">{i + 1}</span>
            <div className={clsx(
              "flex items-center gap-2",
              log.type === 'error' ? "text-red-400" : 
              log.type === 'warn' ? "text-yellow-400" : 
              log.message.startsWith('$') ? "text-primary font-bold" : "text-green-400/90"
            )}>
              {!log.message.startsWith('$') && (
                log.type === 'error' ? <CircleAlert className="w-3 h-3" /> : 
                log.type === 'warn' ? <TriangleAlert className="w-3 h-3" /> : 
                <CircleCheck className="w-3 h-3 opacity-50" />
              )}
              <span className="break-all whitespace-pre-wrap">{log.message}</span>
            </div>
          </div>
        ))}
        
        <div className="flex items-center gap-2 pt-3 group">
            <span className="text-primary font-bold animate-pulse">❯</span>
            <input 
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={handleCommand}
                className="bg-transparent border-none outline-none flex-1 text-foreground placeholder:opacity-20 font-bold" 
                placeholder="system@ag-ide:~$"
            />
        </div>
      </div>
    </div>
  );
}
