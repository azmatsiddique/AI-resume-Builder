import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

// Ensure worker is configured if needed, but for server side use often not required or needs standard import
// For Node environment in Next.js:
import "pdfjs-dist/legacy/build/pdf.worker.mjs";

export async function POST(req: NextRequest) {
    try {
        const data = await req.formData();
        const file: File | null = data.get("file") as unknown as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        let text = "";

        if (file.type === "application/pdf") {
            // Use pdfjs-dist
            const loadingTask = getDocument({ data: new Uint8Array(buffer) });
            const pdf = await loadingTask.promise;
            const maxPages = pdf.numPages;
            const pageTextPromises = [];

            for (let pageNo = 1; pageNo <= maxPages; pageNo += 1) {
                pageTextPromises.push(
                    pdf.getPage(pageNo).then(async (page) => {
                        const tokenizedText = await page.getTextContent();
                        return tokenizedText.items.map((item: any) => item.str).join(" ");
                    })
                );
            }
            const pageTexts = await Promise.all(pageTextPromises);
            text = pageTexts.join("\n");

        } else if (
            file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            file.type === "application/msword"
        ) {
            const result = await mammoth.extractRawText({ buffer });
            text = result.value;
        } else {
            return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
        }

        // Basic cleaning
        text = text.replace(/\n\s*\n/g, "\n").trim();
        console.log("Parsed Text Length:", text.length);

        return NextResponse.json({ text });
    } catch (error) {
        console.error("Parse error:", error);
        return NextResponse.json({ error: "Failed to parse file" }, { status: 500 });
    }
}
