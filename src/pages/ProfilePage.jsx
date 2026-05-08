import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Lock, Megaphone, MessageSquare, Heart,
  Bell, Trash2, Camera, LogOut, Check, X,
  AlertTriangle, Loader2, Pencil, ArrowRight,
  MapPin, Tag, Calendar,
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
  { id: 'annonces',      label: 'Mes annonces',  icon: Megaphone },
  { id: 'posts',         label: 'Mes posts',      icon: MessageSquare },
  { id: 'favoris',       label: 'Mes favoris',    icon: Heart },
  { id: 'notifications', label: 'Notifications',  icon: Bell },
  { id: 'profil',        label: 'Modifier profil', icon: Pencil },
  { id: 'securite',      label: 'Sécurité',        icon: Lock },
];

function Alert({ type, message, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className={`flex items-center gap-3 border rounded-xl px-4 py-3 text-sm mb-5 ${
        type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'
      }`}
    >
      {type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
      <span className="flex-1">{message}</span>
      <button onClick={onClose}><X className="w-4 h-4 opacity-50 hover:opacity-100" /></button>
    </motion.div>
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
    setAnnonces((prev) => prev.filter((a) => a.id_annonce !== id));
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>;

  if (annonces.length === 0) return (
    <div className="text-center py-20">
      <Megaphone className="w-10 h-10 text-gray-200 mx-auto mb-3" />
      <p className="text-gray-400 text-sm font-medium">Aucune annonce publiée.</p>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {annonces.map((a, i) => (
        <motion.div
          key={a.id_annonce}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.06 }}
          className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:scale-[1.01] transition-all duration-300"
        >
          <div className="h-2 bg-gradient-to-r from-indigo-500 to-blue-500" />
          <div className="p-5">
            <div className="flex items-start justify-between mb-3">
              <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {a.type_travail || 'Annonce'}
              </span>
              <button
                onClick={() => handleDelete(a.id_annonce)}
                className="text-gray-300 hover:text-red-500 transition-colors p-1 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-bold text-gray-900 text-base leading-tight mb-3 line-clamp-2">{a.titre}</h3>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              {a.wilaya && (
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{a.wilaya}</span>
              )}
              {a.date_publication && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(a.date_publication).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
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
    setPosts((prev) => prev.filter((p) => p.id_forum !== id));
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>;

  if (posts.length === 0) return (
    <div className="text-center py-20">
      <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-3" />
      <p className="text-gray-400 text-sm font-medium">Aucun post publié.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {posts.map((p, i) => (
        <motion.div
          key={p.id_forum}
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
          className="group flex items-center justify-between bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100 hover:shadow-md hover:scale-[1.005] transition-all duration-200"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className={`w-2 h-2 rounded-full shrink-0 ${p.statut === 'ouvert' ? 'bg-emerald-400' : 'bg-gray-300'}`} />
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">{p.titre}</p>
              <span className={`text-xs font-medium ${p.statut === 'ouvert' ? 'text-emerald-500' : 'text-gray-400'}`}>
                {p.statut === 'ouvert' ? 'Ouvert' : 'Fermé'}
              </span>
            </div>
          </div>
          <button
            onClick={() => handleDelete(p.id_forum)}
            className="text-gray-300 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-lg shrink-0 ml-3"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </motion.div>
      ))}
    </div>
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
    setFavoris((prev) => prev.filter((f) => f.id_favori !== id));
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>;

  if (favoris.length === 0) return (
    <div className="text-center py-20">
      <Heart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
      <p className="text-gray-400 text-sm font-medium">Aucune annonce en favoris.</p>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {favoris.map((f, i) => (
        <motion.div
          key={f.id_favori}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.06 }}
          className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:scale-[1.01] transition-all duration-300"
        >
          <div className="h-2 bg-gradient-to-r from-pink-400 to-rose-500" />
          <div className="p-5">
            <div className="flex items-start justify-between mb-3">
              <span className="bg-rose-50 text-rose-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <Heart className="w-3 h-3 fill-current" /> Favori
              </span>
              <button
                onClick={() => handleRemove(f.id_favori)}
                className="text-gray-300 hover:text-rose-500 transition-colors p-1 hover:bg-rose-50 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-bold text-gray-900 text-base leading-tight mb-3 line-clamp-2">{f.titre}</h3>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              {f.wilaya && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{f.wilaya}</span>}
              {f.type_travail && <span className="flex items-center gap-1"><Tag className="w-3 h-3" />{f.type_travail}</span>}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Onglet Notifications ─────────────────────────────────────────────────────
function TabNotifications() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMesNotifications().then(({ data }) => setNotifs(data)).finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async () => {
    await marquerNotificationsLues();
    setNotifs((prev) => prev.map((n) => ({ ...n, lu: true })));
  };

  const unreadCount = notifs.filter((n) => !n.lu).length;

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>;

  return (
    <div>
      {unreadCount > 0 && (
        <div className="flex justify-end mb-4">
          <button
            onClick={handleMarkRead}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition-colors"
          >
            <Check className="w-3.5 h-3.5" /> Tout marquer comme lu
          </button>
        </div>
      )}
      {notifs.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm font-medium">Aucune notification.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n, i) => (
            <motion.div
              key={n.id_notification}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className={`flex items-start gap-4 rounded-2xl px-5 py-4 border transition-all ${
                n.lu ? 'bg-white border-gray-100' : 'bg-indigo-50 border-indigo-100 shadow-sm'
              }`}
            >
              <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.lu ? 'bg-gray-200' : 'bg-indigo-500'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.lu ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.date_creation).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Onglet Modifier Profil ───────────────────────────────────────────────────
function TabProfil({ profile, onUpdated, fileRef, photoLoading, onPhotoChange }) {
  const [form, setForm] = useState({
    nom: profile.nom || '',
    email: profile.email || '',
    telephone: profile.telephone || '',
    bio: profile.bio || '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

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

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl">
      <h2 className="text-xl font-bold tracking-tight text-gray-900 mb-6">Informations personnelles</h2>
      <AnimatePresence>
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      </AnimatePresence>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Nom complet</label>
            <input
              name="nom" value={form.nom} onChange={handleChange} required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Email</label>
            <input
              name="email" type="email" value={form.email} onChange={handleChange} required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm font-medium"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Téléphone</label>
          <input
            name="telephone" value={form.telephone} onChange={handleChange}
            placeholder="+213 ..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm font-medium"
          />
        </div>
        {profile.type_user === 'prestataire' && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Bio</label>
            <textarea
              name="bio" value={form.bio} onChange={handleChange} rows={4}
              placeholder="Décrivez vos compétences et expériences..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm font-medium resize-none"
            />
          </div>
        )}
        <button
          type="submit" disabled={loading}
          className="bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-bold px-8 py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm disabled:opacity-60 flex items-center gap-2 text-sm"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Enregistrer les modifications
        </button>
      </form>
    </div>
  );
}

// ─── Onglet Sécurité ──────────────────────────────────────────────────────────
function TabSecurite() {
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
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
        <h2 className="text-xl font-bold tracking-tight text-gray-900 mb-6">Changer le mot de passe</h2>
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
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">{label}</label>
              <input
                type="password" name={name} value={form[name]} onChange={handleChange} required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all text-sm font-medium"
              />
            </div>
          ))}
          <p className="text-xs text-gray-400">Min. 8 caractères, une majuscule, une minuscule et un chiffre.</p>
          <button
            type="submit" disabled={loading}
            className="bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-bold px-8 py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm disabled:opacity-60 flex items-center gap-2 text-sm"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Mettre à jour
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6 md:p-8">
        <h2 className="text-xl font-bold tracking-tight text-red-600 mb-1">Zone de danger</h2>
        <p className="text-sm text-gray-400 mb-5">Action irréversible — toutes vos données seront supprimées.</p>
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold px-6 py-3 rounded-xl transition-colors text-sm border border-red-200 hover:scale-[1.01]"
          >
            <Trash2 className="w-4 h-4" /> Supprimer mon compte
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5">
            <p className="text-sm font-bold text-red-700 mb-4">Confirmer la suppression définitive ?</p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount} disabled={delLoading}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-60 flex items-center gap-2 transition-colors"
              >
                {delLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Oui, supprimer
              </button>
              <button onClick={() => setShowDelete(false)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100 transition-colors font-medium">
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { isLoggedIn, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('annonces');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [counts, setCounts] = useState({ annonces: 0, posts: 0, favoris: 0, notifs: 0 });
  const [photoLoading, setPhotoLoading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    getProfile()
      .then(({ data }) => {
        setProfile(data);
        // Fetch counts in background
        Promise.allSettled([
          getMesAnnonces(),
          getMesPosts(),
          getMesFavoris(),
          getMesNotifications(),
        ]).then(([a, p, f, n]) => {
          setCounts({
            annonces: a.status === 'fulfilled' ? a.value.data.length : 0,
            posts:    p.status === 'fulfilled' ? p.value.data.length : 0,
            favoris:  f.status === 'fulfilled' ? f.value.data.length : 0,
            notifs:   n.status === 'fulfilled' ? n.value.data.filter((x) => !x.lu).length : 0,
          });
        });
      })
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate('/login');
        } else {
          setProfileError(err.response?.data?.message || 'Erreur lors du chargement du profil.');
        }
      })
      .finally(() => setLoading(false));
  }, [isLoggedIn, navigate]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    setPhotoLoading(true);
    try {
      const { data } = await uploadPhoto(fd);
      setProfile((prev) => ({ ...prev, photo_profil: data.photo_profil }));
    } finally {
      setPhotoLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
    </div>
  );

  if (profileError) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-8 max-w-md text-center">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="font-bold text-gray-800 mb-1">Impossible de charger le profil</p>
        <p className="text-sm text-gray-500">{profileError}</p>
      </div>
    </div>
  );

  if (!profile) return null;

  const avatarSrc = profile.photo_profil ? `http://localhost:3000${profile.photo_profil}` : null;
  const memberSince = profile.date_inscription
    ? new Date(profile.date_inscription).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : null;

  const unreadCount = counts.notifs;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-20">

        {/* ── Hero Header ───────────────────────────────────── */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="flex flex-col md:flex-row gap-7 items-start md:items-center">
            {/* Photo */}
            <div className="relative shrink-0">
              <div className="w-32 h-32 md:w-36 md:h-36 rounded-2xl overflow-hidden shadow-lg border-4 border-white bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center">
                {avatarSrc
                  ? <img src={avatarSrc} alt="Photo de profil" className="w-full h-full object-cover" />
                  : <User className="w-14 h-14 text-white/80" />
                }
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={photoLoading}
                className="absolute -bottom-2 -right-2 bg-indigo-600 hover:bg-indigo-700 text-white w-9 h-9 rounded-xl flex items-center justify-center shadow-md transition-all hover:scale-110"
              >
                {photoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            {/* Infos */}
            <div className="flex flex-col gap-1.5">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-gray-900">{profile.nom}</h1>
              <p className="text-gray-400 text-base">{profile.email}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="bg-gray-100 text-gray-500 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest capitalize">
                  {profile.type_user || 'Utilisateur'}
                </span>
                {profile.telephone && (
                  <span className="text-gray-400 text-sm">{profile.telephone}</span>
                )}
              </div>
              {profile.bio && (
                <p className="text-gray-500 text-sm mt-1 max-w-md line-clamp-2">{profile.bio}</p>
              )}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('profil')}
            className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-7 py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center gap-2 shrink-0"
          >
            <Pencil className="w-4 h-4" /> Modifier le profil
          </button>
        </section>

        {/* ── Stats Bento Grid ──────────────────────────────── */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Annonces</span>
            <span className="text-4xl font-extrabold text-indigo-600">{counts.annonces}</span>
            <div className="mt-3 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(counts.annonces * 10, 100)}%` }} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Posts forum</span>
            <span className="text-4xl font-extrabold text-gray-900">{counts.posts}</span>
            <span className="text-emerald-500 text-xs font-semibold flex items-center gap-1">
              <ArrowRight className="w-3 h-3" /> Discussions actives
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Favoris</span>
            <span className="text-4xl font-extrabold text-gray-900">{counts.favoris}</span>
            <span className="text-rose-400 text-xs font-semibold flex items-center gap-1">
              <Heart className="w-3 h-3 fill-current" /> Annonces sauvegardées
            </span>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-6 rounded-2xl shadow-sm flex flex-col justify-between text-white">
            <div>
              <span className="text-indigo-200 text-xs font-bold uppercase tracking-widest">Notifications</span>
              <div className="text-5xl font-extrabold tracking-tighter mt-1">{unreadCount}</div>
            </div>
            <p className="text-indigo-200 text-xs mt-3">
              {memberSince ? `Membre depuis ${memberSince}` : 'Non lues'}
            </p>
          </div>
        </section>

        {/* ── Tabs ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1 scrollbar-hide">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-500 border border-gray-100 hover:border-indigo-200 hover:text-indigo-600'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {id === 'notifications' && unreadCount > 0 && (
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === id ? 'bg-white/20' : 'bg-indigo-100 text-indigo-600'
                }`}>
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
          <div className="ml-auto shrink-0">
            <button
              onClick={() => { logoutUser(); navigate('/login'); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-red-500 bg-white border border-gray-100 hover:border-red-200 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-4 h-4" /> Déconnexion
            </button>
          </div>
        </div>

        {/* ── Tab Content ──────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'annonces'      && <TabAnnonces />}
            {activeTab === 'posts'         && <TabPosts />}
            {activeTab === 'favoris'       && <TabFavoris />}
            {activeTab === 'notifications' && <TabNotifications />}
            {activeTab === 'profil'        && <TabProfil profile={profile} onUpdated={setProfile} fileRef={fileRef} photoLoading={photoLoading} onPhotoChange={handlePhotoChange} />}
            {activeTab === 'securite'      && <TabSecurite />}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
