import "server-only";

export async function notifyOwner(id: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Enquiry saved, missing Resend configuration", id);
    return;
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          "Idempotency-Key": "enquiry-" + id,
        },
        body: JSON.stringify({
          from: process.env.ENQUIRY_FROM || "FableSEO <alerts@notify.fableseo.com>",
          to: ["hi@fableseo.com"],
          subject: "New website enquiry | FableSEO",
          text: "A visitor submitted the contact form. Open your private inbox to read and reply.\n\nhttps://www.fableseo.com/admin?tab=enquiry\n\nReference " + id,
        }),
        signal: AbortSignal.timeout(4500),
      });
      if (response.ok) return;
      if (response.status < 500 && response.status !== 429) break;
    } catch {}
    if (!attempt) await new Promise(resolve => setTimeout(resolve, 600));
  }
  console.error("Enquiry saved, notification failed", id);
}
