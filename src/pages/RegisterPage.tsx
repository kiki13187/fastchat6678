import React from 'react';
import { AuthForm } from '../components/AuthForm';
import { motion } from 'motion/react';

const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row-reverse overflow-hidden font-sans">
      {/* Left Side - Editorial Hero */}
      <div className="hidden lg:flex lg:w-3/5 bg-black relative flex-col justify-between p-16 overflow-hidden">
        {/* Floating elements */}
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -5, 0]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-1/4 w-40 h-40 border-2 border-white/10 rounded-full blur-xl"
        />
        <motion.div 
          animate={{ 
            y: [0, -30, 0],
            rotate: [0, 10, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/3 right-1/4 w-56 h-56 border-2 border-purple-500/10 rounded-full blur-2xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-right"
        >
          <div className="flex items-center justify-end gap-3 mb-12">
            <span className="text-white font-bold tracking-widest uppercase text-sm">Join the Elite</span>
            <motion.div 
              whileHover={{ rotate: -180 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer"
            >
              <div className="w-5 h-5 bg-black rounded-sm rotate-45" />
            </motion.div>
          </div>
          
          <h1 className="text-[10vw] font-black text-white uppercase leading-[0.85] tracking-tighter">
            <motion.span 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="block"
            >START</motion.span>
            <motion.span 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="block"
            >YOUR</motion.span>
            <motion.span 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="block text-purple-500"
            >JOURNEY</motion.span>
          </h1>
        </motion.div>

        <div className="relative z-10 flex justify-between items-end flex-row-reverse">
          <div className="max-w-xs text-right">
            <p className="text-white/50 text-sm leading-relaxed uppercase tracking-wider font-medium">
              Create your digital identity on the most advanced platform. Join thousands of high-performance professionals.
            </p>
          </div>
          <div className="text-white/20 text-[120px] font-black leading-none select-none pointer-events-none">
            02
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-gradient-to-br from-purple-600/20 to-transparent blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay pointer-events-none" />
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-2/5 flex flex-col items-center justify-center p-8 lg:p-20 bg-[#0a0a0a] relative">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AuthForm type="register" />
          </motion.div>
        </div>
        
        {/* Mobile Logo */}
        <div className="lg:hidden absolute top-8 right-8 flex items-center gap-2">
          <span className="text-white font-bold tracking-widest uppercase text-xs">FastChat</span>
          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-black rounded-sm rotate-45" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
