import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck, Sparkles, Zap, Info, BadgeCheck, Upload, Camera, ChevronRight, Fingerprint, Globe, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface AuthFormProps {
  type: 'login' | 'register';
}

export const AuthForm: React.FC<AuthFormProps> = ({ type: initialType }) => {
  const [type, setType] = useState(initialType);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`);
  const [code, setCode] = useState('');
  const [show3FA, setShow3FA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [scrolledToBottom, setScrolledToBottom] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("L'image est trop lourde (max 2Mo).");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const calculatePasswordStrength = (pass: string) => {
    let strength = 0;
    if (pass.length >= 8) strength += 25;
    if (/[A-Z]/.test(pass)) strength += 25;
    if (/[0-9]/.test(pass)) strength += 25;
    if (/[^A-Za-z0-9]/.test(pass)) strength += 25;
    setPasswordStrength(strength);
  };
  
  const { login, register, verify3FA, resend3FA } = useAuth();
  const navigate = useNavigate();

  const handleResendCode = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const result = await resend3FA(email);
      setSuccess(result?.message || 'Un nouveau code a été envoyé.');
    } catch (err: any) {
      setError(err.message || "Erreur lors du renvoi du code.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    if (type === 'register' && step < 3) {
      if (step === 1) {
        if (!email || !password || !confirmPassword) {
          setError("Veuillez remplir tous les champs.");
          return;
        }
        if (password !== confirmPassword) {
          setError("Les mots de passe ne correspondent pas.");
          return;
        }
        if (password.length < 8) {
          setError("Le mot de passe doit faire au moins 8 caractères.");
          return;
        }
      }
      if (step === 2) {
        if (!name) {
          setError("Veuillez choisir un pseudo.");
          return;
        }
        if (name.length < 3) {
          setError("Le pseudo doit faire au moins 3 caractères.");
          return;
        }
      }
      setStep(step + 1);
      return;
    }

    if (type === 'register' && step === 3) {
      if (!acceptedTerms || !acceptedPrivacy) {
        setError("Vous devez accepter toutes les conditions.");
        return;
      }
      if (!scrolledToBottom) {
        setError("Veuillez lire le règlement jusqu'au bout.");
        return;
      }
    }

    setLoading(true);
    
    try {
      if (show3FA) {
        await verify3FA(email, code);
        navigate('/chat');
      } else if (type === 'register') {
        const result = await register(email, password, name, avatar);
        if (result.success) {
          setSuccess(result.message);
          setTimeout(() => {
            setType('login');
            setStep(1);
          }, 2000);
        } else {
          setError(result.message);
        }
      } else {
        const result = await login(email, password);
        if (result.requires3FA) {
          setShow3FA(true);
          if (result.email) setEmail(result.email);
          if (result.message) setError(result.message);
        } else {
          navigate('/chat');
        }
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-6">
          <AnimatePresence mode="wait">
            {type === 'register' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex gap-1.5"
              >
                {[1, 2, 3].map((s) => (
                  <motion.div 
                    key={s}
                    initial={false}
                    animate={{ 
                      width: step === s ? 32 : 8,
                      backgroundColor: step >= s ? "rgb(59, 130, 246)" : "rgba(255, 255, 255, 0.1)"
                    }}
                    className="h-1.5 rounded-full transition-all duration-500"
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${type}-${step}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            >
              <h2 className="text-5xl font-black text-white tracking-tighter leading-none mb-3">
                {show3FA ? 'Vérification' : (type === 'login' ? 'Connexion' : (
                  step === 1 ? 'Identité' : step === 2 ? 'Profil' : 'Légal'
                ))}
              </h2>
              <p className="text-white/40 text-sm font-medium tracking-tight">
                {show3FA ? 'Sécurité renforcée requise' : (type === 'login' ? 'Accédez à votre espace de travail' : (
                  step === 1 ? 'Étape 01 : Vos identifiants' : step === 2 ? 'Étape 02 : Personnalisation' : 'Étape 03 : Finalisation'
                ))}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Error/Success Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="mb-6 overflow-hidden"
          >
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 backdrop-blur-xl">
              <div className="w-8 h-8 bg-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                <Info className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-sm font-bold text-red-400 tracking-tight">{error}</p>
            </div>
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="mb-6 overflow-hidden"
          >
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 backdrop-blur-xl">
              <div className="w-8 h-8 bg-green-500/20 rounded-xl flex items-center justify-center shrink-0">
                <BadgeCheck className="w-4 h-4 text-green-400" />
              </div>
              <p className="text-sm font-bold text-green-400 tracking-tight">{success}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-8">
        <AnimatePresence mode="wait">
          {!show3FA ? (
            <motion.div
              key={`${type}-step-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-6"
            >
              {type === 'login' ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Adresse Email</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nom@exemple.com"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Mot de passe</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                        <Lock className="w-5 h-5" />
                      </div>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {step === 1 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Adresse Email</label>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                            <Mail className="w-5 h-5" />
                          </div>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nom@exemple.com"
                            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Mot de passe</label>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                            <Lock className="w-5 h-5" />
                          </div>
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              calculatePasswordStrength(e.target.value);
                            }}
                            placeholder="••••••••"
                            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                          />
                        </div>
                        <div className="flex gap-1.5 pt-2">
                          {[25, 50, 75, 100].map((level) => (
                            <div 
                              key={level}
                              className={cn(
                                "h-1 flex-1 rounded-full transition-all duration-500",
                                passwordStrength >= level 
                                  ? (passwordStrength <= 50 ? "bg-red-500" : passwordStrength <= 75 ? "bg-yellow-500" : "bg-green-500")
                                  : "bg-white/5"
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Confirmer le mot de passe</label>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                            <Shield className="w-5 h-5" />
                          </div>
                          <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-8">
                      <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                          <motion.div 
                            whileHover={{ scale: 1.02 }}
                            className="w-32 h-32 rounded-[2.5rem] bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl relative group"
                          >
                            <AnimatePresence mode="wait">
                              <motion.img 
                                key={avatar}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                src={avatar} 
                                alt="Avatar" 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </AnimatePresence>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Camera className="w-8 h-8 text-white" />
                            </div>
                          </motion.div>
                          
                          <div className="absolute -bottom-2 -right-2 flex gap-2">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.1, rotate: 15 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`)}
                              className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-xl border border-blue-400/30"
                            >
                              <Sparkles className="w-5 h-5" />
                            </motion.button>
                            
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.1, rotate: -15 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => fileInputRef.current?.click()}
                              className="w-10 h-10 bg-white/10 text-white rounded-xl flex items-center justify-center shadow-xl border border-white/10 backdrop-blur-xl"
                            >
                              <Upload className="w-5 h-5" />
                            </motion.button>
                          </div>
                          
                          <input 
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Pseudo</label>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-blue-400 transition-colors">
                            <UserIcon className="w-5 h-5" />
                          </div>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Votre nom d'utilisateur"
                            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white font-medium placeholder:text-white/10"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      <div 
                        ref={scrollRef}
                        onScroll={(e) => {
                          const target = e.currentTarget;
                          if (target.scrollHeight - target.scrollTop <= target.clientHeight + 2) {
                            setScrolledToBottom(true);
                          }
                        }}
                        className="p-6 bg-white/5 border border-white/10 rounded-3xl h-72 overflow-y-auto space-y-6 text-sm text-white/60 leading-relaxed custom-scrollbar"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                              <ShieldCheck className="w-5 h-5 text-blue-400" />
                            </div>
                            <h4 className="font-black text-white uppercase tracking-widest text-[10px]">Règlement FastChat</h4>
                          </div>
                          
                          <section className="space-y-2">
                            <p className="text-white font-bold text-xs uppercase tracking-tight">01. Respect & Intégrité</p>
                            <p className="text-xs">Traitez chaque membre avec dignité. Le harcèlement et les discours haineux sont proscrits.</p>
                          </section>

                          <section className="space-y-2">
                            <p className="text-white font-bold text-xs uppercase tracking-tight">02. Sécurité des Données</p>
                            <p className="text-xs">Vos échanges sont protégés. Ne partagez jamais vos identifiants de connexion.</p>
                          </section>

                          <section className="space-y-2">
                            <p className="text-white font-bold text-xs uppercase tracking-tight">03. Usage Responsable</p>
                            <p className="text-xs">L'utilisation de bots ou de scripts automatisés sans autorisation est interdite.</p>
                          </section>

                          <section className="space-y-2">
                            <p className="text-white font-bold text-xs uppercase tracking-tight">04. Confidentialité</p>
                            <p className="text-xs">Nous ne vendons pas vos données. Votre vie privée est notre priorité absolue.</p>
                          </section>

                          <div className="pt-6 flex justify-center">
                            <div className="px-4 py-1.5 bg-white/10 text-white/40 text-[9px] font-black uppercase tracking-widest rounded-full border border-white/5">
                              Fin du document
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <label className="flex items-center gap-4 cursor-pointer group">
                          <div className="relative">
                            <input 
                              type="checkbox" 
                              className="sr-only"
                              checked={acceptedTerms}
                              onChange={(e) => setAcceptedTerms(e.target.checked)}
                            />
                            <div className={cn(
                              "w-6 h-6 rounded-lg border border-white/10 transition-all flex items-center justify-center",
                              acceptedTerms ? "bg-blue-600 border-blue-400/50" : "bg-white/5 group-hover:bg-white/10"
                            )}>
                              {acceptedTerms && <BadgeCheck className="w-4 h-4 text-white" />}
                            </div>
                          </div>
                          <span className="text-xs font-medium text-white/60 group-hover:text-white transition-colors">
                            J'accepte les conditions d'utilisation
                          </span>
                        </label>

                        <label className="flex items-center gap-4 cursor-pointer group">
                          <div className="relative">
                            <input 
                              type="checkbox" 
                              className="sr-only"
                              checked={acceptedPrivacy}
                              onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                            />
                            <div className={cn(
                              "w-6 h-6 rounded-lg border border-white/10 transition-all flex items-center justify-center",
                              acceptedPrivacy ? "bg-blue-600 border-blue-400/50" : "bg-white/5 group-hover:bg-white/10"
                            )}>
                              {acceptedPrivacy && <BadgeCheck className="w-4 h-4 text-white" />}
                            </div>
                          </div>
                          <span className="text-xs font-medium text-white/60 group-hover:text-white transition-colors">
                            J'accepte la politique de confidentialité
                          </span>
                        </label>
                      </div>

                      {!scrolledToBottom && (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-[10px] font-bold text-blue-400 uppercase tracking-widest text-center animate-pulse"
                        >
                          Faites défiler pour lire le règlement
                        </motion.p>
                      )}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="3fa-fields"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
                  <Fingerprint className="w-8 h-8 text-blue-400" />
                </div>
                <p className="text-sm font-medium text-white/60">Code envoyé à <span className="text-white font-bold">{email}</span></p>
              </div>
              <div className="flex justify-center gap-3">
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full py-6 bg-white/5 border border-white/10 rounded-3xl focus:outline-none focus:border-blue-500/50 transition-all text-white font-black text-5xl tracking-[0.4em] text-center placeholder:text-white/5"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4">
          {type === 'register' && step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-6 py-4 bg-white/5 text-white font-bold uppercase tracking-widest text-[10px] rounded-2xl border border-white/10 hover:bg-white/10 transition-all"
            >
              Retour
            </button>
          )}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 py-4 bg-blue-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:bg-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <span className="relative z-10">
              {loading ? 'Traitement...' : (
                show3FA ? 'Confirmer' : (
                  type === 'login' ? 'Se connecter' : (step < 3 ? 'Suivant' : 'Finaliser')
                )
              )}
            </span>
            {!loading && <ChevronRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />}
          </motion.button>
        </div>
        
        {show3FA && (
          <div className="flex flex-col gap-4 pt-2">
            <button
              type="button"
              onClick={handleResendCode}
              disabled={loading}
              className="text-white/40 font-bold text-[10px] uppercase tracking-widest hover:text-white transition-colors"
            >
              Renvoyer le code
            </button>
            <button
              type="button"
              onClick={() => setShow3FA(false)}
              className="text-white/20 font-bold text-[10px] uppercase tracking-widest hover:text-white/40 transition-colors"
            >
              Annuler
            </button>
          </div>
        )}
      </form>

      <div className="mt-12 pt-8 border-t border-white/5 text-center">
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">
          {type === 'login' ? "Nouveau sur FastChat ?" : "Déjà un compte ?"}
          <button
            onClick={() => {
              setType(type === 'login' ? 'register' : 'login');
              setStep(1);
              setError(null);
              setSuccess(null);
            }}
            className="ml-2 text-blue-400 hover:text-blue-300 transition-colors"
          >
            {type === 'login' ? "CRÉER UN PROFIL" : "SE CONNECTER"}
          </button>
        </p>
      </div>
    </div>
  );
};
