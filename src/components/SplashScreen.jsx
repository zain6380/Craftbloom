import { useEffect } from "react";
import "./splashScreen.css";
import { useReducedMotion } from "../hooks/useReducedMotion.jsx";

export default function SplashScreen({ onIntroComplete }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      localStorage.setItem("craftbloom_introSeen", "true");
      onIntroComplete();
      return;
    }
  }, [reduced, onIntroComplete]);

  useEffect(() => {
    if (reduced) return undefined;

    const timer = window.setTimeout(() => {
      localStorage.setItem("craftbloom_introSeen", "true");
      onIntroComplete();
    }, 2800);

    return () => window.clearTimeout(timer);
  }, [onIntroComplete, reduced]);

  const founders = [
    { role: "CEO", name: "Fareeza Iqbal" },
    { role: "Co-Founder", name: "Ayesha" },
    { role: "CTO", name: "Zain Ul Abideen" },
  ];

  return (
    <div className="splash-screen" aria-hidden="false" aria-busy="true">
      <button
        className="splash-screen__skip"
        onClick={() => {
          localStorage.setItem("craftbloom_introSeen", "true");
          onIntroComplete();
        }}
        aria-label="Skip intro"
      >
        Skip
      </button>

      <div className="splash-screen__candle">
        <div className="splash-screen__glow" />
        <svg
          className="splash-screen__flame"
          viewBox="0 0 100 130"
          aria-hidden="true"
        >
          <path
            d="M50 4C56 28 82 44 76 80c-4 24-17 39-27 39S26 104 23 82C18 51 42 36 50 4Z"
            fill="url(#splash-flame)"
          />
          <defs>
            <linearGradient
              id="splash-flame"
              x1="50"
              y1="4"
              x2="50"
              y2="119"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#f4c76d" />
              <stop offset="1" stopColor="#b96543" />
            </linearGradient>
          </defs>
        </svg>
        <div className="splash-screen__wick">
          <div className="splash-screen__wick-core" />
        </div>
        <div className="splash-screen__jar" />
      </div>

      <h1 className="splash-screen__brand">CraftBloom</h1>
      <p className="splash-screen__tagline">Light Up Your Life</p>

      <div className="splash-screen__founders">
        {founders.map((founder, index) => (
          <p key={index} className="splash-screen__founder">
            {founder.role}: {founder.name}
          </p>
        ))}
      </div>

      <p className="splash-screen__welcome">Welcome to CraftBloom</p>
    </div>
  );
}
