import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck, Landmark, FileCheck2 } from "lucide-react";
import { getHomeData, type HomeData } from "@/lib/site-data";
import { responsiveImage } from "@/lib/responsive-image";
import HeroSlideshow from "@/components/HeroSlideshow";
import HomeNotification from "@/components/HomeNotification";


export default function Home() {
	return (
		<main className="home-page">
			<section className="hero-premium">
				<div className="hero-copy">
					<h1 className="sr-only">Creating dignity through lasting change.</h1>
					<div className="hero-actions">
						<Link href="/donate" className="button-main">
							Donate to HEMT
						</Link>
						<Link href="/about" className="button-outline">
							See what we do
						</Link>
					</div>
					<div className="hero-trust">
						<span>
							<ShieldCheck size={18} />
							Secure payments
						</span>
						<span>
							<Landmark size={18} />
							80G tax benefit
						</span>
						<span>
							<FileCheck2 size={18} />
							Receipt by email
						</span>
					</div>
				</div>
				<HeroSlideshow />
			</section>

			<Suspense fallback={<Campaigns data={null} pending />}>
				<PublishedCampaigns />
			</Suspense>

			<section className="giving-steps">
				<div className="giving-head">
					<p className="eyebrow light">How it works</p>
					<h2>Give with clarity in four simple steps.</h2>
				</div>
				<div className="giving-grid">
					<article>
						<b>1</b>
						<h3>Choose a cause</h3>
						<p>Support education, health, livelihoods, or give where needed most.</p>
					</article>
					<article>
						<b>2</b>
						<h3>Pay securely</h3>
						<p>Use Razorpay for supported UPI, card, net banking, and wallet options.</p>
					</article>
					<article>
						<b>3</b>
						<h3>Receive confirmation</h3>
						<p>Payment status is confirmed by the backend, not only by the browser.</p>
					</article>
					<article>
						<b>4</b>
						<h3>Follow the impact</h3>
						<p>
							Approved reports and updates keep supporters connected to programme progress.
						</p>
					</article>
				</div>
			</section>

			<section className="impact-band">
				<div className="impact-band-inner">
					<div>
						<p className="eyebrow light">Live impact</p>
						<h2>Progress measured in stronger communities.</h2>
					</div>
					<div>
						<p>
							HEMT brings local knowledge, transparent reporting, and accountable programme delivery
							together.
						</p>
						<Link href="/about" className="button-main">
							Our approach
						</Link>
					</div>
				</div>
			</section>

			<section className="action-section">
				<div className="section-heading-row">
					<div>
						<p className="eyebrow">Get involved</p>
						<h2>There is more than one way to help.</h2>
					</div>
				</div>
				<div className="action-grid">
					<Link href="/donate">
						<strong>Donate</strong>
						<span>One-time support for a cause or community need →</span>
					</Link>
					<Link href="/about">
						<strong>Volunteer</strong>
						<span>Share time, skills, and local knowledge →</span>
					</Link>
					<Link href="/programs">
						<strong>Explore programmes</strong>
						<span>Understand education, health, and livelihood work →</span>
					</Link>
					<Link href="/contact">
						<strong>Partner with HEMT</strong>
						<span>Discuss community and institutional collaboration →</span>
					</Link>
				</div>
			</section>

			<section className="faq-section">
				<div>
					<p className="eyebrow">Questions</p>
					<h2>Frequently asked questions</h2>
				</div>
				<div className="faq-list">
					<details>
						<summary>Are donations eligible for 80G tax benefits?</summary>
						<p>
							Eligibility depends on HEMT holding a valid 80G approval for the relevant financial
							year and the donor satisfying applicable Income Tax rules. Verify the latest
							certificate before claiming any deduction.
						</p>
					</details>
					<details>
						<summary>How are donations processed?</summary>
						<p>
							Orders are created by the server. Payment signatures are verified before a donation
							is marked successful.
						</p>
					</details>
					<details>
						<summary>Can I choose a specific cause?</summary>
						<p>
							Yes. When cause selection is available, donations can be associated with a published
							cause through the donation form or payment flow.
						</p>
					</details>
					<details>
						<summary>How do I receive a donation receipt?</summary>
						<p>
							To receive an 80G donation receipt, provide your PAN and email address while donating.
							Once your payment is verified, HEMT issues the receipt and emails it to you as a PDF.
							For UPI or bank transfers, the receipt is issued after finance confirms the credit.
						</p>
					</details>
				</div>
			</section>
		</main>
	);
}

async function PublishedCampaigns() {
  const data = await getHomeData();
  return <>
    <Campaigns data={data} />
    {data?.notification && <HomeNotification key={data.notification.startsAt} notice={data.notification} />}
  </>;
}

function Campaigns({ data, pending = false }: { data: HomeData | null; pending?: boolean }) {
  const causes = data?.causes;
  return (
    <>
			<section className="stats-strip">
				<div className="stats-grid">
					<div className="stat-item">
						<strong>{data?.total ?? "—"}</strong>
						<span>Published causes</span>
					</div>
					<div className="stat-item">
						<strong>{data?.programs ?? "—"}</strong>
						<span>Community programmes</span>
					</div>
					<div className="stat-item">
						<strong>{data?.events ?? "—"}</strong>
						<span>Published events</span>
					</div>
					<div className="stat-item">
						<strong>80G</strong>
						<span>Tax benefit subject to approval</span>
					</div>
				</div>
			</section>

			<section className="cause-section">
				<div className="section-heading-row">
					<div>
						<p className="eyebrow">What we work on</p>
						<h2>Campaigns you can support today</h2>
					</div>
					<Link href="/causes" className="section-link">
						See all causes →
					</Link>
				</div>
				<div className="campaign-grid">
					{pending ? Array.from({ length: 6 }, (_, index) => (
            <div className="campaign-card" key={index} aria-hidden="true">
              <div className="campaign-media" style={{ opacity: 0.25 }} />
              <div className="campaign-body" style={{ minHeight: 270 }} />
            </div>
          )) : causes?.length
						? causes.map((cause) => {
								const target = Number(cause.targetAmount);
								const raised = Number(cause.raisedAmount);
								const progress =
									target > 0
										? Math.min(100, Math.round((raised / target) * 100))
										: 0;
								return (
									<article className="campaign-card" key={cause.id}>
										<div className="campaign-media">
											{cause.featuredImage && (
												// The CMS image CDN provides the responsive sizes directly.
												// eslint-disable-next-line @next/next/no-img-element
												<img
													{...responsiveImage(cause.featuredImage, "(max-width: 760px) calc(100vw - 32px), (max-width: 1240px) calc(33.333vw - 28px), 385px")}
													loading="lazy" decoding="async" fetchPriority="low" alt={cause.title}
												/>
											)}
											<span>{cause.status}</span>
										</div>
										<div className="campaign-body">
											<p className="campaign-category">Community cause</p>
											<h3>{cause.title}</h3>
											<p>{cause.description}</p>
											<div className="campaign-progress">
												<div>
													<strong>₹{raised.toLocaleString("en-IN")}</strong>
													<span>raised</span>
												</div>
												<b>{progress}%</b>
											</div>
											<div className="progress-track">
												<span style={{ width: `${progress}%` }} />
											</div>
											<Link
												href={`/donate?cause=${cause.id}`}
												className="campaign-donate"
											>
												Support this cause
											</Link>
										</div>
									</article>
								);
						  })
						: causes ? "No published causes are available yet." : "Causes could not be loaded. Please refresh the page."}
				</div>
			</section>
    </>
  );
}
