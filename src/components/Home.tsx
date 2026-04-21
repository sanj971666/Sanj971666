import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Filter, Book, Star, Code, MoreHorizontal, Trash2, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface Resource {
  id: string;
  title: string;
  description: string;
  category: 'Skill' | 'Interest' | 'Project' | 'Other';
  tags: string[];
  url?: string;
  ownerId: string;
  createdAt: any;
  updatedAt: any;
}

export function Home() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    category: 'Skill' as Resource['category'],
    tags: '',
    url: ''
  });

  useEffect(() => {
    if (!user) return;

    const resourcesRef = collection(db, 'users', user.uid, 'resources');
    const q = query(resourcesRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];
      setResources(data);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newResource.title) return;

    try {
      const resourcesRef = collection(db, 'users', user.uid, 'resources');
      await addDoc(resourcesRef, {
        ...newResource,
        tags: newResource.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAdding(false);
      setNewResource({ title: '', description: '', category: 'Skill', tags: '', url: '' });
    } catch (error) {
      handleFirestoreError(error, 'create', `users/${user.uid}/resources`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !window.confirm('Are you sure you want to delete this resource?')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'resources', id));
    } catch (error) {
      handleFirestoreError(error, 'delete', `users/${user.uid}/resources/${id}`);
    }
  };

  const filteredResources = resources.filter(res => {
    const matchesSearch = res.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          res.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          res.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterCategory === 'All' || res.category === filterCategory;
    return matchesSearch && matchesFilter;
  });

  const categories = ['All', 'Skill', 'Interest', 'Project', 'Other'];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Skill': return <Star size={16} />;
      case 'Interest': return <Book size={16} />;
      case 'Project': return <Code size={16} />;
      default: return <MoreHorizontal size={16} />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shadow-sm z-10 flex-shrink-0">
        <div className="relative w-96">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </span>
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md leading-5 bg-slate-50 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-white border border-slate-200 rounded-md p-1 shadow-sm h-9">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-0 flex items-center text-[10px] uppercase font-bold tracking-wider rounded transition-all ${
                  filterCategory === cat ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-slate-800 transition flex items-center gap-2"
          >
            <Plus size={16} /> Add New
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Current Inventory</h2>
            <p className="text-sm text-slate-500 mt-1">
              Showing {filteredResources.length} items sorted by date modified.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="resource-card h-48 animate-pulse bg-slate-100/50" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => (
              <motion.div
                layout
                key={res.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="resource-card p-5 shadow-sm hover:shadow-md flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`tag ${
                    res.category === 'Skill' ? 'bg-blue-50 text-blue-600' :
                    res.category === 'Project' ? 'bg-emerald-50 text-emerald-600' :
                    res.category === 'Interest' ? 'bg-indigo-50 text-indigo-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {res.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-medium tracking-tight">
                      {res.updatedAt?.toDate ? format(res.updatedAt.toDate(), 'MMM d') : 'Now'}
                    </span>
                    <button 
                      onClick={() => handleDelete(res.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="flex-1">
                  <h4 className="text-base font-semibold text-slate-900 mb-1 leading-snug">{res.title}</h4>
                  <p className="text-xs text-slate-500 mb-4 line-clamp-3 leading-relaxed">
                    {res.description || 'No description provided.'}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                  <div className="flex gap-1 overflow-hidden">
                    {res.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] rounded uppercase font-medium">
                        {tag}
                      </span>
                    ))}
                    {res.tags.length > 2 && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] rounded uppercase font-medium">
                        +{res.tags.length - 2}
                      </span>
                    )}
                  </div>
                  {res.url && (
                    <a 
                      href={res.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredResources.length === 0 && (
          <div className="text-center py-24 bg-white rounded-xl border border-slate-200">
            <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Book className="text-slate-300" size={24} />
            </div>
            <h3 className="text-lg font-medium text-slate-900">No resources found</h3>
            <p className="text-slate-500 text-sm mt-1">Start by adding your first skill, project or interest.</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl w-full max-w-md p-8 shadow-2xl border border-slate-200"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-slate-900 tracking-tight">Add Resource</h3>
                <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Plus className="rotate-45" size={20} />
                </button>
              </div>
              <form onSubmit={handleAddResource} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Title</label>
                  <input
                    required
                    type="text"
                    value={newResource.title}
                    onChange={e => setNewResource({...newResource, title: e.target.value})}
                    placeholder="E.g. Rust Programming"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Category</label>
                    <select
                      value={newResource.category}
                      onChange={e => setNewResource({...newResource, category: e.target.value as any})}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition"
                    >
                      <option value="Skill">Skill</option>
                      <option value="Interest">Interest</option>
                      <option value="Project">Project</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">URL</label>
                    <input
                      type="url"
                      value={newResource.url}
                      onChange={e => setNewResource({...newResource, url: e.target.value})}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Description</label>
                  <textarea
                    value={newResource.description}
                    onChange={e => setNewResource({...newResource, description: e.target.value})}
                    placeholder="Brief summary..."
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Tags</label>
                  <input
                    type="text"
                    value={newResource.tags}
                    onChange={e => setNewResource({...newResource, tags: e.target.value})}
                    placeholder="web, core, project"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 transition"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 px-4 py-2 rounded-md font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800 transition-all text-sm"
                  >
                    Save Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
