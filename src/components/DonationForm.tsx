"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createUpiQr, UPI_ID, UPI_URI } from "@/lib/upi";
import { ShieldCheck, LockKeyhole, Landmark, Heart, HeartHandshake, Globe2, QrCode, CreditCard, Building2, Copy, Check, ExternalLink } from "lucide-react";

declare global {
  interface Window { Razorpay: new (options: Record<string, unknown>) => { open: () => void } }
}

type DonationCause = {
  id: string;
  title: string;
};

type PaymentMode = "RAZORPAY" | "UPI_QR" | "BANK_TRANSFER";
type ManualDonation = { donationId: string; reference: string; amount: number; paymentMode: "UPI_QR" | "BANK_TRANSFER" };

const BANK_DETAILS = [
  ["Account name", "HEALTH AND EDUCATIONAL MANAGEMENT TRUST"],
  ["Account number", "201011461828"],
  ["IFSC", "INDB0000544"],
  ["Bank", "INDUSIND BANK"],
  ["Branch", "NEW DELHI - IP EXTENSION"],
] as const;

export default function DonationForm({ causes = [], initialCauseId = "", razorpayTestMode = false }: { causes?: DonationCause[]; initialCauseId?: string; razorpayTestMode?: boolean }) {
  const router = useRouter();
  const [amount,setAmount] = useState(1000);
  const [customAmount,setCustomAmount] = useState("");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [dedication,setDedication] = useState("");
  const [anonymous,setAnonymous] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [consent,setConsent] = useState(false);
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [causeId,setCauseId] = useState(initialCauseId);
  const [pan,setPan] = useState("");
  const [paymentMode,setPaymentMode] = useState<PaymentMode>("RAZORPAY");
  const [manualDonation,setManualDonation] = useState<ManualDonation|null>(null);
  const upiPanel = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [paymentComplete,setPaymentComplete] = useState(false);
  const [copied,setCopied] = useState("");
  const [transactionReference,setTransactionReference] = useState("");
  const [referenceSaved,setReferenceSaved] = useState(false);

  const selectedAmount = customAmount ? Number(customAmount) : amount;

  const skipDetails = paymentMode === "UPI_QR" && !detailsOpen;
  const showUpiQr = manualDonation?.paymentMode === "UPI_QR";

  useEffect(() => {
    if (!showUpiQr) return;
    upiPanel.current?.scrollIntoView({ block: "center", behavior: "instant" });
    let active = true;
    createUpiQr()
      .then((dataUrl) => { if (active) setQrDataUrl(dataUrl); })
      .catch(() => { if (active) setQrDataUrl(""); });
    return () => { active = false; };
  }, [showUpiQr]);

  async function copyValue(label:string,value:string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setMessage("Copy is unavailable in this browser. You can select and copy the details manually.");
    }
  }

  async function submitTransactionReference(){
    if(!manualDonation)return;
    const reference=transactionReference.trim();
    if(reference.length<6){setMessage("Enter the UPI UTR or bank reference (at least 6 characters).");return}
    setLoading(true);setMessage("");
    try{
      const response=await fetch("/api/donations/manual/reference",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({donationId:manualDonation.donationId,paymentReference:reference})});
      const result=await response.json().catch(()=>null);
      if(!response.ok){setMessage(result?.error||"Unable to save the transaction reference.");return}
      setReferenceSaved(true);setMessage("Transaction reference saved. Payment still requires HEMT verification.");
    }catch{setMessage("Unable to save the transaction reference. Please try again.")}
    finally{setLoading(false)}
  }

  async function loadRazorpay(){
    if(window.Razorpay) return true;
    return new Promise<boolean>((resolve)=>{
      const script=document.createElement("script"); script.src="https://checkout.razorpay.com/v1/checkout.js"; script.onload=()=>resolve(true); script.onerror=()=>resolve(false); document.body.appendChild(script);
    });
  }

  async function submit(event:React.FormEvent){
    event.preventDefault();
    if(!consent){setMessage("Please confirm the donation terms before continuing.");return}
    if(!Number.isFinite(selectedAmount) || selectedAmount < 1){setMessage("Minimum donation amount is ₹1.");return}
    if (paymentMode === "BANK_TRANSFER" && name.trim().length < 2) {
      setMessage("Please enter your full name for a bank transfer.");
      return;
    }
    setLoading(true); setMessage(paymentMode==="RAZORPAY"?"Preparing your secure donation…":"Preparing payment instructions…");
    try{
      const manual=paymentMode!=="RAZORPAY";
      const donorDetails = skipDetails ? {} : {
        name: manual ? name.trim() || undefined : anonymous ? "Anonymous Donor" : name.trim() || "HEMT Donor",
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        pan: pan.trim() || undefined,
        dedication,
      };
      const response = await fetch(manual ? "/api/donations/manual" : "/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...donorDetails,
          amount: selectedAmount,
          causeId: causeId || undefined,
          ...(manual ? { paymentMode } : { anonymous }),
        }),
      });
      const result=await response.json().catch(()=>null);
      if(!response.ok){setMessage(result.error||"The donation service is temporarily unavailable.");setLoading(false);return}
      if(manual){setManualDonation({donationId:result.donationId,reference:result.reference,amount:result.amount,paymentMode:result.paymentMode});setPaymentComplete(false);setMessage("");setLoading(false);return}
      if(!await loadRazorpay()){setMessage("Unable to load secure checkout. Please try again.");setLoading(false);return}
      const checkout=new window.Razorpay({
        key:result.keyId,
        amount:result.amount,
        currency:result.currency,
        name:"HEMT",
        description:"Donation contribution",
        order_id:result.orderId,
        prefill:{name,email,contact:phone},
        handler:async (payment:Record<string,string>)=>{
          try {
            const verification=await fetch("/api/donations/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payment)});
            const result=await verification.json().catch(()=>null);
            if(!verification.ok) { router.push("/donate/success?status=pending"); return; }
            router.push(result?.captured ? "/donate/success" : "/donate/success?status=pending");
          } catch {
            router.push("/donate/success?status=pending");
          }
        },
        modal:{ondismiss:()=>setLoading(false)},
        theme:{color:"#17362c"},
      });
      checkout.open(); setLoading(false);
    }catch{setMessage("Unable to prepare the donation. Please try again.");setLoading(false)}
  }

  function choosePaymentMode(mode:PaymentMode){
    if (mode !== paymentMode) setDetailsOpen(mode !== "UPI_QR");
    setPaymentMode(mode);
    if(mode!=="RAZORPAY")setAnonymous(false);
    setMessage("");
  }

  const amountCards = [
    {value:500,label:"Helping hand"},
    {value:1000,label:"Most loved"},
    {value:2500,label:"Big heart"},
    {value:5000,label:"Champion"},
  ];

  return (
    <form className="donation-form" onSubmit={submit}>
      <div className="donation-form-head">
        <div><p className="donation-kicker">Give with love</p><h2>Two taps. Real change.</h2></div>
        <span className="secure-badge"><LockKeyhole size={14}/> Secure</span>
      </div>

      <section className="donation-step">
        <div className="step-heading"><span>1</span><strong>Choose a cause</strong><small>One or more</small></div>
        <div className="cause-chips">
          <button type="button" className={!causeId ? "selected" : ""} onClick={()=>setCauseId("")}><Globe2 size={14}/> All causes</button>
          {causes.map((cause)=>(
            <button type="button" className={causeId===cause.id ? "selected" : ""} onClick={()=>setCauseId(cause.id)} key={cause.id}><Heart size={14}/> {cause.title}</button>
          ))}
        </div>
      </section>

      <section className="donation-step">
        <div className="step-heading"><span>2</span><strong>Pick your gift</strong></div>
        <div className="gift-amounts">
          {amountCards.map((item)=>(
            <button type="button" className={!customAmount && amount===item.value ? "selected" : ""} onClick={()=>{setAmount(item.value);setCustomAmount("")}} key={item.value}>
              <b><Heart size={13} fill="currentColor"/> ₹{item.value.toLocaleString("en-IN")}</b>
              <small>{item.label}</small>
            </button>
          ))}
        </div>
        <label className="custom-amount"><span>Other amount ₹</span><input type="number" min="1" step="1" value={customAmount} onChange={e=>setCustomAmount(e.target.value)} placeholder="e.g. 3000" /></label>
      </section>

      <section className="donation-step payment-method-step">
        <div className="step-heading"><span>3</span><strong>Choose how to pay</strong></div>
        <div className="payment-methods" role="radiogroup" aria-label="Payment method">
          <button type="button" role="radio" aria-checked={paymentMode==="RAZORPAY"} className={paymentMode==="RAZORPAY"?"selected":""} onClick={()=>choosePaymentMode("RAZORPAY")}><CreditCard size={19}/><span><strong>Secure gateway</strong><small>Cards, UPI &amp; more</small></span></button>
          <button type="button" role="radio" aria-checked={paymentMode==="UPI_QR"} className={paymentMode==="UPI_QR"?"selected":""} onClick={()=>choosePaymentMode("UPI_QR")}><QrCode size={19}/><span><strong>Scan UPI QR</strong><small>Pay with any UPI app</small></span></button>
          <button type="button" role="radio" aria-checked={paymentMode==="BANK_TRANSFER"} className={paymentMode==="BANK_TRANSFER"?"selected":""} onClick={()=>choosePaymentMode("BANK_TRANSFER")}><Building2 size={19}/><span><strong>Bank transfer</strong><small>NEFT / IMPS / RTGS</small></span></button>
        </div>
        {razorpayTestMode&&paymentMode==="RAZORPAY"&&<p className="razorpay-test-note" role="note">Razorpay test mode: scanning its QR with a real UPI app may show “invalid QR.” To simulate a successful UPI payment, choose the UPI ID option in Checkout and enter <strong>success@razorpay</strong>. Test payments do not move real money; live keys are required to collect actual donations.</p>}
      </section>

      <details className="donor-details mb-3" open={detailsOpen} onToggle={e => setDetailsOpen(e.currentTarget.open)}>
        <summary>
          Donor details{paymentMode === "UPI_QR" && " (optional)"}
          {paymentMode === "BANK_TRANSFER" && <span>Name required for bank transfers</span>}
          {paymentMode === "RAZORPAY" && anonymous && <span>Optional for anonymous giving</span>}
        </summary>
        <fieldset className="donor-fields min-w-0" disabled={skipDetails}>
          <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" required={paymentMode==="BANK_TRANSFER"} /></label>
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Mobile number<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Optional" /></label>
          <label>PAN <span className="pan-field-note">Optional · needed only for eligible tax receipts</span><input value={pan} onChange={e=>setPan(e.target.value.toUpperCase().replace(/\s/g,""))} placeholder="ABCDE1234F" autoComplete="off" maxLength={10} pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]" title="Enter a valid 10-character PAN, or leave blank." /><span className="pan-privacy-note">If provided, PAN is encrypted before database storage and displayed only in masked form to HEMT admins.</span></label>
          <label>Dedication or message<textarea value={dedication} onChange={e=>setDedication(e.target.value)} placeholder="Optional dedication or message" /></label>
        </fieldset>
      </details>

      {paymentMode==="RAZORPAY"&&<label className="checkbox-label"><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)} /> Make this an anonymous donation</label>}

      <div className="tax-notice">
        <Landmark size={20}/>
        {paymentMode === "UPI_QR" ? (
          <div><strong>80G receipt</strong><p>You can skip donor details. For an 80G receipt, add your full name, email and PAN before continuing.</p></div>
        ) : (
          <div><strong>Tax benefit</strong><p>Donation benefits depend on valid HEMT approvals and applicable law. Keep the official receipt and verify eligibility with the latest certificate.</p></div>
        )}
      </div>

      <label className="checkbox-label consent-label">
        <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
        <span>I agree to the <Link href="/resources/donation-policy">Donation Policy</Link>, <Link href="/resources/refund-cancellation">Refund Policy</Link>, and <Link href="/resources/privacy-policy">Privacy Policy</Link>.</span>
      </label>

      <button className="button-main donation-submit" type="submit" disabled={loading||Boolean(manualDonation)}>
        <HeartHandshake size={18}/>{loading?"Preparing…":manualDonation?"Payment details ready":paymentMode==="RAZORPAY"?`Donate ₹${selectedAmount ? selectedAmount.toLocaleString("en-IN") : "0"}`:`Continue to ${paymentMode==="UPI_QR"?"UPI QR":"bank transfer"} · ₹${selectedAmount ? selectedAmount.toLocaleString("en-IN") : "0"}`}
      </button>

      {message&&<p className="form-message">{message}</p>}

      {manualDonation&&<section className="manual-payment-panel" aria-live="polite">
        <div className="manual-payment-heading"><span className="manual-payment-icon">{manualDonation.paymentMode==="UPI_QR"?<QrCode size={20}/>:<Building2 size={20}/>}</span><div><p>{paymentComplete?"Payment details saved":"Your payment instructions"}</p><h3>₹{manualDonation.amount.toLocaleString("en-IN")}</h3></div><span className="pending-badge">Pending verification</span></div>
        <p className="manual-payment-reference">Donation reference <strong>{manualDonation.reference}</strong><button type="button" className="copy-detail" onClick={()=>void copyValue("reference",manualDonation.reference)} aria-label="Copy donation reference">{copied==="reference"?<Check size={16}/>:<Copy size={16}/>}</button></p>
        {showUpiQr && (
          <div ref={upiPanel} className="upi-payment-details">
            {qrDataUrl ? (
              <Image className="upi-qr-image" src={qrDataUrl} width={520} height={520} unoptimized alt="Scan to pay Health and Educational Management Trust via UPI" />
            ) : (
              <div className="upi-qr-loading">
                {qrDataUrl === null ? "Preparing QR…" : "QR unavailable. Use the UPI app link or copy the UPI ID."}
              </div>
            )}
            <div className="upi-payee-details">
              <span>UPI ID</span>
              <strong>{UPI_ID}</strong>
              <button type="button" className="copy-detail" onClick={() => void copyValue("upi", UPI_ID)}>
                {copied === "upi" ? <Check size={16} /> : <><Copy size={15} /> Copy UPI ID</>}
              </button>
              <p>
                Scan the QR or open your UPI app. Enter <b>₹{manualDonation.amount.toLocaleString("en-IN")}</b> and
                confirm the recipient is Health and Educational Management Trust before paying.
              </p>
              <a className="upi-app-link" href={UPI_URI}><ExternalLink size={16} /> Open UPI app</a>
            </div>
          </div>
        )}
        {manualDonation.paymentMode==="BANK_TRANSFER"&&<div className="bank-payment-details"><p className="bank-details-title">Transfer to HEMT’s bank account</p>{BANK_DETAILS.map(([label,value])=><div className="bank-detail-row" key={label}><span>{label}</span><strong>{value}</strong>{(label==="Account number"||label==="IFSC")&&<button type="button" className="copy-detail" onClick={()=>void copyValue(label,value)} aria-label={`Copy ${label}`}>{copied===label?<Check size={16}/>:<Copy size={16}/>}</button>}</div>)}<p className="bank-reference-hint">Add <strong>{manualDonation.reference}</strong> as the transfer remarks / narration.</p></div>}
        <div className="manual-utr-form"><label htmlFor="donation-utr">UPI UTR / bank transaction reference <span>Optional but helps HEMT reconcile your payment</span></label><div><input id="donation-utr" value={transactionReference} onChange={(event)=>setTransactionReference(event.target.value)} placeholder="Enter transaction reference" minLength={6} maxLength={80} disabled={referenceSaved}/><button type="button" className="copy-detail" onClick={()=>void submitTransactionReference()} disabled={loading||referenceSaved}>{referenceSaved?<><Check size={15}/> Saved</>:loading?"Saving…":"Submit reference"}</button></div></div>
        <p className="payment-verification-note"><ShieldCheck size={16}/> Your donation is recorded as pending. HEMT will verify the credit against its bank statement before marking it paid or issuing a receipt. A screenshot or this confirmation does not itself verify payment.</p>
        {!paymentComplete?<button className="manual-payment-done" type="button" onClick={()=>setPaymentComplete(true)}>I have completed the transfer</button>:<p className="manual-payment-thanks" role="status">Thank you. Your payment is awaiting HEMT verification.</p>}
        <button type="button" className="start-another-donation" onClick={()=>{setManualDonation(null);if(paymentMode==="UPI_QR")setDetailsOpen(false);setPaymentComplete(false);setReferenceSaved(false);setTransactionReference("");setMessage("");}}>Start another donation</button>
      </section>}

      <div className="payment-trust"><ShieldCheck size={16}/><span>{paymentMode==="RAZORPAY"?"Secure payments by Razorpay. HEMT does not store card or banking details.":"Manual transfers remain pending until HEMT verifies receipt in its bank account."} PAN is encrypted before storage and is never shown in full.</span></div>
    </form>
  );
}
