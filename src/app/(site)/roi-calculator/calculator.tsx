"use client";
import { useState } from "react";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function Calculator() {
  const [v, setV] = useState({ deals: 40, size: 25000, win: 25, quiet: 30, save: 10 });
  const fields: [keyof typeof v, string, number, number, number][] = [
    ["deals", "Open deals", 1, 500, 1], ["size", "Average deal value ($)", 1000, 500000, 1000], ["win", "Win rate (%)", 1, 80, 1],
    ["quiet", "Deals that go quiet (%)", 0, 90, 5], ["save", "Quiet deals you could recover (%)", 0, 50, 1],
  ];
  const exposed = v.deals * v.size * (v.quiet / 100);
  const recovered = exposed * (v.save / 100) * (v.win / 100);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card space-y-5">
        {fields.map(([k, label, min, max, step]) => (
          <label key={k} className="block">
            <span className="flex justify-between text-[14px] font-medium"><span>{label}</span><span>{v[k].toLocaleString("en-US")}</span></span>
            <input type="range" min={min} max={max} step={step} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} className="mt-2 w-full accent-[#447c93]" />
          </label>
        ))}
      </div>
      <div className="dark-panel rounded-xl p-8" aria-live="polite">
        <p className="font-mono text-[12px] uppercase text-white/60">Pipeline value in quiet deals</p>
        <p className="mt-2 font-serif text-[56px] font-light">{usd(exposed)}</p>
        <p className="mt-8 font-mono text-[12px] uppercase text-white/60">Possible recovered bookings</p>
        <p className="mt-2 font-serif text-[56px] font-light">{usd(recovered)}</p>
        <p className="mt-6 text-[13.5px] text-white/60">Quiet value × recovery rate × win rate. These are your assumptions, not a promised result.</p>
      </div>
    </div>
  );
}
