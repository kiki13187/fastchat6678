import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, RefreshCw, Send, X, MessageSquare, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  showReport: boolean;
  reportText: string;
  isSending: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    showReport: false,
    reportText: '',
    isSending: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, showReport: false, reportText: '', isSending: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleSendReport = () => {
    this.setState({ isSending: true });
    
    // Simulate API call
    setTimeout(() => {
      console.log('Error report sent:', this.state.reportText, this.state.error);
      this.setState({ showReport: false, reportText: '', isSending: false });
    }, 1000);
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F0F10] p-6 font-sans selection:bg-[#5865F2]/30">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#5865F2]/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-[120px] animate-pulse delay-700" />
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="max-w-lg w-full bg-[#1E1F22]/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-10 text-center border border-white/10 relative z-10"
          >
            <motion.div 
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-24 h-24 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-red-500/20"
            >
              <ShieldAlert className="w-12 h-12 text-red-500" />
            </motion.div>

            <h1 className="text-3xl font-black text-white mb-4 tracking-tight leading-tight">
              Oups ! Le système a rencontré un obstacle.
            </h1>
            <p className="text-[#949BA4] mb-10 text-lg font-medium leading-relaxed">
              Une erreur inattendue est survenue. Ne vous inquiétez pas, l'équipe technique a été alertée.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: '#4752C4' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-3 py-4 bg-[#5865F2] text-white font-bold uppercase tracking-widest rounded-2xl shadow-xl shadow-[#5865F2]/20 transition-all"
              >
                <RefreshCw className="w-5 h-5" />
                Actualiser
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: '#3F4147' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => this.setState({ showReport: !this.state.showReport })}
                className={cn(
                  "flex items-center justify-center gap-3 py-4 font-bold uppercase tracking-widest rounded-2xl transition-all border",
                  this.state.showReport 
                    ? "bg-white text-[#1E1F22] border-white" 
                    : "bg-[#2B2D31] text-white border-white/10"
                )}
              >
                <MessageSquare className="w-5 h-5" />
                {this.state.showReport ? 'Annuler' : 'Rapport'}
              </motion.button>
            </div>

            <AnimatePresence>
              {this.state.showReport && (
                <motion.div 
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 32 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  className="overflow-hidden text-left"
                >
                  <div className="bg-[#111214] rounded-3xl p-6 border border-white/5 shadow-inner">
                    <label className="block text-[11px] font-black text-[#949BA4] uppercase mb-3 tracking-widest">
                      Détails du problème
                    </label>
                    <textarea
                      value={this.state.reportText}
                      onChange={(e) => this.setState({ reportText: e.target.value })}
                      placeholder="Que faisiez-vous quand l'erreur est survenue ?"
                      className="w-full bg-transparent text-[#DBDEE1] p-0 rounded-none border-none focus:ring-0 outline-none transition-all h-32 resize-none text-base placeholder:text-[#4E5058]"
                      autoFocus
                    />
                    <div className="flex justify-end mt-4">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={this.handleSendReport}
                        disabled={!this.state.reportText.trim() || this.state.isSending}
                        className="flex items-center gap-2 px-6 py-2.5 bg-[#23A559] text-white font-bold rounded-xl hover:bg-[#1A7A41] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#23A559]/20"
                      >
                        {this.state.isSending ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Envoyer le rapport
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {process.env.NODE_ENV === 'development' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-10"
              >
                <div className="flex items-center gap-2 mb-2 text-[#F23F42] opacity-50">
                  <AlertTriangle className="w-3 h-3" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Debug Info</span>
                </div>
                <pre className="p-5 bg-black/40 rounded-2xl text-left text-[11px] overflow-auto max-h-48 font-mono text-red-400/80 border border-red-500/10 custom-scrollbar">
                  {this.state.error?.stack || this.state.error?.toString()}
                </pre>
              </motion.div>
            )}
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
