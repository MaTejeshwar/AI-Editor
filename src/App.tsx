import { useState, useEffect } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { 
  Files, 
  Search, 
  Code2, 
  Settings, 
  MessageSquareCode,
  Moon,
  Sun,
  Play,
  GitBranch,
  Layers,
  LayoutGrid
} from 'lucide-react';
import { type FileNode, useFileSystem } from './hooks/useFileSystem';
import FileExplorer from './components/explorer/FileExplorer';
import EditorContainer from './components/editor/EditorContainer';
import AIAssistant from './components/sidebar/AIAssistant';
import Terminal from './components/terminal/Terminal';
import CommandPalette from './components/layout/CommandPalette';
import { Toaster, toast } from 'react-hot-toast';


export default function App() {
  const { files, createFile, updateFileContent, deleteFile, toggleFolder } = useFileSystem();
  const [activeFileId, setActiveFileId] = useState<string | null>('2');
  const [openFileIds, setOpenFileIds] = useState<string[]>(['2', '3', '4']);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [terminalOutput, setTerminalOutput] = useState<{type: 'info' | 'error' | 'warn', message: string}[]>([]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === 'T') {
        setIsDarkMode(prev => !prev);
        toast.success(`Switched to ${!isDarkMode ? 'Dark' : 'Light'} Mode`, {
          style: { background: '#333', color: '#fff', fontSize: '12px' }
        });
      }
      if (e.key === 'F5') {
        e.preventDefault();
        runCode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDarkMode]);

  const activeFile = files.find(f => f.id === activeFileId);

  const handleFileClick = (file: FileNode) => {
    if (file.type === 'folder') {
      toggleFolder(file.id);
    } else {
      setActiveFileId(file.id);
      if (!openFileIds.includes(file.id)) {
        setOpenFileIds([...openFileIds, file.id]);
      }
    }
  };

  const closeFile = (id: string) => {
    const newOpenIds = openFileIds.filter(fid => fid !== id);
    setOpenFileIds(newOpenIds);
    if (activeFileId === id) {
      setActiveFileId(newOpenIds[newOpenIds.length - 1] || null);
    }
  };

  const runCode = () => {
    if (!activeFile) {
        toast.error('No active file to run');
        return;
    }
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: 'Compiling...',
        success: 'Run complete',
        error: 'Run failed',
      },
      { style: { fontSize: '12px' } }
    );
    
    setTerminalOutput(prev => [
      ...prev,
      { type: 'info', message: `Executing ${activeFile.name}...` },
      { type: 'info', message: 'Environment: Node.js v20.11.1' },
      { type: 'info', message: `Result: ${activeFile.content?.slice(0, 50) || 'Success'}` }
    ]);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30">
      <Toaster position="bottom-right" />
      <CommandPalette 
        files={files} 
        onSelectFile={(id) => {
          const file = files.find(f => f.id === id);
          if (file) handleFileClick(file);
        }}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
      />

      {/* Top Header */}
      <header className="h-11 border-b flex items-center justify-between px-4 bg-secondary/80 backdrop-blur-md select-none z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
              <Code2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-none">
                <span className="text-xs font-bold tracking-tight">AG EDITOR</span>
                <span className="text-[9px] opacity-40 font-mono">v1.2.0-beta</span>
            </div>
          </div>
          <nav className="hidden lg:flex items-center gap-5 text-[11px] font-medium text-muted-foreground/70">
            {['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'].map(item => (
              <span key={item} className="hover:text-foreground cursor-pointer transition-colors relative group">
                {item}
                <span className="absolute -bottom-[15px] left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </span>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center px-2 py-1 bg-secondary/50 rounded-md border border-border/50 gap-2 text-[10px] text-muted-foreground mr-2">
            <GitBranch className="w-3 h-3" />
            <span className="font-mono">feature/ai-integration</span>
          </div>
          <button 
            onClick={runCode}
            className="flex items-center gap-2 px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-bold transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            RUN
          </button>
          <div className="w-px h-4 bg-border/50 mx-1" />
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-accent rounded-lg transition-colors border border-transparent hover:border-border/50"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button className="p-2 hover:bg-accent rounded-lg transition-colors border border-transparent hover:border-border/50">
            <Code2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <aside className="w-14 border-r flex flex-col items-center py-5 gap-6 bg-secondary/40 z-10 shadow-xl">
          <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
            <Files className="w-5 h-5 text-primary cursor-pointer" />
          </div>
          <Search className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
          <GitBranch className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
          <LayoutGrid className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
          <Layers className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
          <div className="flex-1" />
          <MessageSquareCode className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
          <Settings className="w-5 h-5 text-muted-foreground/60 cursor-pointer hover:text-foreground transition-colors" />
        </aside>

        <PanelGroup orientation="horizontal">
          {/* Sidebar / Explorer */}
          <Panel defaultSize={20} minSize={15} className="border-r bg-secondary/10">
            <FileExplorer 
              files={files} 
              onFileClick={handleFileClick} 
              onCreateFile={(name, pid, type) => {
                const newFile = createFile(name, pid, type);
                handleFileClick(newFile);
                toast.success(`${type === 'folder' ? 'Folder' : 'File'} created: ${name}`, {
                    style: { background: '#333', color: '#fff', fontSize: '11px' }
                });
              }}
              onDelete={(id) => {
                deleteFile(id);
                toast.error('Item deleted', {
                    style: { background: '#333', color: '#fff', fontSize: '11px' }
                });
              }}
              activeFileId={activeFileId}
            />
          </Panel>

          <PanelResizeHandle className="w-1.5 bg-transparent hover:bg-primary/20 transition-colors cursor-col-resize relative group">
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-border/50 group-hover:bg-primary/40 transition-colors" />
          </PanelResizeHandle>

          {/* Main Area */}
          <Panel defaultSize={55}>
            <PanelGroup orientation="vertical">
              <Panel defaultSize={75}>
                <EditorContainer 
                  files={files}
                  activeFileId={activeFileId}
                  openFileIds={openFileIds}
                  onFileClick={handleFileClick}
                  onCloseFile={closeFile}
                  onContentChange={updateFileContent}
                />
              </Panel>
              
              <PanelResizeHandle className="h-1.5 bg-transparent hover:bg-primary/20 transition-colors cursor-row-resize relative group">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-border/50 group-hover:bg-primary/40 transition-colors" />
              </PanelResizeHandle>
              
              <Panel defaultSize={25} minSize={10}>
                <Terminal logs={terminalOutput} />
              </Panel>
            </PanelGroup>
          </Panel>

          <PanelResizeHandle className="w-1.5 bg-transparent hover:bg-primary/20 transition-colors cursor-col-resize relative group">
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-border/50 group-hover:bg-primary/40 transition-colors" />
          </PanelResizeHandle>

          {/* AI Sidebar */}
          <Panel defaultSize={25} minSize={20}>
            <AIAssistant 
              activeFile={activeFile} 
              onApplyFix={(content) => {
                if (activeFile) {
                    updateFileContent(activeFile.id, content);
                    toast.success('AI Fix Applied', {
                        icon: '✨',
                        style: { background: '#333', color: '#fff', fontSize: '12px' }
                    });
                }
              }} 
            />
          </Panel>
        </PanelGroup>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-7 border-t bg-primary text-primary-foreground flex items-center justify-between px-4 text-[11px] select-none font-medium tracking-wide">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 hover:bg-white/10 px-2 h-7 cursor-pointer transition-colors">
            <GitBranch className="w-3.5 h-3.5" />
            <span>main*</span>
          </div>
          <div className="flex items-center gap-1.5 hover:bg-white/10 px-2 h-7 cursor-pointer transition-colors">
            <div className="flex items-center justify-center w-4 h-4 rounded bg-white/20 text-[9px] font-bold">0</div>
            <span>Errors</span>
          </div>
          <div className="flex items-center gap-1.5 hover:bg-white/10 px-2 h-7 cursor-pointer transition-colors">
             <Search className="w-3.5 h-3.5" />
             <span>Found 0 matches</span>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5 hover:bg-white/10 px-2 h-7 cursor-pointer transition-colors italic opacity-80">
            Spaces: 4
          </div>
          <div className="flex items-center gap-1.5 hover:bg-white/10 px-2 h-7 cursor-pointer transition-colors">
             {activeFile?.language?.toUpperCase() || 'PLAIN TEXT'}
          </div>
          <div className="flex items-center gap-2 px-2 h-7 bg-white/10">
            <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)] animate-pulse" />
            <span className="font-bold">SYSTEM READY</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
