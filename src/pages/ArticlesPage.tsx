import { motion } from 'framer-motion';
import Header from '../components/Header';
import FeaturedArticles from '../components/FeaturedArticles';
import AllArticles from '../components/AllArticles';
import Navigation from '../components/Navigation';

const ArticlesPage = () => {
  return (
    <div className="min-h-screen relative overflow-hidden pb-24">
      {/* Header */}
      <Header />

      {/* Animated background gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 pt-32">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 px-4"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-3">
            Статьи
          </h1>
          <p className="text-gray-600 text-base md:text-lg">
            Экспертные материалы о финансах и инвестициях
          </p>
        </motion.header>

        {/* Featured Articles Carousel */}
        <FeaturedArticles />

        {/* All Articles Grid */}
        <AllArticles />

        {/* Spacer for bottom elements */}
        <div className="h-20" />
      </div>

      {/* Bottom elements */}
      <Navigation />
    </div>
  );
};

export default ArticlesPage;
