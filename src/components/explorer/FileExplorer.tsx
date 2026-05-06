import { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  File, 
  Folder, 
  Plus, 
  Trash2,
  FileCode,
  FileJson,
  FileText,
  FileImage
} from 'lucide-react';
import { type FileNode } from '../../hooks/useFileSystem';
import { clsx } from 'clsx';

interface FileExplorerProps {
  files: FileNode[];
  activeFileId: string | null;
  onFileClick: (file: FileNode) => void;
  onCreateFile: (name: string, parentId: string | null, type?: 'file' | 'folder') => void;
  onDelete: (id: string) => void;
}

export default function FileExplorer({ files, activeFileId, onFileClick, onCreateFile, onDelete }: FileExplorerProps) {
  const [isCreating, setIsCreating] = useState<{ parentId: string | null; type: 'file' | 'folder' } | null>(null);
  const [newItemName, setNewItemName] = useState('');

  const renderTree = (parentId: string | null, depth = 0) => {
    const children = files.filter(f => f.parentId === parentId);
    
    return (
      <div className="flex flex-col">
        {children.map(file => (
          <div key={file.id}>
            <div 
              className={clsx(
                "group flex items-center gap-1.5 py-1 px-2 cursor-pointer select-none transition-colors duration-150",
                activeFileId === file.id ? "bg-primary/20 text-primary border-l-2 border-primary" : "hover:bg-accent/50",
                depth > 0 && "ml-2"
              )}
              style={{ paddingLeft: `${depth * 12 + 8}px` }}
              onClick={() => onFileClick(file)}
            >
              {file.type === 'folder' ? (
                <>
                  {file.isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <Folder className="w-4 h-4 text-blue-400 fill-current opacity-80" />
                </>
              ) : (
                <FileIcon filename={file.name} />
              )}
              <span className="text-xs font-medium flex-1 truncate">{file.name}</span>
              <div className="hidden group-hover:flex items-center gap-1 opacity-60">
                {file.type === 'folder' && (
                  <Plus 
                    className="w-3.5 h-3.5 hover:text-primary" 
                    onClick={(e) => { e.stopPropagation(); setIsCreating({ parentId: file.id, type: 'file' }); }} 
                  />
                )}
                <Trash2 
                  className="w-3.5 h-3.5 hover:text-destructive" 
                  onClick={(e) => { e.stopPropagation(); onDelete(file.id); }} 
                />
              </div>
            </div>
            {file.type === 'folder' && file.isOpen && renderTree(file.id, depth + 1)}
          </div>
        ))}
        {isCreating?.parentId === parentId && (
          <div 
            className="flex items-center gap-1.5 py-1 px-4"
            style={{ paddingLeft: `${depth * 12 + 24}px` }}
          >
            {isCreating.type === 'file' ? <File className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
            <input 
              autoFocus
              className="bg-background border border-primary outline-none text-xs px-1 w-full rounded shadow-[0_0_0_2px_rgba(59,130,246,0.1)]"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newItemName) {
                  onCreateFile(newItemName, parentId, isCreating.type);
                  setIsCreating(null);
                  setNewItemName('');
                } else if (e.key === 'Escape') {
                  setIsCreating(null);
                  setNewItemName('');
                }
              }}
              onBlur={() => {
                if (!newItemName) setIsCreating(null);
              }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-secondary/10">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-secondary/20">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Explorer</span>
        <div className="flex items-center gap-2">
          <Plus 
            className="w-3.5 h-3.5 cursor-pointer hover:text-primary transition-colors" 
            onClick={() => setIsCreating({ parentId: null, type: 'file' })} 
          />
          <Folder 
            className="w-3.5 h-3.5 cursor-pointer hover:text-primary transition-colors" 
            onClick={() => setIsCreating({ parentId: null, type: 'folder' })} 
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto py-2">
        {renderTree(null)}
      </div>
    </div>
  );
}

function FileIcon({ filename }: { filename: string }) {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  if (['js', 'ts', 'jsx', 'tsx'].includes(ext || '')) return <FileCode className="w-4 h-4 text-yellow-500 opacity-80" />;
  if (['json'].includes(ext || '')) return <FileJson className="w-4 h-4 text-orange-400 opacity-80" />;
  if (['css', 'scss'].includes(ext || '')) return <FileText className="w-4 h-4 text-blue-400 opacity-80" />;
  if (['html'].includes(ext || '')) return <FileCode className="w-4 h-4 text-red-400 opacity-80" />;
  if (['png', 'jpg', 'svg'].includes(ext || '')) return <FileImage className="w-4 h-4 text-purple-400 opacity-80" />;
  
  return <File className="w-4 h-4 opacity-60" />;
}
