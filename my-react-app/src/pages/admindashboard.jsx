import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import {
  LayoutDashboard, ListOrdered, Users, BarChart3, LogOut,
  Search, Bell, Menu, Trash2, ChevronLeft, ChevronRight,
  FileText, CheckCircle2, XCircle, ToggleLeft, ToggleRight,
  Shield, UserCheck, Download, Heart, Loader2
} from "lucide-react";
import clsx from "clsx";

// ─── Clock icon ───────────────────────────────────────────────────────────────
function Clock({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function ConfirmModal({ open, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
            <Trash2 size={18} className="text-rose-400" />
          </div>
          <h3 className="font-bold text-white">Confirmer la suppression</h3>
        </div>
        <p className="text-slate-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-slate-600 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors">
            Annuler
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-bold hover:bg-rose-600 transition-colors">
            Supprimer
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ statut }) {
  const map = {
    active:   "bg-emerald-500/10 text-emerald-400",
    inactive: "bg-slate-500/10 text-slate-400",
    pending:  "bg-amber-500/10 text-amber-400",
    rejected: "bg-rose-500/10 text-rose-400",
    blocked:  "bg-rose-500/10 text-rose-400",
  };
  return (
    <span className={clsx("px-2.5 py-1 rounded-full text-xs font-semibold capitalize", map[statut] || "bg-slate-500/10 text-slate-400")}>
      {statut || "—"}
    </span>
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

// ─── Sidebar Item ─────────────────────────────────────────────────────────────
const SidebarItem = ({ icon: Icon, label, active, collapsed, onClick, badge }) => (
  <motion.li onClick={onClick} whileHover={{ x: 4 }}
    className={clsx("flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors duration-200 relative",
      active ? "bg-indigo-500/10 text-indigo-400" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200")}>
    <Icon size={22} className={clsx("shrink-0", active ? "text-indigo-400" : "text-slate-400")} />
    <AnimatePresence>
      {!collapsed && (
        <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }}
          className="font-medium whitespace-nowrap overflow-hidden text-sm flex-1">
          {label}
        </motion.span>
      )}
    </AnimatePresence>
    {badge > 0 && !collapsed && (
      <span className="bg-amber-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center">
        {badge}
      </span>
    )}
  </motion.li>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [ads, setAds] = useState([]);
  const [posts, setPosts] = useState([]);

  const [userSearch, setUserSearch] = useState("");
  const [adSearch, setAdSearch] = useState("");
  const [adStatutFilter, setAdStatutFilter] = useState("");
  const [postSearch, setPostSearch] = useState("");
   const [loading, setLoading]       = useState(true);

  const [confirm, setConfirm] = useState({ open: false, message: "", onConfirm: null });
  const askConfirm = (message, onConfirm) => setConfirm({ open: true, message, onConfirm });
  const closeConfirm = () => setConfirm({ open: false, message: "", onConfirm: null });

  useEffect(() => {
    api.get("/admin/stats").then(r => setStats(r.data)).catch(console.error);
    api.get("/admin/users").then(r => setUsers(r.data)).catch(console.error);
    api.get("/admin/annonces").then(r => setAds(r.data)).catch(console.error);
    api.get("/admin/forum").then(r => setPosts(r.data)).catch(console.error);
  }, []);

  const statscards = [
    { title: "Total Annonces",  value: stats.annonces, icon: ListOrdered,  color: "text-indigo-400",  bg: "bg-indigo-400/10"  },
    { title: "Forum Posts",     value: stats.posts,    icon: FileText,     color: "text-amber-400",   bg: "bg-amber-400/10"   },
    { title: "Utilisateurs",    value: stats.users,    icon: Users,        color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { title: "Annonces actives",value: stats.actives,  icon: CheckCircle2, color: "text-teal-400",    bg: "bg-teal-400/10"    },
  ];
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
  

  const pendingAds = ads.filter(a => a.statut === "pending").length;

  // ── Handlers ──
  const handleDeleteUser = (id) => askConfirm("Supprimer cet utilisateur définitivement ?", async () => {
    await api.delete(`/admin/users/${id}`);
    setUsers(u => u.filter(x => x.id_user !== id));
    closeConfirm();
  });
  const handleToggleUserStatut = async (id) => {
    const res = await api.patch(`/admin/users/${id}/toggle`);
    setUsers(u => u.map(x => x.id_user === id ? { ...x, statut: res.data.user.statut } : x));
  };
  const handleUpdateUserRole = async (id, role) => {
    await api.patch(`/admin/users/${id}/role`, { role });
    setUsers(u => u.map(x => x.id_user === id ? { ...x, role: role } : x));
  };
  const handleUpdateUserType = async (id, type_user) => {
    await api.patch(`/admin/users/${id}/type`, { type_user });
    setUsers(u => u.map(x => x.id_user === id ? { ...x, type_user } : x));
  };
  const handleDeleteAd = (id) => askConfirm("Supprimer cette annonce définitivement ?", async () => {
    await api.delete(`/admin/annonces/${id}`);
    setAds(a => a.filter(x => x.id_annonce !== id));
    closeConfirm();
  });
  const handleToggleAd = async (id) => {
    const res = await api.patch(`/admin/annonces/${id}/toggle`);
    setAds(a => a.map(x => x.id_annonce === id ? { ...x, statut: res.data.annonce.statut } : x));
  };
  const handleApproveAd = async (id) => {
    await api.patch(`/admin/annonces/${id}/statut`, { statut: "active" });
    setAds(a => a.map(x => x.id_annonce === id ? { ...x, statut: "active" } : x));
  };
  const handleRejectAd = async (id) => {
    await api.patch(`/admin/annonces/${id}/statut`, { statut: "rejected" });
    setAds(a => a.map(x => x.id_annonce === id ? { ...x, statut: "rejected" } : x));
  };
  const handleDeletePost = (id) => askConfirm("Supprimer ce post définitivement ?", async () => {
    await api.delete(`/admin/forum/${id}`);
    setPosts(p => p.filter(x => x.id_forum !== id));
    closeConfirm();
  });
  const handleExportUsers = () => window.open("http://localhost:3000/api/admin/export/users", "_blank");
  const handleExportAds   = () => window.open("http://localhost:3000/api/admin/export/annonces", "_blank");
  const handleLogout = () => { localStorage.removeItem("token"); window.location.href = "/login"; };

  // ── Filtered ──
  const filteredUsers = users.filter(u =>
    !userSearch || u.nom?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );
  const filteredAds = ads.filter(a =>
    (!adSearch || a.titre?.toLowerCase().includes(adSearch.toLowerCase())) &&
    (!adStatutFilter || a.statut === adStatutFilter)
  );
  const filteredPosts = posts.filter(p =>
    !postSearch || p.titre?.toLowerCase().includes(postSearch.toLowerCase())
  );

  const renderContent = () => {

    // Dashboard
    if (activeTab === "Dashboard") return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Welcome back, monitor your platform metrics here.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {statscards.map((stat, i) => (
            <motion.div key={i} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">{stat.title}</p>
                  <h3 className="text-3xl font-bold text-white mt-2 tracking-tight">{stat.value ?? "—"}</h3>
                </div>
                <div className={clsx("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg)}>
                  <stat.icon size={24} className={stat.color} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full font-medium">+12%</span>
                <span className="text-slate-500">from last month</span>
              </div>
            </motion.div>
          ))}
        </div>

        {pendingAds > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Clock size={16} className="text-amber-400" />
              </div>
              <div>
                <p className="text-amber-300 font-semibold text-sm">{pendingAds} annonce{pendingAds > 1 ? "s" : ""} en attente d'approbation</p>
                <p className="text-amber-400/60 text-xs">Nécessite votre attention</p>
              </div>
            </div>
            <button onClick={() => { setActiveTab("Ads Management"); setAdStatutFilter("pending"); }}
              className="text-xs font-bold text-amber-300 bg-amber-500/20 px-3 py-1.5 rounded-lg hover:bg-amber-500/30 transition-colors">
              Voir →
            </button>
          </div>
        )}

        <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl shadow-xl backdrop-blur-sm p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Activité de la semaine</h2>
          <div className="h-48 flex items-end gap-3">
            {[40, 70, 45, 90, 65, 85, 55].map((h, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-indigo-500/20 rounded-t-lg relative group hover:bg-indigo-500/40 transition-colors cursor-pointer"
                  style={{ height: `${h * 1.6}px` }}>
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-xs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {h}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-3">
            {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(d => (
              <span key={d} className="text-xs text-slate-500 flex-1 text-center">{d}</span>
            ))}
          </div>
        </div>
      </motion.div>
    );

    // Ads Management
    if (activeTab === "Ads Management") return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Gestion des Annonces</h1>
            <p className="text-slate-400 text-sm mt-1">Approuvez, rejetez et gérez les annonces.</p>
          </div>
          <button onClick={handleExportAds}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-50 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={adSearch} onChange={e => setAdSearch(e.target.value)} placeholder="Rechercher..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
          </div>
          <select value={adStatutFilter} onChange={e => setAdStatutFilter(e.target.value)}
            className="bg-slate-800/50 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none cursor-pointer">
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="active">Actives</option>
            <option value="inactive">Inactives</option>
            <option value="rejected">Rejetées</option>
          </select>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl overflow-hidden backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700/50">
                <th className="px-5 py-4">Titre</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Wilaya</th>
                <th className="px-5 py-4">Prix</th>
                <th className="px-5 py-4">Statut</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredAds.map(ad => (
                <tr key={ad.id_annonce} className="hover:bg-slate-800/60 transition-colors">
                  <td className="px-5 py-4 text-slate-200 font-medium text-sm max-w-40 truncate">{ad.titre}</td>
                  <td className="px-5 py-4 text-slate-400 text-sm">{ad.type_travail}</td>
                  <td className="px-5 py-4 text-slate-400 text-sm">{ad.wilaya}</td>
                  <td className="px-5 py-4 text-indigo-300 font-medium text-sm">{ad.prix} DA</td>
                  <td className="px-5 py-4"><StatusBadge statut={ad.statut} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {(ad.statut === "pending" || ad.statut === "rejected") && (
                        <button onClick={() => handleApproveAd(ad.id_annonce)} title="Approuver"
                          className="text-slate-400 hover:text-emerald-400 transition-colors p-1.5 rounded-lg hover:bg-emerald-400/10">
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      {(ad.statut === "pending" || ad.statut === "active") && (
                        <button onClick={() => handleRejectAd(ad.id_annonce)} title="Rejeter"
                          className="text-slate-400 hover:text-amber-400 transition-colors p-1.5 rounded-lg hover:bg-amber-400/10">
                          <XCircle size={16} />
                        </button>
                      )}
                      <button onClick={() => handleToggleAd(ad.id_annonce)} title="Toggle statut"
                        className="text-slate-400 hover:text-indigo-400 transition-colors p-1.5 rounded-lg hover:bg-indigo-400/10">
                        {ad.statut === "active" ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      </button>
                      <button onClick={() => handleDeleteAd(ad.id_annonce)}
                        className="text-slate-400 hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-rose-400/10">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAds.length === 0 && (
                <tr><td colSpan="6" className="px-6 py-10 text-center text-slate-500">Aucune annonce trouvée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    );

    // Posts Management
    if (activeTab === "Posts Management") return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestion du Forum</h1>
          <p className="text-slate-400 text-sm mt-1">Modérez les discussions.</p>
        </div>
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={postSearch} onChange={e => setPostSearch(e.target.value)} placeholder="Rechercher un post..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
        </div>
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl overflow-hidden backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700/50">
                <th className="px-5 py-4">Titre</th>
                <th className="px-5 py-4">Auteur</th>
                <th className="px-5 py-4">Réponses</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredPosts.map(post => (
                <tr key={post.id_forum} className="hover:bg-slate-800/60 transition-colors">
                  <td className="px-5 py-4 text-slate-200 font-medium text-sm">{post.titre}</td>
                  <td className="px-5 py-4 text-slate-400 text-sm">{post.id_user || "—"}</td>
                  <td className="px-5 py-4">
                    <span className="bg-slate-700/50 text-slate-300 text-xs px-2 py-0.5 rounded-full font-medium">
                      {post.nb_replies || 0}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-sm">{new Date(post.date_creation).toLocaleDateString("fr-FR")}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => handleDeletePost(post.id_forum)}
                      className="text-slate-400 hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-rose-400/10">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPosts.length === 0 && (
                <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-500">Aucun post trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    );

    // User Management
    if (activeTab === "User Management") return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Gestion des Utilisateurs</h1>
            <p className="text-slate-400 text-sm mt-1">Gérez les rôles, types et statuts des comptes.</p>
          </div>
          <button onClick={handleExportUsers}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Download size={16} /> Export CSV
          </button>
        </div>
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Rechercher par nom ou email..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
        </div>
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl overflow-hidden backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700/50">
                <th className="px-5 py-4">Nom</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Rôle</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Statut</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredUsers.map(user => (
                <tr key={user.id_user} className="hover:bg-slate-800/60 transition-colors">
                  <td className="px-5 py-4 text-slate-200 font-medium text-sm">{user.nom}</td>
                  <td className="px-5 py-4 text-slate-400 text-sm">{user.email}</td>
                  <td className="px-5 py-4">
                    <select value={user.role || "user"} onChange={e => handleUpdateUserRole(user.id_user, e.target.value)}
                      className="bg-slate-700/50 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none cursor-pointer">
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <select value={user.type_user || "client"} onChange={e => handleUpdateUserType(user.id_user, e.target.value)}
                      className="bg-slate-700/50 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none cursor-pointer">
                      <option value="client">client</option>
                      <option value="prestataire">prestataire</option>
                    </select>
                  </td>
                  <td className="px-5 py-4"><StatusBadge statut={user.statut || "active"} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => handleToggleUserStatut(user.id_user)}
                        title={user.statut === "blocked" ? "Débloquer" : "Bloquer"}
                        className="text-slate-400 hover:text-amber-400 transition-colors p-1.5 rounded-lg hover:bg-amber-400/10">
                        {user.statut === "blocked" ? <UserCheck size={16} /> : <Shield size={16} />}
                      </button>
                      <button onClick={() => handleDeleteUser(user.id_user)}
                        className="text-slate-400 hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-rose-400/10">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr><td colSpan="6" className="px-6 py-10 text-center text-slate-500">Aucun utilisateur trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    );
    if (activeTab === "Statistics") return (<div className="space-y-8">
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
      

    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        Section "{activeTab}" coming soon.
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 flex overflow-hidden font-sans text-slate-100">
      <ConfirmModal {...confirm} onCancel={closeConfirm} />

      {/* Sidebar */}
      <motion.aside animate={{ width: sidebarCollapsed ? 80 : 280 }}
        className="h-screen bg-slate-900 border-r border-slate-800 flex flex-col relative z-20 shrink-0">
        <div className="h-16 flex items-center px-4 border-b border-slate-800 gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
            <LayoutDashboard size={18} className="text-white" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="font-bold text-lg tracking-tight whitespace-nowrap">
                Bayti<span className="text-indigo-400">Care</span>
              </motion.span>
            )}
          </AnimatePresence>
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex absolute -right-3 top-5 w-6 h-6 bg-slate-800 border border-slate-700 rounded-full items-center justify-center text-slate-400 hover:text-white transition-colors">
            {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 py-6">
          <ul className="space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard"       active={activeTab === "Dashboard"}        collapsed={sidebarCollapsed} onClick={() => setActiveTab("Dashboard")} />
            <SidebarItem icon={ListOrdered}    label="Ads Management"   active={activeTab === "Ads Management"}   collapsed={sidebarCollapsed} onClick={() => setActiveTab("Ads Management")} badge={pendingAds} />
            <SidebarItem icon={FileText}       label="Posts Management" active={activeTab === "Posts Management"} collapsed={sidebarCollapsed} onClick={() => setActiveTab("Posts Management")} />
            <SidebarItem icon={Users}          label="User Management"  active={activeTab === "User Management"}  collapsed={sidebarCollapsed} onClick={() => setActiveTab("User Management")} />
            <SidebarItem icon={BarChart3}      label="Statistics"       active={activeTab === "Statistics"}       collapsed={sidebarCollapsed} onClick={() => setActiveTab("Statistics")} />
          </ul>
        </div>

        <div className="p-3 border-t border-slate-800">
          <SidebarItem icon={LogOut} label="Logout" collapsed={sidebarCollapsed} onClick={handleLogout} />
        </div>
      </motion.aside>

      {/* Main */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-950">
        <header className="h-16 shrink-0 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-400" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
              <Menu size={24} />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="text" placeholder="Search anything..."
                className="bg-slate-800/50 border border-slate-700 text-sm rounded-full pl-9 pr-4 py-2 w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 placeholder:text-slate-500" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors">
              <Bell size={20} />
              {pendingAds > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full border border-slate-900 animate-pulse"></span>}
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">A</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}