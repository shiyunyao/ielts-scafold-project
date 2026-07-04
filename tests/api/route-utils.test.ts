import { describe, expect, it } from "vitest";
import { jsonError } from "@/lib/api/route-utils";
import { AppError } from "@/lib/llm/errors";

describe("route utils", () => {
  it("serializes app errors consistently", async () => {
    const response = jsonError(new AppError("LLM_CONFIG_MISSING", "Missing config", 500));
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      error: { code: "LLM_CONFIG_MISSING", message: "Missing config" },
    });
  });
});
