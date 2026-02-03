"use client";

import { useState } from "react";
import { APIKeyStep } from "./steps/APIKeyStep";
import { UploadStep } from "./steps/UploadStep";
import { DetailsStep, type JobDetails } from "./steps/DetailsStep";
import { PreviewStep } from "./steps/PreviewStep";

import { type ResumeData } from "@/lib/latex";

type Step = "api-key" | "upload" | "details" | "preview" | "processing";

export function Wizard() {
    const [step, setStep] = useState<Step>("api-key");
    const [formData, setFormData] = useState<{
        file?: File;
        jobDetails?: JobDetails;
        analysis?: ResumeData; // To be typed properly
    }>({});

    const handleAPIKeySubmit = () => {
        setStep("upload");
    };

    const handleFileUpload = (file: File) => {
        setFormData((prev) => ({ ...prev, file }));
        setStep("details");
    };

    const handleDetailsSubmit = (jobDetails: JobDetails) => {
        setFormData((prev) => ({ ...prev, jobDetails }));
        setStep("processing");
        // Trigger processing here
        startProcessing(formData.file!, jobDetails);
    };

    const startProcessing = async (file: File, jobDetails: JobDetails) => {
        try {
            // 1. Parse Resume
            const formData = new FormData();
            formData.append("file", file);

            const parseRes = await fetch("/api/parse", {
                method: "POST",
                body: formData,
            });

            if (!parseRes.ok) throw new Error("Failed to parse resume");
            const { text } = await parseRes.json();

            // 2. Analyze with Gemini
            const apiKey = localStorage.getItem("gemini_api_key");
            if (!apiKey) throw new Error("API Key missing");

            const analyzeRes = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    resumeText: text,
                    jobDescription: jobDetails.jobDescription,
                    apiKey,
                }),
            });

            if (!analyzeRes.ok) throw new Error("Failed to analyze resume");
            const { analysis } = await analyzeRes.json();

            setFormData(prev => ({ ...prev, analysis }));
            setStep("preview");

        } catch (error) {
            console.error(error);
            alert("Something went wrong. Please check the console or try again.");
            setStep("details"); // Go back
        }
    };

    const handleBack = () => {
        if (step === "upload") setStep("api-key");
        if (step === "details") setStep("upload");
        if (step === "preview") setStep("details");
    };

    return (
        <div className="w-full max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-xl border border-slate-100 my-10">
            {step === "api-key" && <APIKeyStep onNext={handleAPIKeySubmit} />}
            {step === "upload" && <UploadStep onNext={handleFileUpload} onBack={handleBack} />}
            {step === "details" && <DetailsStep onNext={handleDetailsSubmit} onBack={handleBack} />}

            {step === "processing" && (
                <div className="text-center py-20 space-y-4 animate-in fade-in">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <h3 className="text-xl font-medium">Analyzing your resume...</h3>
                    <p className="text-slate-500">Our AI is finding the best keywords for you.</p>
                </div>
            )}

            {step === "preview" && formData.analysis && (
                <PreviewStep data={formData.analysis} onBack={handleBack} />
            )}
        </div>
    );
}
