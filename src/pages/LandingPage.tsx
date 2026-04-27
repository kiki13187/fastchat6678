import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
        }
      });
    }, observerOptions);

    document.querySelectorAll('section, .glass-card-landing').forEach(el => {
      (el as HTMLElement).style.opacity = '0';
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-[#050505] text-white font-sans overflow-x-hidden min-h-screen selection:bg-purple-500 selection:text-white">
      {/* BLOBS DE FOND */}
      <div className="blob top-[-100px] left-[-100px]"></div>
      <div className="blob bottom-[10%] right-[-100px]"></div>

      {/* HEADER / NAV */}
      <header className="fixed top-0 w-full z-50 py-6 px-8 md:px-16 flex items-center justify-between backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-10">
          <div className="text-2xl font-black italic tracking-tighter border-b-4 border-white pb-1 rotate-[-2deg]">FAST CHAT</div>
          <nav className="hidden md:flex gap-8 text-xs font-bold uppercase tracking-widest text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Fonctions</a>
            <a href="#security" className="hover:text-white transition-colors">Sécurité</a>
          </nav>
        </div>
        <Link to="/login" className="bg-white text-black px-6 py-2 rounded-full font-bold text-xs hover:bg-purple-500 hover:text-white transition-all uppercase tracking-tighter">
          Connexion
        </Link>
      </header>

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 px-6 text-center overflow-hidden">
        <div className="reveal mb-6 px-5 py-2 rounded-full glass-card-landing text-[10px] font-black uppercase tracking-[0.3em] text-purple-400 border border-purple-500/30">
          Technologie de chat ultra-rapide
        </div>
        
        <h1 className="hero-title text-7xl md:text-9xl lg:text-[11rem] mb-12 reveal" style={{ animationDelay: '0.1s' }}>
          DISCUTEZ.<br />
          SANS <span className="text-purple-500">LIMITES.</span>
        </h1>

        <p className="max-w-2xl text-gray-400 text-lg md:text-xl mb-12 reveal" style={{ animationDelay: '0.2s' }}>
          La plateforme de communication la plus rapide, sécurisée et personnalisable au monde. 
          Rejoignez des milliers d'utilisateurs dès aujourd'hui.
        </p>

        <div className="flex flex-col sm:flex-row gap-6 reveal" style={{ animationDelay: '0.3s' }}>
          <Link to="/chat" className="btn-gradient text-white px-12 py-5 rounded-2xl text-xl font-black w-72 text-center uppercase tracking-tighter">
            Ouvrir Fast Chat
          </Link>
          <button className="bg-[#111] border border-white/10 text-white px-12 py-5 rounded-2xl text-xl font-black w-72 hover:bg-white/5 transition-all uppercase tracking-tighter">
            En savoir plus
          </button>
        </div>

        {/* MOCKUP PREVIEW */}
        <div className="mt-24 w-full max-w-6xl px-4 reveal" style={{ animationDelay: '0.4s' }}>
          <div className="rounded-t-2xl border-x border-t border-white/10 bg-[#0a0a0f] p-4 shadow-2xl overflow-hidden">
            <div className="flex gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
            </div>
            <div className="h-[400px] md:h-[600px] bg-gradient-to-b from-[#111] to-black rounded-lg flex items-center justify-center border border-white/5">
              <div className="text-center">
                <div className="text-6xl mb-4">🚀</div>
                <div className="text-sm font-bold uppercase tracking-widest text-gray-500">Prêt pour l'expérience ultime</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-32 px-8 md:px-16 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="text-4xl md:text-6xl font-black italic uppercase mb-6 tracking-tighter">Pourquoi Fast Chat ?</h2>
          <div className="w-24 h-1 bg-purple-600 mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card-landing p-10 rounded-3xl">
            <div className="text-5xl mb-6">⚡</div>
            <h3 className="text-2xl font-black mb-4 uppercase italic">Vitesse Instantanée</h3>
            <p className="text-gray-400 leading-relaxed">
              Grâce à notre infrastructure de pointe, vos messages sont délivrés en moins de 10ms. Ne perdez plus une seconde.
            </p>
          </div>

          <div className="glass-card-landing p-10 rounded-3xl">
            <div className="text-5xl mb-6">🎨</div>
            <h3 className="text-2xl font-black mb-4 uppercase italic">Liberté Totale</h3>
            <p className="text-gray-400 leading-relaxed">
              Personnalisez chaque aspect de votre interface. Thèmes, polices, émojis et bots de gestion à votre image.
            </p>
          </div>

          <div className="glass-card-landing p-10 rounded-3xl">
            <div className="text-5xl mb-6">🛰️</div>
            <h3 className="text-2xl font-black mb-4 uppercase italic">Multi-Plateforme</h3>
            <p className="text-gray-400 leading-relaxed">
              Utilisez Fast Chat sur votre navigateur, votre bureau ou votre mobile en parfaite synchronisation.
            </p>
          </div>
        </div>
      </section>

      {/* SECURITY SECTION */}
      <section id="security" className="py-32 bg-[#080808] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-8 md:px-16 flex flex-col md:flex-row items-center gap-20">
          <div className="flex-grow">
            <h2 className="text-4xl md:text-7xl font-black italic uppercase mb-8 leading-none tracking-tighter">
              Sécurité <br /><span className="text-purple-500">Sans Faille.</span>
            </h2>
            <p className="text-xl text-gray-400 mb-10 leading-relaxed">
              Le chiffrement de bout en bout est notre priorité. Vos données vous appartiennent, et à personne d'autre. Pas de pubs, pas de tracking.
            </p>
            <ul className="space-y-4">
              <li className="flex items-center gap-4 font-bold text-gray-300 uppercase text-sm tracking-widest">
                <span className="text-purple-500">✓</span> Chiffrement AES-256
              </li>
              <li className="flex items-center gap-4 font-bold text-gray-300 uppercase text-sm tracking-widest">
                <span className="text-purple-500">✓</span> Open Source Core
              </li>
              <li className="flex items-center gap-4 font-bold text-gray-300 uppercase text-sm tracking-widest">
                <span className="text-purple-500">✓</span> Zéro Conservation de Log
              </li>
            </ul>
          </div>
          <div className="w-full md:w-1/3">
            <div className="relative w-64 h-64 mx-auto">
              <div className="absolute inset-0 bg-purple-600 rounded-full blur-[100px] opacity-20"></div>
              <div className="relative z-10 w-full h-full border-2 border-white/20 rounded-full flex items-center justify-center text-8xl">
                🛡️
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto glass-card-landing rounded-[3rem] p-12 md:p-24 text-center border-2 border-purple-500/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 to-transparent pointer-events-none"></div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase mb-8 relative z-10 tracking-tighter">
            Prêt à faire <br />le <span className="text-purple-500">grand saut ?</span>
          </h2>
          <Link to="/chat" className="btn-gradient inline-block text-white px-16 py-6 rounded-2xl text-2xl font-black uppercase tracking-tighter relative z-10">
            Lancer l'App maintenant
          </Link>
          <p className="mt-8 text-gray-500 font-bold text-xs uppercase tracking-widest relative z-10">
            Installation requise : Aucune • Durée : Instantanée
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-16 px-8 md:px-16 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-2xl font-black italic tracking-tighter">FAST CHAT</div>
          <div className="flex gap-8 text-gray-500 font-bold text-xs uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Confidentialité</a>
            <a href="#" className="hover:text-white transition-colors">Conditions</a>
            <a href="#" className="hover:text-white transition-colors">API</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
          <div className="text-gray-600 text-[10px] font-bold uppercase tracking-widest">
            © 2024 Fast Chat Inc. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
