import { buildTicketUrl } from "@/lib/ticketUtils";

/** Fetch fresh image bytes, rather than reusing a display-only browser cache entry. */
export async function toDataUrl(url) {
  if (!url) throw new Error("This ticket does not include its event image.");
  if (url.startsWith("data:")) return url;
  const source = new URL(url, window.location.href);
  // Public Ticketek artwork may already be cached from a normal <img> request.
  // A separate URL keeps that display-only response out of the PDF export.
  if (source.hostname.endsWith(".cloudfront.net") && !source.search) {
    source.searchParams.set("ezyticket", String(Date.now()));
  }
  const response = await fetch(source.href, { mode: "cors", cache: "no-store" });
  if (!response.ok) throw new Error("The ticket image could not be loaded. Please try again.");
  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) throw new Error("The ticket image could not be read. Please try again.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The ticket image could not be read. Please try again."));
    reader.readAsDataURL(blob);
  });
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