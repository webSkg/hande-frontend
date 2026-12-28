import PageHero from "@/components/PageHero";
export default async function DonationSuccess({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const pending = (await searchParams).status === "pending";
  return <main>
    <PageHero
      eyebrow={pending ? "Payment pending" : "Donation confirmed"}
      title={pending ? "Your payment is being confirmed." : "Thank you for your support."}
      description={pending ? "We could not confirm your payment yet. HEMT will reconcile it with Razorpay before marking your donation paid." : "Your verified contribution helps strengthen community-led education, health, and livelihood work."}
    />
    <section className="content-section"><article className="content-card">
      <h2>{pending ? "What happens next" : "Thank you for your donation"}</h2>
      <p>{pending
        ? "Please do not submit another payment while this one is being checked. If the payment was captured, the webhook will update your donation record."
        : "If you provided your PAN and email address, HEMT can issue your 80G donation receipt for an eligible contribution. You can also request it by writing to us through the contact page."}</p>
    </article></section>
  </main>;
}
