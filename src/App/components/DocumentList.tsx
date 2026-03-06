import { FileText, Plus, Trash2, Download } from 'lucide-react';
import { Button } from './ui/button';
import { downloadFile } from '../utils/fileSystem';
import { toast } from 'sonner';

export interface Document {
  id: string;
  title: string;
  content: string;
  lastModified: Date;
}

interface DocumentListProps {
  documents: Document[];
  onSelectDocument: (doc: Document) => void;
  onDeleteDocument: (id: string) => void;
  onCreateNew: () => void;
}

export function DocumentList({
  documents,
  onSelectDocument,
  onDeleteDocument,
  onCreateNew,
}: DocumentListProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExportAll = () => {
    if (documents.length === 0) {
      toast.error('No documents to export');
      return;
    }

    documents.forEach((doc) => {
      const fileName = `${doc.title}.txt`;
      downloadFile(fileName, doc.content);
    });

    toast.success(`Exported ${documents.length} document(s)!`, {
      duration: 3000,
    });
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/40 backdrop-blur-xl border-b border-white/20 shadow-sm px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-semibold text-slate-900">My Documents</h1>
          <Button
            onClick={onCreateNew}
            size="sm"
            className="flex items-center gap-2 bg-white/60 hover:bg-white/80 backdrop-blur-md text-slate-900 border border-white/30 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New
          </Button>
        </div>
        {documents.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportAll}
            className="w-full flex items-center justify-center gap-2 text-sm bg-white/30 hover:bg-white/50 backdrop-blur-md border-white/30"
          >
            <Download className="w-4 h-4" />
            Export All Documents
          </Button>
        )}
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto">
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
            <div className="bg-white/40 backdrop-blur-md rounded-full p-6 mb-4 border border-white/30">
              <FileText className="w-16 h-16 text-slate-400" />
            </div>
            <h2 className="text-lg font-medium text-slate-800 mb-2">
              No documents yet
            </h2>
            <p className="text-slate-600 mb-6">
              Create your first text document to get started
            </p>
            <Button onClick={onCreateNew} className="flex items-center gap-2 bg-white/60 hover:bg-white/80 backdrop-blur-md text-slate-900 border border-white/30 shadow-sm">
              <Plus className="w-4 h-4" />
              Create Document
            </Button>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-white/50 backdrop-blur-md rounded-xl border border-white/30 shadow-sm p-4 active:bg-white/60 transition-all hover:shadow-md"
              >
                <div
                  className="flex items-start gap-3 cursor-pointer"
                  onClick={() => onSelectDocument(doc)}
                >
                  <FileText className="w-5 h-5 text-slate-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-900 truncate">
                      {doc.title || 'Untitled Document'}
                    </h3>
                    <p className="text-sm text-slate-600 truncate mt-1">
                      {doc.content.slice(0, 60)}
                      {doc.content.length > 60 ? '...' : ''}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      {formatDate(doc.lastModified)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-shrink-0 hover:bg-white/50 backdrop-blur-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        confirm(
                          `Delete "${doc.title || 'Untitled Document'}"?`
                        )
                      ) {
                        onDeleteDocument(doc.id);
                        toast.success('Document deleted');
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}