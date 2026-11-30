import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

function fileName(ticket) {
  const event = (ticket?.event_name || "ticket").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  const serial = ticket?.serial_number ? `-${ticket.serial_number}` : "";
  return `Ticketek-ezyTicket-${event}${serial}.pdf`.slice(0, 120);
}

/**
 * Renders the off-screen ezyTicket sheet into a single-page A4 PDF, then
 * hands it to the phone's share sheet (so it can be saved to the device)
 * or downloads it where sharing isn't available.
 */
export async function downloadEzyTicketPdf(element, ticket) {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.95);
  const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  let w = pageW;
  let h = (canvas.height / canvas.width) * pageW;
  if (h > pageH) {
    const scale = pageH / h;
    h = pageH;
    w = w * scale;
  }

  pdf.addImage(imgData, "JPEG", (pageW - w) / 2, 0, w, h);

  const name = fileName(ticket);

  try {
    const blob = pdf.output("blob");
    const file = new File([blob], name, { type: "application/pdf" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }

  pdf.save(name);
}