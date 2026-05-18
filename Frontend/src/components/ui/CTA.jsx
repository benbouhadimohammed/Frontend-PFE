import { motion } from 'framer-motion';

const CTA = () => {
  return (
    <div className="flex justify-center px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        whileHover={{ scale: 1.02 }}
        className="bg-linear-to-br from-[#047857] via-[#10B981] to-[#065f46] rounded-3xl px-10 py-10 flex items-center justify-between flex-wrap gap-8 max-w-5xl h-full w-full"
      >
        <div>
          <h2 className="text-3xl font-bold text-white leading-tight">
            Prêt à lancer votre <br /> prochain projet ?
          </h2>
          <p className="text-white/85 mt-2 text-sm">
            Rejoignez la plateforme de services à domicile la plus fiable d'Algérie.
          </p>
        </div>
        <div className="flex gap-4 flex-wrap">
          
          <motion.a
            href='/create'
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-[#047857] font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition-colors"
          >
            Publier une annonce
          </motion.a>
          <motion.a
            href='/listings'
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/15 text-white border-2 border-white/40 font-semibold px-6 py-3 rounded-full hover:bg-white/25 transition-colors"
          >
            Parcourir
          </motion.a>
        </div>
      </motion.div>
    </div>
  );
};

export default CTA;