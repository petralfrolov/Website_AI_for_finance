import { motion } from 'framer-motion';
import logo from '../assets/images/Logo_site.png';

const Header = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-40 glass backdrop-blur-xl border-b border-white/20"
    >
      <div className="max-w-7xl px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <motion.img
            src={logo}
            alt="Мягкая экономия"
            className="h-20 w-auto"
            whileHover={{
              scale: 1.05,
              rotate: 360
            }}
            transition={{
              duration: 0.5,
              ease: "easeInOut"
            }}
          />

          {/* Title */}
          <motion.h1
            className="text-2xl md:text-3xl font-montserrat text-gray-800"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            Мягкая экономия
          </motion.h1>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
