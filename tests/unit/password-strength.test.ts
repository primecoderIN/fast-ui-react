import { describe, expect, it } from "vitest";
import {
  DEFAULT_PASSWORD_RULES,
  evaluatePasswordStrength,
  type PasswordRule,
} from "../../src/patterns/PasswordField/password-strength";

describe("evaluatePasswordStrength", () => {
  it("returns empty score 0 for an empty string", () => {
    const result = evaluatePasswordStrength("");
    expect(result.score).toBe(0);
    expect(result.level).toBe("empty");
    expect(result.results).toHaveLength(DEFAULT_PASSWORD_RULES.length);
    expect(result.results.every((r) => !r.passed)).toBe(true);
  });

  it("scores weak, fair, good and strong passwords accurately", () => {
    expect(evaluatePasswordStrength("abc").level).toBe("weak");
    expect(evaluatePasswordStrength("abcdefgh1").level).toBe("fair");
    expect(evaluatePasswordStrength("Abcdefgh1").level).toBe("good");
    const strong = evaluatePasswordStrength("Abcdefgh1!");
    expect(strong.score).toBe(4);
    expect(strong.level).toBe("strong");
    expect(strong.results.every((r) => r.passed)).toBe(true);
  });

  it("supports custom policy rules and an empty rule list", () => {
    const rules: readonly PasswordRule[] = [
      { id: "len", label: "6+ chars", test: (v) => v.length >= 6 },
      { id: "bang", label: "Has !", test: (v) => v.includes("!") },
    ];
    expect(evaluatePasswordStrength("abcdef", rules).level).toBe("fair");
    expect(evaluatePasswordStrength("abcdef!", rules).level).toBe("strong");
    expect(evaluatePasswordStrength("anything", []).level).toBe("weak");
  });
});
