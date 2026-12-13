export const metadata = { title: "Terms and Conditions" };

const parts: [string, string][] = [
 [
  "The service",
  "RepTrace organises sales activity, scores deals and generates summaries. It is decision support, not a guarantee of any outcome."
 ],
 [
  "Accounts",
  "Keep your password and API keys confidential. You are responsible for activity under them."
 ],
 [
  "Acceptable use",
  "Do not upload data you have no right to process, probe other workspaces or disrupt the service."
 ],
 [
  "AI output",
  "Generated text can be wrong. Check the cited records before acting."
 ],
 [
  "Billing",
  "Paid plans are monthly subscriptions processed by Stripe. Cancelling returns the workspace to free limits at the end of the paid period."
 ],
 [
  "Liability",
  "The service is provided as is, to the extent the law allows."
 ]
];
export default function Page() {
  return (
    <article className="mx-auto max-w-[760px] px-5 py-20">
      <h1 className="h-display !text-[44px]">Terms and Conditions</h1>
      <p className="mt-4 rounded border border-line bg-wash p-4 text-[14px] text-muted">Draft text. Have it reviewed by a qualified lawyer and add your legal entity and contact details before taking real customers.</p>
      {parts.map(([h, t]) => <section key={h} className="mt-8"><h2 className="text-[21px]">{h}</h2><p className="mt-2 leading-relaxed text-muted">{t}</p></section>)}
    </article>
  );
}
