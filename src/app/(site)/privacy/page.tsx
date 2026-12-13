export const metadata = { title: "Privacy Policy" };

const parts: [string, string][] = [
 [
  "What we collect",
  "Account details (name, email, company), the records you upload (accounts, deals, contacts, activity and files), usage counts and messages sent through our forms."
 ],
 [
  "Why",
  "To run the service, secure accounts, enforce plan limits, bill subscriptions and reply to you."
 ],
 [
  "Processors",
  "Supabase (database, authentication, file storage), Google (Gemini model, only when you ask a question), Stripe (payments) and our hosting provider."
 ],
 [
  "Your responsibilities",
  "You must have a lawful basis to upload information about your contacts."
 ],
 [
  "Retention and deletion",
  "Data is kept while your workspace is active. You can delete records in the app and request full deletion."
 ],
 [
  "Cookies",
  "Only the cookies needed to keep you signed in. No advertising trackers."
 ]
];
export default function Page() {
  return (
    <article className="mx-auto max-w-[760px] px-5 py-20">
      <h1 className="h-display !text-[44px]">Privacy Policy</h1>
      <p className="mt-4 rounded border border-line bg-wash p-4 text-[14px] text-muted">Draft text. Have it reviewed by a qualified lawyer and add your legal entity and contact details before taking real customers.</p>
      {parts.map(([h, t]) => <section key={h} className="mt-8"><h2 className="text-[21px]">{h}</h2><p className="mt-2 leading-relaxed text-muted">{t}</p></section>)}
    </article>
  );
}
