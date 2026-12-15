import { it, expect } from "vitest";
import { restoreBag, summary } from "./catalog";
it("restores valid quantities and applies shipping after the discount", () => {
  const bag = restoreBag({
    unknown: 1,
    studio: 2,
    keys: 10,
    beam: -1,
    time: 2.2,
  });
  expect(bag).toEqual({ studio: 2 });
  expect(summary(bag, true, true)).toMatchObject({
    count: 2,
    subtotal: 4998,
    discount: 500,
    total: 4647,
  });
  expect(summary({}, true, true).total).toBe(0);
});
