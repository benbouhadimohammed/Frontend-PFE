import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Droplets, Zap, Paintbrush, Wind, Hammer, Building2 } from 'lucide-react'

const categories = [
  {
    name: 'Plomberie',
    slug: 'plomberie',
    icon: Droplets,
    color: 'from-blue-500 to-cyan-500',
    count: 1240,
    img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80',
  },
  {
    name: 'Électricité',
    slug: 'electricite',
    icon: Zap,
    color: 'from-yellow-400 to-orange-500',
    count: 980,
    img: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&q=80',
  },
  {
    name: 'Peinture',
    slug: 'peinture',
    icon: Paintbrush,
    color: 'from-pink-500 to-rose-500',
    count: 756,
    img: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=400&q=80',
  },
  {
    name: 'Climatisation',
    slug: 'climatisation',
    icon: Wind,
    color: 'from-cyan-500 to-teal-500',
    count: 654,
    img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80',
  },
  {
    name: 'Menuiserie',
    slug: 'menuiserie',
    icon: Hammer,
    color: 'from-amber-500 to-yellow-600',
    count: 543,
    img: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&q=80',
  },
  {
    name: 'Rénovation',
    slug: 'renovation',
    icon: Building2,
    color: 'from-indigo-500 to-purple-500',
    count: 892,
    img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

function Categories() {
  return (
    <section className="py-20 lg:py-28 bg-gray-50">
      <div className="container mx-auto px-4 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-[#047857] text-xs font-bold rounded-full mb-3"
          >
            ✦ Nos Services
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Explorez nos <span className="text-[#047857]">services</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 max-w-2xl mx-auto text-sm"
          >
            Trouvez rapidement le prestataire dont vous avez besoin parmi nos différentes catégories de services.
          </motion.p>
        </div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-5"
        >
          {categories.map((category) => (
            <motion.div key={category.slug} variants={itemVariants}>
              <Link
                to={`/listings?type=${category.slug}`}
                className="group block relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer"
                style={{ height: '200px' }}
              >
                {/* Background image */}
                <img
                  src={category.img}
                  alt={category.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />

                {/* Color gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-70 group-hover:opacity-80 transition-opacity duration-300`} />

                {/* Dark overlay at bottom */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-between p-4">
                  {/* Icon */}
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
                    <category.icon className="h-5 w-5 text-white" />
                  </div>

                  {/* Name + count */}
                  <div>
                    <h3 className="font-bold text-white text-sm leading-tight mb-1">
                      {category.name}
                    </h3>
                    <p className="text-white/70 text-xs font-medium">
                      {category.count} annonces
                    </p>
                  </div>
                </div>

                {/* Hover arrow */}
                <div className="absolute top-3 right-3 w-7 h-7 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 10L10 2M10 2H4M10 2V8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Voir toutes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center mt-10"
        >
          <Link
            to="/listings"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#047857] hover:text-[#065f46] transition-colors"
          >
            Voir tous les services
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default Categories
