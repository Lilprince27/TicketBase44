import { buildTicketUrl } from "@/lib/ticketUtils";

/**
 * Fetch an image and return it as a data URL so the PDF canvas never taints
 * and the picture is guaranteed to be painted.
 */
export async function toDataUrl(url) {
  if (!url) return "";
  if (url.startsWith("data:")) return url;
  try {
    const res = await fetch(url, { mode: "cors", cache: "force-cache" });
    if (!res.ok) return "";
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return "";
  }
}

/**
 * Scannable QR code for the ticket — same payload the wallet pass uses,
 * so scanning the PDF opens the same ticket.
 */
export function buildQrUrl(serial) {
  const data = buildTicketUrl(serial);
  return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=0&data=${encodeURIComponent(data)}`;
}

export async function loadEzyTicketAssets(ticket) {
  const [image, qr] = await Promise.all([
    toDataUrl(ticket?.event_image),
    toDataUrl(buildQrUrl(ticket?.serial_number)),
  ]);
  return { image, qr };
}