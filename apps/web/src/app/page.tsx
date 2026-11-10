import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import SystemStatusWidget from '@/components/landing/SystemStatusWidget';
import HowItWorks from '@/components/landing/HowItWorks';
import FeaturedGames from '@/components/landing/FeaturedGames';
import CouplesAndFriendsSection from '@/components/landing/CouplesAndFriendsSection';
import WhyTogether from '@/components/landing/WhyTogether';
import CallToAction from '@/components/landing/CallToAction';
import Footer from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-cozy-bg selection:bg-cozy-rose-light">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <SystemStatusWidget />
        <HowItWorks />
        <FeaturedGames />
        <CouplesAndFriendsSection />
        <WhyTogether />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
