import { describe, expect, it } from "vitest";
import { validatePublicHttpUrl } from "./url-security";

describe("validatePublicHttpUrl", () => {
  it("rejects unsupported schemes", async () => {
    expect((await validatePublicHttpUrl("file:///etc/passwd")).valid).toBe(false);
  });
  it("rejects localhost", async () => {
    expect((await validatePublicHttpUrl("http://localhost/admin")).valid).toBe(false);
  });
  it("rejects private IPv4 literals", async () => {
    expect((await validatePublicHttpUrl("http://192.168.1.10")).valid).toBe(false);
  });
  it("rejects malformed URLs", async () => {
    expect((await validatePublicHttpUrl("not-a-url")).valid).toBe(false);
  });
});
