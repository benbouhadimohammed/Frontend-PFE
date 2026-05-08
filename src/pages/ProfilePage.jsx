import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Lock, Megaphone, MessageSquare, Heart,
  Bell, Trash2, Camera, LogOut, ChevronRight,
  Check, X, AlertTriangle, Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getProfile, updateProfile, uploadPhoto, changePassword,
  getMesAnnonces, supprimerMonAnnonce,
  getMesPosts, supprimerMonPost,
  getMesFavoris, supprimerFavori,
  getMesNotifications, marquerNotificationsLues,
  deleteAccount,
} from '../services/api';

const TABS = [
  { id: 'profil',        label: 'Mon profil',      icon: User },
  { id: 'securite',      label: 'Sécurité',         icon: Lock },
  { id: 'annonces',      label: 'Mes annonces',     icon: Megaphone },
  { id: 'posts',         label: 'Mes posts',        icon: MessageSquare },
  { id: 'favoris',       label: 'Mes favoris',      icon: Heart },
  { id: 'notifications', label: 'Notifications',    icon: Bell },
];

function Alert({ type, message, onClose }) {
  const styles = {
    success: 'bg-green-50 border-green-200 text-green-700',
    error:   'bg-red-50 border-red-200 text-red-600',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`flex items-center gap-3 border rounded-xl px-4 py-3 text-sm mb-5 ${styles[type]}`}
    >
      {type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
      <span className="flex-1">{message}</span>
      <button onClick={onClose}><X className="w-4 h-4 opacity-60 hover:opacity-100" /></button>
    </motion.div>
  );
}

function SectionCard({ children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
      {children}
    </div>
  );
}

// ─── Onglet Profil ────────────────────────────────────────────────────────────
function TabProfil({ profile, onUpdated }) {
  const [form, setForm] = useState({
    nom: profile.nom || '',
    email: profile.email || '',
    telephone: profile.telephone || '',
    bio: profile.bio || '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const fileRef = useRef();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const { data } = await updateProfile(form);
      onUpdated(data);
      setAlert({ type: 'success', message: 'Profil mis à jour avec succès.' });
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Erreur lors de la mise à jour.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    setPhotoLoading(true);
    try {
      const { data } = await uploadPhoto(fd);
      onUpdated({ ...profile, photo_profil: data.photo_profil });
      setAlert({ type: 'success', message: 'Photo mise à jour.' });
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Erreur upload photo.' });
    } finally {
      setPhotoLoading(false);
    }
  };

  const avatarSrc = profile.photo_profil
    ? `http://localhost:3000${profile.photo_profil}`
    : null;

  return (
    <SectionCard>
      <h2 className="text-lg font-bold text-gray-900 mb-6">Informations personnelles</h2>

      {/* Photo */}
      <div className="flex items-center gap-5 mb-8">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center overflow-hidden shadow">
            {avatarSrc
              ? <img src={avatarSrc} alt="Photo" className="w-full h-full object-cover" />
              : <User className="w-9 h-9 text-white" />
            }
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={photoLoading}
            className="absolute -bottom-1.5 -right-1.5 bg-indigo-600 hover:bg-indigo-700 text-white w-7 h-7 rounded-lg flex items-center justify-center shadow transition-colors"
          >
            {photoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        </div>
        <div>
          <p className="font-semibold text-gray-900">{profile.nom}</p>
          <p className="text-sm text-gray-500 capitalize">{profile.type_user || 'utilisateur'}</p>
        </div>
      </div>

      <AnimatePresence>
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom complet</label>
            <input
              name="nom" value={form.nom} onChange={handleChange} required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              name="email" type="email" value={form.email} onChange={handleChange} required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
          <input
            name="telephone" value={form.telephone} onChange={handleChange}
            placeholder="+213 ..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm"
          />
        </div>
        {profile.type_user === 'prestataire' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio / Description</label>
            <textarea
              name="bio" value={form.bio} onChange={handleChange} rows={4}
              placeholder="Décrivez vos compétences et expériences..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm resize-none"
            />
          </div>
        )}
        <div className="pt-2">
          <button
            type="submit" disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-60 flex items-center gap-2 text-sm"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Enregistrer
          </button>
        </div>
      </form>
    </SectionCard>
  );
}

// ─── Onglet Sécurité ──────────────────────────────────────────────────────────
function TabSecurite({ onLogout }) {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [delLoading, setDelLoading] = useState(false);
  const navigate = useNavigate();
  const { logoutUser } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      await changePassword(form);
      setAlert({ type: 'success', message: 'Mot de passe mis à jour.' });
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Erreur.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDelLoading(true);
    try {
      await deleteAccount();
      logoutUser();
      navigate('/');
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Erreur suppression.' });
      setShowDelete(false);
    } finally {
      setDelLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard>
        <h2 className="text-lg font-bold text-gray-900 mb-6">Changer le mot de passe</h2>
        <AnimatePresence>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
        </AnimatePresence>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: 'oldPassword',     label: 'Mot de passe actuel' },
            { name: 'newPassword',     label: 'Nouveau mot de passe' },
            { name: 'confirmPassword', label: 'Confirmer le nouveau mot de passe' },
          ].map(({ name, label }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
              <input
                type="password" name={name} value={form[name]} onChange={handleChange} required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          ))}
          <p className="text-xs text-gray-400">Minimum 8 caractères, une majuscule, une minuscule et un chiffre.</p>
          <button
            type="submit" disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-60 flex items-center gap-2 text-sm mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Mettre à jour
          </button>
        </form>
      </SectionCard>

      <SectionCard>
        <h2 className="text-lg font-bold text-red-600 mb-2">Zone de danger</h2>
        <p className="text-sm text-gray-500 mb-4">Cette action est irréversible. Toutes vos données seront supprimées.</p>
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm border border-red-200"
          >
            <Trash2 className="w-4 h-4" /> Supprimer mon compte
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-red-700 mb-3">Confirmer la suppression ?</p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount} disabled={delLoading}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm disabled:opacity-60 flex items-center gap-2"
              >
                {delLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Oui, supprimer
              </button>
              <button onClick={() => setShowDelete(false)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                Annuler
              </button>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ─── Onglet Annonces ──────────────────────────────────────────────────────────
function TabAnnonces() {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMesAnnonces().then(({ data }) => setAnnonces(data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await supprimerMonAnnonce(id);
    setAnnonces(annonces.filter((a) => a.id_annonce !== id));
  };

  return (
    <SectionCard>
      <h2 className="text-lg font-bold text-gray-900 mb-6">Mes annonces</h2>
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : annonces.length === 0 ? (
        <p className="text-center text-gray-400 py-10 text-sm">Aucune annonce publiée.</p>
      ) : (
        <div className="space-y-3">
          {annonces.map((a) => (
            <div key={a.id_annonce} className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-xl px-4 py-3 transition-colors">
              <div>
                <p className="font-medium text-gray-800 text-sm">{a.titre}</p>
                <p className="text-xs text-gray-400 mt-0.5">{a.wilaya} · {a.type_travail}</p>
              </div>
              <button
                onClick={() => handleDelete(a.id_annonce)}
                className="text-red-400 hover:text-red-600 transition-colors p-1.5 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Onglet Posts ─────────────────────────────────────────────────────────────
function TabPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMesPosts().then(({ data }) => setPosts(data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await supprimerMonPost(id);
    setPosts(posts.filter((p) => p.id_forum !== id));
  };

  return (
    <SectionCard>
      <h2 className="text-lg font-bold text-gray-900 mb-6">Mes posts forum</h2>
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : posts.length === 0 ? (
        <p className="text-center text-gray-400 py-10 text-sm">Aucun post publié.</p>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id_forum} className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-xl px-4 py-3 transition-colors">
              <div>
                <p className="font-medium text-gray-800 text-sm">{p.titre}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {p.statut === 'ouvert' ? (
                    <span className="text-green-500">Ouvert</span>
                  ) : (
                    <span className="text-gray-400">Fermé</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => handleDelete(p.id_forum)}
                className="text-red-400 hover:text-red-600 transition-colors p-1.5 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Onglet Favoris ───────────────────────────────────────────────────────────
function TabFavoris() {
  const [favoris, setFavoris] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMesFavoris().then(({ data }) => setFavoris(data)).finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id) => {
    await supprimerFavori(id);
    setFavoris(favoris.filter((f) => f.id_favori !== id));
  };

  return (
    <SectionCard>
      <h2 className="text-lg font-bold text-gray-900 mb-6">Mes favoris</h2>
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : favoris.length === 0 ? (
        <p className="text-center text-gray-400 py-10 text-sm">Aucune annonce en favoris.</p>
      ) : (
        <div className="space-y-3">
          {favoris.map((f) => (
            <div key={f.id_favori} className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-xl px-4 py-3 transition-colors">
              <div>
                <p className="font-medium text-gray-800 text-sm">{f.titre}</p>
                <p className="text-xs text-gray-400 mt-0.5">{f.wilaya} · {f.type_travail}</p>
              </div>
              <button
                onClick={() => handleRemove(f.id_favori)}
                className="text-red-400 hover:text-red-600 transition-colors p-1.5 hover:bg-red-50 rounded-lg"
              >
                <Heart className="w-4 h-4 fill-current" />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Onglet Notifications ─────────────────────────────────────────────────────
function TabNotifications() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMesNotifications()
      .then(({ data }) => setNotifs(data))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async () => {
    await marquerNotificationsLues();
    setNotifs(notifs.map((n) => ({ ...n, lu: true })));
  };

  const unreadCount = notifs.filter((n) => !n.lu).length;

  return (
    <SectionCard>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-900">
          Notifications
          {unreadCount > 0 && (
            <span className="ml-2 bg-indigo-100 text-indigo-600 text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </h2>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkRead}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Tout marquer comme lu
          </button>
        )}
      </div>
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
      ) : notifs.length === 0 ? (
        <p className="text-center text-gray-400 py-10 text-sm">Aucune notification.</p>
      ) : (
        <div className="space-y-2">
          {notifs.map((n) => (
            <div
              key={n.id_notification}
              className={`flex items-start gap-3 rounded-xl px-4 py-3 transition-colors ${
                n.lu ? 'bg-gray-50' : 'bg-indigo-50 border border-indigo-100'
              }`}
            >
              <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${n.lu ? 'bg-gray-300' : 'bg-indigo-500'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">{n.message}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(n.date_creation).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { isLoggedIn, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profil');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    getProfile()
      .then(({ data }) => setProfile(data))
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, [isLoggedIn, navigate]);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const avatarSrc = profile.photo_profil
    ? `http://localhost:3000${profile.photo_profil}`
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">

          {/* Sidebar */}
          <aside className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Avatar + nom */}
              <div className="p-5 border-b border-gray-100 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center overflow-hidden shrink-0 shadow">
                  {avatarSrc
                    ? <img src={avatarSrc} alt="Photo" className="w-full h-full object-cover" />
                    : <User className="w-5 h-5 text-white" />
                  }
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{profile.nom}</p>
                  <p className="text-xs text-gray-400 capitalize">{profile.type_user || 'utilisateur'}</p>
                </div>
              </div>

              {/* Nav tabs */}
              <nav className="py-2">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium transition-colors text-left ${
                      activeTab === id
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      {label}
                    </span>
                    {activeTab === id && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>
                ))}
              </nav>

              {/* Déconnexion */}
              <div className="p-3 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Se déconnecter
                </button>
              </div>
            </div>
          </aside>

          {/* Contenu */}
          <main className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'profil' && (
                  <TabProfil profile={profile} onUpdated={setProfile} />
                )}
                {activeTab === 'securite' && <TabSecurite />}
                {activeTab === 'annonces' && <TabAnnonces />}
                {activeTab === 'posts' && <TabPosts />}
                {activeTab === 'favoris' && <TabFavoris />}
                {activeTab === 'notifications' && <TabNotifications />}
              </motion.div>
            </AnimatePresence>
          </main>

        </div>
      </div>
    </div>
  );
}
