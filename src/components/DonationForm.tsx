"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createUpiQr, UPI_ID, UPI_URI } from "@/lib/upi";
import { ArrowRight, Building2, Check, ChevronDown, Copy, CreditCard, ExternalLink, QrCode, ShieldCheck } from "lucide-react";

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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [consent,setConsent] = useState(false);
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [causeId,setCauseId] = useState(initialCauseId);
  const [pan,setPan] = useState("");
  const [paymentMode,setPaymentMode] = useState<PaymentMode>("UPI_QR");
  const [manualDonation,setManualDonation] = useState<ManualDonation|null>(null);
  const instructions = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const returningToForm = useRef(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [paymentComplete,setPaymentComplete] = useState(false);
  const [copied,setCopied] = useState("");
  const [transactionReference,setTransactionReference] = useState("");
  const [referenceSaved,setReferenceSaved] = useState(false);

  const selectedAmount = customAmount ? Number(customAmount) : amount;

  const skipDetails = paymentMode === "UPI_QR" && !detailsOpen;
  const showUpiQr = manualDonation?.paymentMode === "UPI_QR";

  useEffect(() => {
    if (!manualDonation) {
      if (returningToForm.current) {
        returningToForm.current = false;
        form.current?.focus({preventScroll:true});
        window.scrollTo({top:0, behavior:"instant"});
      }
      return;
    }
    instructions.current?.focus({preventScroll:true});
    instructions.current?.scrollIntoView({block:"start", behavior:"instant"});
    if (manualDonation.paymentMode !== "UPI_QR") return;
    let active = true;
    createUpiQr()
      .then((dataUrl) => { if (active) setQrDataUrl(dataUrl); })
      .catch(() => { if (active) setQrDataUrl(""); });
    return () => { active = false; };
  }, [manualDonation]);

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
        theme:{color:"#025383"},
      });
      checkout.open(); setLoading(false);
    }catch{setMessage("Unable to prepare the donation. Please try again.");setLoading(false)}
  }

  function choosePaymentMode(mode:PaymentMode){
    if (mode === "UPI_QR") setDetailsOpen(false);
    setPaymentMode(mode);
    if(mode!=="RAZORPAY")setAnonymous(false);
    setMessage("");
  }

  function startAnotherDonation() {
    returningToForm.current = true;
    setManualDonation(null);
    setConsent(false);
    setQrDataUrl(null);
    if (paymentMode === "UPI_QR") setDetailsOpen(false);
    setPaymentComplete(false);
    setReferenceSaved(false);
    setTransactionReference("");
    setMessage("");
  }

  const modes = [
    {id:"UPI_QR", label:"UPI QR", hint:"Scan or open your UPI app", Icon:QrCode},
    {id:"BANK_TRANSFER", label:"Bank transfer", hint:"NEFT, IMPS or RTGS", Icon:Building2},
    {id:"RAZORPAY", label:"Razorpay", hint:"Cards, UPI or net banking", Icon:CreditCard},
  ] as const;
  const amountLabel = "₹" + (selectedAmount || 0).toLocaleString("en-IN");
  const submitLabel = paymentMode === "UPI_QR" ? "Show UPI QR" :
    paymentMode === "BANK_TRANSFER" ? "Show bank details" : "Pay with Razorpay";

  if (manualDonation) return (
    <section className="manual-payment-panel" ref={instructions} tabIndex={-1} aria-label="Payment instructions">
        <div className="manual-payment-heading">
          <span className="manual-payment-icon">{showUpiQr ? <QrCode size={20}/> : <Building2 size={20}/>}</span>
          <div><p>Donation amount</p><h2>₹{manualDonation.amount.toLocaleString("en-IN")}</h2></div>
          <span className="pending-badge">Pending verification</span>
        </div>
        <p className="manual-payment-reference">Donation reference <strong>{manualDonation.reference}</strong><button type="button" className="copy-detail" onClick={()=>void copyValue("reference",manualDonation.reference)} aria-label="Copy donation reference">{copied==="reference"?<Check size={16}/>:<Copy size={16}/>}</button></p>
        {showUpiQr && (
          <div className="upi-payment-details">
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
        {message && <p className="donation-message" role="status">{message}</p>}
        <p className="payment-verification-note"><ShieldCheck size={16}/> HEMT will check the transfer against its bank statement before confirming payment or issuing a receipt.</p>
        {!paymentComplete?<button className="manual-payment-done" type="button" onClick={()=>setPaymentComplete(true)}>I have completed the transfer</button>:<p className="manual-payment-thanks" role="status">Thank you. Your payment is awaiting HEMT verification.</p>}
        <button type="button" className="start-another-donation" onClick={startAnotherDonation}>Start another donation</button>
      </section>
  );

  return (
    <form className="donation-form" ref={form} tabIndex={-1} aria-label="Donation options" onSubmit={submit}>
      <fieldset className="donation-methods">
        <legend>Payment method</legend>
        <div className="payment-methods">
          {modes.map(({id,label,hint,Icon}) => (
            <label key={id}>
              <input type="radio" name="method" value={id} checked={paymentMode === id}
                onChange={() => choosePaymentMode(id)} />
              <Icon size={22} aria-hidden/>
              <span><strong>{label}</strong><small>{hint}</small></span>
              {paymentMode === id && <Check size={17} aria-hidden/>}
            </label>
          ))}
        </div>
        {paymentMode === "RAZORPAY" && razorpayTestMode &&
          <p className="razorpay-test-note" role="note">Razorpay test mode. Use <strong>success@razorpay</strong> in Checkout to simulate a payment. Test payments do not transfer money.</p>}
      </fieldset>

      <div className="donation-choices">
        <fieldset>
          <legend>Donation amount</legend>
          <div className="gift-amounts">
            {[500,1000,2500,5000].map(value => (
              <button type="button" key={value} aria-pressed={!customAmount && amount === value}
                onClick={() => {setAmount(value); setCustomAmount("")}}>₹{value.toLocaleString("en-IN")}</button>
            ))}
          </div>
          <label className="custom-amount">
            <span>₹</span>
            <input aria-label="Other amount in rupees" type="number" inputMode="numeric" min="1" max="10000000" step="1"
              value={customAmount} onChange={e => setCustomAmount(e.target.value)} placeholder="Other amount"/>
          </label>
        </fieldset>

        <label className="donation-cause">Cause
          <select value={causeId} onChange={e=>setCauseId(e.target.value)}>
            <option value="">All causes</option>
            {causes.map(cause => <option key={cause.id} value={cause.id}>{cause.title}</option>)}
          </select>
        </label>
        {paymentMode === "BANK_TRANSFER" && <label className="bank-name">Full name (required)
          <input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" required minLength={2} maxLength={100}/>
        </label>}

        <details className="donor-details" open={detailsOpen} onToggle={e => setDetailsOpen(e.currentTarget.open)}>
          <summary><span>Donor details &amp; 80G <small>(optional)</small></span><ChevronDown size={17} aria-hidden/></summary>
          <p className="receipt-hint">For an eligible 80G receipt, include your name, email and PAN.</p>
          <fieldset className="donor-fields" disabled={skipDetails}>
            {paymentMode !== "BANK_TRANSFER" && <label>Full name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" maxLength={100}/></label>}
            <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
            <label>Mobile number<input type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} maxLength={30}/></label>
            <label>PAN for eligible receipts<input value={pan} onChange={e=>setPan(e.target.value.toUpperCase().replace(/\s/g,""))}
              placeholder="ABCDE1234F" autoComplete="off" maxLength={10} pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]" title="Enter a valid 10-character PAN, or leave blank." /></label>
            <label>Dedication or message<textarea value={dedication} onChange={e=>setDedication(e.target.value)} maxLength={500} rows={2}/></label>
          </fieldset>
        </details>
        {paymentMode === "RAZORPAY" && <label className="donation-check">
          <input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)}/> Donate anonymously
        </label>}
        <label className="donation-check">
          <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
          <span>I agree to the <Link href="/resources/donation-policy">Donation Policy</Link>, <Link href="/resources/refund-cancellation">Refund Policy</Link> and <Link href="/resources/privacy-policy">Privacy Policy</Link>.</span>
        </label>
        <button className="donation-submit" type="submit" disabled={loading}>
          {loading ? "Preparing…" : submitLabel + " · " + amountLabel} <ArrowRight size={19} aria-hidden/>
        </button>
        {message && <p className="donation-message" role="status">{message}</p>}
      </div>
    </form>
  );
}
