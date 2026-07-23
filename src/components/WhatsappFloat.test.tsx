import { describe, expect, it } from "vitest";
import { shouldHideOnPath } from "./WhatsappFloat";

describe("shouldHideOnPath", () => {
  it("oluşturucuda ikincil WhatsApp eylemini gizler", () => {
    expect(shouldHideOnPath("/olusturucu")).toBe(true);
  });

  it("ana sayfadaki iletişim eylemini korur", () => {
    expect(shouldHideOnPath("/")).toBe(false);
  });
});
