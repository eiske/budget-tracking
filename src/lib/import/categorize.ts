import { DEFAULT_KEYWORDS } from "./default-keywords";
import type { AmountSign } from "./types";

export type RuleLike = { pattern: string; categoryId: number; categoryKind: "expense" | "income" };
export type CategoryLike = { id: number; name: string; kind: "expense" | "income" };
export type HistoryEntry = { description: string; categoryId: number; categoryKind: "expense" | "income" };

/** Lowercase, accent-free, single-spaced: "Transferência  Enviada" -> "transferencia enviada". */
export function normalizeText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function kindOfAmount(amountCents: number): "expense" | "income" {
  return amountCents < 0 ? "expense" : "income";
}

/**
 * The category of the rule whose keyword appears in the description. Only rules whose category has
 * the right kind (an expense row never gets an income category). The longest keyword wins, being the
 * most specific; ties go to the earlier rule. Returns null when nothing matches.
 */
export function suggestCategory(
  rawDescription: string,
  kind: "expense" | "income",
  rules: RuleLike[],
): number | null {
  const text = normalizeText(rawDescription);
  let best: { length: number; id: number } | null = null;
  for (const rule of rules) {
    if (rule.categoryKind !== kind) continue;
    const pattern = normalizeText(rule.pattern);
    if (!pattern || !text.includes(pattern)) continue;
    if (!best || pattern.length > best.length) best = { length: pattern.length, id: rule.categoryId };
  }
  return best?.id ?? null;
}

const historyKey = (description: string, kind: "expense" | "income") => `${kind}|${normalizeText(description)}`;

/**
 * Remembers the category of each past description. Entries must come oldest first: the latest one wins.
 * The Other / Other income fallbacks are ignored, since they mean "not categorized yet".
 */
export function buildHistory(entries: HistoryEntry[], categories: CategoryLike[]): Map<string, number> {
  const fallbacks = [defaultCategoryId(categories, "expense"), defaultCategoryId(categories, "income")];
  const history = new Map<string, number>();
  for (const e of entries) {
    if (!fallbacks.includes(e.categoryId)) history.set(historyKey(e.description, e.categoryKind), e.categoryId);
  }
  return history;
}

/** The category last used for the same (stored) description, or null. */
export function suggestFromHistory(
  description: string,
  kind: "expense" | "income",
  history: Map<string, number>,
): number | null {
  return history.get(historyKey(description, kind)) ?? null;
}

/**
 * The category of the longest built-in keyword found in the description. Whole words only, so
 * "imposto" does not match "posto". Pass the shortened description: the full one may name a bank.
 */
export function suggestFromKeywords(
  description: string,
  kind: "expense" | "income",
  categories: CategoryLike[],
): number | null {
  const text = ` ${normalizeText(description).replace(/[^a-z0-9]+/g, " ").trim()} `;
  let best: { length: number; id: number } | null = null;
  for (const group of DEFAULT_KEYWORDS) {
    if (group.kind !== kind) continue;
    const category = categories.find((c) => c.kind === kind && c.name === group.category);
    if (!category) continue;
    for (const keyword of group.keywords) {
      if (best && keyword.length <= best.length) continue;
      if (text.includes(` ${keyword} `)) best = { length: keyword.length, id: category.id };
    }
  }
  return best?.id ?? null;
}

/**
 * The line a card bill shows when the previous bill was paid. It is money moved from the user's own
 * account, not income. Only for card bills: in an account statement it can be real income.
 */
export function isCardBillPayment(description: string, amountCents: number, amountSign: AmountSign): boolean {
  return amountSign === "positive" && amountCents > 0 && normalizeText(description) === "pagamento recebido";
}

/** Fallback when nothing else matches: the seeded "Other" (expense) / "Other income" (income) category. */
export function defaultCategoryId(categories: CategoryLike[], kind: "expense" | "income"): number | null {
  const name = kind === "expense" ? "Other" : "Other income";
  return categories.find((c) => c.kind === kind && c.name === name)?.id ?? null;
}
