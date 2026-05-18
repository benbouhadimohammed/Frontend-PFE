import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, MessageSquare, BookOpen, ChevronLeft, ChevronRight, TrendingUp, Shield, Zap } from 'lucide-react';
import { getSujets, rechercherSujets } from '../services/api';
import PostRow from '../components/PostRow';
import PostDetail from '../components/PostDetail';
import CreatePostModal from '../components/CreatePostModal';
import { useAuth } from '../context/AuthContext';

const POSTS_PER_PAGE = 8;

function StatCard({ icon: Icon, value, label, color }) {
  return (
    <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-5 py-4 flex items-center gap-4 border border-white/20">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <div className="text-2xl font-extrabold text-white leading-none">{value}</div>
        <div className="text-xs text-emerald-100 font-medium mt-0.5">{label}</div>
      </div>
    </div>
  );
}

export default function ForumPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [sujets, setSujets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filtre, setFiltre] = useState('tous');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  const chargerSujets = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = search.trim()
        ? await rechercherSujets(search.trim())
        : await getSujets(filtre === 'ouverts');
      setSujets(data);
      setPage(1);
    } catch {
      setError('Impossible de charger les sujets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { chargerSujets(); }, [filtre]);
  useEffect(() => {
    const timer = setTimeout(() => chargerSujets(), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const totalOuverts = sujets.filter((s) => !s.est_ferme).length;
  const totalFermes  = sujets.filter((s) =>  s.est_ferme).length;

  const sorted = [...sujets].sort((a, b) =>
    sortBy === 'oldest'
      ? new Date(a.date_creation) - new Date(b.date_creation)
      : new Date(b.date_creation) - new Date(a.date_creation)
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / POSTS_PER_PAGE));
  const paginated  = sorted.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);

  const handleCreated = (nouveau) => setSujets((prev) => [nouveau, ...prev]);
  const handleDeleted = (id) => { setSujets((prev) => prev.filter((s) => s.id_forum !== id)); setSelectedId(null); };

  return (
    <>
      <AnimatePresence mode="wait">

        {/* ── Vue détail ──────────────────────────────────────────── */}
        {selectedId ? (
          <motion.div
            key="detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="max-w-7xl mx-auto px-6 md:px-12 pt-24 pb-16">
              <PostDetail
                sujetId={selectedId}
                onBack={() => setSelectedId(null)}
                onDeleted={handleDeleted}
              />
            </div>
          </motion.div>

        ) : (

          /* ── Vue liste ────────────────────────────────────────── */
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

            {/* ── Hero Banner ───────────────────────────────────── */}
            <div className="relative bg-gradient-to-br from-[#047857] via-[#059669] to-[#10B981] pt-28 pb-20 px-6 overflow-hidden">
              {/* Déco blobs */}
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 -left-16 w-64 h-64 bg-black/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

              <div className="max-w-7xl mx-auto relative z-10">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
                  <div>
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-2 bg-white/15 border border-white/20 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-4 tracking-wider uppercase"
                    >
                      <Zap className="h-3 w-3" /> Communauté BaytiCare
                    </motion.div>
                    <motion.h1
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className="text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-none mb-4"
                    >
                      Forum
                    </motion.h1>
                    <motion.p
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-emerald-100 text-lg max-w-md leading-relaxed"
                    >
                      Échangez avec la communauté, posez vos questions et partagez vos expériences.
                    </motion.p>
                  </div>

                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => isLoggedIn ? setModalOpen(true) : navigate('/login')}
                    className="self-start lg:self-auto flex items-center gap-2.5 bg-white text-[#047857] font-bold px-7 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Créer un sujet
                  </motion.button>
                </div>

                {/* Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-wrap gap-3"
                >
                  <StatCard icon={BookOpen}       value={sujets.length}  label="Sujets au total"  color="bg-white/20" />
                  <StatCard icon={MessageSquare}   value={totalOuverts}   label="Sujets ouverts"   color="bg-white/20" />
                  <StatCard icon={Users}           value={totalFermes}    label="Sujets fermés"    color="bg-white/20" />
                </motion.div>
              </div>
            </div>

            {/* ── Contenu principal ─────────────────────────────── */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* ── Sidebar ───────────────────────────────────── */}
                <aside className="lg:col-span-3 space-y-5 hidden lg:block">

                  {/* Filtres */}
                  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div className="px-5 pt-5 pb-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Afficher</p>
                      <div className="flex flex-col gap-1">
                        {[
                          { key: 'tous',    label: 'Tous les sujets', icon: BookOpen,       count: sujets.length  },
                          { key: 'ouverts', label: 'Sujets ouverts',  icon: MessageSquare,  count: totalOuverts   },
                        ].map(({ key, label, icon: Icon, count }) => (
                          <button
                            key={key}
                            onClick={() => { setFiltre(key); setSearch(''); }}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                              filtre === key
                                ? 'bg-emerald-50 text-[#047857]'
                                : 'text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            <Icon className={`h-4 w-4 ${filtre === key ? 'text-[#10B981]' : 'text-gray-300'}`} />
                            <span className="flex-1">{label}</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              filtre === key ? 'bg-emerald-100 text-[#047857]' : 'bg-gray-100 text-gray-400'
                            }`}>
                              {count}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Tendances */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="h-4 w-4 text-[#10B981]" />
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Tendances</p>
                    </div>
                    <div className="space-y-3">
                      {sujets.slice(0, 3).map((s, i) => (
                        <button
                          key={s.id_forum}
                          onClick={() => setSelectedId(s.id_forum)}
                          className="w-full text-left group"
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-lg font-extrabold text-gray-100 leading-none w-5 shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span className="text-sm text-gray-600 font-medium leading-snug group-hover:text-[#047857] transition-colors line-clamp-2">
                              {s.titre}
                            </span>
                          </div>
                        </button>
                      ))}
                      {sujets.length === 0 && (
                        <p className="text-xs text-gray-300 italic">Aucun sujet pour l'instant.</p>
                      )}
                    </div>
                  </div>

                  {/* Règles */}
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="h-4 w-4 text-[#047857]" />
                      <p className="text-xs font-bold uppercase tracking-widest text-[#047857]">Règles du forum</p>
                    </div>
                    <ul className="space-y-2.5">
                      {[
                        'Restez respectueux et bienveillant',
                        'Pas de spam ni de publicité',
                        'Contenu inapproprié supprimé',
                        'Signalez les abus aux admins',
                      ].map((rule, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs text-gray-600 leading-relaxed">
                          <span className="w-4 h-4 rounded-full bg-[#047857] text-white flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA si non connecté */}
                  {!isLoggedIn && (
                    <div className="bg-gradient-to-br from-[#047857] to-[#10B981] rounded-2xl p-5 text-white">
                      <p className="font-bold text-sm mb-1">Rejoignez la communauté</p>
                      <p className="text-xs text-emerald-100 mb-4 leading-relaxed">
                        Connectez-vous pour créer des sujets et participer aux discussions.
                      </p>
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-white text-[#047857] text-xs font-bold py-2.5 rounded-xl hover:bg-emerald-50 transition-colors"
                      >
                        Se connecter
                      </button>
                    </div>
                  )}
                </aside>

                {/* ── Zone principale ───────────────────────────── */}
                <div className="lg:col-span-9 space-y-4">

                  {/* Barre de recherche + tri */}
                  <div className="flex gap-3">
                    <div className="flex-1 flex items-center bg-white rounded-2xl px-4 py-3 border border-gray-100 shadow-sm gap-3">
                      <Search className="h-4 w-4 text-gray-300 shrink-0" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher un sujet..."
                        className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-300"
                      />
                      {search && (
                        <button onClick={() => setSearch('')} className="text-gray-300 hover:text-gray-500 transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <select
                      value={sortBy}
                      onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                      className="bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-3 text-sm text-gray-600 font-medium focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 cursor-pointer appearance-none"
                    >
                      <option value="newest">Plus récents</option>
                      <option value="oldest">Plus anciens</option>
                    </select>
                  </div>

                  {/* Compteur */}
                  {!loading && !error && (
                    <div className="flex items-center justify-between px-1">
                      <p className="text-sm text-gray-400">
                        <span className="font-bold text-gray-700">{sorted.length}</span> sujet{sorted.length !== 1 ? 's' : ''} trouvé{sorted.length !== 1 ? 's' : ''}
                        {search && <span className="text-[#047857] font-medium"> pour « {search} »</span>}
                      </p>
                    </div>
                  )}

                  {/* Liste */}
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                      <motion.div
                        className="w-10 h-10 rounded-full border-4 border-[#047857] border-t-transparent"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                      />
                      <p className="text-sm text-gray-400">Chargement des sujets…</p>
                    </div>
                  ) : error ? (
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
                      <p className="text-red-500 font-medium">{error}</p>
                      <button onClick={chargerSujets} className="mt-3 text-sm text-red-500 underline">
                        Réessayer
                      </button>
                    </div>
                  ) : paginated.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-2xl border border-gray-100 py-20 text-center"
                    >
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="h-8 w-8 text-gray-200" />
                      </div>
                      <p className="font-bold text-gray-700 mb-1">Aucun sujet trouvé</p>
                      <p className="text-sm text-gray-400 mb-6">
                        {search ? `Aucun résultat pour « ${search} »` : 'Soyez le premier à lancer une discussion !'}
                      </p>
                      <button
                        onClick={() => isLoggedIn ? setModalOpen(true) : navigate('/login')}
                        className="inline-flex items-center gap-2 btn-primary-gradient text-white text-sm font-semibold px-6 py-3 rounded-2xl"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Créer le premier sujet
                      </button>
                    </motion.div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence>
                        {paginated.map((post, i) => (
                          <PostRow
                            key={post.id_forum}
                            post={post}
                            index={i}
                            onClick={() => setSelectedId(post.id_forum)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav className="flex items-center justify-center gap-2 mt-8 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-gray-100 text-sm font-medium text-gray-500 hover:border-[#10B981] hover:text-[#047857] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="h-4 w-4" /> Précédent
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                          <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`w-9 h-9 rounded-xl font-bold text-sm transition-all ${
                              n === page
                                ? 'bg-[#047857] text-white shadow-md'
                                : 'bg-white border border-gray-100 text-gray-400 hover:border-[#10B981] hover:text-[#047857]'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-gray-100 text-sm font-medium text-gray-500 hover:border-[#10B981] hover:text-[#047857] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Suivant <ChevronRight className="h-4 w-4" />
                      </button>
                    </nav>
                  )}
                </div>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      <CreatePostModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
