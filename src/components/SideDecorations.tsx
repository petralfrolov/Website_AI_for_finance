import { motion } from 'framer-motion';
import person1 from '../assets/images/person-2.svg';
import person2 from '../assets/images/person-1.svg';

const SideDecorations = () => {
  return (
    <>
      {/* Левая иллюстрация - person-1.svg */}
      <motion.div
        initial={{ opacity: 0, x: -50, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{
          duration: 1.5,
          delay: 0.3,
          ease: [0.16, 1, 0.3, 1]
        }}
        className="fixed left-0 top-1/3 transform -translate-y-1/2 z-0 pointer-events-none"
        style={{ width: '400px', height: '650px' }}
      >
        <img
          src={person1}
          alt="Иллюстрация человека"
          className="w-full h-full object-contain opacity-80 hover:opacity-80 transition-opacity duration-500"
          style={{
            filter: 'drop-shadow(0 4px 8px rgba(0, 102, 0, 0.1)) brightness(1.1) contrast(1.1)',
            transform: 'scaleX(-1)' // Отражение по горизонтали
          }}
        />
      </motion.div>

      {/* Правая иллюстрация - person-2.svg */}
      <motion.div
        initial={{ opacity: 0, x: 50, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{
          duration: 1.5,
          delay: 0.5,
          ease: [0.16, 1, 0.3, 1]
        }}
        className="fixed right-0 top-10 transform -translate-y-1/2 z-0 pointer-events-none"
        style={{ width: '400px', height: '750px' }}
      >
        <img
          src={person2}
          alt="Иллюстрация человека"
          className="w-full h-full object-contain opacity-80 hover:opacity-80 transition-opacity duration-500"
          style={{
            filter: 'drop-shadow(0 4px 8px rgba(0, 102, 0, 0.1)) brightness(1.1) contrast(1.1)'
          }}
        />
      </motion.div>

      {/* Дополнительные декоративные элементы */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.0 }}
        className="fixed left-8 top-1/3 w-3 h-3 bg-primary/15 rounded-full blur-md pointer-events-none animate-float"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
        className="fixed right-8 top-2/3 w-2 h-2 bg-secondary/20 rounded-full blur-md pointer-events-none animate-float-delayed"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.4 }}
        className="fixed left-12 bottom-1/3 w-1.5 h-1.5 bg-primary/12 rounded-full blur-sm pointer-events-none animate-float"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 1.6 }}
        className="fixed right-12 bottom-1/2 w-2.5 h-2.5 bg-secondary/15 rounded-full blur-sm pointer-events-none animate-float-delayed"
      />
    </>
  );
};

export default SideDecorations;
