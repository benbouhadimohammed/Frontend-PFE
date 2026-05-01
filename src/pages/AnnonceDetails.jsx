import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

// ── couleurs adaptées à ta charte (comme le fichier HTML de référence) ──
const COLORS = {
  primary: "#4648d4",
  primaryContainer: "#6063ee",
  surface: "#f7f9fb",
  surfaceContainer: "#eceef0",
  surfaceContainerLow: "#f2f4f6",
  surfaceContainerLowest: "#ffffff",
  onSurface: "#191c1e",
  onSurfaceVariant: "#464554",
  outlineVariant: "#c7c4d7",
  secondary: "#006c49",
  secondaryContainer: "#6cf8bb",
  onSecondaryContainer: "#00714d",
};

// ── données fictives pour tester sans backend ──
const MOCK_ANNONCE = {
  id_annonce: 1,
  titre: "Rénovation complète salle de bain",
  description:
    "Professionnel expérimenté propose une rénovation complète de votre salle de bain : carrelage, plomberie, électricité et finitions haut de gamme. Travaux soignés, délais respectés et matériaux de qualité garantis.\n\nNous intervenons sur l'ensemble de la wilaya avec une équipe qualifiée et assurée. Devis gratuit sur place.",
  type_travail: "Plomberie & Rénovation",
  prix: 85000,
  wilaya: "Alger",
  date_publication: "2026-04-20T10:30:00Z",
  user: {
    nom: "Karim Benali",
    type_user: "prestataire",
    date_inscription: "2024-01-15T00:00:00Z",
  },
};

const MOCK_RELATED = [
  { id_annonce: 2, titre: "Installation climatisation", type_travail: "Électricité", prix: 45000, wilaya: "Blida" },
  { id_annonce: 3, titre: "Peinture intérieure & extérieure", type_travail: "Peinture", prix: 30000, wilaya: "Alger" },
  { id_annonce: 4, titre: "Menuiserie aluminium", type_travail: "Menuiserie", prix: 60000, wilaya: "Boumerdes" },
];

// Les icônes 
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    location: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
      </svg>
    ),
    calendar: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    tool: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
      </svg>
    ),
    user: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
    back: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
      </svg>
    ),
    money: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
  };
  return icons[name] || null;
};

// ── formatage date ──
const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("fr-DZ", { day: "numeric", month: "long", year: "numeric" });
};

// ── formatage prix ──
const formatPrix = (p) =>
  p ? p.toLocaleString("fr-DZ") + " DA" : "Prix non précisé";

export default function AnnonceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [annonce, setAnnonce] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contacted, setContacted] = useState(false);

  useEffect(() => {
    // Remplace par un vrai appel API plus tard :
    // fetch(`http://localhost:3000/api/annonces/${id}`)
    //   .then(r => r.json()).then(data => setAnnonce(data));
    setTimeout(() => {
      setAnnonce(MOCK_ANNONCE);
      setRelated(MOCK_RELATED);
      setLoading(false);
    }, 600);
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: COLORS.surface }}>
        <div style={{ width: 48, height: 48, border: `4px solid ${COLORS.outlineVariant}`, borderTopColor: COLORS.primary, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!annonce) return <div style={{ padding: 40, textAlign: "center" }}>Annonce introuvable.</div>;

  return (
    <div style={{ background: COLORS.surface, minHeight: "100vh", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: "fixed", top: 0, width: "100%", zIndex: 50,
        background: "rgba(247,249,251,0.85)", backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.outlineVariant}`,
        height: 70, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px", boxSizing: "border-box",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: COLORS.onSurfaceVariant, fontWeight: 600, fontSize: 14 }}>
            <Icon name="back" size={18} color={COLORS.primary} /> Retour
          </button>
          <span style={{ color: COLORS.outlineVariant }}>|</span>
          <span style={{ fontWeight: 800, fontSize: 20, color: COLORS.primary, letterSpacing: "-0.5px" }}>TrustServ</span>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 14, fontWeight: 600 }}>
          <a href="#" style={{ color: COLORS.primary, textDecoration: "none", borderBottom: `2px solid ${COLORS.primary}`, paddingBottom: 2 }}>Annonces</a>
          <a href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>Forum</a>
          <a href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>Profil</a>
        </div>
      </nav>

      {/* ── Main ── */}
      <main style={{ paddingTop: 100, paddingBottom: 80, maxWidth: 1200, margin: "0 auto", padding: "100px 32px 80px" }}>

        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: COLORS.onSurfaceVariant, marginBottom: 32 }}>
          <span>Annonces</span>
          <span>›</span>
          <span>{annonce.type_travail}</span>
          <span>›</span>
          <span style={{ color: COLORS.onSurface, fontWeight: 600 }}>{annonce.titre}</span>
        </div>

        {/* Grid principal */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 40, alignItems: "start" }}>

          {/* ── Colonne gauche ── */}
          <div>
            {/* Badges */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <span style={{ background: COLORS.secondaryContainer, color: COLORS.onSecondaryContainer, padding: "4px 14px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
                Vérifié
              </span>
              <span style={{ background: `${COLORS.primary}18`, color: COLORS.primary, padding: "4px 14px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
                {annonce.type_travail}
              </span>
            </div>

            {/* Titre */}
            <h1 style={{ fontSize: 38, fontWeight: 800, color: COLORS.onSurface, lineHeight: 1.15, marginBottom: 16, letterSpacing: "-1px" }}>
              {annonce.titre}
            </h1>

            {/* Infos rapides */}
            <div style={{ display: "flex", gap: 24, color: COLORS.onSurfaceVariant, fontSize: 14, marginBottom: 32, flexWrap: "wrap" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Icon name="location" size={16} color={COLORS.primary} /> {annonce.wilaya}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Icon name="calendar" size={16} color={COLORS.primary} /> {formatDate(annonce.date_publication)}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Icon name="tool" size={16} color={COLORS.primary} /> {annonce.type_travail}
              </span>
            </div>

            {/* Image placeholder (ta table n'a pas encore de photo) */}
            <div style={{
              height: 320, borderRadius: 16, marginBottom: 40,
              background: `linear-gradient(135deg, ${COLORS.surfaceContainer} 0%, ${COLORS.outlineVariant}50 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1px solid ${COLORS.outlineVariant}`,
            }}>
              <div style={{ textAlign: "center", color: COLORS.onSurfaceVariant }}>
                <Icon name="tool" size={48} color={COLORS.outlineVariant} />
                <p style={{ marginTop: 12, fontSize: 14 }}>!!!!!!</p>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.onSurface, marginBottom: 16 }}>Description</h2>
              {annonce.description.split("\n\n").map((para, i) => (
                <p key={i} style={{ color: COLORS.onSurfaceVariant, lineHeight: 1.85, fontSize: 15, marginBottom: 16 }}>{para}</p>
              ))}
            </div>

            {/* Points clés */}
            <div style={{ background: COLORS.surfaceContainerLow, padding: 28, borderRadius: 16, borderLeft: `4px solid ${COLORS.primary}` }}>
              <h4 style={{ fontWeight: 700, color: COLORS.onSurface, marginBottom: 16, fontSize: 15 }}>Ce que comprend cette prestation</h4>
              {["Devis gratuit et sans engagement", "Intervention rapide sur toute la wilaya", "Matériaux de qualité fournis", "Garantie sur les travaux effectués"].map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                  <span style={{ color: COLORS.primary, flexShrink: 0, marginTop: 1 }}><Icon name="check" size={18} color={COLORS.primary} /></span>
                  <span style={{ color: COLORS.onSurfaceVariant, fontSize: 14, lineHeight: 1.6 }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Colonne droite (carte action) ── */}
          <div style={{ position: "sticky", top: 90 }}>
            <div style={{ background: COLORS.surfaceContainerLowest, borderRadius: 20, padding: 32, border: `1px solid ${COLORS.outlineVariant}`, boxShadow: "0 4px 24px rgba(70,72,212,0.08)" }}>

              {/* Prix */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: COLORS.onSurfaceVariant, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 }}>Prix estimé</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: COLORS.onSurface, display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon name="money" size={24} color={COLORS.primary} />
                  {formatPrix(annonce.prix)}
                </div>
                <div style={{ fontSize: 12, color: COLORS.onSurfaceVariant, marginTop: 4, fontStyle: "italic" }}>Peut varier selon la superficie et les matériaux</div>
              </div>

              {/* Bouton contact */}
              <button
                onClick={() => setContacted(true)}
                style={{
                  width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: "pointer",
                  background: contacted ? COLORS.secondary : `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryContainer})`,
                  color: "#fff", fontWeight: 700, fontSize: 16, marginBottom: 12,
                  transition: "all 0.2s", boxShadow: contacted ? "none" : "0 4px 16px rgba(70,72,212,0.3)",
                }}
              >
                {contacted ? "✓ Message envoyé !" : "Contacter le prestataire"}
              </button>

              <button style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `2px solid ${COLORS.outlineVariant}`, cursor: "pointer", background: "transparent", color: COLORS.primary, fontWeight: 700, fontSize: 15, transition: "all 0.2s" }}>
                Demander un devis personnalisé
              </button>

              {/* Infos prestataire */}
              <div style={{ marginTop: 28, paddingTop: 28, borderTop: `1px solid ${COLORS.outlineVariant}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: `linear-gradient(135deg, ${COLORS.primary}30, ${COLORS.primaryContainer}30)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon name="user" size={26} color={COLORS.primary} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: COLORS.onSurface, fontSize: 16 }}>{annonce.user?.nom || "Prestataire"}</div>
                    <div style={{ fontSize: 13, color: COLORS.onSurfaceVariant, textTransform: "capitalize" }}>{annonce.user?.type_user || "Particulier"}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, textAlign: "center" }}>
                  {[["Membre depuis", formatDate(annonce.user?.date_inscription)], ["Wilaya", annonce.wilaya]].map(([label, val]) => (
                    <div key={label} style={{ background: COLORS.surfaceContainerLow, padding: "10px 8px", borderRadius: 10 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.onSurface }}>{val}</div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 0.8, color: COLORS.onSurfaceVariant, marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Badge sécurité */}
              <div style={{ marginTop: 20, padding: "14px 16px", background: `${COLORS.primary}08`, borderRadius: 12, border: `1px solid ${COLORS.primary}20` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: COLORS.primary, fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                  <Icon name="check" size={16} color={COLORS.primary} /> Plateforme sécurisée TrustServ
                </div>
                <p style={{ fontSize: 12, color: COLORS.onSurfaceVariant, margin: 0, lineHeight: 1.6 }}>Tous les prestataires sont vérifiés. Vos échanges sont protégés.</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Annonces similaires ── */}
        <section style={{ marginTop: 80 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
            <div>
              <h2 style={{ fontSize: 28, fontWeight: 800, color: COLORS.onSurface, letterSpacing: "-0.5px", marginBottom: 4 }}>Annonces similaires</h2>
              <p style={{ color: COLORS.onSurfaceVariant, fontSize: 14 }}>D'autres prestations qui pourraient vous intéresser</p>
            </div>
            <button onClick={() => navigate("/annonces")} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.primary, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
              Voir toutes les annonces →
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {related.map((a) => (
              <div key={a.id_annonce} onClick={() => navigate(`/annonces/${a.id_annonce}`)}
                style={{ background: COLORS.surfaceContainerLowest, borderRadius: 16, overflow: "hidden", cursor: "pointer", border: `1px solid ${COLORS.outlineVariant}`, transition: "box-shadow 0.3s, transform 0.2s", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 32px rgba(70,72,212,0.15)"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div style={{ height: 160, background: `linear-gradient(135deg, ${COLORS.surfaceContainer}, ${COLORS.outlineVariant}40)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="tool" size={36} color={COLORS.outlineVariant} />
                </div>
                <div style={{ padding: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.primary, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{a.type_travail}</div>
                  <h3 style={{ fontWeight: 700, color: COLORS.onSurface, fontSize: 16, marginBottom: 12, lineHeight: 1.4 }}>{a.titre}</h3>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 800, color: COLORS.onSurface, fontSize: 15 }}>{formatPrix(a.prix)}</span>
                    <span style={{ fontSize: 12, color: COLORS.onSurfaceVariant, display: "flex", alignItems: "center", gap: 4 }}>
                      <Icon name="location" size={13} color={COLORS.onSurfaceVariant} />{a.wilaya}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer style={{ borderTop: `1px solid ${COLORS.outlineVariant}`, padding: "32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, fontSize: 12, color: COLORS.onSurfaceVariant }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontWeight: 800, color: COLORS.primary, fontSize: 14 }}>TrustServ</span>
          <span>© 2026 TrustServ Algeria. Tous droits réservés.</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["Confidentialité", "Conditions d'utilisation", "Contact"].map(l => (
            <a key={l} href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}


