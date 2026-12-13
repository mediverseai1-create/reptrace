import { PageHero } from "@/components/Marketing";
import { Cta, Faq } from "@/components/blocks";
import { Calculator } from "./calculator";
export const metadata = { title: "ROI Calculator" };
export default function Page() {
  return (
    <>
      <PageHero eyebrow="ROI calculator" h1="Your forecast is missing part of the story. Estimate how much." lead="Move the sliders to match your business. Nothing is sent anywhere."><span /></PageHero>
      <section className="wrap py-14"><Calculator /></section>
      <Faq items={[["How is this calculated?", "Open deals times average value times the quiet share, then your recovery and win rates."], ["Is this a guarantee?", "No. It is arithmetic on your inputs."], ["What counts as quiet?", "No activity for longer than your normal follow-up gap."], ["Do you store the numbers?", "No. It runs in your browser."]]} />
      <Cta />
    </>
  );
}
