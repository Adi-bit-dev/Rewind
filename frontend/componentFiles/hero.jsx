import { ArrowRight } from "lucide-react";
import ChatPreview from "./chatPreview";
import "../componentStyles/hero.css";

// Introduces Rewind and presents the primary action plus a chat preview.
export default function Hero() {
  return (
    <section className="hero">
      <div className="landing__container hero__inner">
        <div className="hero__copy">
          <h1 className="hero__title">
            Talk to
            <br /> you're <em>past</em> self.
          </h1>
          <p className="hero__lede">
            Rewind brings your memories, thoughts, and experiences together so
            you can have meaningful conversations with the person you used to
            be.
          </p>
          <div className="hero__cta-row">
            <a href="/pages/authPage" className="btn-primary">
              Explore your past self
              <ArrowRight />
            </a>
            <span className="hero__cta-note">Somewhere between then and now.</span>
          </div>
        </div>

        <div className="hero__chat">
          <ChatPreview />
        </div>
      </div>

      <div className="hero__waves" aria-hidden="true">
        <svg viewBox="0 0 600 160" fill="none" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style={{ height: 160 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M0 ${20 + i * 12} Q 150 ${0 + i * 12}, 300 ${20 + i * 12} T 600 ${20 + i * 12}`}
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
              opacity={1 - i * 0.07}
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
