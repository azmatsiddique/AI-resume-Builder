import { useState } from "react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

export interface JobDetails {
    jobDescription: string;
    yearsOfExperience: string;
}

interface DetailsStepProps {
    onNext: (details: JobDetails) => void;
    onBack: () => void;
}

export function DetailsStep({ onNext, onBack }: DetailsStepProps) {
    const [details, setDetails] = useState<JobDetails>({
        jobDescription: "",
        yearsOfExperience: "",
    });

    const handleChange = (field: keyof JobDetails, value: string) => {
        setDetails((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">Target Role Details</h2>
                <p className="text-slate-500">Tell us about the job you are applying for.</p>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input
                        id="experience"
                        placeholder="e.g. 5"
                        value={details.yearsOfExperience}
                        onChange={(e) => handleChange("yearsOfExperience", e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="jd">Job Description</Label>
                    <Textarea
                        id="jd"
                        placeholder="Paste the job description here..."
                        className="min-h-[200px]"
                        value={details.jobDescription}
                        onChange={(e) => handleChange("jobDescription", e.target.value)}
                    />
                    <p className="text-xs text-slate-500">
                        We will use this to tailor your resume keywords and summary.
                    </p>
                </div>
            </div>

            <div className="flex gap-3">
                <Button variant="outline" onClick={onBack} className="w-full">
                    Back
                </Button>
                <Button
                    onClick={() => onNext(details)}
                    className="w-full"
                    disabled={!details.yearsOfExperience || !details.jobDescription}
                >
                    Generate Resume
                </Button>
            </div>
        </div>
    );
}
