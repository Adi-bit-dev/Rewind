import { History, MessageCircle, Lock } from "lucide-react";
import "../componentStyles/whySection.css";

const items = [
  {
    icon: <History />,
    title: "Your Life, Remembered",
    text: "We securely store your memories, thoughts, and milestones over time. Never forget what shaped you.",
  },
  {
    icon: <MessageCircle />,
    title: "Meaningful Conversations",
    text: "Chat with your past self based on real memories and experiences. Get insights only you would understand.",
  },
  {
    icon: <Lock />,
    title: "Private by Design",
    text: "Your data is encrypted and stays yours. We don't sell, share, or use your data for anything else.",
  },
];

// Explains the purpose and privacy benefits of Rewind on the landing page.
export default function WhySection() {
  return (
    <section className="why" id="features">
      <div className="landing__container">
        <p className="landing__eyebrow">Why Rewind?</p>
        <h2 className="landing__section-title">
          Rediscover. Reflect. Reconnect.
        </h2>
        <div className="why__grid">
          {items.map((it) => (
            <div className="why__item" key={it.title}>
              <div className="why__icon">{it.icon}</div>
              <h3 className="why__title">{it.title}</h3>
              <p className="why__text">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
