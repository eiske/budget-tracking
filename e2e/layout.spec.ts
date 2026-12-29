import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { addTransaction, byLabel, tag } from "./helpers";

const ROUTES = ["/", "/transactions", "/transactions/new", "/budgets", "/recurring", "/recurring/new", "/import", "/rules"];
const NAV_LINKS = ["Dashboard", "Transactions", "Budgets", "Recurring", "Import"];
const MIN_TOUCH = 44;

const t = tag();
const LONG = `Pix - Supermercado com um nome bem comprido ${t}`;

/** Visible controls shorter than the touch minimum. Links inside a paragraph are exempt. */
const smallTargets = (page: Page) =>
  page.evaluate((min) => {
    const controls = document.querySelectorAll<HTMLElement>("button, input:not([type=hidden]), select, summary, a");
    return [...controls]
      .filter((e) => e.getClientRects().length > 0 && !(e.tagName === "A" && e.closest("p")))
      .filter((e) => e.getBoundingClientRect().height < min - 0.5)
      .map((e) => `${e.tagName} ${e.textContent?.slice(0, 30) || e.getAttribute("name")}`);
  }, MIN_TOUCH);

/** Horizontal scroll of the page itself or of a table wrapper inside it, in px. */
const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo(3000, 0);
    const wrappers = [...document.querySelectorAll(".overflow-x-auto")].filter((e) => e.getClientRects().length > 0);
    return Math.max(window.scrollX, ...wrappers.map((e) => e.scrollWidth - e.clientWidth));
  });

async function expectPhoneFriendly(page: Page, where: string) {
  expect(await sidewaysOverflow(page), `${where} scrolls sideways`).toBe(0);
  expect(await smallTargets(page), `${where} has small touch targets`).toEqual([]);
}

// Rows for every list, so the checks below never pass on empty pages.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await addTransaction(page, { amount: "123456.78", description: LONG, category: "Groceries", installments: "2" });
  await expect(page).toHaveURL(/\/transactions$/);

  await page.goto("/recurring/new");
  await byLabel(page, "Description").fill(LONG);
  await byLabel(page, "Amount per month").fill("1800");
  await byLabel(page, "Category").selectOption({ label: "Housing" });
  await page.getByRole("button", { name: "Add rule" }).click();
  await expect(page).toHaveURL(/\/recurring$/);

  await page.goto("/rules");
  await byLabel(page, "If the description contains").fill(LONG);
  await byLabel(page, "Use category").selectOption({ label: "Groceries" });
  await page.getByRole("button", { name: "Add rule" }).click();
  await expect(page.getByRole("row", { name: new RegExp(LONG) })).toBeVisible();
  await page.close();
});

for (const width of [320, 390]) {
  test.describe(`phone, ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page scrolls sideways, has small touch targets or logs errors", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().split("\n")[0]));

      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        await expectPhoneFriendly(page, `${route} at ${width}px`);
      }
      expect(errors).toEqual([]);
    });

    test("list rows show the amount and actions without scrolling", async ({ page }) => {
      for (const [route, amount] of [["/transactions", "−R$61,728.39"], ["/recurring", "−R$1,800.00"]]) {
        await page.goto(route);
        const row = page.getByRole("row", { name: new RegExp(LONG) }).filter({ hasText: amount });
        await row.scrollIntoViewIfNeeded();
        for (const item of [
          row.getByText(amount),
          row.getByRole("link", { name: "Edit" }),
          row.getByRole("button", { name: "Delete", exact: true }),
        ]) {
          const box = (await item.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
      }
    });

    test("the import preview fits", async ({ page }) => {
      await page.goto("/import");
      await page.locator('input[type="file"]').setInputFiles(path.join(process.cwd(), "e2e", "fixtures", "statement.csv"));
      await page.getByRole("button", { name: "Read files" }).click();
      await expect(page.getByRole("heading", { name: /2\. Review/ })).toBeVisible();
      await expectPhoneFriendly(page, `import preview at ${width}px`);
      await page.getByText("Adjust columns and formats").click();
      await expect(page.getByRole("button", { name: "Update preview" })).toBeVisible();
      await expectPhoneFriendly(page, `import settings at ${width}px`);
    });

    test("the bottom bar marks the current page and never covers the footer", async ({ page }) => {
      await page.goto("/transactions/new");
      const link = (name: string) => page.getByRole("link", { name, exact: true });
      for (const name of NAV_LINKS) {
        const box = (await link(name).boundingBox())!;
        expect(box.y + box.height, `${name} sits at the bottom`).toBeGreaterThan(798);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      await expect(link("Transactions")).toHaveAttribute("aria-current", "page");
      await expect(link("Dashboard")).not.toHaveAttribute("aria-current");

      await link("Budgets").click();
      await expect(page).toHaveURL(/\/budgets$/);
      await expect(link("Budgets")).toHaveAttribute("aria-current", "page");

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const footer = (await page.getByText("Your data stays in a local file").boundingBox())!;
      const bar = (await link("Budgets").boundingBox())!;
      expect(footer.y + footer.height).toBeLessThanOrEqual(bar.y);
    });
  });
}

test("on a wide screen the links stay in the header", async ({ page }) => {
  await page.goto("/");
  for (const name of NAV_LINKS) {
    const box = (await page.getByRole("link", { name, exact: true }).boundingBox())!;
    expect(box.y).toBeLessThan(60);
  }
});
