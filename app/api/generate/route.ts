import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Invalid prompt" },
        { status: 400 }
      );
    }

    const story = generateMockStory(prompt);

    return NextResponse.json({ story });
  } catch (error) {
    console.error("Story generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate story" },
      { status: 500 }
    );
  }
}

function generateMockStory(prompt: string): string {
  const templates = [
    `Once upon a time, ${prompt.toLowerCase().trim()}. The adventure began on a sunny morning when curiosity led our hero to discover something magical hidden in the forest. With courage and kindness, they overcame every challenge, making new friends along the way. And they all lived happily ever after.`,

    `In a land far away, there was a tale about ${prompt.toLowerCase().trim()}. Every day brought new surprises and wonderful discoveries. Through bravery and teamwork, the hero learned that even the smallest creatures can make the biggest difference. The end.`,

    `${prompt.charAt(0).toUpperCase() + prompt.slice(1).trim()}. What started as an ordinary day turned into an extraordinary journey filled with laughter, friendship, and a little bit of magic. And that's how the story became a legend told for generations.`,
  ];

  const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
  return randomTemplate;
}
