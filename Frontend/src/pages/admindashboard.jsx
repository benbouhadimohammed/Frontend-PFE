import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  LayoutDashboard, ListOrdered, Users, BarChart3, LogOut,
  Search, Trash2, ChevronLeft, ChevronRight, FileText,
  Shield, Home, AlertTriangle, Heart, Loader2, Menu, X,
} from "lucide-react";

// ── Config ────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dashboard",    label: "Vue d'ensemble",  icon: LayoutDashboard },
  { id: "annonces",     label: "Annonces",          icon: ListOrdered },
  { id: "forum",        label: "Forum",              icon: FileText },
  { id: "utilisateurs", label: "Utilisateurs",       icon: Users },
  { id: "statistiques", label: "Statistiques",       icon: BarChart3 },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("fr-FR") : "—";
const fmtPrix = (p) => p ? `${Number(p).toLocaleString("fr-FR")} DA` : "—";

// ── Sub-components ────────────────────────────────────────────────────────────
function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-[#0d2418]/90 border border-emerald-900/60 text-sm text-slate-200 placeholder-slate-500 rounded-xl pl-9 pr-4 py-2 w-64 focus:outline-none focus:border-emerald-500/50 transition-colors"
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
          <X size={13} />
        </button>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg, loading }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl p-5 backdrop-blur-sm"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-white mt-2 tracking-tight">
            {loading
              ? <Loader2 size={22} className="animate-spin text-slate-600 mt-1" />
              : (value ?? "—")}
          </h3>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
          <Icon size={22} className={color} />
        </div>
      </div>
    </motion.div>
  );
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        className="bg-[#071812] border border-emerald-900/60 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-rose-400" />
          </div>
          <h3 className="text-white font-semibold">Confirmer la suppression</h3>
        </div>
        <p className="text-slate-400 text-sm mb-6 pl-[52px]">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-300 bg-[#0d2418] hover:bg-[#1a3d27] rounded-xl transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-rose-500 hover:bg-rose-600 rounded-xl transition-colors"
          >
            Supprimer
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, collapsed, onClick, danger }) {
  return (
    <motion.li
      onClick={onClick}
      whileHover={{ x: collapsed ? 0 : 3 }}
      title={collapsed ? label : undefined}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
        active
          ? "bg-emerald-500/15 text-emerald-400"
          : danger
          ? "text-rose-400/70 hover:bg-rose-500/10 hover:text-rose-400"
          : "text-slate-400 hover:bg-[#0d2418] hover:text-slate-200"
      }`}
    >
      <Icon size={20} className={`shrink-0 ${active ? "text-emerald-400" : ""}`} />
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            className="text-sm font-medium whitespace-nowrap overflow-hidden"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function BarRow({ label, count, max, colorClass }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-400 text-xs w-28 shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-emerald-950/50 rounded-full h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className={`h-2 rounded-full ${colorClass}`}
        />
      </div>
      <span className={`text-xs font-bold w-6 text-right ${colorClass.replace("bg-", "text-").split(" ")[0]}`}>
        {count}
      </span>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  // Redirect if not admin
  useEffect(() => {
    if (user !== undefined && user?.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab]   = useState("dashboard");
  const [search, setSearch]         = useState("");
  const [loading, setLoading]       = useState(true);
  const [confirm, setConfirm]       = useState(null);

  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [ads,   setAds]   = useState([]);
  const [posts, setPosts] = useState([]);

  // ── Fetch ───────────────────────────────
  useEffect(() => {
    setLoading(true);
    const safe = (promise) => promise.catch((e) => { console.error(e); return null; });
    Promise.all([
      safe(api.get("/admin/stats")),
      safe(api.get("/admin/users")),
      safe(api.get("/admin/annonces")),
      safe(api.get("/admin/forum")),
    ]).then(([s, u, a, p]) => {
      if (s) setStats(s.data);
      if (u) setUsers(u.data);
      if (a) setAds(a.data);
      if (p) setPosts(p.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => setSearch(""), [activeTab]);

  // ── Handlers ────────────────────────────
  const askDelete = (message, onConfirm) => setConfirm({ message, onConfirm });

  const handleDeleteAd = (id) =>
    askDelete("Supprimer cette annonce définitivement ?", async () => {
      await api.delete(`/admin/annonces/${id}`);
      setAds((prev) => prev.filter((a) => a.id_annonce !== id));
      setConfirm(null);
    });

  const handleDeletePost = (id) =>
    askDelete("Supprimer ce sujet et tous ses commentaires ?", async () => {
      await api.delete(`/admin/forum/${id}`);
      setPosts((prev) => prev.filter((p) => p.id_forum !== id));
      setConfirm(null);
    });

  const handleDeleteUser = (id) =>
    askDelete("Supprimer cet utilisateur et toutes ses données ?", async () => {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id_user !== id));
      setConfirm(null);
    });

  const handleLogout = () => { logoutUser(); navigate("/login"); };

  // ── Filtered data ────────────────────────
  const q = search.toLowerCase();
  const filteredAds   = useMemo(() => ads.filter((a) =>
    [a.titre, a.wilaya, a.type_travail, a.auteur_nom].some((v) => v?.toLowerCase().includes(q))
  ), [ads, q]);

  const filteredPosts = useMemo(() => posts.filter((p) =>
    [p.titre, p.auteur_nom].some((v) => v?.toLowerCase().includes(q))
  ), [posts, q]);

  const filteredUsers = useMemo(() => users.filter((u) =>
    [u.nom, u.email, u.type_user].some((v) => v?.toLowerCase().includes(q))
  ), [users, q]);

  // ── Tab renders ──────────────────────────
  const renderDashboard = () => {
    const cards = [
      { title: "Utilisateurs",  value: stats.users,    icon: Users,        color: "text-emerald-400", bg: "bg-emerald-500/10" },
      { title: "Annonces",      value: stats.annonces,  icon: ListOrdered,  color: "text-sky-400",     bg: "bg-sky-500/10"     },
      { title: "Posts forum",   value: stats.posts,     icon: FileText,     color: "text-violet-400",  bg: "bg-violet-500/10"  },
      { title: "Favoris",       value: stats.favoris,   icon: Heart,        color: "text-rose-400",    bg: "bg-rose-500/10"    },
    ];
    const byType = stats.byType ?? [];
    const maxType = byType[0]?.count || 1;
    const recent5 = ads.slice(0, 5);

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Vue d'ensemble</h1>
          <p className="text-slate-400 text-sm mt-1">État actuel de la plateforme BaytiCare.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => <StatCard key={i} {...c} loading={loading} />)}
        </div>

        {byType.length > 0 && (
          <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white mb-5 uppercase tracking-wider">Annonces par catégorie</h2>
            <div className="space-y-3">
              {byType.map((item) => (
                <BarRow key={item.type_travail} label={item.type_travail} count={item.count} max={maxType}
                  colorClass="bg-gradient-to-r from-emerald-700 to-emerald-400" />
              ))}
            </div>
          </div>
        )}

        <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl overflow-hidden backdrop-blur-sm">
          <div className="px-6 py-4 border-b border-emerald-900/40 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Dernières annonces</h2>
            <button onClick={() => setActiveTab("annonces")} className="text-emerald-400 text-xs hover:text-emerald-300 transition-colors">
              Voir tout →
            </button>
          </div>
          <table className="w-full text-left">
            <tbody className="divide-y divide-emerald-900/30">
              {recent5.map((ad) => (
                <tr key={ad.id_annonce} className="hover:bg-emerald-900/25 transition-colors">
                  <td className="px-6 py-3 text-slate-200 text-sm font-medium truncate max-w-[200px]">{ad.titre}</td>
                  <td className="px-6 py-3 hidden sm:table-cell">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">{ad.type_travail}</span>
                  </td>
                  <td className="px-6 py-3 text-emerald-400 text-xs font-medium">{fmtPrix(ad.prix)}</td>
                  <td className="px-6 py-3 text-slate-500 text-xs hidden md:table-cell">{ad.auteur_nom ?? "—"}</td>
                  <td className="px-6 py-3 text-slate-500 text-xs">{fmtDate(ad.date_publication)}</td>
                </tr>
              ))}
              {recent5.length === 0 && !loading && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">Aucune annonce</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderAnnonces = () => (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Annonces</h1>
          <p className="text-slate-400 text-sm mt-1">{ads.length} annonce{ads.length !== 1 ? "s" : ""} — {filteredAds.length} affichée{filteredAds.length !== 1 ? "s" : ""}</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Titre, type, wilaya, auteur…" />
      </div>
      <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-emerald-900/40 text-slate-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Titre</th>
              <th className="px-6 py-4">Catégorie</th>
              <th className="px-6 py-4">Wilaya</th>
              <th className="px-6 py-4">Prix</th>
              <th className="px-6 py-4">Auteur</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/30">
            {filteredAds.map((ad) => (
              <tr key={ad.id_annonce} className="hover:bg-emerald-900/25 transition-colors">
                <td className="px-6 py-4 text-slate-200 text-sm font-medium max-w-[160px] truncate">{ad.titre}</td>
                <td className="px-6 py-4">
                  <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">{ad.type_travail}</span>
                </td>
                <td className="px-6 py-4 text-slate-400 text-sm">{ad.wilaya}</td>
                <td className="px-6 py-4 text-emerald-400 text-sm font-semibold">{fmtPrix(ad.prix)}</td>
                <td className="px-6 py-4 text-slate-400 text-sm">{ad.auteur_nom ?? "—"}</td>
                <td className="px-6 py-4 text-slate-500 text-xs">{fmtDate(ad.date_publication)}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDeleteAd(ad.id_annonce)}
                    className="p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredAds.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm">Aucune annonce trouvée</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderForum = () => (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Forum</h1>
          <p className="text-slate-400 text-sm mt-1">{posts.length} sujet{posts.length !== 1 ? "s" : ""} — {filteredPosts.length} affiché{filteredPosts.length !== 1 ? "s" : ""}</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Titre, auteur…" />
      </div>
      <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-emerald-900/40 text-slate-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Titre</th>
              <th className="px-6 py-4">Contenu</th>
              <th className="px-6 py-4">Auteur</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/30">
            {filteredPosts.map((post) => (
              <tr key={post.id_forum} className="hover:bg-emerald-900/25 transition-colors">
                <td className="px-6 py-4 text-slate-200 text-sm font-medium max-w-[160px] truncate">{post.titre}</td>
                <td className="px-6 py-4 text-slate-400 text-xs max-w-[180px] truncate">{post.contenu}</td>
                <td className="px-6 py-4 text-slate-400 text-sm">{post.auteur_nom ?? "—"}</td>
                <td className="px-6 py-4">
                  {post.est_ferme
                    ? <span className="text-xs px-2 py-1 rounded-full bg-[#1a3d27] text-slate-400 font-medium">Fermé</span>
                    : <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">Ouvert</span>
                  }
                </td>
                <td className="px-6 py-4 text-slate-500 text-xs">{fmtDate(post.date_creation)}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDeletePost(post.id_forum)}
                    className="p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredPosts.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">Aucun sujet trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Utilisateurs</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} compte{users.length !== 1 ? "s" : ""} — {filteredUsers.length} affiché{filteredUsers.length !== 1 ? "s" : ""}</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Nom, email, type…" />
      </div>
      <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-emerald-900/40 text-slate-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Utilisateur</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Rôle</th>
              <th className="px-6 py-4">Inscription</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/30">
            {filteredUsers.map((u) => (
              <tr key={u.id_user} className="hover:bg-emerald-900/25 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {u.nom?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <span className="text-slate-200 text-sm font-medium">{u.nom}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-400 text-sm">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    u.type_user === "prestataire"
                      ? "bg-sky-500/10 text-sky-400"
                      : "bg-[#1a3d27] text-slate-300"
                  }`}>
                    {u.type_user ?? "client"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    u.role === "admin"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-emerald-950/70 text-slate-400"
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-500 text-xs">{fmtDate(u.date_inscription)}</td>
                <td className="px-6 py-4 text-right">
                  {u.role !== "admin" && (
                    <button
                      onClick={() => handleDeleteUser(u.id_user)}
                      className="p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">Aucun utilisateur trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderStats = () => {
    const byType    = stats.byType ?? [];
    const maxType   = byType[0]?.count || 1;
    const prest     = users.filter((u) => u.type_user === "prestataire").length;
    const clients   = users.length - prest;
    const maxUsers  = Math.max(prest, clients) || 1;

    const wilayaMap = {};
    ads.forEach((a) => { if (a.wilaya) wilayaMap[a.wilaya] = (wilayaMap[a.wilaya] || 0) + 1; });
    const topWilayas = Object.entries(wilayaMap).sort(([, a], [, b]) => b - a).slice(0, 6);
    const maxWilaya  = topWilayas[0]?.[1] || 1;

    const cards = [
      { title: "Utilisateurs",  value: stats.users,    icon: Users,       color: "text-emerald-400", bg: "bg-emerald-500/10" },
      { title: "Annonces",      value: stats.annonces,  icon: ListOrdered, color: "text-sky-400",     bg: "bg-sky-500/10"     },
      { title: "Posts forum",   value: stats.posts,     icon: FileText,    color: "text-violet-400",  bg: "bg-violet-500/10"  },
      { title: "Favoris",       value: stats.favoris,   icon: Heart,       color: "text-rose-400",    bg: "bg-rose-500/10"    },
    ];

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Statistiques</h1>
          <p className="text-slate-400 text-sm mt-1">Analyse complète de l'activité de la plateforme.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => <StatCard key={i} {...c} loading={loading} />)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white mb-5 uppercase tracking-wider">Annonces par catégorie</h2>
            {byType.length > 0
              ? <div className="space-y-3">{byType.map((item) => (
                  <BarRow key={item.type_travail} label={item.type_travail} count={item.count} max={maxType}
                    colorClass="bg-gradient-to-r from-emerald-700 to-emerald-400" />
                ))}</div>
              : <p className="text-slate-500 text-sm">Pas encore de données.</p>
            }
          </div>

          <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white mb-5 uppercase tracking-wider">Top wilayas</h2>
            {topWilayas.length > 0
              ? <div className="space-y-3">{topWilayas.map(([w, c]) => (
                  <BarRow key={w} label={w} count={c} max={maxWilaya}
                    colorClass="bg-gradient-to-r from-sky-700 to-sky-400" />
                ))}</div>
              : <p className="text-slate-500 text-sm">Pas encore de données.</p>
            }
          </div>
        </div>

        <div className="bg-[#0d2418]/60 border border-emerald-900/50 rounded-2xl p-6 backdrop-blur-sm">
          <h2 className="text-sm font-semibold text-white mb-6 uppercase tracking-wider">Répartition des utilisateurs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { label: "Prestataires", count: prest,   colorClass: "bg-sky-500",    textClass: "text-sky-400" },
              { label: "Clients",      count: clients,  colorClass: "bg-violet-500", textClass: "text-violet-400" },
            ].map(({ label, count, colorClass, textClass }) => (
              <div key={label}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-sm">{label}</span>
                  <span className={`${textClass} font-bold`}>{count}</span>
                </div>
                <div className="bg-emerald-950/50 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.users ? Math.round((count / stats.users) * 100) : 0}%` }}
                    transition={{ duration: 0.8 }}
                    className={`h-3 rounded-full ${colorClass}`}
                  />
                </div>
                <p className="text-slate-500 text-xs mt-1">
                  {stats.users ? Math.round((count / stats.users) * 100) : 0}% du total
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":    return renderDashboard();
      case "annonces":     return renderAnnonces();
      case "forum":        return renderForum();
      case "utilisateurs": return renderUsers();
      case "statistiques": return renderStats();
      default:             return null;
    }
  };

  // ── Layout ───────────────────────────────
  return (
    <div className="min-h-screen bg-[#030f08] flex overflow-hidden font-sans text-slate-100">

      {/* Confirm modal */}
      <AnimatePresence>
        {confirm && (
          <ConfirmModal
            message={confirm.message}
            onConfirm={confirm.onConfirm}
            onCancel={() => setConfirm(null)}
          />
        )}
      </AnimatePresence>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────── */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="h-screen bg-[#071812] border-r border-emerald-900/60 flex flex-col shrink-0 relative z-40"
      >
        {/* Logo + collapse */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-emerald-900/60">
          <div className="flex items-center gap-2.5 overflow-hidden min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-900/40">
              <Shield size={16} className="text-white" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="text-sm font-bold text-white leading-none">BaytiCare</div>
                  <div className="text-[10px] text-emerald-400 font-bold tracking-widest uppercase mt-0.5">Admin Panel</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-6 h-6 rounded-full bg-[#0d2418] border border-emerald-900/60 items-center justify-center text-slate-400 hover:text-white transition-colors absolute -right-3 top-5 z-10"
          >
            {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3 py-5 space-y-1">
          {TABS.map((tab) => (
            <SidebarItem
              key={tab.id}
              icon={tab.icon}
              label={tab.label}
              active={activeTab === tab.id}
              collapsed={collapsed}
              onClick={() => { setActiveTab(tab.id); setMobileOpen(false); }}
            />
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-emerald-900/60 space-y-1">
          <SidebarItem icon={Home}   label="Retour au site" collapsed={collapsed} onClick={() => navigate("/")} />
          <SidebarItem icon={LogOut} label="Déconnexion"    collapsed={collapsed} danger onClick={handleLogout} />
        </div>
      </motion.aside>

      {/* ── Main ─────────────────────────────── */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">

        {/* Header */}
        <header className="h-16 shrink-0 border-b border-emerald-900/60 bg-[#071812]/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileOpen(!mobileOpen)}>
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
              <Shield size={12} className="text-emerald-400" />
              <span className="text-emerald-400 text-xs font-bold tracking-widest">ADMIN</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-slate-200 text-sm font-medium leading-none">{user?.nom ?? "Admin"}</p>
              <p className="text-slate-500 text-xs mt-0.5">{user?.email ?? ""}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-emerald-900/30">
              {user?.nom?.[0]?.toUpperCase() ?? "A"}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {loading && activeTab === "dashboard" ? (
              <div className="flex flex-col items-center justify-center h-64 gap-4">
                <Loader2 size={36} className="text-emerald-400 animate-spin" />
                <p className="text-slate-500 text-sm">Chargement des données…</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
