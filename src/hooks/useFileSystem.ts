import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export type FileNode = {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  language?: string;
  parentId: string | null;
  isOpen?: boolean;
};

const DEFAULT_FILES: FileNode[] = [
  { id: '1', name: 'src', type: 'folder', parentId: null, isOpen: true },
  { id: '2', name: 'App.tsx', type: 'file', content: 'export default function App() {\n  return <div>Hello AI Editor!</div>\n}', language: 'typescript', parentId: '1' },
  { id: '3', name: 'index.css', type: 'file', content: 'body { background: #1e1e1e; }', language: 'css', parentId: '1' },
  { id: '4', name: 'main.py', type: 'file', content: 'print("Hello from Python!")', language: 'python', parentId: null },
];

export function useFileSystem() {
  const [files, setFiles] = useState<FileNode[]>(() => {
    const saved = localStorage.getItem('ai_editor_files');
    return saved ? JSON.parse(saved) : DEFAULT_FILES;
  });

  useEffect(() => {
    localStorage.setItem('ai_editor_files', JSON.stringify(files));
  }, [files]);

  const createFile = (name: string, parentId: string | null, type: 'file' | 'folder' = 'file') => {
    const newFile: FileNode = {
      id: uuidv4(),
      name,
      type,
      parentId,
      content: type === 'file' ? '' : undefined,
      language: type === 'file' ? name.split('.').pop() : undefined,
    };
    setFiles([...files, newFile]);
    return newFile;
  };

  const updateFileContent = (id: string, content: string) => {
    setFiles(files.map(f => f.id === id ? { ...f, content } : f));
  };

  const renameFile = (id: string, newName: string) => {
    setFiles(files.map(f => f.id === id ? { ...f, name: newName } : f));
  };

  const deleteFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id && f.parentId !== id));
  };

  const toggleFolder = (id: string) => {
    setFiles(files.map(f => f.id === id ? { ...f, isOpen: !f.isOpen } : f));
  };

  return {
    files,
    createFile,
    updateFileContent,
    renameFile,
    deleteFile,
    toggleFolder,
  };
}
