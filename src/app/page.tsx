import { Wizard } from "@/components/Wizard";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24 bg-gradient-to-b from-slate-50 to-slate-100">
            <div className="z-10 text-center max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex-col lg:items-center">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                    AI Resume Builder
                </h1>
                <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
                    Tailor your resume to any job description in seconds using the power of Gemini AI.
                </p>

                <Wizard />
            </div>

            <div className="mt-20 text-center text-slate-400 text-sm">
                <p>Built with Next.js, Gemini, and Tailwind CSS.</p>
                <p>Resume Template by Abdallah Meddah.</p>
            </div>
        </main>
    );
}
