import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { 
  Search, 
  File, 
  Cpu, 
  Terminal, 
  Layout
} from 'lucide-react';

interface CommandPaletteProps {
  onSelectFile: (id: string) => void;
  files: any[];
  onToggleTheme: () => void;
}

export default function CommandPalette({ onSelectFile, files, onToggleTheme }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <Command.Dialog 
      open={open} 
      onOpenChange={setOpen} 
      label="Global Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4"
    >
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl bg-card border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center px-4 border-b">
          <Search className="w-4 h-4 text-muted-foreground mr-3" />
          <Command.Input 
            autoFocus
            placeholder="Search commands, files, or actions..." 
            className="w-full h-12 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground"
          />
        </div>
        
        <Command.List className="max-h-[300px] overflow-y-auto p-2 scrollbar-hide">
          <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
            No results found.
          </Command.Empty>

          <Command.Group heading="Navigation" className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            {files.filter(f => f.type === 'file').map(file => (
              <Command.Item 
                key={file.id}
                onSelect={() => {
                  onSelectFile(file.id);
                  setOpen(false);
                }}
                className="flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm cursor-pointer hover:bg-accent aria-selected:bg-accent transition-colors"
              >
                <File className="w-4 h-4 opacity-60" />
                <span>{file.name}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">File</span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Settings" className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4">
            <Command.Item 
                onSelect={() => { onToggleTheme(); setOpen(false); }}
                className="flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm cursor-pointer hover:bg-accent aria-selected:bg-accent transition-colors"
            >
              <Layout className="w-4 h-4 opacity-60" />
              <span>Toggle Dark/Light Mode</span>
              <kbd className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded border">Shift + T</kbd>
            </Command.Item>
            <Command.Item className="flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm cursor-pointer hover:bg-accent aria-selected:bg-accent transition-colors">
              <Cpu className="w-4 h-4 opacity-60" />
              <span>Configure AI Model</span>
            </Command.Item>
            <Command.Item className="flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm cursor-pointer hover:bg-accent aria-selected:bg-accent transition-colors">
              <Terminal className="w-4 h-4 opacity-60" />
              <span>Reset Terminal State</span>
            </Command.Item>
          </Command.Group>
        </Command.List>

        <div className="flex items-center px-4 py-2 border-t bg-muted/50 text-[10px] text-muted-foreground">
          <div className="flex gap-3 ml-auto">
            <span><kbd className="bg-background px-1 py-0.5 rounded border">↑↓</kbd> Navigate</span>
            <span><kbd className="bg-background px-1 py-0.5 rounded border">Enter</kbd> Select</span>
            <span><kbd className="bg-background px-1 py-0.5 rounded border">Esc</kbd> Close</span>
          </div>
        </div>
      </div>
    </Command.Dialog>
  );
}
