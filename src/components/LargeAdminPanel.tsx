import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Terminal, Activity, Users, MessageSquare, Globe, Server, Database, Ban, CheckCircle, AlertTriangle, BarChart3, Lock, Cpu, HardDrive, ChevronRight, Search, MoreVertical, Ticket, Filter } from 'lucide-react';
import { cn } from '../lib/utils';
import { User } from '../lib/mock-data';
import { ThemeSwitcher } from './ThemeSwitcher';

interface LargeAdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminTab = 'dashboard' | 'users' | 'tickets' | 'bots' | 'system';

const ActionButton = ({ icon: Icon, title, desc, color, onClick }: any) => {
  const colors: any = {
    red: "bg-red-50 text-red-600 hover:bg-red-100",
    blue: "bg-blue-50 text-blue-600 hover:bg-blue-100",
    orange: "bg-orange-50 text-orange-600 hover:bg-orange-100",
    indigo: "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
  };

  return (
    <button 
      onClick={onClick}
      className={cn("flex items-center gap-4 p-4 rounded-2xl transition-all text-left group w-full", colors[color])}
    >
      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <p className="font-black uppercase text-xs tracking-tight">{title}</p>
        <p className="text-[10px] opacity-70 font-bold">{desc}</p>
      </div>
      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
};

const SystemMetric = ({ icon: Icon, label, value, color }: any) => {
  const colors: any = {
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    emerald: "bg-emerald-500"
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</span>
        </div>
        <span className="text-sm font-mono font-bold">{value}%</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={cn("h-full rounded-full", colors[color])}
        />
      </div>
    </div>
  );
};

export const LargeAdminPanel: React.FC<LargeAdminPanelProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/admin/tickets');
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (err) {
      console.error("Failed to fetch tickets", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStats();
      fetchUsers();
      fetchTickets();
      const interval = setInterval(() => {
        fetchStats();
        if (activeTab === 'tickets') fetchTickets();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen, activeTab]);

  const handleBan = async (userId: string) => {
    try {
      const res = await fetch('/api/admin/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        fetchUsers();
        fetchStats();
        setSelectedUser(null);
      }
    } catch (err) {
      console.error("Erreur lors du bannissement:", err);
    }
  };

  const handleUnban = async (userId: string) => {
    try {
      const res = await fetch('/api/admin/unban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        fetchUsers();
        fetchStats();
        setSelectedUser(null);
      }
    } catch (err) {
      console.error("Erreur lors du débannissement:", err);
    }
  };

  const handleVerify = async (userId: string) => {
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        fetchUsers();
        setSelectedUser(null);
      }
    } catch (err) {
      console.error("Erreur lors de la vérification:", err);
    }
  };

  const handleTicketStatus = async (ticketId: string, status: string) => {
    try {
      const res = await fetch('/api/admin/tickets/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status })
      });
      if (res.ok) {
        fetchTickets();
      }
    } catch (err) {
      console.error("Erreur lors de la mise à jour du ticket:", err);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    try {
      const res = await fetch('/api/admin/tickets/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId })
      });
      if (res.ok) {
        fetchTickets();
      }
    } catch (err) {
      console.error("Erreur lors de la suppression du ticket:", err);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
    (u.id?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/95 backdrop-blur-md p-4 md:p-8"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white w-full h-full max-w-7xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-white/20"
          >
            {/* Sidebar Header */}
            <div className="bg-gray-900 text-white p-6 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tighter uppercase">Admin Control Center</h2>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">System Operational • v2.4.0</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-xl mr-8">
                  {[
                    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                    { id: 'users', label: 'Utilisateurs', icon: Users },
                    { id: 'tickets', label: 'Tickets', icon: Ticket },
                    { id: 'bots', label: 'Bots', icon: Terminal },
                    { id: 'system', label: 'Système', icon: Server },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as AdminTab)}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                        activeTab === tab.id 
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="hidden md:flex items-center gap-6 mr-8">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Server Load</p>
                    <p className="text-sm font-mono text-blue-400">12.4%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Network Latency</p>
                    <p className="text-sm font-mono text-green-400">24ms</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-3 hover:bg-white/10 rounded-2xl transition-all group"
                >
                  <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all duration-300" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-gray-50/50">
              <div className="max-w-6xl mx-auto">
                {activeTab === 'dashboard' && (
                  <>
                    {/* Hero Stats */}
                    <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-500/20 relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                          <Users className="w-32 h-32" />
                        </div>
                        <p className="text-blue-100 text-sm font-bold uppercase tracking-widest mb-1">Total Users</p>
                        <h3 className="text-5xl font-black tracking-tighter">{stats?.totalUsers || 0}</h3>
                        <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/10 w-fit px-3 py-1 rounded-full">
                          <Activity className="w-3 h-3" />
                          {stats?.onlineUsers || 0} Online
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-8 rounded-[2rem] text-white shadow-xl shadow-purple-500/20 relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                          <MessageSquare className="w-32 h-32" />
                        </div>
                        <p className="text-purple-100 text-sm font-bold uppercase tracking-widest mb-1">Messages Sent</p>
                        <h3 className="text-5xl font-black tracking-tighter">{stats?.totalMessages || 0}</h3>
                        <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/10 w-fit px-3 py-1 rounded-full">
                          <Activity className="w-3 h-3" />
                          Real-time stream
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-8 rounded-[2rem] text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                          <Globe className="w-32 h-32" />
                        </div>
                        <p className="text-emerald-100 text-sm font-bold uppercase tracking-widest mb-1">Active Groups</p>
                        <h3 className="text-5xl font-black tracking-tighter">{stats?.totalGroups || 0}</h3>
                        <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/10 w-fit px-3 py-1 rounded-full">
                          <Activity className="w-3 h-3" />
                          Global reach
                        </div>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="px-8 pb-8">
                      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b bg-gray-50/50 flex justify-between items-center">
                          <h4 className="font-black uppercase tracking-tight flex items-center gap-3">
                            <Terminal className="w-5 h-5 text-blue-600" />
                            Quick Command Center
                          </h4>
                          <ThemeSwitcher />
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <ActionButton 
                            icon={Ban} 
                            title="Ban User" 
                            desc="Instant access revocation" 
                            color="red"
                            onClick={() => {
                              const id = prompt("ID de l'utilisateur à bannir :");
                              if(id) handleBan(id);
                            }}
                          />
                          <ActionButton 
                            icon={CheckCircle} 
                            title="Verify Account" 
                            desc="Grant verified status" 
                            color="blue"
                            onClick={() => {
                              const id = prompt("ID de l'utilisateur à vérifier :");
                              if(id) handleVerify(id);
                            }}
                          />
                          <ActionButton 
                            icon={AlertTriangle} 
                            title="System Logs" 
                            desc="Audit suspicious activity" 
                            color="orange"
                            onClick={() => alert("Logs système: Aucune activité suspecte détectée.")}
                          />
                          <ActionButton 
                            icon={Lock} 
                            title="Security Audit" 
                            desc="Run vulnerability scan" 
                            color="indigo"
                            onClick={() => alert("Audit de sécurité: Système 100% sécurisé.")}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Infrastructure & Growth */}
                    <div className="px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-8">
                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
                          <h4 className="font-black uppercase tracking-tight flex items-center gap-3 mb-6">
                            <BarChart3 className="w-5 h-5 text-blue-600" />
                            User Growth Analytics
                          </h4>
                          <div className="h-64 bg-gray-50 rounded-2xl flex items-end justify-between p-6 gap-2">
                            {[40, 70, 45, 90, 65, 80, 95, 60, 85, 100, 75, 90].map((h, i) => (
                              <div 
                                key={i} 
                                className="w-full bg-blue-500/20 rounded-t-lg relative group"
                                style={{ height: `${h}%` }}
                              >
                                <div className="absolute inset-0 bg-blue-500 rounded-t-lg scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom duration-300" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="lg:col-span-4">
                        <div className="bg-gray-900 rounded-[2rem] p-8 text-white shadow-2xl h-full">
                          <h4 className="font-black uppercase tracking-tight flex items-center gap-3 mb-8">
                            <Server className="w-5 h-5 text-blue-400" />
                            Infrastructure
                          </h4>
                          <div className="space-y-8">
                            <SystemMetric icon={Cpu} label="CPU Usage" value={32} color="blue" />
                            <SystemMetric icon={HardDrive} label="Storage" value={68} color="purple" />
                            <SystemMetric icon={Activity} label="Memory" value={45} color="emerald" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'users' && (
                  <div className="p-8">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                      <div className="p-6 border-b flex items-center justify-between">
                        <h4 className="font-black uppercase tracking-tight flex items-center gap-3">
                          <Users className="w-5 h-5 text-blue-600" />
                          User Management
                        </h4>
                        <div className="relative">
                          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input 
                            type="text" 
                            placeholder="Rechercher un utilisateur..." 
                            className="pl-10 pr-4 py-2 bg-gray-50 rounded-xl text-sm border-none focus:ring-2 focus:ring-blue-500 transition-all w-64"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-gray-50/50 text-[10px] font-black uppercase tracking-widest text-gray-400">
                              <th className="px-6 py-4">Utilisateur</th>
                              <th className="px-6 py-4">Rôle</th>
                              <th className="px-6 py-4">Statut</th>
                              <th className="px-6 py-4">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {filteredUsers.map(u => (
                              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <img src={u.avatar} className="w-10 h-10 rounded-xl bg-gray-100" />
                                    <div>
                                      <p className="text-sm font-bold text-gray-900">{u.name}</p>
                                      <p className="text-xs text-gray-500">{u.id}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={cn(
                                    "text-[10px] font-black uppercase px-2 py-1 rounded-md",
                                    u.role === 'admin' ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                                  )}>
                                    {u.role}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                    <span className={cn(
                                      "w-2 h-2 rounded-full",
                                      u.isBanned ? "bg-gray-400" : (u.status === 'online' ? "bg-green-500" : "bg-gray-300")
                                    )} />
                                    <span className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                                      {u.isBanned ? "Banni" : u.status}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                    {u.isBanned ? (
                                      <button 
                                        onClick={() => handleUnban(u.id)}
                                        className="p-2 hover:bg-green-50 text-green-400 hover:text-green-600 rounded-lg transition-colors"
                                        title="Débannir"
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </button>
                                    ) : (
                                      u.role !== 'admin' && (
                                        <button 
                                          onClick={() => handleBan(u.id)}
                                          className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                                          title="Bannir"
                                        >
                                          <Ban className="w-4 h-4" />
                                        </button>
                                      )
                                    )}
                                    {!u.badges?.includes('VERIFIED') && (
                                      <button 
                                        onClick={() => handleVerify(u.id)}
                                        className="p-2 hover:bg-blue-50 text-blue-400 hover:text-blue-600 rounded-lg transition-colors"
                                        title="Vérifier"
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'tickets' && (
                  <div className="p-8 space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
                        <Ticket className="w-7 h-7 text-blue-600" />
                        Support Tickets
                      </h4>
                      <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors">
                          <Filter className="w-4 h-4" />
                          Filtrer
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-colors">
                          Nouveau Ticket
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {tickets.map(ticket => (
                        <div key={ticket.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">#{ticket.id}</span>
                              <h5 className="font-bold text-gray-900">{ticket.subject}</h5>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "text-[10px] font-black uppercase px-2 py-1 rounded-md",
                                ticket.priority === 'high' ? "bg-red-100 text-red-600" : 
                                ticket.priority === 'medium' ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"
                              )}>
                                {ticket.priority}
                              </span>
                              <span className={cn(
                                "text-[10px] font-black uppercase px-2 py-1 rounded-md",
                                ticket.status === 'open' ? "bg-green-100 text-green-600" : 
                                ticket.status === 'in-progress' ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
                              )}>
                                {ticket.status}
                              </span>
                              <select 
                                className="text-[10px] font-black uppercase px-2 py-1 rounded-md bg-gray-50 border-none focus:ring-0 cursor-pointer"
                                value={ticket.status}
                                onChange={(e) => handleTicketStatus(ticket.id, e.target.value)}
                              >
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="closed">Closed</option>
                              </select>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-6 line-clamp-2">{ticket.message}</p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-[10px] font-bold">
                                  {ticket.creator[0]}
                                </div>
                                <span className="text-xs text-gray-500">Créé par <span className="font-bold text-gray-900">{ticket.creator}</span></span>
                              </div>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                            </div>
                            <button 
                              onClick={() => handleDeleteTicket(ticket.id)}
                              className="flex items-center gap-2 text-xs font-bold text-red-600 hover:underline"
                            >
                              Supprimer
                            </button>
                            <button className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline">
                              Gérer le ticket
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'bots' && (
                  <div className="p-8 space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic font-serif">Gestion des Bots</h2>
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-1">Configurez et surveillez vos agents intelligents</p>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-500/20 transition-all">
                        Nouveau Bot
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { name: 'FastAI', status: 'online', type: 'Support', usage: '84%', uptime: '99.9%', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastAI' },
                        { name: 'TicketBot', status: 'online', type: 'Moderation', usage: '12%', uptime: '100%', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Ticket' },
                        { name: 'MusicBot', status: 'offline', type: 'Entertainment', usage: '0%', uptime: '94.2%', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Music' },
                        { name: 'SecurityGuard', status: 'online', type: 'Security', usage: '45%', uptime: '99.9%', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Security' },
                      ].map((bot) => (
                        <div key={bot.name} className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group">
                          <div className="flex items-center gap-4 mb-6">
                            <img src={bot.avatar} alt="" className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-100" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="text-xl font-black text-gray-900 tracking-tight">{bot.name}</h3>
                                <span className={cn(
                                  "px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest",
                                  bot.status === 'online' ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"
                                )}>
                                  {bot.status}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{bot.type}</p>
                            </div>
                            <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                              <MoreVertical className="w-5 h-5 text-gray-400" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-4 rounded-2xl">
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Charge CPU</p>
                              <p className="text-lg font-mono font-black text-gray-900">{bot.usage}</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-2xl">
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Uptime</p>
                              <p className="text-lg font-mono font-black text-gray-900">{bot.uptime}</p>
                            </div>
                          </div>

                          <div className="mt-6 flex gap-2">
                            <button className="flex-1 py-3 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-colors">
                              Configurer
                            </button>
                            <button className="px-4 py-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors">
                              Redémarrer
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'system' && (
                  <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gray-900 rounded-[2rem] p-8 text-white shadow-2xl">
                      <h4 className="font-black uppercase tracking-tight flex items-center gap-3 mb-8">
                        <Server className="w-5 h-5 text-blue-400" />
                        Infrastructure Details
                      </h4>
                      <div className="space-y-6">
                        <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                          <span className="text-sm text-gray-400">Node Version</span>
                          <span className="text-sm font-mono text-blue-400">v20.11.0</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                          <span className="text-sm text-gray-400">Environment</span>
                          <span className="text-sm font-mono text-green-400">Production</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                          <span className="text-sm text-gray-400">Region</span>
                          <span className="text-sm font-mono text-purple-400">europe-west1</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
                      <h4 className="font-black uppercase tracking-tight flex items-center gap-3 mb-8">
                        <Database className="w-5 h-5 text-indigo-600" />
                        Database Management
                      </h4>
                      <div className="space-y-4">
                        <button 
                          onClick={async () => {
                            const res = await fetch('/api/admin/export');
                            const data = await res.json();
                            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `fastchat-export-${new Date().toISOString()}.json`;
                            a.click();
                          }}
                          className="w-full py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-indigo-700 transition-colors"
                        >
                          Exporter les données
                        </button>
                        <button className="w-full py-4 bg-gray-100 text-gray-600 font-black uppercase tracking-widest rounded-2xl hover:bg-gray-200 transition-colors">
                          Nettoyer le cache
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
