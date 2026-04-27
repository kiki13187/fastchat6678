import React, { useEffect, useState } from 'react';
import { 
  Users, MessageSquare, Shield, Activity, 
  Settings, Trash2, Ban, CheckCircle, AlertTriangle,
  BarChart3, Database, Server, Globe, Terminal, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminPanel: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [modalState, setModalState] = useState<{ type: 'ban' | 'unban' | 'verify' | null, input: string, message: string }>({
    type: null,
    input: '',
    message: ''
  });

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value || '...'}</p>
    </div>
  );

  const handleAction = async () => {
    const { type, input } = modalState;
    if (!input) return;
    
    try {
      const res = await fetch(`/api/admin/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: input })
      });
      if (res.ok) {
        setModalState(prev => ({ ...prev, message: "Opération réussie.", input: '' }));
        fetch('/api/admin/stats').then(res => res.json()).then(data => setStats(data));
        setTimeout(() => setModalState({ type: null, input: '', message: '' }), 2000);
      } else {
        setModalState(prev => ({ ...prev, message: "Utilisateur non trouvé." }));
      }
    } catch (err) {
      setModalState(prev => ({ ...prev, message: "Erreur lors de l'opération." }));
    }
  };

  return (
    <div className="p-6 space-y-8 relative">
      <div className="bg-blue-600 p-4 rounded-2xl text-white flex items-center justify-between shadow-lg shadow-blue-500/20">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5" />
          <p className="text-sm font-bold">Astuce: Appuyez sur <kbd className="bg-white/20 px-2 py-0.5 rounded border border-white/30 font-mono">C</kbd> pour ouvrir le Grand Panel Admin à tout moment.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Utilisateurs" value={stats?.totalUsers} color="bg-blue-500" />
        <StatCard icon={Activity} label="En ligne" value={stats?.onlineUsers} color="bg-green-500" />
        <StatCard icon={MessageSquare} label="Messages" value={stats?.totalMessages} color="bg-purple-500" />
        <StatCard icon={Globe} label="Groupes" value={stats?.totalGroups} color="bg-orange-500" />
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Contrôle de Sécurité
          </h3>
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">SYSTÈME OK</span>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Ban className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Bannir un utilisateur</p>
                <p className="text-xs text-gray-500">Révoquer l'accès par ID ou Email</p>
              </div>
            </div>
            <button 
              onClick={() => setModalState({ type: 'ban', input: '', message: '' })}
              className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors"
            >
              BANNIR
            </button>
          </div>

          <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Débannir un utilisateur</p>
                <p className="text-xs text-gray-500">Restaurer l'accès par ID ou Email</p>
              </div>
            </div>
            <button 
              onClick={() => setModalState({ type: 'unban', input: '', message: '' })}
              className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors"
            >
              DÉBANNIR
            </button>
          </div>

          <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Vérifier un compte</p>
                <p className="text-xs text-gray-500">Ajouter le badge certifié</p>
              </div>
            </div>
            <button 
              onClick={() => setModalState({ type: 'verify', input: '', message: '' })}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors"
            >
              VÉRIFIER
            </button>
          </div>

          <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Logs Système</p>
                <p className="text-xs text-gray-500">Voir les activités suspectes</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-lg hover:bg-orange-700 transition-colors">VOIR</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-900 rounded-3xl p-6 text-white">
          <div className="flex items-center gap-3 mb-6">
            <Server className="w-6 h-6 text-blue-400" />
            <h3 className="font-bold">Status Serveur</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">CPU Usage</span>
              <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="w-1/3 h-full bg-blue-500" />
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">RAM Usage</span>
              <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="w-1/2 h-full bg-purple-500" />
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">Uptime</span>
              <span className="text-sm font-mono text-green-400">99.99%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Database className="w-6 h-6 text-indigo-600" />
            <h3 className="font-bold">Base de données</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">Sauvegarde automatique activée. Dernière sauvegarde il y a 12 minutes.</p>
          <button className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">
            EXPORTER LES DONNÉES
          </button>
        </div>
      </div>

      <AnimatePresence>
        {modalState.type && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    {modalState.type === 'ban' ? 'Bannir un utilisateur' : 
                     modalState.type === 'unban' ? 'Débannir un utilisateur' : 
                     'Vérifier un compte'}
                  </h2>
                  <button onClick={() => setModalState({ type: null, input: '', message: '' })} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <p className="text-sm text-gray-500 mb-6">
                  Entrez l'ID ou l'Email de l'utilisateur pour effectuer cette action.
                </p>
                
                <div className="space-y-4 mb-6">
                  <input
                    type="text"
                    value={modalState.input}
                    onChange={(e) => setModalState(prev => ({ ...prev, input: e.target.value }))}
                    placeholder="ID ou Email"
                    className="w-full bg-gray-50 text-gray-900 p-3 rounded-xl border border-gray-200 focus:border-blue-500 outline-none transition-all"
                  />
                  {modalState.message && (
                    <p className={`text-sm font-medium ${modalState.message.includes('Erreur') || modalState.message.includes('non trouvé') ? 'text-red-500' : 'text-green-500'}`}>
                      {modalState.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setModalState({ type: null, input: '', message: '' })}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleAction}
                    className={`px-6 py-2 text-white text-sm font-bold rounded-lg transition-all ${
                      modalState.type === 'ban' ? 'bg-red-600 hover:bg-red-700' : 
                      modalState.type === 'unban' ? 'bg-green-600 hover:bg-green-700' : 
                      'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
