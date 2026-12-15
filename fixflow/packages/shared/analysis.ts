import { z } from "zod";
export const levels = ["Critical", "High", "Medium", "Low"] as const;
// Keep the provider contract simple. Enforce content limits after decoding.
export const analysisShape = z.strictObject({
  title: z.string(),
  summary: z.string(),
  category: z.string(),
  suggestedSeverity: z.enum(levels),
  reproductionSteps: z.array(z.string()),
  expectedBehavior: z.string(),
  actualBehavior: z.string(),
  possibleRootCauses: z.array(z.string()),
  suggestedInvestigation: z.array(z.string()),
  suggestedTestCases: z.array(z.string()),
  missingInformation: z.array(z.string()),
});
export const analysis = analysisShape.refine(
  (value) =>
    Object.entries(value).every(([field, v]) => {
      const lines = Array.isArray(v) ? v : [v];
      return (
        lines.length <= 10 &&
        (field === "missingInformation" || lines.length > 0) &&
        lines.every(
          (line) =>
            line.trim().length > 0 &&
            line.length <=
              (field === "title" ? 140 : field === "category" ? 60 : 1200),
        )
      );
    }),
  "Invalid analysis content",
);
export type Analysis = z.infer<typeof analysis>;
export type Candidate = {
  id: string;
  number: number;
  title: string;
  status: string;
  similarity: number;
  signatureMatch: boolean;
};
export type Related = Pick<Candidate, "id" | "number" | "title" | "status">;
