import { motion } from 'framer-motion';
import { timeAgo } from '../utils/timeAgo';
import { MessageCircle, Clock, ChevronRight } from 'lucide-react';

const AVATAR_COLORS = [
  { bg: 'bg-emerald-100', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  { bg: 'bg-blue-100',    text: 'text-blue-700',    ring: 'ring-blue-200'    },
  { bg: 'bg-violet-100',  text: 'text-violet-700',  ring: 'ring-violet-200'  },
  { bg: 'bg-amber-100',   text: 'text-amber-700',   ring: 'ring-amber-200'   },
  { bg: 'bg-rose-100',    text: 'text-rose-700',    ring: 'ring-rose-200'    },
  { bg: 'bg-cyan-100',    text: 'text-cyan-700',    ring: 'ring-cyan-200'    },
  { bg: 'bg-fuchsia-100', text: 'text-fuchsia-700', ring: 'ring-fuchsia-200' },
];

export default function PostRow({ post, onClick, index = 0 }) {
  const color = AVATAR_COLORS[(post.id_user ?? 0) % AVATAR_COLORS.length];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      onClick={onClick}
      className="group relative bg-white rounded-2xl cursor-pointer border border-gray-100 hover:border-[#10B981]/30 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 overflow-hidden"
    >
      {/* Left accent bar */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#047857] to-[#10B981] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-l-2xl" />

      <div className="flex items-start gap-4 p-5 pl-6">
        {/* Avatar */}
        <div className={`flex-shrink-0 w-11 h-11 rounded-full ${color.bg} ${color.text} ring-2 ${color.ring} flex items-center justify-center font-bold text-sm`}>
          U{post.id_user ?? '?'}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Top row: badges + date */}
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            {post.est_ferme ? (
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 bg-red-50 text-red-500 rounded-full border border-red-100">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
                Fermé
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 bg-emerald-50 text-[#047857] rounded-full border border-emerald-100">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block" />
                Ouvert
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="h-3 w-3" />
              {timeAgo(post.date_creation)}
            </span>
          </div>

          {/* Title */}
          <h2 className="text-base font-bold text-gray-900 group-hover:text-[#047857] transition-colors duration-200 leading-snug mb-1.5 line-clamp-1">
            {post.titre}
          </h2>

          {/* Content preview */}
          <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
            {post.contenu}
          </p>

          {/* Footer */}
          <div className="flex items-center gap-4 mt-3">
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <MessageCircle className="h-3.5 w-3.5" />
              Discussion
            </span>
            <span className="text-xs text-gray-300">·</span>
            <span className="text-xs text-gray-400">
              Par <span className="font-semibold text-gray-500">Utilisateur #{post.id_user}</span>
            </span>
          </div>
        </div>

        {/* Right arrow */}
        <div className="flex-shrink-0 self-center">
          <div className="w-9 h-9 rounded-full bg-gray-50 group-hover:bg-emerald-50 flex items-center justify-center transition-colors duration-200">
            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-[#047857] transition-colors duration-200" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
