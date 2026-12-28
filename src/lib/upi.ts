// Preserve the trust's Razorpay QR exactly, including the merchant reference.
// The donor enters the amount in their UPI app. HEMT's donation reference stays separate.
export const UPI_URI = "upi://pay?ver=01&mode=19&pa=healthandeducat983904.rzp@icici&pn=HEALTHANDEDUCATIONALMANAGEMENTTRUST&tr=RZPUEeGcMti5iOvsdqrv2&cu=INR&mc=8398&qrMedium=04&tn=PaymenttoHEALTHANDEDUCATIONALMANAGEMENTTRUST";
export const UPI_ID = new URL(UPI_URI).searchParams.get("pa")!;

export async function createUpiQr() {
  const { default: QRCode } = await import("qrcode");
  return QRCode.toDataURL(UPI_URI, {
    scale: 8,
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: "#12372c", light: "#ffffff" },
  });
}
