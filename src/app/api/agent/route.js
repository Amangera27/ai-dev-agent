import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const { task, userInput } = await req.json();

        const prompt = `
You are a powerful AI Dev Helper Agent.
Your tasks:
- Generate UI Components in React/Next.js using Tailwind
- Fix JavaScript/React code
- Explain code in Hinglish
- Optimize code
- Create GSAP animations

Now perform:
Task: ${task}
User Input: ${userInput}
`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000", // required
                "X-Title": "Aman's AI Dev Agent"
            },
            body: JSON.stringify({
                model: "openai/gpt-4o-mini",
                messages: [
                    { role: "user", content: prompt }
                ]
            })
        });

        const data = await response.json();

        return NextResponse.json({
            output: data.choices?.[0]?.message?.content || "No output",
        });

    } catch (error) {
        console.error("Agent Error:", error);
        return NextResponse.json(
            { error: "Something went wrong in the agent." },
            { status: 500 }
        );
    }
}
