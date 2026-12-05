import { useState } from "react";
import Button from "./Button.jsx";
import { ArrowRight, Check } from "./Icons.jsx";
import "./Newsletter.css";

export default function Newsletter({ compact = false }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("success");
    setEmail("");
  };

  return (
    <form
      className={`newsletter ${compact ? "newsletter--compact" : ""}`.trim()}
      onSubmit={handleSubmit}
    >
      <label htmlFor="newsletter-email" className="visually-hidden">
        Email address
      </label>
      <div className="newsletter__field">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="Your email address"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "success") setStatus("idle");
          }}
          className="newsletter__input"
        />
        <Button type="submit" size="md" className="newsletter__submit">
          {status === "success" ? (
            <>
              Joined <Check size={16} />
            </>
          ) : (
            <>
              Subscribe <ArrowRight size={16} />
            </>
          )}
        </Button>
      </div>
      <p className="newsletter__note" role="status">
        {status === "success"
          ? "You're on the list — welcome to CraftBloom."
          : "Seasonal scents, slow rituals and early access. No spam, promise."}
      </p>
    </form>
  );
}
