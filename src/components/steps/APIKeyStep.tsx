import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface APIKeyStepProps {
    onNext: () => void;
}

export function APIKeyStep({ onNext }: APIKeyStepProps) {
    const [key, setKey] = useState("");

    useEffect(() => {
        const stored = localStorage.getItem("gemini_api_key");
        if (stored) setKey(stored);
    }, []);

    const handleSave = () => {
        if (!key.trim()) return;
        localStorage.setItem("gemini_api_key", key);
        onNext();
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2 text-center">
                <h2 className="text-2xl font-bold tracking-tight">Enter your Gemini API Key</h2>
                <p className="text-slate-500">
                    We need your API key to power the AI features. It is stored locally in your browser and never sent to our servers.
                </p>
            </div>

            <div className="space-y-2">
                <label htmlFor="api-key" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">API Key</label>
                <Input
                    id="api-key"
                    type="password"
                    placeholder="AIzaSy..."
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                />
                <p className="text-xs text-slate-500">
                    Don't have one? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="underline hover:text-blue-500">Get it here</a>.
                </p>
            </div>

            <Button onClick={handleSave} className="w-full" disabled={!key.trim()}>
                Continue
            </Button>
        </div>
    );
}


