"use client";
import { useState } from "react";
import Link from "next/link";

const SAMPLE: [string, string, string[]][] = [
  ["Which deals in the commit are weaker than they look?", "Halden is the weakest: a quiet champion, no signer mapped and a blank next step.", ["Email · Feb 9", "Meeting · Feb 3"]],
  ["Why are we behind the number we planned?", "Most of the gap is late-stage value where only one contact is active.", ["4 deals", "Activity, last 30 days"]],
  ["Where is new pipeline actually coming from?", "Expansion at current accounts where a second team joined recent meetings.", ["Meeting · Feb 12"]],
  ["Which key accounts have gone quiet this month?", "Arvale and Brightmoor have nothing inbound in 30 days.", ["Last reply · Jan 8"]],
];

export function Demo({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const hit = SAMPLE.find((s) => s[0] === q);
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="card">
        <p className="mb-3 text-[13px] text-muted"><span className="chip mr-2">Sample workspace</span>Fictional companies. Live questions on your own data run inside the app.</p>
        {SAMPLE.map((s) => <button key={s[0]} onClick={() => setQ(s[0])} className={`block w-full cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-[#eaf4f8] ${q === s[0] ? "bg-[#eaf4f8] text-accent" : ""}`}>{s[0]} →</button>)}
      </div>
      {q && (
        <div className="card mt-4" aria-live="polite">
          <p className="ml-auto w-fit rounded-xl bg-[#eaf4f8] px-4 py-2 text-[14px] font-semibold">{q}</p>
          {hit ? <><p className="mt-4">{hit[1]}</p><p className="mt-3 flex flex-wrap gap-2">{hit[2].map((c) => <span key={c} className="chip">{c}</span>)}</p></>
            : <p className="mt-4">The sample workspace only covers the questions above. <Link href="/signup" className="text-accent underline">Create a free workspace</Link> to ask this about your own deals.</p>}
        </div>
      )}
    </div>
  );
}
