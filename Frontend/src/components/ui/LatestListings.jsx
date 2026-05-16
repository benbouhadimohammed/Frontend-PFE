import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Calendar, ArrowRight, ArrowUpRight } from 'lucide-react'
import { getAnnonces, getPhotoUrl } from '../../services/api'

const formatPrix = (p) => `${p} DA`

const typeColors = {
  'Plomberie':     'bg-blue-100 text-blue-700',
  'Électricité':   'bg-yellow-100 text-yellow-700',
  'Peinture':      'bg-pink-100 text-pink-700',
  'Maçonnerie':    'bg-purple-100 text-purple-700',
  'Menuiserie':    'bg-green-100 text-green-700',
  'Climatisation': 'bg-cyan-100 text-cyan-700',
  'Rénovation':    'bg-indigo-100 text-indigo-700',
}

function AnnonceCard({ annonce, index }) {
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)
  const photoUrl = getPhotoUrl(annonce.photo)

  const date = new Date(annonce.date_publication).toLocaleDateString('fr-DZ', {
    day: '2-digit', month: 'short', year: 'numeric',
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      onClick={() => navigate(`/annonces/${annonce.id_annonce}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 cursor-pointer group hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
    >
      {/* Image / Placeholder */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-100">
        {photoUrl && !imgError ? (
          <img
            src={photoUrl}
            alt={annonce.titre}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-5xl text-[#047857]/30">
              home_repair_service
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold tracking-widest text-gray-800 uppercase">
          {annonce.type_travail}
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">
            {annonce.titre}
          </h3>
          <span className="text-[#047857] font-bold text-sm whitespace-nowrap">
            {formatPrix(annonce.prix)}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />{annonce.wilaya}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />{date}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${typeColors[annonce.type_travail] || 'bg-gray-100 text-gray-600'}`}>
            {annonce.type_travail}
          </span>
          <span className="text-xs font-bold text-[#047857] flex items-center gap-1 group-hover:gap-2 transition-all">
            DÉTAILS <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </motion.div>
  )
}

export default function LatestListings() {
  const navigate = useNavigate()
  const [annonces, setAnnonces] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAnnonces()
      .then((res) => setAnnonces(res.data.slice(0, 6)))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 lg:px-8">

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-[#047857] text-xs font-bold rounded-full mb-3">
              ✦ Dernières annonces
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              Annonces <span className="text-[#047857]">récentes</span>
            </h2>
            <p className="text-gray-500 mt-2 text-sm max-w-md">
              Découvrez les derniers services publiés par nos prestataires vérifiés.
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            onClick={() => navigate('/listings')}
            className="hidden md:flex items-center gap-2 text-sm font-bold text-[#047857] hover:text-[#065f46] transition-colors"
          >
            Voir tout <ArrowUpRight className="h-4 w-4" />
          </motion.button>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-[#047857] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : annonces.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            Aucune annonce disponible pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {annonces.map((a, i) => (
              <AnnonceCard key={a.id_annonce} annonce={a} index={i} />
            ))}
          </div>
        )}

        {/* Bouton mobile */}
        <div className="mt-8 text-center md:hidden">
          <button
            onClick={() => navigate('/listings')}
            className="inline-flex items-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white px-6 py-3 rounded-full text-sm font-bold transition-colors"
          >
            Voir toutes les annonces <ArrowRight className="h-4 w-4" />
          </button>
        </div>

      </div>
    </section>
  )
}
