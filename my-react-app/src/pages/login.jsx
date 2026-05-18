import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import Footer from '../components/Footer';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Récupération du statut bloqué depuis les paramètres de l'URL
  const isBlocked = new URLSearchParams(location.search).get('blocked');

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setError('');

    if (isBlocked) {
      setError("Votre compte a été bloqué. Contactez un administrateur.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
      });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      if (res.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F2]" onKeyDown={handleKeyDown}>
      
      {/* ─── NAVBAR FIXE ET ÉPURÉE POUR LA PAGE LOGIN ─── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#FCF9F2]/80 backdrop-blur-md border-b border-[#E8DCC8]/40 py-4">
        <nav className="container mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-3 h-10 items-center">
            
            {/* Colonne Gauche (Vide pour l'équilibre du centrage) */}
            <div></div>

            {/* Colonne Centre : Logo & Nom */}
            <div className="flex justify-center">
              <Link to="/" className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-[#191c1e]">
                  Bayti<span className="text-[#047857]">Care</span>
                </span>
              </Link>
            </div>

            {/* Colonne Droite : Bouton d'action Inscription uniquement */}
            <div className="flex justify-end">
              <Link
                to="/register"
                className="bg-[#047857] text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-[#035e43] transition-all shadow-sm shadow-emerald-100"
              >
                S'inscrire
              </Link>
            </div>

          </div>
        </nav>
      </header>

      {/* ─── CORPS DE LA PAGE / FORMULAIRE (ALIGNÉ SUR REGISTER) ─── */}
      <main className="flex-grow flex items-center justify-center px-4 pt-28 pb-12 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-xl"
        >
          <div className="relative bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-[#c7c4d7]/20 overflow-hidden">
            {/* Effet d'arrière-plan flouté émeraude */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#D1FAE5] opacity-30 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="mb-10">
                <h1 className="text-4xl font-extrabold tracking-tight text-[#191c1e] mb-3">Connexion</h1>
                <p className="text-[#464554] text-sm leading-relaxed max-w-md">
                  Bon retour parmi nous ! Connectez-vous pour accéder à vos services et discussions.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                
                {/* Champ Adresse Email */}
                <div className="space-y-2">
                  <label className="text-[#464554] text-xs font-bold tracking-widest uppercase ml-1 block">Adresse email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={isBlocked || loading}
                    placeholder="nom@exemple.com"
                    required
                    className="w-full bg-[#f2f4f6] border-0 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#047857]/40 focus:bg-white transition-all placeholder:text-[#767586] outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Champ Mot de passe */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[#464554] text-xs font-bold tracking-widest uppercase block">Mot de passe</label>
                    <a href="#" className="text-xs text-[#047857] font-semibold hover:underline">Mot de passe oublié ?</a>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    disabled={isBlocked || loading}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#f2f4f6] border-0 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#047857]/40 focus:bg-white transition-all placeholder:text-[#767586] outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Gestion animée des erreurs */}
                <AnimatePresence mode="wait">
                  {(isBlocked || error) && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl font-medium"
                    >
                      {isBlocked ? "Votre compte a été bloqué. Contactez un administrateur." : error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bouton de Validation */}
                <motion.button
                  whileHover={!(loading || isBlocked) ? { scale: 1.02 } : {}}
                  whileTap={!(loading || isBlocked) ? { scale: 0.98 } : {}}
                  type="submit"
                  disabled={loading || isBlocked}
                  className="w-full btn-primary-gradient text-white py-4 rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-emerald-200 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Connexion en cours...' : 'Se connecter'}
                </motion.button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-sm text-[#464554]">
                  Pas encore de compte ?{' '}
                  <Link to="/register" className="text-[#047857] font-bold hover:underline ml-1">S'inscrire</Link>
                </p>
              </div>
            </div>
          </div>

          {/* Badges de Réassurance Bas de Page */}
          <div className="flex justify-center gap-10 mt-10 opacity-40">
            {[
              { icon: 'verified_user', label: 'CHIFFREMENT SÉCURISÉ' },
              { icon: 'shield',        label: 'PROTECTION FRAUDE' },
              { icon: 'architecture',  label: 'ARCHITECTURE PRÉCISE' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#047857]">{icon}</span>
                <span className="text-[10px] font-bold text-[#464554] tracking-tighter">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}