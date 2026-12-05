import Button from "../components/ui/Button.jsx";
import { ArrowRight } from "../components/ui/Icons.jsx";
import "./NotFound.css";

export default function NotFound() {
  return (
    <section className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">404</span>
        <h1>This page has gone up in smoke.</h1>
        <p>
          The page you're looking for isn't here — but there are plenty of good
          candles waiting in the shop.
        </p>
        <div className="notfound__actions">
          <Button to="/shop" variant="primary" size="lg">
            Shop candles <ArrowRight size={18} />
          </Button>
          <Button to="/" variant="secondary" size="lg">
            Back home
          </Button>
        </div>
      </div>
    </section>
  );
}
