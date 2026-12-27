import "server-only";
import sharp from "sharp";
import { PDFiumLibrary } from "@hyzyla/pdfium/inline";

export async function certificatePreview(file: Blob) {
  const library = await PDFiumLibrary.init({ disableBase64Warning: true });
  try {
    const document = await library.loadDocument(new Uint8Array(await file.arrayBuffer()));
    try {
      const page = document.getPage(0);
      const { originalWidth, originalHeight } = page.getOriginalSize();
      const longest = Math.max(originalWidth, originalHeight);
      if (!Number.isFinite(longest) || Math.min(originalWidth, originalHeight) <= 0) {
        throw new Error("Invalid PDF dimensions");
      }
      const { data, width, height } = await page.render({
        scale: 1600 / longest,
        render: "bitmap",
        colorSpace: "RGBA",
      });
      return await sharp(data, { raw: { width, height, channels: 4 } })
        .flatten({ background: "white" })
        .webp({ quality: 90 })
        .toBuffer();
    } finally {
      document.destroy();
    }
  } finally {
    library.destroy();
  }
}
