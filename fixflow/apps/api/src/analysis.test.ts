import { afterEach, expect, it, vi } from "vitest";
import { analysis } from "@fixflow/shared/analysis";
import { generate, openAI, prepare, template } from "./services/analysis.js";
import { evidenceSignature, manualSignature } from "./services/similarity.js";

const input = prepare({
  title: "Checkout failed",
  description:
    "The order did not complete.\nEmail buyer@example.test\nPassword is private\nhttps://example.test/?token=private",
  actual: null,
  expected: null,
  steps: [],
  context: {
    evidence: {
      version: 1,
      browser: "Edge 132",
      path: "/checkout?hidden",
      interactions: ["Place order"],
      layout: [{ kind: "panel" }],
      errors: ["TypeError"],
      failures: [
        { method: "POST", route: "/api/checkout/444?hidden", status: 503 },
      ],
      extra: "private",
    },
  },
});
const result = template(input);
const success = () =>
  Response.json({
    status: "completed",
    output: [
      {
        type: "message",
        content: [{ type: "output_text", text: JSON.stringify(result) }],
      },
    ],
  });
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("minimizes evidence and uses an identical structured contract for the local result", () => {
  expect(JSON.stringify(input)).not.toMatch(
    /private|example.test|hidden|layout|444/,
  );
  expect(input.context?.failures[0].route).toBe("/api/checkout/:id");
  expect(analysis.parse(result).suggestedSeverity).toBe("High");
  expect(analysis.safeParse({ ...result, title: " " }).success).toBe(false);
  expect(analysis.safeParse({ ...result, extra: 1 }).success).toBe(false);
});
it("uses strict Responses output and retries a transient error once", async () => {
  const send = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(success());
  expect(await openAI(input, "fake", "test-model", send)).toEqual(result);
  expect(send).toHaveBeenCalledTimes(2);
  const body = JSON.parse(String(send.mock.calls[0][1]?.body));
  expect(body.store).toBe(false);
  expect(body.model).toBe("test-model");
  expect(body.text.format).toMatchObject({
    strict: true,
    type: "json_schema",
    schema: { additionalProperties: false },
  });
  expect(body.text.format.schema.required).toHaveLength(11);
  expect(JSON.parse(body.input)).toEqual(input);
});
it("limits transport retries and rejects invalid, incomplete and refused output", async () => {
  const fail = vi
    .fn<typeof fetch>()
    .mockRejectedValue(new Error("sensitive backend error"));
  await expect(openAI(input, "fake", "test", fail)).rejects.toMatchObject({
    status: 502,
  });
  expect(fail).toHaveBeenCalledTimes(2);
  for (const invalid of [
    { status: "incomplete", output: [] },
    {
      status: "completed",
      output: [{ type: "message", content: [{ type: "refusal" }] }],
    },
    {
      status: "completed",
      output: [
        { type: "message", content: [{ type: "output_text", text: "{}" }] },
      ],
    },
  ]) {
    const send = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json(invalid));
    await expect(openAI(input, "fake", "test", send)).rejects.toMatchObject({
      status: 502,
    });
    expect(send).toHaveBeenCalledTimes(1);
  }
});
it("falls back without a key and limits live calls per project", async () => {
  const send = vi.fn<typeof fetch>().mockImplementation(async () => success());
  vi.stubGlobal("fetch", send);
  vi.stubEnv("AI_MODE", "openai");
  vi.stubEnv("OPENAI_API_KEY", "");
  expect((await generate("b", "p", input, true)).mode).toBe("mock");
  expect(send).not.toHaveBeenCalled();
  vi.stubEnv("OPENAI_API_KEY", "fake");
  for (let i = 0; i < 20; i++)
    expect((await generate("b", "p", input, true)).mode).toBe("openai");
  await expect(generate("b", "p", input, true)).rejects.toMatchObject({
    status: 429,
  });
  expect(send).toHaveBeenCalledTimes(20);
});
it("normalizes changing IDs and matches structured failures to a manual report", () => {
  expect(manualSignature("Error", "POST /api/checkout/725 503")).toBe(
    evidenceSignature(input.context!),
  );
  expect(manualSignature("", "TypeError: missing record 123")).toBe(
    manualSignature("", "TypeError: missing record 456"),
  );
  expect(manualSignature("", "no known error")).toBeNull();
});
