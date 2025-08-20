import { Link } from "react-router-dom";
import "./body.css";

export default function Main() {
  return (
    <main className="main" id="home">
      <section className="hero" aria-label="Intro">
        <h1 className="title">PlatesPlaces⁺</h1>
        <p className="subtitle">
          A self-made learning space where food data meets health context.
          Start with our taxonomy lookup to explore classifications fast.
        </p>

        <div className="actions">
          <Link className="button" to="/taxonomy" aria-label="Open Taxonomy Search">
            Open Taxonomy Search
          </Link>
        </div>
      </section>
    </main>
  );
}
