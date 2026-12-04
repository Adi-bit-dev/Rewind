import Navbar from "./navbar";
import Hero from "./hero";
import WhySection from "./whySection";
import HowItWorks from "./howItWorks";
import CtaBanner from "./ctaBanner";
import "../componentStyles/landingPage.css";

// Composes the landing page from navigation, hero, feature, and conversion sections.
export default function LandingPage() {
  return (
    <div className="landing">
      <Navbar />
      <main>
        <Hero />
        <WhySection />
        <HowItWorks />
        <CtaBanner />
      </main>
    </div>
  );
}
