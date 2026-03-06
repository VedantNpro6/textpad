import { useState, useEffect } from 'react';
import { DocumentList } from './components/DocumentList';
import { DocumentEditor } from './components/DocumentEditor';
import { Toaster } from './components/ui/sonner';
import type { Document } from './components/DocumentList';

const STORAGE_KEY = 'text-documents';

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [currentDocument, setCurrentDocument] = useState<Document | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Load documents from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setDocuments(parsed);
      } catch (error) {
        console.error('Failed to load documents:', error);
      }
    }
  }, []);

  // Save documents to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
  }, [documents]);

  const handleCreateNew = () => {
    setCurrentDocument(null);
    setIsEditing(true);
  };

  const handleSelectDocument = (doc: Document) => {
    setCurrentDocument(doc);
    setIsEditing(true);
  };

  const handleSaveDocument = (doc: Document) => {
    setDocuments((prev) => {
      const existing = prev.find((d) => d.id === doc.id);
      if (existing) {
        return prev.map((d) => (d.id === doc.id ? doc : d));
      }
      return [doc, ...prev];
    });
    setCurrentDocument(doc);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (currentDocument?.id === id) {
      setCurrentDocument(null);
      setIsEditing(false);
    }
  };

  const handleBack = () => {
    setIsEditing(false);
    setCurrentDocument(null);
  };

  return (
    <div className="size-full flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
      <div className="w-full max-w-[430px] h-full max-h-[932px] bg-white/30 backdrop-blur-2xl border border-white/40 shadow-2xl overflow-hidden rounded-3xl">
        {isEditing ? (
          <DocumentEditor
            document={currentDocument}
            onSave={handleSaveDocument}
            onBack={handleBack}
          />
        ) : (
          <DocumentList
            documents={documents}
            onSelectDocument={handleSelectDocument}
            onDeleteDocument={handleDeleteDocument}
            onCreateNew={handleCreateNew}
          />
        )}
      </div>
      <Toaster position="top-center" />
    </div>
  );
}