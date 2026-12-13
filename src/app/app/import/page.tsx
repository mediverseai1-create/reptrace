import { runImport } from "../actions";
import { ActionForm } from "../ui";
import { Title } from "../parts";

const KINDS = [
  { id: "deals", name: "1. Deals", cols: "account, deal_name, amount, stage, close_date, owner, next_step" },
  { id: "contacts", name: "2. Contacts", cols: "account, name, email, title, role" },
  { id: "activities", name: "3. Activity", cols: "account, deal_name, contact_email, type, direction, date, subject, body" },
];

export default function ImportPage() {
  return (
    <>
      <Title sub="Import in this order so activity can be matched to deals and people. Dates use YYYY-MM-DD. Up to 2,000 rows and 900 KB per file.">Import data</Title>
      <div className="grid gap-5 lg:grid-cols-3">
        {KINDS.map((k) => (
          <section key={k.id} className="card">
            <h2 className="font-semibold">{k.name}</h2>
            <p className="my-3 break-words font-mono text-[12px] text-muted">{k.cols}</p>
            <a className="text-[13px] text-accent underline" download={`reptrace-${k.id}-template.csv`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(k.cols.replaceAll(" ", "") + "\n")}`}>Download template</a>
            <ActionForm action={runImport} submit="Import" className="mt-4 space-y-3">
              <input type="hidden" name="kind" value={k.id} />
              <input type="file" name="file" accept=".csv,text/csv" required aria-label={`${k.id} CSV file`} className="block w-full text-[13px]" />
            </ActionForm>
          </section>
        ))}
      </div>
    </>
  );
}
