import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import paintEzyTicketArtwork from "@/lib/paintEzyTicketArtwork";

function fileName(ticket) {
  const event = (ticket?.event_name || "ticket").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  const serial = ticket?.serial_number ? `-${ticket.serial_number}` : "";
  return `Ticketek-ezyTicket-${event}${serial}.pdf`.slice(0, 120);
}

/**
 * Renders the off-screen ezyTicket sheet into a single-page A4 PDF.
 * Returns the PDF blob, its file name and an image of the page for previewing.
 */
export async function buildEzyTicketPdf(element, ticket, eventImage) {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: "#ffffff",
    logging: false,
    ignoreElements: (node) => node.hasAttribute("data-ezy-artwork-image"),
  });
  // Both the preview and saved PDF use this same, explicitly painted image.
  await paintEzyTicketArtwork(canvas, element, eventImage);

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

  return {
    blob: pdf.output("blob"),
    name: fileName(ticket),
    imageUrl: imgData,
  };
}

/**
 * Hands the PDF to the phone's share sheet (Save to Files / Save to phone),
 * falling back to a normal download where sharing isn't available.
 */
export async function savePdfToPhone(blob, name) {
  try {
    const file = new File([blob], name, { type: "application/pdf" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return "shared";
    }
  } catch (e) {
    if (e && e.name === "AbortError") return "cancelled";
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}