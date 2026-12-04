import { ArrowRight } from "lucide-react";
import "../componentStyles/ctaBanner.css";

// Provides the final call-to-action section on the landing page.
export default function CtaBanner() {
  return (
    <section className="cta" id="start">
      <div className="landing__container">
        <div className="cta__card">
          <p className="cta__text">
            The best conversations you'll ever have are with your{" "}
            <em>past self.</em>
          </p>
          <div className="cta__right">
            <a href="/pages/authPage" className="btn-primary">
              Start your journey
              <ArrowRight />
            </a>
            <span className="cta__note">No credit card required</span>
          </div>
        </div>
      </div>
    </section>
  );
}
