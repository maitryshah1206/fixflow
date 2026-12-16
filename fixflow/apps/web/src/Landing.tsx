import { useState } from "react";
import {
  ArrowRight,
  Play,
  Sparkles,
  Bug,
  Terminal,
  Globe,
  Monitor,
  MessageSquareText,
  Menu,
  X,
  Code2,
  Layers,
  ScanSearch,
  CircleDot,
  ChevronDown,
  ArrowUpRight,
  TriangleAlert,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Brand, Button, Snippet, Theme } from "./ui";
import { sample } from "../../../packages/shared/data";
const examples = sample().slice(0, 3);
function Preview() {
  const [n, set] = useState(0),
    b = examples[n];
  return (
    <div className="preview" id="preview">
      <div className="window">
        <div className="bar">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          <button onClick={() => set((n + 1) % 3)}>
            Example {n + 1} of 3 <ArrowRight size={15} />
          </button>
        </div>
        <div className="panes">
          <div>
            <div className="label">
              <MessageSquareText />
              Bug report
            </div>
            <label className="picker">
              <select
                aria-label="Example bug report"
                value={n}
                onChange={(e) => set(+e.target.value)}
              >
                {[
                  "Checkout isn’t working",
                  "I can’t log in",
                  "My discount doubled",
                ].map((v, i) => (
                  <option key={v} value={i}>
                    {v}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <div className="row muted">
              <Globe />
              {b.browser} <span>·</span>
              <Monitor /> macOS
            </div>
            <div className="row muted">
              <Code2 />
              {b.path}
            </div>
          </div>
          <div className="ticket" aria-live="polite">
            <span className="bolt">
              <Sparkles />
            </span>
            <div className="label">
              <Sparkles />
              AI-generated ticket <small>Mock AI</small>
            </div>
            <h3>{b.title}</h3>
            <div className="row">
              <span className={"badge " + b.severity}>
                <TriangleAlert />
                {b.severity}
              </span>
              <span className="badge">{b.category}</span>
              <span className="row muted">
                <CircleDot />
                Open
              </span>
            </div>
            <p className="mono">{b.error}</p>
            <Link className="textlink" to={"/app/issues/" + b.id}>
              View full ticket <ArrowUpRight />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
function Ornament({ right = false }) {
  return (
    <div aria-hidden className={"art " + (right ? "right" : "")}>
      <svg viewBox="0 0 235 170">
        <path
          d="M-5 130C65 140 127 70 85 70C44 70 91 153 201 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </svg>
      <span>{right ? <Terminal /> : <Bug />}</span>
      <b>✦</b>
      <em>✦</em>
    </div>
  );
}
export default function Landing() {
  const [menu, set] = useState(false);
  return (
    <main className="landing">
      <header
        onKeyDown={(e) => {
          if (menu && e.key === "Escape") {
            set(false);
            e.currentTarget
              .querySelector<HTMLButtonElement>('[aria-controls="landing-nav"]')
              ?.focus();
          }
        }}
      >
        <div className="wrap row spread">
          <Brand />
          <nav
            id="landing-nav"
            className={menu ? "show" : ""}
            onClick={() => set(false)}
          >
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <Link to="/app">Live demo</Link>
            <a href="#docs">Documentation</a>
            <Link className="mobile" to="/login">
              Log in
            </Link>
          </nav>
          <div className="row">
            <Theme />
            <Link className="login" to="/login">
              Log in
            </Link>
            <Button asChild>
              <Link to="/register">
                Get started <ArrowRight />
              </Link>
            </Button>
            <button
              className="mobile icon"
              aria-label="Navigation"
              aria-controls="landing-nav"
              aria-expanded={menu}
              onClick={() => {
                set(!menu);
                if (!menu)
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLAnchorElement>("#landing-nav a")
                      ?.focus(),
                  );
              }}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section className="hero">
        <Ornament />
        <Ornament right />
        <div className="relative">
          <span className="pill">
            <Sparkles /> AI-powered bug reporting
          </span>
          <h1>
            Stop chasing bugs.
            <br />
            <span>Start fixing them.</span>
          </h1>
          <p>
            Turn incomplete bug reports into actionable developer tickets
            <br className="wide" /> with automatic context capture and
            AI-powered analysis.
          </p>
          <div className="row justify-center">
            <Button asChild>
              <Link to="/register">
                Get started free <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/app">
                <Play />
                Try live demo
              </Link>
            </Button>
          </div>
        </div>
        <Preview />
      </section>
      <div className="wrap below">
        <section id="features">
          <span className="eyebrow">The problem</span>
          <h2>“It’s broken” leaves too many questions.</h2>
          <p>
            Which browser? What happened just before the failure? Every missing
            detail means another round of messages.
          </p>
          <a href="#preview" className="textlink">
            Compare a report with its ticket <ArrowRight />
          </a>
          <div className="grid3">
            {[ScanSearch, Sparkles, Layers].map((Icon, i) => (
              <article key={i}>
                <Icon />
                <h3>
                  {["Technical context", "AI triage", "Related issues"][i]}
                </h3>
                <p>
                  {
                    [
                      "Let reporters review page, browser and failure details before sharing.",
                      "Turn a short description into steps and investigation ideas.",
                      "Compare similar reports within a project while keeping each ticket intact.",
                    ][i]
                  }
                </p>
              </article>
            ))}
          </div>
        </section>
        <section id="how">
          <span className="eyebrow">How it works</span>
          <h2>From first click to first fix</h2>
          <div className="grid3">
            {[
              "Add one script to your site.",
              "Review and submit a report.",
              "Triage the ticket in FixFlow.",
            ].map((v, i) => (
              <div key={v}>
                <strong>0{i + 1}</strong>
                <h3>{v}</h3>
              </div>
            ))}
          </div>
        </section>
        <section id="docs">
          <span className="eyebrow">Documentation</span>
          <h2>Install the reporting widget</h2>
          <p>
            Register your website origin, then paste the project snippet before
            the closing body tag. A public key identifies the project and grants
            no read access.
          </p>
          <Snippet />
        </section>
        <section>
          <span className="eyebrow">Dashboard preview</span>
          <h2>See what needs attention</h2>
          <p>Open a sample issue to change its status or add a comment.</p>
          {examples.map((b) => (
            <Link key={b.id} className="row sample" to={"/app/issues/" + b.id}>
              <span>{b.id}</span>
              {b.title}
              <span className={"ml-auto badge " + b.severity}>
                {b.severity}
              </span>
            </Link>
          ))}
          <Link className="textlink" to="/app">
            Explore dashboard <ArrowRight />
          </Link>
        </section>
        <section>
          <h2>Frequently asked questions</h2>
          {[
            [
              "Is the demo connected to a server?",
              "No. It uses synthetic tickets and saves changes in this browser.",
            ],
            [
              "Does the demo send data to AI?",
              "No. Analysis uses local templates. Suggested causes are hypotheses.",
            ],
            [
              "Can I install the widget today?",
              "Yes. Create a private project, add your website origin and copy the script from Integration. Reporters can review the diagnostics before sending.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <section>
          <h2>Start fixing bugs today.</h2>
          <Button asChild>
            <Link to="/app">
              Open demo workspace <ArrowRight />
            </Link>
          </Button>
        </section>
        <footer className="row spread">
          <Brand />
          <a href="#docs">Documentation</a>
          <Link to="/login">Log in</Link>
        </footer>
      </div>
    </main>
  );
}
