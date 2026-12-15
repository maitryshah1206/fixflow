import { palette, type Evidence } from "@fixflow/shared/privacy";
import { Monitor } from "lucide-react";
export function TechnicalContext({ value: c }: { value: Evidence }) {
  return (
    <article>
      <h3 className="row">
        <Monitor /> Technical context
      </h3>
      <p>
        Widget report · Reporter-approved details ·{" "}
        {new Date(c.timestamp).toLocaleString()}
      </p>
      <dl className="evidence">
        <dt>Page</dt>
        <dd>{c.path}</dd>
        <dt>Device</dt>
        <dd>
          {c.browser} · {c.os} · {c.width} × {c.height}
        </dd>
        <dt>Errors</dt>
        <dd>
          {c.errors.length
            ? c.errors.map((error, i) => <div key={i}>{error}</div>)
            : "None recorded"}
        </dd>
        <dt>Failed requests</dt>
        <dd>
          {c.failures.length
            ? c.failures.map((f, i) => (
                <div key={i}>
                  <code>
                    {f.method} {f.route}
                  </code>{" "}
                  <span className="badge High">
                    {f.status || "Network failure"}
                  </span>
                </div>
              ))
            : "None recorded"}
        </dd>
        <dt>Recent actions</dt>
        <dd>{c.interactions.join(" → ") || "None recorded"}</dd>
      </dl>
      {c.layout && (
        <>
          <h4>Masked screenshot</h4>
          <svg
            className="masked"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-label="Masked layout of the reported page"
            role="img"
          >
            {c.layout.map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill={palette[b.kind]}
              />
            ))}
          </svg>
          <small>
            Layout only. Text, form contents and images are excluded.
          </small>
        </>
      )}
    </article>
  );
}
