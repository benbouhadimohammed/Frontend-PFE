import { useState } from "react";
import { useNavigate } from "react-router-dom";

const WILAYAS = [
  "Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar",
  "Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger",
  "Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma",
  "Constantine","Médéa","Mostaganem","M'Sila","Mascara","Ouargla","Oran","El Bayadh",
  "Illizi","Bordj Bou Arréridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued",
  "Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent",
  "Ghardaïa","Relizane","Timimoun","Bordj Badji Mokhtar","Ouled Djellal","Béni Abbès",
  "In Salah","In Guezzam","Touggourt","Djanet","El M'Ghair","El Menia",
];

const TYPES_TRAVAIL = [
  "Plomberie","Électricité","Peinture","Maçonnerie","Menuiserie","Carrelage",
  "Climatisation","Jardinage","Nettoyage","Déménagement","Serrurerie","Soudure",
  "Toiture","Isolation","Autre",
];

const COLORS = {
  primary: "#4648d4",
  primaryContainer: "#6063ee",
  surface: "#f7f9fb",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#f2f4f6",
  surfaceContainer: "#eceef0",
  onSurface: "#191c1e",
  onSurfaceVariant: "#464554",
  outlineVariant: "#c7c4d7",
  secondary: "#006c49",
  secondaryContainer: "#6cf8bb",
  onSecondaryContainer: "#00714d",
  error: "#ba1a1a",
};

const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    send: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>),
    close: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
    upload: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>),
    shield: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>),
    check: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>),
    bell: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>),
    user: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
    chevron: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>),
    location: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>),
    trending: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>),
  };
  return icons[name] || null;
};

export default function CreateAnnonce() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ titre: "", description: "", type_travail: "", prix: "", wilaya: "" });
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const e = {};
    if (!form.titre.trim()) e.titre = "Le titre est requis";
    if (!form.description.trim()) e.description = "La description est requise";
    if (!form.type_travail) e.type_travail = "Choisissez un type";
    if (!form.prix || isNaN(form.prix) || Number(form.prix) <= 0) e.prix = "Prix invalide";
    if (!form.wilaya) e.wilaya = "Choisissez une wilaya";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length > 0) { setErrors(e2); return; }
    setSubmitted(true);
    // TODO: fetch("http://localhost:3000/api/annonces", { method: "POST", body: JSON.stringify(form), headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } })
  };

  const inputStyle = (field) => ({
    width: "100%", padding: "14px 16px", borderRadius: 12, border: `1.5px solid ${errors[field] ? COLORS.error : COLORS.outlineVariant}`,
    background: COLORS.surfaceContainerLow, color: COLORS.onSurface, fontSize: 15,
    outline: "none", fontFamily: "inherit", transition: "border-color 0.2s",
    boxSizing: "border-box",
  });

  const selectStyle = (field) => ({
    ...inputStyle(field), appearance: "none", cursor: "pointer",
  });

  if (submitted) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <div style={{ textAlign: "center", padding: 40 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: COLORS.secondaryContainer, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
            <Icon name="check" size={40} color={COLORS.onSecondaryContainer} />
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: COLORS.onSurface, marginBottom: 12 }}>Annonce publiée !</h2>
          <p style={{ color: COLORS.onSurfaceVariant, fontSize: 15, marginBottom: 32 }}>Votre annonce est maintenant visible par tous les utilisateurs.</p>
          <button onClick={() => navigate("/annonces/1")} style={{ background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryContainer})`, color: "#fff", border: "none", padding: "14px 32px", borderRadius: 999, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Voir mes annonces
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.surface, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Navbar */}
      <header style={{
        position: "fixed", top: 0, width: "100%", zIndex: 50,
        background: "rgba(247,249,251,0.85)", backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.outlineVariant}`,
        height: 70, display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px", boxSizing: "border-box",
      }}>
        <span style={{ fontWeight: 800, fontSize: 20, color: COLORS.primary, letterSpacing: "-0.5px" }}>TrustServ</span>
        <div style={{ display: "flex", gap: 24, fontSize: 14, fontWeight: 600 }}>
          <a href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>Annonces</a>
          <a href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>Forum</a>
          <a href="#" style={{ color: COLORS.primary, textDecoration: "none", borderBottom: `2px solid ${COLORS.primary}`, paddingBottom: 2 }}>Profil</a>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ background: "none", border: "none", cursor: "pointer", padding: 8, borderRadius: 8, color: COLORS.onSurfaceVariant }}>
            <Icon name="bell" size={20} color={COLORS.onSurfaceVariant} />
          </button>
          <button style={{ background: "none", border: "none", cursor: "pointer", padding: 8, borderRadius: 8, color: COLORS.onSurfaceVariant }}>
            <Icon name="user" size={20} color={COLORS.onSurfaceVariant} />
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={{ paddingTop: 100, paddingBottom: 80, maxWidth: 780, margin: "0 auto", padding: "100px 32px 80px" }}>

        {/* En-tête */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 42, fontWeight: 800, color: COLORS.onSurface, letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: 10 }}>
              Créer une annonce
            </h1>
            <p style={{ color: COLORS.onSurfaceVariant, fontSize: 16, lineHeight: 1.6, maxWidth: 420 }}>
              Décrivez votre besoin ou service avec précision pour atteindre votre communauté.
            </p>
          </div>
          <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: COLORS.onSurfaceVariant, fontWeight: 700 }}>Étape 01 / 01</span>
        </div>

        {/* Carte formulaire */}
        <div style={{ background: COLORS.surfaceContainerLowest, borderRadius: 20, border: `1px solid ${COLORS.outlineVariant}30`, padding: "40px 48px", boxShadow: "0 2px 20px rgba(70,72,212,0.06)", marginBottom: 40 }}>
          <form onSubmit={handleSubmit}>

            {/* Titre */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
                Titre
              </label>
              <input
                name="titre" value={form.titre} onChange={handleChange}
                placeholder="ex. Rénovation complète salle de bain"
                style={inputStyle("titre")}
                onFocus={e => e.target.style.borderColor = COLORS.primary}
                onBlur={e => e.target.style.borderColor = errors.titre ? COLORS.error : COLORS.outlineVariant}
              />
              {errors.titre && <p style={{ color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 }}>{errors.titre}</p>}
            </div>

            {/* Description */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
                Description
              </label>
              <textarea
                name="description" value={form.description} onChange={handleChange}
                placeholder="Décrivez les détails du travail, les attentes et exigences spécifiques..."
                rows={4} style={{ ...inputStyle("description"), resize: "none", lineHeight: 1.7 }}
                onFocus={e => e.target.style.borderColor = COLORS.primary}
                onBlur={e => e.target.style.borderColor = errors.description ? COLORS.error : COLORS.outlineVariant}
              />
              {errors.description && <p style={{ color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 }}>{errors.description}</p>}
            </div>

            {/* Type / Prix / Wilaya */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
              {/* Type de travail */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
                  Type de travail
                </label>
                <div style={{ position: "relative" }}>
                  <select name="type_travail" value={form.type_travail} onChange={handleChange} style={selectStyle("type_travail")}
                    onFocus={e => e.target.style.borderColor = COLORS.primary}
                    onBlur={e => e.target.style.borderColor = errors.type_travail ? COLORS.error : COLORS.outlineVariant}
                  >
                    <option value="">Sélectionner</option>
                    {TYPES_TRAVAIL.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                    <Icon name="chevron" size={16} color={COLORS.onSurfaceVariant} />
                  </span>
                </div>
                {errors.type_travail && <p style={{ color: COLORS.error, fontSize: 12, marginTop: 4 }}>{errors.type_travail}</p>}
              </div>

              {/* Prix */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
                  Prix (DA)
                </label>
                <input
                  name="prix" type="number" value={form.prix} onChange={handleChange}
                  placeholder="0.00" style={inputStyle("prix")}
                  onFocus={e => e.target.style.borderColor = COLORS.primary}
                  onBlur={e => e.target.style.borderColor = errors.prix ? COLORS.error : COLORS.outlineVariant}
                />
                {errors.prix && <p style={{ color: COLORS.error, fontSize: 12, marginTop: 4 }}>{errors.prix}</p>}
              </div>

              {/* Wilaya */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
                  Wilaya
                </label>
                <div style={{ position: "relative" }}>
                  <select name="wilaya" value={form.wilaya} onChange={handleChange} style={selectStyle("wilaya")}
                    onFocus={e => e.target.style.borderColor = COLORS.primary}
                    onBlur={e => e.target.style.borderColor = errors.wilaya ? COLORS.error : COLORS.outlineVariant}
                  >
                    <option value="">Sélectionner</option>
                    {WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
                  </select>
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                    <Icon name="location" size={16} color={COLORS.onSurfaceVariant} />
                  </span>
                </div>
                {errors.wilaya && <p style={{ color: COLORS.error, fontSize: 12, marginTop: 4 }}>{errors.wilaya}</p>}
              </div>
            </div>

            {/* Upload photo */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); setFiles([...e.dataTransfer.files]); }}
              onClick={() => document.getElementById("file-input").click()}
              style={{
                border: `2px dashed ${dragOver ? COLORS.primary : COLORS.outlineVariant}`,
                borderRadius: 16, padding: "32px 20px", textAlign: "center",
                cursor: "pointer", marginBottom: 32, transition: "all 0.2s",
                background: dragOver ? `${COLORS.primary}08` : COLORS.surfaceContainerLow,
              }}
            >
              <input id="file-input" type="file" multiple accept="image/*" style={{ display: "none" }} onChange={e => setFiles([...e.target.files])} />
              <div style={{ color: COLORS.primary, marginBottom: 8 }}>
                <Icon name="upload" size={32} color={COLORS.primary} />
              </div>
              {files.length > 0 ? (
                <p style={{ color: COLORS.primary, fontWeight: 700, fontSize: 14 }}>{files.length} fichier(s) sélectionné(s)</p>
              ) : (
                <>
                  <p style={{ color: COLORS.onSurfaceVariant, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Glissez vos images ici ou cliquez pour importer</p>
                  <p style={{ color: COLORS.onSurfaceVariant, fontSize: 12 }}>PNG, JPG jusqu'à 10 Mo</p>
                </>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
              <button type="button" onClick={() => setForm({ titre: "", description: "", type_travail: "", prix: "", wilaya: "" })}
                style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.onSurfaceVariant, fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
                <Icon name="close" size={16} color={COLORS.onSurfaceVariant} /> Effacer le formulaire
              </button>
              <button type="submit" style={{
                background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryContainer})`,
                color: "#fff", border: "none", padding: "14px 36px", borderRadius: 999,
                fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
                boxShadow: "0 4px 20px rgba(70,72,212,0.3)", transition: "transform 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.03)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
              >
                Publier l'annonce
                <Icon name="send" size={16} color="#fff" />
              </button>
            </div>
          </form>
        </div>

        {/* Section secondaire */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, padding: "0 8px" }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: COLORS.primary, textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Pourquoi TrustServ ?</p>
            <p style={{ color: COLORS.onSurfaceVariant, fontSize: 14, lineHeight: 1.75 }}>
              Nous connectons des milliers de professionnels vérifiés avec des opportunités de qualité. En fournissant des détails précis, vous augmentez votre visibilité jusqu'à 40%.
            </p>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: COLORS.secondaryContainer, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon name="shield" size={22} color={COLORS.onSecondaryContainer} />
            </div>
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: COLORS.onSurface, marginBottom: 6 }}>Sécurité vérifiée</p>
              <p style={{ fontSize: 13, color: COLORS.onSurfaceVariant, lineHeight: 1.65 }}>Vos coordonnées sont chiffrées et partagées uniquement avec des répondants vérifiés.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${COLORS.outlineVariant}`, padding: "28px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, fontSize: 11, color: COLORS.onSurfaceVariant, textTransform: "uppercase", letterSpacing: 1 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{ fontWeight: 800, color: COLORS.primary, fontSize: 13 }}>TrustServ</span>
          <span>© 2026 TrustServ Algeria.</span>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Confidentialité", "Conditions", "Aide", "Contact"].map(l => (
            <a key={l} href="#" style={{ color: COLORS.onSurfaceVariant, textDecoration: "none" }}>{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}

      

