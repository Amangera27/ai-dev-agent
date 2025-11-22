"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";

export default function Home() {
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const resultRef = useRef(null);

  const [task, setTask] = useState("Generate UI Component");
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const animationFrameRef = useRef();

  useEffect(() => {
    // GSAP animations
    gsap.from(containerRef.current, {
      opacity: 0,
      y: 40,
      duration: 1.1,
      ease: "power3.out",
    });

    gsap.from(cardRef.current, {
      opacity: 0,
      scale: 0.96,
      duration: 1,
      delay: 0.15,
      ease: "power3.out",
    });

    // Cleanup on unmount
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Animate & reveal result box when result changes
  useEffect(() => {
    if (!result) return;
    gsap.fromTo(
      resultRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }
    );
  }, [result]);

  const runAgent = async () => {
    setError("");
    setResult("");

    // Cancel any ongoing animation
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (!userInput.trim()) {
      setError("Please describe what you want.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, userInput }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Something went wrong");
      }

      const data = await res.json();
      const text = data.output || data.output_text || "";
      typeText(text);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  // Simple typing effect (character by character)
  const typeText = (fullText) => {
    setResult("");
    let i = 0;
    const speed = 12; // ms per char (adjust)

    function type() {
      if (i <= fullText.length) {
        setResult(fullText.slice(0, i));
        i++;
        animationFrameRef.current = requestAnimationFrame(() => setTimeout(type, speed));
      } else {
        setLoading(false);
      }
    }
    type();
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(result);
      // small GSAP feedback
      gsap.fromTo(
        resultRef.current,
        { scale: 1 },
        { scale: 0.99, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }
      );
    } catch {
      // ignore
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0f0f] via-[#141414] to-[#242424] p-6">
      <div ref={containerRef} className="w-full max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-8 tracking-tight">
          AI Dev Helper Agent
        </h1>

        <div
          ref={cardRef}
          className="backdrop-blur-xl bg-white/6 p-8 rounded-3xl border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
        >
          <label className="text-white text-lg mb-3 block">Select Task</label>

          <select
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="w-full p-3 rounded-lg bg-white/6 text-white border border-white/10 mb-5"
          >
            <option className="text-black">Generate UI Component</option>
            <option className="text-black">Fix My Code</option>
            <option className="text-black">Explain My Code</option>
            <option className="text-black">Optimize Code</option>
            <option className="text-black">Create GSAP Animation</option>
          </select>

          <label className="text-white text-lg mb-2 block">Describe (in Hinglish or English)</label>
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Example: Create a responsive hero section with a heading, subheading, CTA button and an image on the right..."
            className="w-full p-4 h-36 rounded-xl bg-white/5 text-white border border-white/10 placeholder-white/40 resize-none"
          />

          <div className="flex items-center gap-4 mt-5">
            <button
              onClick={runAgent}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-white to-white/70 text-black font-semibold active:scale-95 transition-all disabled:opacity-60"
            >
              {loading ? "Running..." : "Run Agent"}
            </button>

            <button
              onClick={() => {
                setUserInput("");
                setResult("");
                setError("");
              }}
              className="px-4 py-3 rounded-xl border border-white/10 text-white/90"
            >
              Clear
            </button>
          </div>

          {/* Result / Simple Box */}
          <div
            ref={resultRef}
            className="mt-6 p-5 rounded-xl bg-black/40 border border-white/8 min-h-[120px] text-white/90"
          >
            {error ? (
              <div className="text-red-400">{error}</div>
            ) : result ? (
              <div className="whitespace-pre-wrap break-words text-sm">{result}</div>
            ) : (
              <div className="text-white/50">Agent output will appear here.</div>
            )}
          </div>

          {/* Copy button shown only when result exists */}
          {result && (
            <div className="mt-3 flex justify-end">
              <button
                onClick={copyResult}
                className="px-4 py-2 rounded-md bg-white/6 border border-white/10 text-white/90"
              >
                Copy Result
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-white/40 mt-4">
          Pro tip: Ask specific UI details — sizes, colors, responsive breakpoints — for better output.
        </p>
      </div>
    </main>
  );
}
