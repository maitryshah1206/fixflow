import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Link2, Unlink, RefreshCw, Files } from "lucide-react";
import { Button } from "./ui";
import type { Run } from "./ProjectForms";
import { displayStatus, type Ticket } from "./remote";
import type { Candidate, Related } from "@fixflow/shared/analysis";
type Props = { ticket: Ticket; run: Run };
function Lines({
  heading,
  items,
  ordered = false,
}: {
  heading: string;
  items: string[];
  ordered?: boolean;
}) {
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      <b>{heading}</b>
      {items.length ? (
        <List>
          {items.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </List>
      ) : (
        <p>None identified</p>
      )}
    </div>
  );
}
export function InsightPanel({ ticket: t, run }: Props) {
  const [working, setWorking] = useState(false),
    [failed, setFailed] = useState(false);
  const live = t.analysisMode === "openai";
  const data = t.analysis?.result;
  async function analyze(mode: "mock" | "openai") {
    if (
      mode === "openai" &&
      !confirm(
        "Send the reviewed input to OpenAI for analysis? This can incur API charges.",
      )
    )
      return;
    setWorking(true);
    try {
      const ok = await run("/bugs/" + t.id + "/analyze", "POST", {
        mode,
        updatedAt: t.updatedAt,
      });
      setFailed(!ok);
    } finally {
      setWorking(false);
    }
  }
  return (
    <article className="insights triage" aria-busy={working}>
      <div className="row spread flex-wrap">
        <h3 className="row">
          <Sparkles /> AI analysis
        </h3>
        <span className="badge">
          {(t.analysis?.mode ?? t.analysisMode) === "openai"
            ? "OpenAI"
            : "Mock AI · Local"}
        </span>
      </div>
      <p>
        {data
          ? "Suggested interpretation · Verify against the original report."
          : live
            ? "Review the input below before requesting analysis."
            : "Generate suggestions with local templates. No data leaves FixFlow."}
      </p>
      {data && (
        <section>
          <strong>{data.title}</strong>
          <p>{data.summary}</p>
          <div className="row flex-wrap mb-4">
            <span className="badge">{data.category}</span>
            <span className={"badge " + data.suggestedSeverity}>
              Suggested severity · {data.suggestedSeverity}
            </span>
          </div>
          <Lines
            heading="Suggested reproduction"
            items={data.reproductionSteps}
            ordered
          />
          <b>Expected behavior</b>
          <p>{data.expectedBehavior}</p>
          <b>Reported behavior · Interpretation</b>
          <p>{data.actualBehavior}</p>
          <Lines
            heading="Possible causes · Unconfirmed"
            items={data.possibleRootCauses}
          />
          <Lines heading="Investigation" items={data.suggestedInvestigation} />
          <Lines heading="Suggested tests" items={data.suggestedTestCases} />
          <Lines
            heading="Missing information"
            items={data.missingInformation}
          />
          <small>
            Generated {new Date(t.analysis!.updatedAt).toLocaleString()}
          </small>
        </section>
      )}
      {live && (
        <details>
          <summary>Review data sent to OpenAI</summary>
          <p>
            Check for sensitive information. Edit the issue first if needed.
          </p>
          <pre>{JSON.stringify(t.analysisInput, null, 2)}</pre>
        </details>
      )}
      {failed && (
        <p role="alert">
          Analysis did not complete. The original report is unchanged.
        </p>
      )}
      <div className="row flex-wrap mt-4">
        <Button disabled={working} onClick={() => void analyze(t.analysisMode)}>
          {data || failed ? <RefreshCw /> : <Sparkles />}
          {working
            ? "Analyzing…"
            : failed
              ? "Retry analysis"
              : live
                ? "Analyze with OpenAI"
                : data
                  ? "Regenerate mock"
                  : "Analyze issue"}
        </Button>
        {live && t.analysis?.mode !== "openai" && (
          <Button
            variant="outline"
            disabled={working}
            onClick={() => void analyze("mock")}
          >
            Use local mock
          </Button>
        )}
      </div>
    </article>
  );
}
export function Matches({ ticket: t, run }: Props) {
  const path = "/bugs/" + t.id + "/relations";
  function entry(item: Related | Candidate) {
    const candidate = "similarity" in item;
    return (
      <div className="match" key={item.id}>
        <Link to={"/workspace/" + t.projectId + "/issues/" + item.id}>
          <small>
            FIX-{item.number} · {displayStatus(item.status)}
          </small>
          <br />
          {item.title}
        </Link>
        <div className="row spread flex-wrap">
          {candidate && (
            <span className="badge">{item.similarity}% similarity</span>
          )}
          <Button
            variant="outline"
            onClick={() =>
              void (candidate
                ? run(path, "POST", { targetId: item.id })
                : run(path + "/" + item.id, "DELETE"))
            }
          >
            {candidate ? (
              <>
                <Link2 />
                Link issue
              </>
            ) : (
              <>
                <Unlink />
                Unlink
              </>
            )}
          </Button>
        </div>
        {candidate && item.signatureMatch && (
          <small>Matching error signature</small>
        )}
      </div>
    );
  }
  return (
    <article className="matches">
      <h3 className="row">
        <Files /> Potential duplicates
      </h3>
      <p>
        Text similarity and error signatures in this project. Linking keeps both
        reports.
      </p>
      {t.candidates.length ? (
        t.candidates.map(entry)
      ) : (
        <small>No other close matches.</small>
      )}
      <h3 className="row mt-6">
        <Link2 /> Linked issues
      </h3>
      {t.links.length ? t.links.map(entry) : <p>No linked issues yet.</p>}
      <form
        className="mt-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const number = Number(
            String(new FormData(form).get("number")).replace(/^FIX-/i, ""),
          );
          if (await run(path, "POST", { number })) form.reset();
        }}
      >
        <label>
          Link by issue number
          <input
            required
            name="number"
            pattern="([Ff][Ii][Xx]-)?[0-9]+"
            placeholder="FIX-42"
          />
        </label>
        <Button variant="outline">Add link</Button>
      </form>
    </article>
  );
}
