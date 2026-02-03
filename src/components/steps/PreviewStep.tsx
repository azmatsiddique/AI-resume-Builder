import { Button } from "../ui/button";
import { Download, FileText } from "lucide-react";
import { type ResumeData, generateLatexSource } from "@/lib/latex";
import JSZip from "jszip";

interface PreviewStepProps {
    data: ResumeData;
    onBack: () => void;
}

export function PreviewStep({ data, onBack }: PreviewStepProps) {

    const handleDownloadTex = async () => {
        try {
            const zip = new JSZip();
            const texContent = generateLatexSource(data);
            zip.file("resume.tex", texContent);

            try {
                const clsRes = await fetch("/altacv.cls");
                if (clsRes.ok) {
                    const clsContent = await clsRes.text();
                    zip.file("altacv.cls", clsContent);
                }
            } catch (e) {
                console.warn("Could not fetch altacv.cls", e);
            }

            const blob = await zip.generateAsync({ type: "blob" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "resume_bundle.zip";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (e) {
            console.error("Failed to generate zip", e);
            alert("Failed to generate download. See console.");
        }
    };

    const handleDownloadPDF = () => {
        window.print();
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left w-full max-w-4xl mx-auto">
            <div className="text-center space-y-2 no-print">
                <h2 className="text-2xl font-bold">Your Tailored Resume</h2>
                <p className="text-slate-500">Review the generated content below. Click Print/PDF to save.</p>
            </div>

            {/* Resume Container - Visual imitation of the LaTeX template */}
            <div className="resume-preview bg-white p-8 md:p-10 rounded-xl shadow-sm border border-slate-200 text-slate-900 mx-auto print:font-sans">

                {/* Header */}
                <header className="border-b-2 border-slate-800 pb-6 mb-8">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div>
                            <h1 className="text-5xl font-extrabold uppercase tracking-tight text-slate-900 leading-tight">
                                {data.personalInfo.name || "Your Name"}
                            </h1>
                            <p className="text-2xl text-indigo-700 font-medium mt-2">
                                {data.experience[0]?.role || " Professional Role"}
                            </p>
                        </div>

                        <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-600 font-medium">
                            {data.personalInfo.email && (
                                <a href={`mailto:${data.personalInfo.email}`} className="flex items-center gap-1 hover:text-indigo-600">
                                    <span className="text-indigo-600">@</span> {data.personalInfo.email}
                                </a>
                            )}
                            {data.personalInfo.phone && (
                                <span className="flex items-center gap-1">
                                    <span className="text-indigo-600">☎</span> {data.personalInfo.phone}
                                </span>
                            )}
                            {data.personalInfo.links && data.personalInfo.links.map((link, i) => (
                                <a key={i} href={`https://${link.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-indigo-600">
                                    <span className="text-indigo-600">🔗</span> {link.replace(/^https?:\/\//, '')}
                                </a>
                            ))}
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column (Main Content) */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Summary */}
                        <section>
                            <h3 className="font-bold text-xl uppercase tracking-wider text-slate-800 border-b border-slate-300 mb-3 flex items-center gap-2">
                                <span className="text-indigo-600">●</span> Profile
                            </h3>
                            <p className="text-sm leading-relaxed text-slate-700 text-justify">
                                {data.summary}
                            </p>
                        </section>

                        {/* Experience */}
                        <section>
                            <h3 className="font-bold text-xl uppercase tracking-wider text-slate-800 border-b border-slate-300 mb-4 flex items-center gap-2">
                                <span className="text-indigo-600">●</span> Experience
                            </h3>
                            <div className="space-y-5">
                                {data.experience.map((exp, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between items-baseline mb-1">
                                            <h4 className="font-bold text-base text-slate-800">{exp.role}</h4>
                                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">{exp.duration}</span>
                                        </div>
                                        <div className="text-sm font-semibold text-indigo-700 mb-2">{exp.company}</div>
                                        <ul className="list-disc list-outside ml-4 text-sm text-slate-700 space-y-1">
                                            {exp.bullets.map((b, j) => <li key={j} className="pl-1 marker:text-slate-400">{b}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Projects */}
                        {data.projects && data.projects.length > 0 && (
                            <section>
                                <h3 className="font-bold text-xl uppercase tracking-wider text-slate-800 border-b border-slate-300 mb-4 flex items-center gap-2">
                                    <span className="text-indigo-600">●</span> Projects
                                </h3>
                                <div className="space-y-4">
                                    {data.projects.map((proj, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between items-baseline">
                                                <h4 className="font-bold text-base text-slate-800">{proj.name}</h4>
                                                <div className="flex gap-1">
                                                    {proj.techStack?.map((t, k) => <span key={k} className="text-[10px] bg-slate-100 px-1 py-0.5 rounded text-slate-500">{t}</span>)}
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-700 mt-1">{proj.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right Column (Sidebar) */}
                    <div className="space-y-6">
                        {/* Skills */}
                        <section>
                            <h3 className="font-bold text-lg uppercase tracking-wider text-slate-800 border-b border-slate-300 mb-3 flex items-center gap-2">
                                <span className="text-slate-400">■</span> Skills
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {data.skills.map((skill, i) => (
                                    <span key={i} className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium border border-slate-200">{skill}</span>
                                ))}
                            </div>
                        </section>

                        {/* Education */}
                        {data.education && (
                            <section>
                                <h3 className="font-bold text-lg uppercase tracking-wider text-slate-800 border-b border-slate-300 mb-3 flex items-center gap-2">
                                    <span className="text-slate-400">■</span> Education
                                </h3>
                                <div className="space-y-3">
                                    {data.education.map((edu, i) => (
                                        <div key={i}>
                                            <h4 className="font-bold text-sm text-slate-800">{edu.degree}</h4>
                                            <div className="text-xs text-indigo-700 font-medium">{edu.institution}</div>
                                            <div className="text-xs text-slate-500">{edu.year}</div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex gap-3 no-print">
                <Button variant="outline" onClick={onBack} className="w-full">
                    Back
                </Button>
                <div className="flex gap-2 w-full">
                    <Button onClick={handleDownloadTex} className="flex-1 gap-2" variant="secondary">
                        <FileText size={16} /> Download .tex
                    </Button>
                    <Button onClick={handleDownloadPDF} className="flex-1 gap-2 shadow-lg hover:shadow-xl transition-all">
                        <Download size={16} /> Print / Save PDF
                    </Button>
                </div>
            </div>
        </div>
    );
}
