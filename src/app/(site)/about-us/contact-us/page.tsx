import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Contact Us" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "What to expect",
  "items": [
   [
    "Product",
    "Tell us how your pipeline review works today."
   ],
   [
    "Billing",
    "Include the email on your account."
   ],
   [
    "Privacy",
    "Ask for access or deletion of your information."
   ]
  ]
 }
];
const faq: [string, string][] = [["Where do I get support?","Use this form and include your account email."],["Is there a phone line?","Not at present."],["Can I see the product first?","Yes, create a free workspace."],["How do I cancel?","Through the receipt link Stripe sent you, or send us a message."]];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Contact Us" h1="Talk to us." lead="Questions about the product, billing or your data: send them here.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="contact" cta="Send" extended={true} /></div>
      </PageHero>
      {groups.map((g) => (
        <section key={g.title} className="wrap py-16">
          <SectionHead title={g.title} />
          <div className="grid gap-5 md:grid-cols-3">{g.items.map(([t, b]) => <div key={t} className="card reveal"><h3 className="text-[20px]">{t}</h3><p className="mt-3 text-[15px] leading-relaxed text-muted">{b}</p></div>)}</div>
        </section>
      ))}
      <Faq items={faq} />
      <Cta />
    </>
  );
}
