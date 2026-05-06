import React from 'react';
import Editor from '@monaco-editor/react';
import { X, Save, ChevronRight, Hash, FolderOpen, Code2 } from 'lucide-react';
import { type FileNode } from '../../hooks/useFileSystem';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface EditorContainerProps {
  files: FileNode[];
  activeFileId: string | null;
  openFileIds: string[];
  onFileClick: (file: FileNode) => void;
  onCloseFile: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
}

export default function EditorContainer({ 
  files, 
  activeFileId, 
  openFileIds, 
  onFileClick, 
  onCloseFile, 
  onContentChange 
}: EditorContainerProps) {
  const activeFile = files.find(f => f.id === activeFileId);
  const openFiles = openFileIds.map(id => files.find(f => f.id === id)).filter(Boolean) as FileNode[];

  // Mock breadcrumbs logic
  const getBreadcrumbs = (file: FileNode) => {
    const parts = ['src'];
    if (file.parentId) {
      const parent = files.find(f => f.id === file.parentId);
      if (parent) parts.push(parent.name);
    }
    parts.push(file.name);
    return parts;
  };

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] overflow-hidden">
      {/* Tabs */}
      <div className="h-10 flex items-center bg-[#252526] overflow-x-auto no-scrollbar shadow-md">
        <AnimatePresence mode="popLayout">
          {openFiles.map(file => (
            <motion.div 
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={file.id}
              className={clsx(
                "h-full flex items-center gap-2 px-3 min-w-[140px] max-w-[220px] cursor-pointer text-xs select-none border-r border-[#1e1e1e]/50 group transition-all duration-200 relative",
                activeFileId === file.id 
                  ? "bg-[#1e1e1e] text-foreground" 
                  : "text-muted-foreground hover:bg-[#2d2d2d]"
              )}
              onClick={() => onFileClick(file)}
            >
              {activeFileId === file.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute top-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
                />
              )}
              <span className="truncate flex-1 font-medium">{file.name}</span>
              <button 
                className={clsx(
                  "p-0.5 rounded-sm hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity",
                  activeFileId === file.id && "opacity-100"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseFile(file.id);
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Editor breadcrumbs */}
      <div className="h-8 flex items-center px-4 gap-2 text-[11px] text-muted-foreground bg-[#1e1e1e] border-b border-[#2d2d2d] backdrop-blur-sm z-10">
        <FolderOpen className="w-3.5 h-3.5 opacity-50" />
        {activeFile ? (
          getBreadcrumbs(activeFile).map((part, i, arr) => (
            <React.Fragment key={i}>
              <span className={clsx(
                "hover:text-foreground cursor-pointer transition-colors",
                i === arr.length - 1 && "text-foreground font-semibold"
              )}>
                {part}
              </span>
              {i < arr.length - 1 && <ChevronRight className="w-3 h-3 opacity-30" />}
            </React.Fragment>
          ))
        ) : (
          <span>Select a file</span>
        )}
        
        <div className="flex-1" />
        
        <div className="flex items-center gap-4 opacity-60 hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1.5 cursor-pointer">
                <Hash className="w-3 h-3" />
                <span>Line 1, Col 1</span>
            </div>
            <div className="flex items-center gap-1.5 cursor-pointer">
                <Save className="w-3.5 h-3.5" />
                <span>Autosave</span>
            </div>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative">
        {activeFile ? (
          <Editor
            height="100%"
            theme="vs-dark"
            language={activeFile.language || 'javascript'}
            value={activeFile.content}
            onChange={(val) => onContentChange(activeFile.id, val || '')}
            onMount={(editor) => {
               // Focus editor on load
               editor.focus();
            }}
            options={{
              fontSize: 14,
              minimap: { enabled: true, side: 'right', renderCharacters: false, scale: 2 },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 20 },
              cursorSmoothCaretAnimation: "on",
              smoothScrolling: true,
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
              fontLigatures: true,
              bracketPairColorization: { enabled: true },
              guides: { indentation: true, bracketPairs: true },
              lineNumbersMinChars: 3,
              glyphMargin: true,
              folding: true,
              fixedOverflowWidgets: true,
              wordWrap: 'on',
              renderWhitespace: 'selection',
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-[#1e1e1e] p-12 text-center">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-24 h-24 bg-primary/5 rounded-3xl border border-primary/10 flex items-center justify-center mb-8 relative"
            >
                <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full animate-pulse" />
                <Code2 className="w-12 h-12 text-primary opacity-40 relative z-10" />
            </motion.div>
            <h2 className="text-2xl font-bold mb-3 text-foreground/80">Welcome to AI-Powered Editor</h2>
            <p className="text-sm max-w-sm mb-8 leading-relaxed opacity-60">
              Start by selecting a file from the explorer or create a new one to begin your next project.
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-secondary/5 border border-border/50">
                    <span className="opacity-50 uppercase font-bold tracking-tighter">Command Palette</span>
                    <kbd className="bg-secondary px-2 py-1 rounded text-xs border border-border">Ctrl + K</kbd>
                </div>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-secondary/5 border border-border/50">
                    <span className="opacity-50 uppercase font-bold tracking-tighter">Run Code</span>
                    <kbd className="bg-secondary px-2 py-1 rounded text-xs border border-border">F5</kbd>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
