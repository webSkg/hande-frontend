import { Suspense } from "react";
import DonationForm from "@/components/DonationForm";
import { getSiteData } from "@/lib/site-data";
import "./donate.css";


export default function DonatePage({ searchParams }: { searchParams: Promise<{ cause?: string }> }) {
  return (
    <main className="donate-page">
      <h1>Donate to <em>HEMT</em></h1>
      <Suspense fallback={<div className="donation-form" role="status">Loading donation options…</div>}>
        <DonationOptions searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function DonationOptions({ searchParams }: { searchParams: Promise<{ cause?: string }> }) {
  const params = await searchParams;
  const causes = await getSiteData<{ id: string; title: string }>("cause-options");
  const initialCauseId = causes?.some((cause) => cause.id === params.cause) ? params.cause ?? "" : "";
  const razorpayTestMode = process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ?? false;

  return (
    <>
      {!causes && <p role="alert">Individual causes could not be loaded. Refresh the page to try again or donate to all causes.</p>}
      <DonationForm causes={causes ?? []} initialCauseId={initialCauseId} razorpayTestMode={razorpayTestMode}/>
    </>
  );
}
