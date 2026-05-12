import { Navbar } from '@/components/common/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { HotlineSection } from '@/components/landing/HotlineSection';
import { AboutSection } from '@/components/landing/AboutSection';
import { LocationSection } from '@/components/landing/LocationSection';
import { Footer } from '@/components/common/Footer';

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <HotlineSection />
      <AboutSection />
      <LocationSection />
      <Footer />
    </main>
  );
}
