import {
  PenSquare,
  Database,
  Sparkles,
  Heart,
  ArrowRight,
} from "lucide-react";
import { Fragment } from "react";
import "../componentStyles/howItWorks.css";

const steps = [
  {
    num: "01",
    icon: <PenSquare />,
    title: "Capture Your Life",
    text: "Share your thoughts, moments, and experiences as they happen.",
  },
  {
    num: "02",
    icon: <Database />,
    title: "We Build Your Memory",
    text: "Rewind organizes and understands your memories in the background.",
  },
  {
    num: "03",
    icon: <Sparkles />,
    title: "Talk to Your Past Self",
    text: "Ask questions, seek advice, or relive moments through chat.",
  },
  {
    num: "04",
    icon: <Heart />,
    title: "Grow Forward",
    text: "Reflect on how far you've come and become who you want to be.",
  },
];

// Displays the three main steps of the Rewind user journey.
export default function HowItWorks() {
  return (
    <section className="how" id="how">
      <div className="landing__container">
        <p className="landing__eyebrow">How it works</p>
        <div className="how__steps">
          {steps.map((s, i) => (
            <Fragment key={s.num}>
              <div className="how__step">
                <div className="how__num">{s.num}</div>
                <div className="how__icon">{s.icon}</div>
                <h3 className="how__title">{s.title}</h3>
                <p className="how__text">{s.text}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="how__arrow" aria-hidden="true">
                  <ArrowRight />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
