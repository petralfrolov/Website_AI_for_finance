import Header from '../components/Header';
import StoriesCard from '../components/StoriesCard';
import ProjectInfo from '../components/ProjectInfo';
import SideDecorations from '../components/SideDecorations';
import Navigation from '../components/Navigation';

const HomePage = () => {
  return (
    <div className="min-h-screen relative overflow-hidden pb-24">
      {/* Header */}
      <Header />

      {/* Animated background gradients - упрощенные */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 pt-32">
        {/* Stories section - shifted up, no header */}
        <StoriesCard />

        {/* Project info section */}
        <ProjectInfo />

        {/* Spacer for bottom elements */}
        <div className="h-20" />
      </div>

      {/* Side decorations - positioned after content */}
      <SideDecorations />

      {/* Bottom elements - Navigation only */}
      <Navigation />
    </div>
  );
};

export default HomePage;