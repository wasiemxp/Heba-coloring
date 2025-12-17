import React, { useState } from 'react';
import { ColoringPage } from '../types';
import { RefreshCw, Wand2 } from 'lucide-react';

interface PageCardProps {
  page: ColoringPage;
  onEdit: (id: string, instruction: string) => void;
  onRegenerate: (id: string) => void;
}

const PageCard: React.FC<PageCardProps> = ({ page, onEdit, onRegenerate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');

  const handleEditSubmit = () => {
    if (editPrompt.trim()) {
      onEdit(page.id, editPrompt);
      setIsEditing(false);
      setEditPrompt('');
    }
  };

  if (page.status === 'generating' || page.status === 'pending' || page.status === 'regenerating') {
    return (
      <div className="aspect-square bg-white rounded-xl shadow-md border-2 border-slate-100 flex flex-col items-center justify-center p-6 animate-pulse">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-semibold text-center">
          {page.status === 'regenerating' ? 'Refining magic...' : 'Drawing...'}
        </p>
      </div>
    );
  }

  if (page.status === 'error') {
    return (
      <div className="aspect-square bg-red-50 rounded-xl shadow-md border-2 border-red-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-red-400 mb-2 font-bold">Oops!</div>
        <p className="text-xs text-red-600 mb-4">Something went wrong drawing this page.</p>
        <button 
          onClick={() => onRegenerate(page.id)}
          className="bg-white border border-red-200 text-red-500 px-4 py-2 rounded-full text-sm font-bold hover:bg-red-50 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="group relative aspect-square bg-white rounded-xl shadow-md border-2 border-slate-100 overflow-hidden transition-all hover:shadow-xl hover:border-brand-300 flex flex-col">
      {/* Image Container */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-4">
        {page.imageUrl && (
          <img
            src={page.imageUrl}
            alt={`Coloring page ${page.id}`}
            className="w-full h-full object-contain"
          />
        )}
      </div>
      
      {/* Hover Actions Overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center p-4 opacity-0 group-hover:opacity-100 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto mt-20">
          <button
            onClick={() => setIsEditing(true)}
            className="bg-white text-slate-700 p-3 rounded-full shadow-lg hover:text-brand-600 hover:scale-110 transition-all"
            title="Edit with AI"
          >
            <Wand2 className="w-5 h-5" />
          </button>
          <button
            onClick={() => onRegenerate(page.id)}
            className="bg-white text-slate-700 p-3 rounded-full shadow-lg hover:text-red-500 hover:scale-110 transition-all"
            title="Regenerate completely"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Edit Modal / Overlay */}
      {isEditing && (
        <div className="absolute inset-0 bg-white/95 z-10 flex flex-col p-4 animate-in fade-in duration-200">
          <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-brand-500" />
            Edit this page
          </h4>
          <p className="text-xs text-slate-500 mb-4">
            Tell the AI what to change (e.g., "Add a sun", "Remove the tree").
          </p>
          <textarea
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            className="flex-1 w-full p-3 border-2 border-brand-100 rounded-lg text-sm focus:border-brand-500 outline-none resize-none mb-4"
            placeholder="Type your magic spell..."
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleEditSubmit}
              disabled={!editPrompt.trim()}
              className="flex-1 py-2 rounded-lg bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Apply Magic
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageCard;