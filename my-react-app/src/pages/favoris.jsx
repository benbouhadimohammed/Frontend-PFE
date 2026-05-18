import React, { useState, useEffect } from 'react';
import api from '../services/api'; 
import { Trash2, ExternalLink, Heart } from 'lucide-react'; // Si tu utilises lucide-react
import { Link } from 'react-router-dom';
import {  getPhotoUrl } from "../services/api";
export default function Favoris() {
  const [favoris, setFavoris] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavoris();
  }, []);

  const fetchFavoris = async () => {
    try {
      const res = await api.get("/favoris");
      setFavoris(res.data);
    } catch (err) {
      console.error("Erreur favoris:", err);
    } finally {
      setLoading(false);
    }
  };

  const removeFavori = async (id) => {
    try {
      
      await api.delete(`/favoris/deletefavoris/${id}`);
      setFavoris(favoris.filter((f) => f.id_annonce !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pt-20">
      <div className="flex items-center gap-3 mb-8">
       
        <h1 className="text-3xl font-bold text-gray-800">Mes Favoris</h1>
      </div>

      {favoris.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
          <p className="text-gray-500 text-lg">Vous n'avez pas encore d'annonces enregistrées.</p>
          <Link to="/listings" className="mt-4 inline-block text-blue-600 hover:underline">
            Parcourir les annonces
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoris.map((annonce) => (
            <div 
              key={annonce.id_annonce} 
              className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
            >
              {/* Image de l'annonce */}
              <div className="h-48 bg-gray-200 relative">
                <img 
                  src={getPhotoUrl(annonce.photo)}
                  alt={annonce.titre}
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => removeFavori(annonce.id_annonce)}
                  className="absolute top-3 right-3 p-2 bg-white/90 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm"
                  title="Supprimer des favoris"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Détails de l'annonce */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-bold text-gray-900 truncate flex-1">{annonce.titre}</h2>
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                    {annonce.prix} DZD
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {annonce.description}
                </p>

                <div className="flex items-center justify-between mt-auto">
                  <span className="text-sm text-gray-500 italic">
                    📍 {annonce.wilaya}
                  </span>
                  <Link 
                    to={`/annonces/${annonce.id_annonce}`}
                    className="flex items-center gap-1 text-blue-600 font-medium hover:text-blue-800 transition-colors"
                  >
                    Voir l'offre <ExternalLink size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}