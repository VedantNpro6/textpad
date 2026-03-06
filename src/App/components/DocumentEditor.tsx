import { useState, useEffect } from 'react';
import { ArrowLeft, Download, Save, Type } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { downloadFile } from '../utils/fileSystem';
import { toast } from 'sonner';

export interface Document {
  id: string;
  title: string;
  content: string;
  lastModified: Date;
}

interface DocumentEditorProps {
  document: Document | null;
  onSave: (doc: Document) => void;
  onBack: () => void;
}

export function DocumentEditor({ document, onSave, onBack }: DocumentEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (document) {
      setTitle(document.title);
      setContent(document.content);
      setHasChanges(false);
      updateCounts(document.content);
    } else {
      setTitle('');
      setContent('');
      setHasChanges(false);
      updateCounts('');
    }
  }, [document]);

  // Auto-save to localStorage every 10 seconds
  useEffect(() => {
    if (hasChanges && (title || content)) {
      const timer = setTimeout(() => {
        handleAutoSave();
      }, 10000);
      
      return () => clearTimeout(timer);
    }
  }, [hasChanges, title, content]);

  const updateCounts = (text: string) => {
    setCharCount(text.length);
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  };

  const handleAutoSave = () => {
    const savedDoc: Document = {
      id: document?.id || Date.now().toString(),
      title: title || 'Untitled Document',
      content,
      lastModified: new Date(),
    };
    
    onSave(savedDoc);
    setHasChanges(false);
    toast.success('Auto-saved', {
      duration: 2000,
    });
  };

  const handleSave = () => {
    const savedDoc: Document = {
      id: document?.id || Date.now().toString(),
      title: title || 'Untitled Document',
      content,
      lastModified: new Date(),
    };
    
    // Save to app storage
    onSave(savedDoc);
    
    // Automatically download as .txt file
    const fileName = `${savedDoc.title}.txt`;
    downloadFile(fileName, content);
    
    setHasChanges(false);
    toast.success('Document saved and downloaded!', {
      duration: 3000,
    });
  };

  const handleDownloadOnly = () => {
    const fileName = `${title || 'document'}.txt`;
    downloadFile(fileName, content);
    toast.success('File downloaded!', {
      duration: 2000,
    });
  };

  const handleChange = (field: 'title' | 'content', value: string) => {
    if (field === 'title') {
      setTitle(value);
    } else {
      setContent(value);
      updateCounts(value);
    }
    setHasChanges(true);
  };

  const handleBack = () => {
    if (hasChanges) {
      if (confirm('You have unsaved changes. Do you want to leave?')) {
        onBack();
      }
    } else {
      onBack();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/40 backdrop-blur-xl border-b border-white/20 shadow-sm px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="flex-shrink-0 hover:bg-white/50 backdrop-blur-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <Input
            value={title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Document title"
            className="border-0 focus-visible:ring-0 px-0 text-base font-medium bg-transparent placeholder:text-slate-400"
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownloadOnly}
          className="flex-shrink-0 hover:bg-white/50 backdrop-blur-sm"
          disabled={!content}
        >
          <Download className="w-5 h-5" />
        </Button>
        <Button
          size="sm"
          onClick={handleSave}
          className="flex items-center gap-2 flex-shrink-0 bg-white/60 hover:bg-white/80 backdrop-blur-md text-slate-900 border border-white/30 shadow-sm"
          disabled={!title && !content}
        >
          <Save className="w-4 h-4" />
          Save
        </Button>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto p-4">
        <Textarea
          value={content}
          onChange={(e) => handleChange('content', e.target.value)}
          placeholder="Start typing..."
          className="min-h-[calc(100vh-200px)] border-0 focus-visible:ring-0 resize-none p-0 text-base leading-relaxed bg-transparent placeholder:text-slate-400"
          autoFocus
        />
      </div>

      {/* Status Bar */}
      <div className="bg-white/40 backdrop-blur-xl border-t border-white/20 shadow-sm px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3 text-slate-700">
          <span className="flex items-center gap-1">
            <Type className="w-3 h-3" />
            {wordCount} words
          </span>
          <span>{charCount} characters</span>
        </div>
        {hasChanges && (
          <span className="text-amber-600 font-medium bg-amber-50/50 backdrop-blur-sm px-2 py-0.5 rounded-full">Unsaved</span>
        )}
      </div>
    </div>
  );
}
