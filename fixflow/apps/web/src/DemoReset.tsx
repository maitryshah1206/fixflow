import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./remote";
type Review = {
  items: { id: string; number: number; title: string }[];
  revision: string;
};
export function DemoReset({ id }: { id: string }) {
  const [review, set] = useState<Review>(),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  const client = useQueryClient();
  async function run(remove = false) {
    if (
      remove &&
      !confirm(
        "Permanently delete these DemoMart issues, including discussion, evidence, analysis and related links?",
      )
    )
      return;
    wait(true);
    say("");
    set(undefined);
    try {
      const url = "/projects/" + id;
      if (remove && review) {
        const { count } = await api<{ count: number }>(
          url + "/demo-reset",
          "POST",
          { confirm: true, revision: review.revision },
        );
        say("DemoMart reports deleted · " + count);
        await client.invalidateQueries({ queryKey: ["private"] });
      } else set(await api<Review>(url + "/demo-reports"));
    } catch (e) {
      say(e instanceof Error ? e.message : "Review the list again.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="widget-test">
      <h3>Reset DemoMart reports</h3>
      <p>
        Only marked DemoMart issues in this project are eligible. Other reports
        and project settings stay intact.
      </p>
      <button className="textlink" disabled={busy} onClick={() => void run()}>
        {busy ? "Working…" : "Review demo reports"}
      </button>
      <div role="status">
        {message}
        {review &&
          (review.items.length === 0 ? (
            "No DemoMart reports to reset."
          ) : (
            <>
              <ul className="my-3 max-h-52 overflow-auto">
                {review.items.map((t) => (
                  <li key={t.id}>
                    FIX-{t.number} · {t.title}
                  </li>
                ))}
              </ul>
              <button
                className="font-semibold text-red-600 dark:text-red-400"
                onClick={() => void run(true)}
              >
                Delete reviewed reports ({review.items.length})
              </button>
            </>
          ))}
      </div>
    </section>
  );
}
