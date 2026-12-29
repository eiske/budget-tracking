import { connection } from "next/server";
import { Suspense } from "react";
import { DeleteButton } from "@/components/delete-button";
import { RuleForm } from "@/components/rule-form";
import { listCategories, listCategoryRules } from "@/lib/queries";
import { deleteRule, saveRule } from "./actions";

export default function RulesPage() {
  // Request-time data (SQLite) must sit under Suspense with Cache Components.
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Category rules</h1>
      <p className="text-sm text-muted">
        When you import a statement, a row whose description contains a keyword is pre-assigned that category.
        Matching ignores case and accents; if several keywords match, the longest one wins. Your rules come
        before the automatic suggestions (past transactions and common merchants). You can still change any row
        before importing.
      </p>
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <Rules />
      </Suspense>
    </div>
  );
}

async function Rules() {
  await connection();
  const rules = listCategoryRules();

  return (
    <>
      <section className="rounded-xl border border-hairline bg-surface p-5 max-md:p-4">
        <RuleForm action={saveRule} categories={listCategories()} />
      </section>

      {rules.length === 0 ? (
        <p className="text-sm text-muted">No rules yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm max-md:block md:min-w-[28rem]">
            <thead className="max-md:sr-only">
              <tr className="border-b border-hairline text-left text-muted">
                <th className="py-2 font-medium">Keyword</th>
                <th className="font-medium">Category</th>
                <th />
              </tr>
            </thead>
            <tbody className="max-md:flex max-md:flex-col max-md:gap-3">
              {rules.map((r) => (
                <tr key={r.id} className="border-b border-hairline max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:gap-y-1 max-md:rounded-xl max-md:border max-md:border-hairline max-md:bg-surface max-md:p-4">
                  <td className="py-2 max-md:py-0 max-md:font-medium max-md:wrap-anywhere">{r.pattern}</td>
                  <td className="max-md:col-start-1 max-md:row-start-2 max-md:text-ink-2">{r.categoryName}</td>
                  <td className="flex justify-end py-2 max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 max-md:-mr-2 max-md:items-center max-md:py-0">
                    <DeleteButton id={r.id} action={deleteRule} label={`${r.pattern} → ${r.categoryName}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
