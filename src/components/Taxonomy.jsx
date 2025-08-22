import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./taxonomy.css";

/* -------- config -------- */
const API = (import.meta.env.VITE_CODE_API_URL || "").replace(/\/$/, ""); // e.g. https://.../Prod

/* -------- helpers -------- */
const getS = (obj) =>
  obj && typeof obj === "object" && "S" in obj
    ? obj.S
    : typeof obj === "string"
      ? obj
      : "";

function normalizeOne(x) {
  if (!x) return null;
  return {
    code: getS(x.Code) || x.code || "",
    classification: getS(x.Classification) || x.classification || x.name || "",
    definition: getS(x.Definition) || x.definition || "",
    displayName: getS(x.DisplayName) || x.displayName || "",
    grouping: getS(x.Grouping) || x.grouping || "",
    notes: getS(x.Notes) || x.notes || "",
    section: getS(x.Section) || x.section || "",
    specialization: getS(x.Specialization) || x.specialization || "",
  };
}

function normalize(items) {
  if (!items) return [];
  return Array.isArray(items)
    ? items.map(normalizeOne).filter(Boolean)
    : [normalizeOne(items)].filter(Boolean);
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function highlight(text, q) {
  if (!q || !text) return text;
  const parts = String(text).split(new RegExp(`(${escapeRegExp(q)})`, "ig"));
  return parts.map((p, i) =>
    p.toLowerCase() === q.toLowerCase() ? <mark className="hl" key={i}>{p}</mark> : <span key={i}>{p}</span>
  );
}

/* linkify plain URLs inside text (http/https/www) */
function linkify(text) {
  if (!text) return null;
  const urlRe = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
  const pieces = String(text).split(urlRe);
  return pieces.map((chunk, i) => {
    if ((/(https?:\/\/[^\s]+|www\.[^\s]+)/i).test(chunk)) {
      const href = chunk.startsWith("http") ? chunk : `https://${chunk}`;
      return <a key={i} href={href} target="_blank" rel="noreferrer">{chunk}</a>;
    }
    return <span key={i}>{chunk}</span>;
  });
}

/* -------- component -------- */
export default function Taxonomy() {
  const navigate = useNavigate();
  const root = useRef(null);
  const bar = useRef(null);
  const resultsRef = useRef(null);
  const inputRef = useRef(null);
  const rowsRef = useRef({}); // id -> details element

  const [mode, setMode] = useState("code"); // "code" | "classification"
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");
  const [openIds, setOpenIds] = useState(new Set());

  /* entrance animations */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("#taxonomy .hero", { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" });
      gsap.from(bar.current, { y: 18, opacity: 0, duration: 0.5, delay: 0.1, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, []);

  /* subtle glow on focus */
  useEffect(() => {
    const el = bar.current; if (!el) return;
    const f = () => gsap.to(el, { boxShadow: "0 0 0 2px rgba(90,220,255,.6)", duration: .25 });
    const b = () => gsap.to(el, { boxShadow: "0 0 0 1px rgba(255,255,255,.18)", duration: .25 });
    el.addEventListener("focusin", f);
    el.addEventListener("focusout", b);
    return () => { el.removeEventListener("focusin", f); el.removeEventListener("focusout", b); };
  }, []);

  /* debounce typing — only active in "code" mode */
  const delay = useMemo(() => 150, []);
  useEffect(() => {
    if (!q) { setResults([]); setError(""); return; }
    if (mode !== "code") return; // not implemented yet
    const t = setTimeout(() => searchByCode(q), delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, mode, delay]);

  /* data */
  async function searchByCode(code) {
    if (!code) { setResults([]); return; }
    setLoading(true); setError(""); setCopiedCode(""); setOpenIds(new Set());

    try {
      let payload;
      if (API) {
        const r = await fetch(`${API}/taxonomy?code=${encodeURIComponent(code)}`);
        if (!r.ok) {
          if (r.status === 404) { setResults([]); setLoading(false); return; }
          throw new Error(`API ${r.status}`);
        }
        payload = await r.json();
      } else {
        // offline mock (dev without backend)
        const MOCK = {
          "Code": { "S": "322D00000X" },
          "Classification": { "S": "Residential Treatment Facility, Emotionally Disturbed Children" },
          "Definition": { "S": "A residential facility that provides habilitation services..." },
          "DisplayName": { "S": "Emotionally Disturbed Childrens' Residential Treatment Facility" },
          "Grouping": { "S": "Residential Treatment Facilities" },
          "Notes": { "S": "Source: U.S. DoD 6010.8-R [1/1/2021: modified]  Visit www.example.org for info." },
          "Section": { "S": "Non-Individual" },
          "Specialization": { "S": "" }
        };
        payload = String(code).toLowerCase().includes("322d") ? MOCK : null;
      }

      const norm = normalize(payload);
      setResults(norm);

      requestAnimationFrame(() => {
        if (!resultsRef.current) return;
        gsap.fromTo(
          resultsRef.current.querySelectorAll(".taxo-row"),
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: .35, stagger: .05, ease: "power2.out" }
        );
      });
    } catch (e) {
      setError(e.message || "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  /* ui actions */
  const onSubmit = (e) => {
    e?.preventDefault();
    if (mode !== "code") {
      setError("Classification search isn’t enabled yet.");
      setResults([]);
      return;
    }
    searchByCode(q);
  };

  const clearAll = () => {
    setQ("");
    setResults([]);
    setError("");
    setCopiedCode("");
    setOpenIds(new Set());
    inputRef.current?.focus();
  };

  const copyCode = async (code) => {
    try { await navigator.clipboard.writeText(code); setCopiedCode(code); setTimeout(() => setCopiedCode(""), 1200); } catch { }
  };

  // expand / collapse with line-clamp management
  const toggleRow = (id) => {
    const el = rowsRef.current[id];
    if (!el) return;

    const isOpen = openIds.has(id);
    const desc = el.querySelector(".row-def");

    if (isOpen) {
      const h = el.scrollHeight;
      el.style.height = `${h}px`;
      requestAnimationFrame(() =>
        gsap.to(el, {
          height: 0, duration: 0.3, ease: "power2.inOut",
          onComplete: () => { desc?.classList.add("clamp"); el.style.height = "0px"; }
        })
      );
      setOpenIds((s) => { const n = new Set(s); n.delete(id); return n; });
    } else {
      desc?.classList.remove("clamp");
      el.style.height = "auto";
      const h = el.scrollHeight;
      el.style.height = "0px";
      gsap.to(el, {
        height: h, duration: 0.35, ease: "power2.inOut",
        onComplete: () => { el.style.height = "auto"; }
      });
      setOpenIds((s) => { const n = new Set(s); n.add(id); return n; });
    }
  };

  return (
    <main id="taxonomy" ref={root}>
      <section className="hero">
        <h1 className="title">Taxonomy <span className="grad">Search</span></h1>
        <p className="subtitle">
          Search by <strong>Code</strong>. Results render directly from your API.
        </p>
      </section>

      {/* search bar */}
      <section className="taxo-section">
        <form className="taxo-panel" onSubmit={onSubmit} ref={bar} aria-label="Search taxonomy">
          <label className="seg">
            {/* <select
              className="seg-select"
              value={mode}
              onChange={(e) => {
                const m = e.target.value;
                setMode(m);
                if (m !== "code") { setResults([]); setError("Classification search isn’t enabled yet."); }
                else { setError(""); }
              }}
              aria-label="Search by"
            >
              <option value="code">Code</option>
              <option value="classification">Classification (coming soon)</option>
            </select>
            
            
            */}



            <select
              className="seg-select"
              value="code"
              onChange={(e) => {
                if (e.target.value === "classification") {
                  navigate("/taxonomy-classification");
                }
              }}
              aria-label="Search by"
            >
              <option value="code">Code</option>
              <option value="classification">Classification</option>
            </select>
            <span className="seg-caret" aria-hidden="true">▾</span>
          </label>

          <div className="taxo-input-wrap">
            <span className="search-ico" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27a6.471 6.471 0 1 0-.71.71l.27.28v.79L20 21.5 21.5 20l-6-6ZM10 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z" /></svg>
            </span>
            <input
              ref={inputRef}
              className="taxo-input"
              type="text"
              value={q}
              placeholder={mode === "code" ? "e.g. 173C00000X" : "Classification (coming soon)"}
              onChange={(e) => setQ(e.target.value)}
              autoFocus
            />
          </div>

          <div className="taxo-actions">
            <button className="taxo-btn" type="submit" disabled={!q || loading || mode !== "code"}>
              {loading ? <Spinner /> : "Search"}
            </button>
            {q ? <button className="taxo-btn ghost" type="button" onClick={clearAll}>Clear</button> : null}
          </div>
        </form>

        {/* helper banner when in non-code mode */}
        {mode !== "code" && (
          <div className="info-banner">
            🔧 Classification search is not enabled yet. Choose <strong>Code</strong> or ask to add the new endpoint.
          </div>
        )}

        {/* results */}
        <div className="taxo-list" ref={resultsRef} aria-live="polite">
          {error && <div className="taxo-alert error">⚠️ {error}</div>}
          {!loading && q && results.length === 0 && !error && mode === "code" && (
            <div className="taxo-empty">No results for “{q}”.</div>
          )}

          {results.map((r, i) => {
            const id = `${r.code || "item"}-${i}`;
            const isOpen = openIds.has(id);
            return (
              <div className="taxo-row" key={id}>
                <div className="row-left"><span className="code-badge sm">{r.code || "—"}</span></div>

                <div className="row-main">
                  <div className="row-title">
                    {r.displayName ? highlight(r.displayName, q) : (r.classification ? highlight(r.classification, q) : "Untitled")}
                  </div>
                  <div className="row-sub">
                    {r.displayName && r.classification ? <span className="row-class">{highlight(r.classification, q)}</span> : null}
                    <div className="row-meta">
                      {r.grouping ? <span className="chip">{r.grouping}</span> : null}
                      {r.section ? <span className="chip ghost">{r.section}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="row-actions">
                  <button className="icon-btn ghost" onClick={() => copyCode(r.code)} title="Copy code">
                    {copiedCode === r.code ? "Copied" : "Copy"}
                  </button>
                  <button
                    className={`icon-btn chevron ${isOpen ? "open" : ""}`}
                    aria-expanded={isOpen}
                    aria-controls={`det-${id}`}
                    onClick={() => toggleRow(id)}
                    title={isOpen ? "Hide details" : "Show details"}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M8 10l4 4 4-4z" /></svg>
                  </button>
                </div>

                <div id={`det-${id}`} className="row-details" ref={el => (rowsRef.current[id] = el)}>
                  {r.definition ? <p className="row-def clamp">{highlight(r.definition, q)}</p> : null}
                  {r.notes ? (
                    <div className="row-notes">
                      <strong>Notes:</strong>
                      <span className="notes-text">{linkify(r.notes)}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Spinner() {
  return (
    <span className="spinner" role="status" aria-label="Loading">
      <svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="20" /></svg>
    </span>
  );
}