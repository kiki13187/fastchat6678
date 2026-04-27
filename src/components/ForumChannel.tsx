import React, { useState } from 'react';
import { MessageSquare, Plus, Search, Pin, Lock, MessageCircle, Clock, Tag, ChevronLeft, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Channel, ForumThread } from '../lib/mock-data';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useChat } from '../context/ChatContext';

interface ForumChannelProps {
  channel: Channel;
}

export const ForumChannel: React.FC<ForumChannelProps> = ({ channel }) => {
  const { createForumThread, createForumPost, activeServerId, users } = useChat();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');

  const threads = channel.threads || [];
  const selectedThread = threads.find(t => t.id === selectedThreadId);
  
  const filteredThreads = threads.filter(thread => 
    thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    thread.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handlePostComment = () => {
    if (!newComment.trim() || !selectedThreadId || !activeServerId) return;
    createForumPost(activeServerId, channel.id, selectedThreadId, newComment);
    setNewComment('');
  };

  const handleCreateThread = () => {
    if (!newThreadTitle.trim() || !activeServerId) return;
    createForumThread(activeServerId, channel.id, newThreadTitle, newThreadContent, selectedTags);
    setIsCreatingThread(false);
    setNewThreadTitle('');
    setNewThreadContent('');
    setSelectedTags([]);
  };

  return (
    <div className="flex flex-col h-full bg-[#313338] text-[#dbdee1]" id="forum-channel">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#1e1f22]">
        <div className="flex items-center gap-2">
          {selectedThreadId ? (
            <button 
              onClick={() => setSelectedThreadId(null)}
              className="p-1 hover:bg-[#35373c] rounded transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-[#80848e]" />
            </button>
          ) : (
            <MessageSquare className="w-6 h-6 text-[#80848e]" />
          )}
          <h2 className="text-lg font-semibold text-white">
            {selectedThread ? selectedThread.title : channel.name}
          </h2>
        </div>
        {!selectedThreadId && (
          <button 
            onClick={() => setIsCreatingThread(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#5865f2] hover:bg-[#4752c4] text-white rounded font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nouveau post
          </button>
        )}
      </div>

      {selectedThread ? (
        /* Thread Detail View */
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {/* Original Post */}
            <div className="flex gap-4 pb-6 border-b border-white/5">
              <img 
                src={users.find(u => u.id === selectedThread.authorId)?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedThread.authorId}`} 
                className="w-12 h-12 rounded-full flex-shrink-0" 
                alt=""
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-lg">
                    {users.find(u => u.id === selectedThread.authorId)?.name || 'Utilisateur'}
                  </span>
                  <span className="text-xs text-[#80848e]">
                    {format(new Date(selectedThread.createdAt), 'd MMM yyyy HH:mm', { locale: fr })}
                  </span>
                </div>
                <div className="text-white text-lg font-medium mb-2">{selectedThread.title}</div>
                <div className="text-[#dbdee1] leading-relaxed whitespace-pre-wrap">
                  {selectedThread.content}
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {selectedThread.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-[#1e1f22] rounded text-[10px] uppercase font-bold tracking-wider text-[#b5bac1]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Replies */}
            {(selectedThread.messages || []).map((msg: any) => (
              <div key={msg.id} className="flex gap-4">
                <img 
                  src={users.find(u => u.id === msg.authorId)?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.authorId}`} 
                  className="w-10 h-10 rounded-full flex-shrink-0" 
                  alt=""
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">
                      {users.find(u => u.id === msg.authorId)?.name || 'Utilisateur'}
                    </span>
                    <span className="text-xs text-[#80848e]">
                      {format(new Date(msg.createdAt), 'd MMM yyyy HH:mm', { locale: fr })}
                    </span>
                  </div>
                  <div className="text-[#dbdee1] leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comment Input */}
          <div className="p-4 bg-[#2b2d31]">
            <div className="relative">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={`Répondre à ${selectedThread.title}...`}
                rows={2}
                className="w-full bg-[#383a40] border-none rounded-lg py-3 px-4 text-white focus:ring-1 focus:ring-[#5865f2] outline-none resize-none"
              />
              <button 
                onClick={handlePostComment}
                disabled={!newComment.trim()}
                className="absolute right-3 bottom-3 p-2 bg-[#5865f2] hover:bg-[#4752c4] disabled:opacity-50 text-white rounded-md transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Thread List View */
        <>
          {/* Search and Tags */}
          <div className="p-4 space-y-4 shadow-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#80848e]" />
              <input
                type="text"
                placeholder="Rechercher des posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1e1f22] border-none rounded-md py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#5865f2] outline-none"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {['Question', 'Discussion', 'Annonce', 'Aide', 'Feedback'].map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedTags.includes(tag) ? 'bg-[#5865f2] text-white' : 'bg-[#2b2d31] text-[#b5bac1] hover:bg-[#35373c]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Thread List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {filteredThreads.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[#80848e] space-y-4">
                <MessageSquare className="w-16 h-16 opacity-20" />
                <p className="text-lg font-medium">Aucun post trouvé</p>
                <p className="text-sm">Soyez le premier à lancer une discussion !</p>
              </div>
            ) : (
              filteredThreads.map(thread => (
                <motion.div
                  key={thread.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelectedThreadId(thread.id)}
                  className="group flex items-center gap-4 p-4 bg-[#2b2d31] hover:bg-[#35373c] border border-[#1e1f22] rounded-lg cursor-pointer transition-all"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {thread.isPinned && <Pin className="w-4 h-4 text-[#f2ca58] rotate-45" />}
                      {thread.isLocked && <Lock className="w-4 h-4 text-[#80848e]" />}
                      <h3 className="font-semibold text-white group-hover:text-[#5865f2] transition-colors line-clamp-1">
                        {thread.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#b5bac1]">
                      <div className="flex items-center gap-1">
                        <img 
                          src={users.find(u => u.id === thread.authorId)?.avatar} 
                          className="w-4 h-4 rounded-full" 
                          alt=""
                        />
                        <span>{users.find(u => u.id === thread.authorId)?.name}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{format(new Date(thread.createdAt), 'd MMM yyyy', { locale: fr })}</span>
                      </div>
                      {thread.tags.map(tag => (
                        <span key={tag} className="flex items-center gap-1 px-1.5 py-0.5 bg-[#1e1f22] rounded text-[10px] uppercase font-bold tracking-wider">
                          <Tag className="w-2 h-2" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-[#b5bac1]">
                    <div className="flex flex-col items-center">
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-xs font-medium">{thread.messages?.length || 0}</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#1e1f22] flex items-center justify-center text-xs font-bold">
                      {thread.messages && thread.messages.length > 0 
                        ? format(new Date(thread.messages[thread.messages.length-1].createdAt), 'HH:mm')
                        : format(new Date(thread.createdAt), 'HH:mm')}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </>
      )}

      {/* Create Thread Modal */}
      <AnimatePresence>
        {isCreatingThread && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#313338] w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">Nouveau post</h2>
                  <button onClick={() => setIsCreatingThread(false)} className="text-[#80848e] hover:text-white transition-colors">
                    <Plus className="w-6 h-6 rotate-45" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Titre</label>
                    <input
                      type="text"
                      value={newThreadTitle}
                      onChange={(e) => setNewThreadTitle(e.target.value)}
                      placeholder="Donnez un titre à votre post..."
                      className="w-full bg-[#1e1f22] border-none rounded py-3 px-4 text-white focus:ring-2 focus:ring-[#5865f2] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Message</label>
                    <textarea
                      value={newThreadContent}
                      onChange={(e) => setNewThreadContent(e.target.value)}
                      placeholder="Décrivez votre sujet..."
                      rows={6}
                      className="w-full bg-[#1e1f22] border-none rounded py-3 px-4 text-white focus:ring-2 focus:ring-[#5865f2] outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {['Question', 'Discussion', 'Annonce', 'Aide', 'Feedback'].map(tag => (
                        <button
                          key={tag}
                          onClick={() => setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            selectedTags.includes(tag) ? 'bg-[#5865f2] text-white' : 'bg-[#2b2d31] text-[#b5bac1] hover:bg-[#35373c]'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#2b2d31] flex justify-end gap-3">
                <button 
                  onClick={() => setIsCreatingThread(false)}
                  className="px-6 py-2 text-white hover:underline font-medium"
                >
                  Annuler
                </button>
                <button 
                  onClick={handleCreateThread}
                  disabled={!newThreadTitle.trim()}
                  className="px-8 py-2 bg-[#5865f2] hover:bg-[#4752c4] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded font-medium transition-colors"
                >
                  Publier
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
