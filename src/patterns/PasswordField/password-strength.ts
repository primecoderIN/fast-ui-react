/** Strength tier computed from how many password rules are satisfied. */
export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

/** A single rule checked by `evaluatePasswordStrength` and shown in `PasswordField`'s policy checklist. */
export interface PasswordRule {
  /** Stable identifier used as the React key for the rule row. */
  id: string;
  /** Human-readable requirement shown beside the status icon, in the user's language. */
  label: string;
  /** Returns `true` when `value` satisfies the rule. */
  test: (value: string) => boolean;
}

/** Evaluated result for a single password rule. */
export interface PasswordRuleResult {
  /** Stable identifier from the rule definition. */
  id: string;
  /** Rule description from the rule definition. */
  label: string;
  /** Whether the current password satisfies this rule. */
  passed: boolean;
}

/** Aggregate password strength score (0–4), tier label key, and per-rule pass/fail results. */
export interface PasswordStrengthResult {
  /** Numeric strength score from `0` (empty) to `4` (all rules satisfied). */
  score: 0 | 1 | 2 | 3 | 4;
  /** Named strength tier matching `score`. */
  level: PasswordStrengthLevel;
  /** Pass/fail evaluation for each rule in order. */
  results: readonly PasswordRuleResult[];
}

/** Default four-rule password policy (8+ characters, uppercase letter, digit, symbol). */
export const DEFAULT_PASSWORD_RULES: readonly PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "One symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

/**
 * Pure, server-safe password policy evaluator returning a 0–4 strength score, strength level, and per-rule
 * checklist state.
 */
export const evaluatePasswordStrength = (
  value: string,
  rules: readonly PasswordRule[] = DEFAULT_PASSWORD_RULES,
): PasswordStrengthResult => {
  const results: PasswordRuleResult[] = rules.map((rule) => ({
    id: rule.id,
    label: rule.label,
    passed: rule.test(value),
  }));
  if (!value) return { score: 0, level: "empty", results };
  const passedCount = results.filter((item) => item.passed).length;
  const ratio = rules.length > 0 ? passedCount / rules.length : 0;
  const score: 0 | 1 | 2 | 3 | 4 = ratio >= 1 ? 4 : ratio >= 0.75 ? 3 : ratio >= 0.5 ? 2 : 1;
  const level: PasswordStrengthLevel = score === 4 ? "strong" : score === 3 ? "good" : score === 2 ? "fair" : "weak";
  return { score, level, results };
};
