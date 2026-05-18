import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock, Trash2, Send, MessageCircle, Clock, ShieldAlert, AlertCircle } from 'lucide-react';
import { getSujet, ajouterCommentaire, supprimerCommentaire, fermerSujet, supprimerSujet } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/timeAgo';

const AVATAR_COLORS = [
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { bg: 'bg-blue-100',    text: 'text-blue-700'    },
  { bg: 'bg-violet-100',  text: 'text-violet-700'  },
  { bg: 'bg-amber-100',   text: 'text-amber-700'   },
  { bg: 'bg-rose-100',    text: 'text-rose-700'    },
  { bg: 'bg-cyan-100',    text: 'text-cyan-700'    },
];

function Avatar({ userId, size = 'md' }) {
  const color = AVATAR_COLORS[(userId ?? 0) % AVATAR_COLORS.length];
  const cls   = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-11 h-11 text-sm';
  return (
    <div className={`${cls} ${color.bg} ${color.text} rounded-full flex items-center justify-center font-bold flex-shrink-0`}>
      U{userId ?? '?'}
    </div>
  );
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full"
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="h-6 w-6 text-red-500" />
        </div>
        <p className="text-center font-bold text-gray-800 mb-2">Confirmer la suppression</p>
        <p className="text-center text-sm text-gray-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors">
            Annuler
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors">
            Supprimer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function PostDetail({ sujetId, onBack, onDeleted }) {
  const { user, isLoggedIn } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [sujet, setSujet]             = useState(null);
  const [commentaires, setCommentaires] = useState([]);
  const [contenu, setContenu]         = useState('');
  const [loading, setLoading]         = useState(true);
  const [sending, setSending]         = useState(false);
  const [closing, setClosing]         = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [error, setError]             = useState('');
  const [confirm, setConfirm]         = useState(null); // { message, action }

  useEffect(() => {
    setLoading(true);
    getSujet(sujetId)
      .then(({ data }) => {
        setSujet(data.sujet ?? data);
        setCommentaires(data.commentaires ?? []);
      })
      .catch(() => setError('Impossible de charger ce sujet.'))
      .finally(() => setLoading(false));
  }, [sujetId]);

  const isOwner = user?.id === sujet?.id_user;
  const canDelete = isAdmin || isOwner;
  const canClose  = isAdmin;

  /* ── Actions ─────────────────────────────────────────────── */
  const handleComment = async (e) => {
    e.preventDefault();
    if (!contenu.trim()) return;
    setSending(true);
    try {
      const { data } = await ajouterCommentaire(sujetId, contenu.trim());
      setCommentaires((prev) => [...prev, data]);
      setContenu('');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'envoi.");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (commentaireId) => {
    try {
      await supprimerCommentaire(sujetId, commentaireId);
      setCommentaires((prev) =>
        prev.map((c) =>
          c.id_commentaire === commentaireId
            ? { ...c, contenu: '[commentaire supprimé]', est_supprime: true }
            : c
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur.');
    }
  };

  const handleFermer = async () => {
    setClosing(true);
    try {
      const { data } = await fermerSujet(sujetId);
      setSujet(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur.');
    } finally {
      setClosing(false);
    }
  };

  const handleSupprimer = async () => {
    setDeleting(true);
    try {
      await supprimerSujet(sujetId);
      onDeleted(sujetId);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur.');
      setDeleting(false);
    }
  };

  /* ── Loading ─────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <motion.div
          className="w-10 h-10 rounded-full border-4 border-[#047857] border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
        <p className="text-sm text-gray-400">Chargement du sujet…</p>
      </div>
    );
  }

  if (!sujet) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
        <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
        <p className="text-red-500 font-medium">{error}</p>
        <button onClick={onBack} className="mt-4 text-sm text-red-400 underline">Retour</button>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {confirm && (
          <ConfirmModal
            message={confirm.message}
            onConfirm={() => { setConfirm(null); confirm.action(); }}
            onCancel={() => setConfirm(null)}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.25 }}
        className="w-full"
      >
        {/* ── Retour ────────────────────────────────────────── */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-[#047857] mb-6 transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Retour aux sujets
        </button>

        {/* ── Carte sujet ───────────────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          {/* Barre de couleur en haut */}
          <div className={`h-1.5 ${sujet.est_ferme ? 'bg-amber-300' : 'bg-gradient-to-r from-[#047857] to-[#10B981]'}`} />

          <div className="p-7">
            {/* Header auteur + actions */}
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <Avatar userId={sujet.id_user} />
                <div>
                  <p className="font-bold text-gray-800 text-sm">Utilisateur #{sujet.id_user}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" />
                    {timeAgo(sujet.date_creation)}
                  </p>
                </div>
              </div>

              {/* Boutons admin / auteur */}
              {(canClose || canDelete) && (
                <div className="flex gap-2 flex-shrink-0">
                  {canClose && !sujet.est_ferme && (
                    <button
                      onClick={() => setConfirm({ message: 'Fermer ce sujet empêchera tout nouveau commentaire.', action: handleFermer })}
                      disabled={closing}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-all disabled:opacity-50"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      {closing ? 'Fermeture…' : 'Fermer'}
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => setConfirm({ message: 'Cette action est irréversible. Le sujet et tous ses commentaires seront supprimés.', action: handleSupprimer })}
                      disabled={deleting}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-all disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deleting ? 'Suppression…' : 'Supprimer'}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bandeau sujet fermé */}
            {sujet.est_ferme && (
              <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-3 rounded-xl mb-5">
                <Lock className="h-4 w-4 shrink-0" />
                Ce sujet est fermé — les nouveaux commentaires sont désactivés.
              </div>
            )}

            {/* Statut */}
            <div className="flex items-center gap-2 mb-4">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
                sujet.est_ferme
                  ? 'bg-red-50 text-red-500 border-red-100'
                  : 'bg-emerald-50 text-[#047857] border-emerald-100'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sujet.est_ferme ? 'bg-red-400' : 'bg-[#10B981]'}`} />
                {sujet.est_ferme ? 'Fermé' : 'Ouvert'}
              </span>
            </div>

            {/* Titre */}
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-5 leading-tight tracking-tight">
              {sujet.titre}
            </h1>

            {/* Contenu */}
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-[15px]">
              {sujet.contenu}
            </p>
          </div>
        </div>

        {/* ── Commentaires ──────────────────────────────────── */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-4 px-1">
            <MessageCircle className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">
              {commentaires.length} commentaire{commentaires.length !== 1 ? 's' : ''}
            </h3>
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {commentaires.map((c, i) => (
                <motion.div
                  key={c.id_commentaire}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex gap-3"
                >
                  <Avatar userId={c.id_user} size="sm" />
                  <div className="flex-1 bg-white rounded-2xl border border-gray-100 px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="text-sm font-bold text-gray-800">Utilisateur #{c.id_user}</span>
                        <span className="text-xs text-gray-400 ml-2">{timeAgo(c.date_publication)}</span>
                      </div>
                      {!c.est_supprime && (isAdmin || user?.id === c.id_user) && (
                        <button
                          onClick={() => setConfirm({ message: 'Supprimer ce commentaire ?', action: () => handleDeleteComment(c.id_commentaire) })}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50"
                          title="Supprimer ce commentaire"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className={`text-sm leading-relaxed ${c.est_supprime ? 'text-gray-300 italic' : 'text-gray-600'}`}>
                      {c.contenu}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {commentaires.length === 0 && (
              <div className="text-center py-10 text-gray-300">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucun commentaire pour l'instant.</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Zone de saisie ────────────────────────────────── */}
        {!sujet.est_ferme && (
          isLoggedIn ? (
            <form
              onSubmit={handleComment}
              className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4"
            >
              <Avatar userId={user?.id} size="sm" />
              <input
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Ajouter un commentaire…"
                className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-300"
              />
              <button
                type="submit"
                disabled={sending || !contenu.trim()}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-[#047857] text-white hover:bg-[#065f46] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {sending
                  ? <motion.div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
                  : <Send className="h-4 w-4" />
                }
              </button>
            </form>
          ) : (
            <div className="bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-center">
              <p className="text-sm text-gray-400">
                <button onClick={() => window.location.href = '/login'} className="text-[#047857] font-semibold hover:underline">
                  Connectez-vous
                </button>{' '}
                pour participer à la discussion.
              </p>
            </div>
          )
        )}

        {error && (
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mt-3 text-sm text-red-500 flex items-center gap-2 bg-red-50 px-4 py-3 rounded-xl"
          >
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </motion.p>
        )}
      </motion.div>
    </>
  );
}
