import { Link } from "react-router-dom";
import "./body.css";
import "leaflet/dist/leaflet.css";


export default function Main() {
  return (
    <main className="main" id="home">
      {/* HERO */}
      <section className="hero hero--glass" aria-label="Intro">
        <div className="hero__bg" aria-hidden="true" />
        <h1 className="title">
          PlatesPlaces<span className="plus">⁺</span>
        </h1>

        <p className="tagline">
          Hi, I’m <strong>Anil Karnam</strong> — Senior Consultant at CGI with 13+ years across
          PowerMHS/AS-400/Genasys in the healthcare domain. I work on system certification testing,
          release upgrades, and production support leadership, and I enjoy bridging legacy platforms
          with modern cloud to build clean, reliable data experiences.
        </p>

        <p className="subtitle">
          I’m into automation (VBA/Python/UiPath) and cloud-native architecture
          (AWS Lambda, API Gateway, DynamoDB, S3, CloudFront). I also like telling stories with data
          (Tableau). This space is where <em>food data</em> meets <em>health context</em>.
        </p>

        <div className="actions">
          <a
            className="button button--ghost"
            href="https://www.linkedin.com/in/anil-karnam-b4015b41/"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit Anil Karnam on LinkedIn"
          >
            <span className="btn-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M6 6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM0 8h6v16H0V8zm8 0h6v2.6h.1C15.2 9 17 8 19.7 8 24 8 24 11 24 15.4V24h-6v-7.6c0-1.8 0-4.1-2.5-4.1s-2.9 2-2.9 4V24H8V8z" fill="currentColor" />
              </svg>
            </span>
            Connect on LinkedIn
          </a>
        </div>
      </section>

      {/* TILES */}
      <section className="tiles" aria-label="Quick links">
        <Link className="tile tile--accent" to="/taxonomy" aria-label="Go to Taxonomy Search">
          <div className="tile-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M9 2v2H4v16h16V4h-5V2h7v20H2V2h7zM8 12h8v2H8v-2zm0-4h8v2H8V8zm0 8h5v2H8v-2z" fill="currentColor" />
            </svg>
          </div>
          <div className="tile-content">
            <h3>Taxonomy Lookup</h3>
            <p>Exact code search with clean details and copy-to-clipboard.</p>
          </div>
        </Link>

        {/* NEW Weather tile */}
        <Link className="tile tile--accent" to="/weather" aria-label="Go to Weather Lookup">
          <div className="tile-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M6.995 12c-.34-2.8 1.9-5 4.505-5 1.61 0 3.05.86 3.84 2.16A4.5 4.5 0 1 1 17.5 19H7a4 4 0 0 1-.005-7z" fill="currentColor" />
            </svg>
          </div>
          <div className="tile-content">
            <h3>Weather Lookup</h3>
            <p>Get the latest forecast by city or location coordinates.</p>
          </div>
        </Link>



      </section>
    </main>
  );
}