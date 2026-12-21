"use client";

import { LanguageChoice } from "@/types";
import { cn } from "@/lib/utils";

interface LanguageSelectorProps {
  value: LanguageChoice;
  onChange: (lang: LanguageChoice) => void;
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  const options: { id: LanguageChoice; title: string; subtitle: string }[] = [
    {
      id: "english",
      title: "English",
      subtitle: "Local OpenAI Whisper",
    },
    {
      id: "hinglish",
      title: "Hinglish",
      subtitle: "Sarvam AI Saaras v2",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "rounded-xl border px-3.5 py-2.5 text-left transition",
              active
                ? "border-accent bg-accent/10 text-white"
                : "border-borderSubtle bg-background/60 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
            )}
          >
            <div className="text-sm font-medium">{opt.title}</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">{opt.subtitle}</div>
          </button>
        );
      })}
    </div>
  );
}
