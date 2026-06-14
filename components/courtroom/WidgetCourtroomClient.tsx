"use client";

import { useEffect, useState } from "react";
import { CourtroomExperience } from "@/components/courtroom/CourtroomExperience";
import { sampleCase } from "@/lib/sample-data";
import type { CourtCase } from "@/lib/types";

declare global {
  interface Window {
    openai?: {
      toolOutput?: { courtCase?: CourtCase };
      toolResponseMetadata?: Record<string, unknown>;
      requestDisplayMode?: (input: { mode: "inline" | "pip" | "fullscreen" }) => Promise<void>;
    };
  }
}

export function WidgetCourtroomClient() {
  const [courtCase, setCourtCase] = useState<CourtCase>(sampleCase);

  useEffect(() => {
    const fromOpenAI = window.openai?.toolOutput?.courtCase;
    if (fromOpenAI) setCourtCase(fromOpenAI);

    const handleGlobals = (event: Event) => {
      const custom = event as CustomEvent<{ globals?: { toolOutput?: { courtCase?: CourtCase } } }>;
      const nextCase = custom.detail?.globals?.toolOutput?.courtCase;
      if (nextCase) setCourtCase(nextCase);
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type !== "wallet-court:update") return;
      const nextCase = event.data?.toolOutput?.courtCase as CourtCase | undefined;
      if (nextCase) setCourtCase(nextCase);
    };

    window.addEventListener("openai:set_globals", handleGlobals);
    window.addEventListener("message", handleMessage);
    void window.openai?.requestDisplayMode?.({ mode: "fullscreen" });

    return () => {
      window.removeEventListener("openai:set_globals", handleGlobals);
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return <CourtroomExperience courtCase={courtCase} embedded />;
}
