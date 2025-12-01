import React, { useState, useEffect } from 'react';
import { User, Document, Clearance } from '../types';
import { backend } from '../services/mockBackend';
import { Lock, Unlock, Plus, Share2, Shield, FileText, Search, MoreVertical } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';

interface Props {
  user: User;
  context: any;
}

const DocumentManager: React.FC<Props> = ({ user, context }) => {
  const [docs, setDocs] = useState<Document[]>([]);
  const [newDocOpen, setNewDocOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState<string | null>(null);
  const [shareTargetId, setShareTargetId] = useState('');
  
  // New Doc Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [classification, setClassification] = useState(Clearance.INTERNAL);

  const fetchDocs = () => {
    setDocs([...backend['documents']]); 
  };

  useEffect(() => {
    fetchDocs();
  }, [context, user]);

  const handleAccess = (doc: Document) => {
    const result = backend.checkAccess(user, 'DOCUMENT', doc, 'READ');
    if (result.allowed) {
      toast.success(`Access Granted`, { icon: '🔓' });
      alert(`[${Clearance[doc.classification]}] ${doc.title}\n\n${doc.content}`);
    } else {
      toast.error(`Access Denied: ${result.reason}`, { icon: '🚫' });
      backend['log'](user.id, user.username, 'READ', 'DOCUMENT', `Attempted access to ${doc.title}`, 'DENIED');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      backend.createDocument(user, { title, content, classification });
      toast.success("Document created successfully");
      setNewDocOpen(false);
      setTitle('');
      setContent('');
      fetchDocs();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareModalOpen) return;
    try {
      backend.shareDocument(user, shareModalOpen, shareTargetId);
      toast.success("Document shared successfully");
      setShareModalOpen(null);
      setShareTargetId('');
      fetchDocs();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const getBadgeVariant = (c: Clearance) => {
    switch(c) {
      case Clearance.PUBLIC: return 'success';
      case Clearance.INTERNAL: return 'info';
      case Clearance.CONFIDENTIAL: return 'warning';
      case Clearance.TOP_SECRET: return 'danger';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
             <FileText className="w-7 h-7 mr-3 text-indigo-600 dark:text-indigo-400" /> 
             Document Repository
           </h2>
           <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Secure storage with MAC, DAC, and RuBAC enforcement.</p>
        </div>
        <div className="flex space-x-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
             <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
             <input type="text" placeholder="Filter documents..." className="pl-9 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <Button onClick={() => setNewDocOpen(true)}>
            <Plus className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Upload</span>
          </Button>
        </div>
      </div>

      {newDocOpen && (
        <Card className="animate-slide-up border-l-4 border-l-indigo-500">
           <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-4">Create New Secure Document</h3>
           <form onSubmit={handleCreate} className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Title</label>
                 <input value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-colors" required />
               </div>
               <div>
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Classification (MAC)</label>
                 <select value={classification} onChange={e => setClassification(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-colors">
                   <option value={Clearance.PUBLIC}>Public (Level 1)</option>
                   <option value={Clearance.INTERNAL}>Internal (Level 2)</option>
                   <option value={Clearance.CONFIDENTIAL}>Confidential (Level 3)</option>
                   <option value={Clearance.TOP_SECRET}>Top Secret (Level 4)</option>
                 </select>
               </div>
             </div>
             <div>
               <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Content</label>
               <textarea value={content} onChange={e => setContent(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg h-24 focus:ring-2 focus:ring-indigo-500 outline-none transition-colors" required />
             </div>
             <div className="flex justify-end space-x-3 pt-2">
               <Button type="button" variant="ghost" onClick={() => setNewDocOpen(false)}>Cancel</Button>
               <Button type="submit">Save Securely</Button>
             </div>
           </form>
        </Card>
      )}

      {/* Grid of Documents */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {docs.map(doc => {
          const access = backend.checkAccess(user, 'DOCUMENT', doc, 'READ');
          const isOwner = doc.ownerId === user.id;

          return (
            <Card key={doc.id} className={`group relative flex flex-col transition-all hover:-translate-y-1 ${!access.allowed ? 'opacity-75' : ''}`}>
              <div className="flex justify-between items-start mb-4">
                <Badge variant={getBadgeVariant(doc.classification)} className="shadow-sm">
                   {Clearance[doc.classification]}
                </Badge>
                {isOwner && (
                  <button onClick={() => setShareModalOpen(doc.id)} className="text-slate-400 hover:text-indigo-600 p-1 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors" title="Share">
                    <Share2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="flex-1 mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{doc.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                  <Shield className="w-3 h-3 mr-1" /> {doc.department} Dept
                  <span className="mx-2">•</span>
                  Owner: {isOwner ? 'You' : doc.ownerId}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                 <div className="flex -space-x-2 overflow-hidden">
                    {/* Mock avatars for shared users */}
                    {doc.sharedWithIds.length > 0 && doc.sharedWithIds.map(uid => (
                      <div key={uid} className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-800 bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600" title={uid}>
                        {uid.charAt(0).toUpperCase()}
                      </div>
                    ))}
                 </div>
                 
                 <Button 
                   size="sm" 
                   variant={access.allowed ? 'secondary' : 'ghost'} 
                   className={!access.allowed ? 'text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' : ''}
                   onClick={() => handleAccess(doc)}
                 >
                   {access.allowed ? (
                     <><Unlock className="w-3 h-3 mr-1.5" /> Access</>
                   ) : (
                     <><Lock className="w-3 h-3 mr-1.5" /> Restricted</>
                   )}
                 </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Share Modal Backdrop */}
      {shareModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in">
          <Card className="w-full max-w-sm m-4 shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">Share Document (DAC)</h3>
            <form onSubmit={handleShare}>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Target User ID</label>
              <input 
                value={shareTargetId} 
                onChange={e => setShareTargetId(e.target.value)} 
                className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg mb-6 focus:ring-2 focus:ring-indigo-500 outline-none" 
                placeholder="e.g. u2"
                required
                autoFocus
              />
              <div className="flex justify-end space-x-3">
                <Button type="button" variant="ghost" onClick={() => setShareModalOpen(null)}>Cancel</Button>
                <Button type="submit">Grant Access</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DocumentManager;