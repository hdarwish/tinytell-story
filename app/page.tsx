"use client";

import { useState } from "react";

type Language = "en" | "ar" | "fr" | "es";

const LANGUAGES = [
  { code: "en" as Language, label: "English", premium: false },
  { code: "ar" as Language, label: "العربية (Arabic)", premium: true },
  { code: "fr" as Language, label: "Français", premium: true },
  { code: "es" as Language, label: "Español", premium: true },
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  // Check premium status from URL query param or localStorage (for demo/testing)
  // In production, this would be replaced with actual auth session check
  const [isPremium] = useState(() => {
    if (typeof window === "undefined") return false;

    const params = new URLSearchParams(window.location.search);
    const premiumParam = params.get("premium");

    // Handle URL param and persist to localStorage
    if (premiumParam === "true") {
      localStorage.setItem("demo_premium", "true");
      return true;
    } else if (premiumParam === "false") {
      localStorage.removeItem("demo_premium");
      return false;
    }

    // Fall back to localStorage if no URL param
    const stored = localStorage.getItem("demo_premium");
    return stored === "true";
  });

  const generateStory = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    const selectedLang = LANGUAGES.find((l) => l.code === language);
    if (selectedLang?.premium && !isPremium) {
      setError("Premium subscription required for non-English stories");
      return;
    }

    setLoading(true);
    setError("");
    setStory("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-premium-user": String(isPremium),
        },
        body: JSON.stringify({ prompt, language }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate story");
      }

      const data = await response.json();
      setStory(data.story);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <main className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          TinyTell Stories
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Generate creative stories for children
        </p>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          <div>
            <label
              htmlFor="language"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2"
            >
              Story Language
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} {lang.premium && !isPremium ? "🔒 Premium" : ""}
                </option>
              ))}
            </select>
            {LANGUAGES.find((l) => l.code === language)?.premium && !isPremium && (
              <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                ⭐ Premium subscription required for this language
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prompt"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2"
            >
              Story Prompt
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., A brave little mouse goes on an adventure..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
              rows={4}
            />
          </div>

          <button
            onClick={generateStory}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {loading ? "Generating..." : "Generate Story"}
          </button>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {story && (
            <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                Your Story
              </h2>
              <p className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                {story}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
