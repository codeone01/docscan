type PdfTextItem = {
  str: string;
};

function hasTextString(item: unknown): item is PdfTextItem {
  return typeof item === "object" && item !== null && "str" in item && typeof (item as { str?: unknown }).str === "string";
}

export async function extractPdfText(file: File) {
  const pdfjs = await import("pdfjs-dist");

  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const document = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .reduce<string[]>((lines, item) => {
        if (hasTextString(item)) {
          const value = item.str.trim();
          if (value) {
            lines.push(value);
          }
        }
        return lines;
      }, [])
      .join(" ");

    if (pageText) {
      pages.push(pageText);
    }
  }

  return pages.join("\n\n").trim();
}
