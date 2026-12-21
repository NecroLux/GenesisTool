import { PAGE } from "../config/appearance";

/** All rendered pages for an export group, in DOM order. */
export function findPages(group: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[data-export-page="${group}"]`));
}

/** Wait until fonts and every <img> inside the pages are ready — the usual cause of blank/wrong exports. */
async function waitForAssets(pages: HTMLElement[]): Promise<void> {
  await document.fonts?.ready;
  const imgs = pages.flatMap((p) => Array.from(p.querySelectorAll("img")));
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth > 0
        ? img.decode().catch(() => undefined)
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
    ),
  );
}

async function capture(pages: HTMLElement[], onProgress?: (done: number, total: number) => void): Promise<HTMLCanvasElement[]> {
  await waitForAssets(pages);
  const { domToCanvas } = await import("modern-screenshot");
  const canvases: HTMLCanvasElement[] = [];
  for (const [i, page] of pages.entries()) {
    canvases.push(await domToCanvas(page, { width: PAGE.width, height: PAGE.height, scale: 2 }));
    onProgress?.(i + 1, pages.length);
  }
  return canvases;
}

function toBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image"))), type, quality),
  );
}

function download(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoking immediately can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const safeName = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "").trim() || "export";

/** One page → a PNG; several → a ZIP of PNGs. */
export async function exportImages(pages: HTMLElement[], baseName: string, onProgress?: (d: number, t: number) => void) {
  if (!pages.length) throw new Error("Nothing to export");
  const canvases = await capture(pages, onProgress);
  const name = safeName(baseName);
  if (canvases.length === 1) return download(await toBlob(canvases[0]!), `${name}.png`);
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  for (const [i, c] of canvases.entries()) zip.file(`${name} - Page ${i + 1}.png`, await toBlob(c));
  download(await zip.generateAsync({ type: "blob" }), `${name}.zip`);
}

export async function exportPdf(pages: HTMLElement[], baseName: string, onProgress?: (d: number, t: number) => void) {
  if (!pages.length) throw new Error("Nothing to export");
  const canvases = await capture(pages, onProgress);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "px", format: [PAGE.width, PAGE.height], hotfixes: ["px_scaling"] });
  canvases.forEach((c, i) => {
    if (i > 0) pdf.addPage([PAGE.width, PAGE.height]);
    pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, PAGE.width, PAGE.height);
  });
  pdf.save(`${safeName(baseName)}.pdf`);
}

/** Clipboard with a fallback for non-secure contexts / older mobile browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
