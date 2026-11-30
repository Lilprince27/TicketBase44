import html2canvas from "html2canvas";

/** Paint decoded artwork directly, bypassing off-screen HTML image capture. */
export default async function paintEzyTicketArtwork(canvas, sheet, imageSrc) {
  const banner = sheet.querySelector("[data-ezy-artwork]");
  if (!banner || !imageSrc) throw new Error("The event image is required for the PDF.");
  const image = new Image();
  image.src = imageSrc;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error("The event image could not be decoded.");

  const sheetRect = sheet.getBoundingClientRect();
  const rect = banner.getBoundingClientRect();
  const scale = canvas.width / sheetRect.width;
  // Capture only the existing gradient and lettering, with no blue fallback.
  const overlay = await html2canvas(banner, {
    scale,
    backgroundColor: null,
    logging: false,
    onclone: (_document, clonedBanner) => {
      clonedBanner.style.background = "transparent";
      clonedBanner.querySelectorAll("[data-ezy-artwork-image]").forEach((node) => node.remove());
    },
  });

  const x = (rect.left - sheetRect.left) * scale;
  const y = (rect.top - sheetRect.top) * scale;
  const width = rect.width * scale;
  const height = rect.height * scale;
  const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * cover;
  const drawHeight = image.naturalHeight * cover;
  const context = canvas.getContext("2d");
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  context.drawImage(overlay, x, y, width, height);
  context.restore();
}