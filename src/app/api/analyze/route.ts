import { NextRequest, NextResponse } from "next/server";
import { analyzeResume } from "@/lib/gemini";

export async function POST(req: NextRequest) {
    try {
        const { resumeText, jobDescription, apiKey } = await req.json();

        if (!resumeText || !jobDescription || !apiKey) {
            console.error("Missing fields:", { hasText: !!resumeText, hasJD: !!jobDescription, hasKey: !!apiKey });
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        console.log("Calling Gemini...");
        const analysis = await analyzeResume(resumeText, jobDescription, apiKey);
        console.log("Gemini Response Recieved");

        return NextResponse.json({ analysis });
    } catch (error) {
        console.error("Analysis error:", error);
        return NextResponse.json({ error: "Failed to analyze resume" }, { status: 500 });
    }
}
