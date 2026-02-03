import { useState, useRef } from "react";
import { Button } from "../ui/button";
import { UploadCloud, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadStepProps {
    onNext: (file: File) => void;
    onBack: () => void;
}

export function UploadStep({ onNext, onBack }: UploadStepProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (file: File) => {
        // Basic validation
        const validTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"];
        if (validTypes.includes(file.type)) {
            setFile(file);
        } else {
            alert("Please upload a PDF or DOCX file.");
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">Upload your Resume</h2>
                <p className="text-slate-500">We'll extract your skills and experience to tailor them.</p>
            </div>

            <div
                className={cn(
                    "border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-colors cursor-pointer",
                    isDragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300",
                    file ? "bg-slate-50 border-slate-300" : ""
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={inputRef}
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                />

                {file ? (
                    <div className="flex flex-col items-center space-y-2">
                        <div className="p-3 bg-white rounded-full shadow-sm">
                            <FileText className="w-8 h-8 text-blue-600" />
                        </div>
                        <p className="font-medium text-slate-900">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                            Remove
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center space-y-2">
                        <div className="p-3 bg-slate-100 rounded-full">
                            <UploadCloud className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="font-medium text-slate-900">Click to upload or drag and drop</p>
                        <p className="text-xs text-slate-500">PDF, DOC, DOCX up to 5MB</p>
                    </div>
                )}
            </div>

            <div className="flex gap-3">
                <Button variant="outline" onClick={onBack} className="w-full">
                    Back
                </Button>
                <Button onClick={() => file && onNext(file)} className="w-full" disabled={!file}>
                    Continue
                </Button>
            </div>
        </div>
    );
}
