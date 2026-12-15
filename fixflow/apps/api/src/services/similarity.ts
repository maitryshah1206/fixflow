import { createHash } from "node:crypto";
import type { Prisma, Bug } from "@prisma/client";
import type { Candidate } from "@fixflow/shared/analysis";
import { safePath, type Evidence } from "@fixflow/shared/privacy";

const fingerprint = (key: string) =>
  createHash("sha256").update(key.toLowerCase()).digest("hex");
export function evidenceSignature(
  evidence: Pick<Evidence, "errors" | "failures" | "path">,
) {
  const failure = evidence.failures.at(-1);
  if (failure)
    return fingerprint(
      [failure.method, safePath(failure.route), failure.status].join(" "),
    );
  const error = evidence.errors.at(-1);
  return error ? fingerprint(error + " " + safePath(evidence.path)) : null;
}
export function manualSignature(title: string, description: string) {
  const text = title + "\n" + description;
  const http = text.match(
    /\b(GET|POST|PUT|DELETE|PATCH)\s+(\/[^\s]*)\s+(?:[·:-]\s*)?([45]\d\d)\b/i,
  );
  if (http)
    return fingerprint(http[1] + " " + safePath(http[2]) + " " + http[3]);
  const error = text.match(
    /\b(?:TypeError|ReferenceError|RangeError|SyntaxError):[^\n]{4,180}/i,
  );
  return error
    ? fingerprint(
        error[0]
          .replace(/(['"]).*?\1/g, "?")
          .replace(/[0-9a-f-]{8,}|\d+/gi, "#")
          .replace(/\s+/g, " ")
          .trim(),
      )
    : null;
}
export const brief = {
  id: true,
  number: true,
  title: true,
  status: true,
} as const;
export async function related(tx: Prisma.TransactionClient, b: Bug) {
  const links = await tx.bug.findMany({
    where: {
      projectId: b.projectId,
      OR: [
        { incoming: { some: { fromId: b.id } } },
        { outgoing: { some: { toId: b.id } } },
      ],
    },
    select: brief,
    orderBy: { number: "desc" },
  });
  // % uses the trigram indexes. Exact signatures are admitted even for unrelated wording.
  const candidates = await tx.$queryRaw<Candidate[]>`
WITH matches AS (
 SELECT x.id,x.number,x.title,x.status::text AS status,
 COALESCE(x.signature = ${b.signature}::text,false) AS "signatureMatch",
 similarity(x.title,${b.title}) AS t, similarity(x.description,${b.description}) AS d
 FROM "Bug" x
 WHERE x."projectId"=${b.projectId} AND x.id<>${b.id}
 AND (x.title % ${b.title} OR x.description % ${b.description} OR x.signature=${b.signature}::text)
 AND NOT EXISTS (SELECT 1 FROM "BugRelation" r
 WHERE (r."fromId"=${b.id} AND r."toId"=x.id) OR (r."toId"=${b.id} AND r."fromId"=x.id))
), ranked AS (
 SELECT *, greatest(0.7*t+0.3*d,0.82*t,0.65*d) AS score FROM matches
)
SELECT id,number,title,status,"signatureMatch",
 round(100 * CASE WHEN "signatureMatch" THEN 0.72+0.28*score ELSE score END)::int AS similarity
 FROM ranked WHERE "signatureMatch" OR score>=0.35
 ORDER BY similarity DESC,number DESC LIMIT 3`;
  return { links, candidates };
}
