import { NextRequest, NextResponse } from "next/server";

type Language = "en" | "ar" | "fr" | "es";

const PREMIUM_LANGUAGES: Language[] = ["ar", "fr", "es"];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, language = "en" } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Invalid prompt" },
        { status: 400 }
      );
    }

    if (!["en", "ar", "fr", "es"].includes(language)) {
      return NextResponse.json(
        { error: "Unsupported language" },
        { status: 400 }
      );
    }

    // Check premium status from header (for testing) or environment variable
    // In production, this would be replaced with actual session/auth check
    const premiumHeader = request.headers.get("x-premium-user");
    const isPremium = premiumHeader === "true" || process.env.DEMO_PREMIUM === "true";

    if (PREMIUM_LANGUAGES.includes(language as Language) && !isPremium) {
      return NextResponse.json(
        { error: "Premium subscription required for non-English stories" },
        { status: 403 }
      );
    }

    const story = generateMockStory(prompt, language as Language);

    return NextResponse.json({ story });
  } catch (error) {
    console.error("Story generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate story" },
      { status: 500 }
    );
  }
}

function generateMockStory(prompt: string, language: Language): string {
  const templates: Record<Language, string[]> = {
    en: [
      `Once upon a time, ${prompt.toLowerCase().trim()}. The adventure began on a sunny morning when curiosity led our hero to discover something magical hidden in the forest. With courage and kindness, they overcame every challenge, making new friends along the way. And they all lived happily ever after.`,
      `In a land far away, there was a tale about ${prompt.toLowerCase().trim()}. Every day brought new surprises and wonderful discoveries. Through bravery and teamwork, the hero learned that even the smallest creatures can make the biggest difference. The end.`,
      `${prompt.charAt(0).toUpperCase() + prompt.slice(1).trim()}. What started as an ordinary day turned into an extraordinary journey filled with laughter, friendship, and a little bit of magic. And that's how the story became a legend told for generations.`,
    ],
    ar: [
      `كان يا ما كان، ${prompt.trim()}. بدأت المغامرة في صباح مشمس عندما قادت الفضول بطلنا لاكتشاف شيء سحري مخبأ في الغابة. بالشجاعة واللطف، تغلبوا على كل التحديات، وصنعوا أصدقاء جدد على طول الطريق. وعاشوا في سعادة إلى الأبد.`,
      `في أرض بعيدة، كانت هناك حكاية عن ${prompt.trim()}. كل يوم جلب مفاجآت جديدة واكتشافات رائعة. من خلال الشجاعة والعمل الجماعي، تعلم البطل أن حتى أصغر المخلوقات يمكن أن تحدث أكبر فرق. النهاية.`,
      `${prompt.trim()}. ما بدأ كيوم عادي تحول إلى رحلة استثنائية مليئة بالضحك والصداقة والقليل من السحر. وهكذا أصبحت القصة أسطورة تُروى لأجيال.`,
    ],
    fr: [
      `Il était une fois, ${prompt.toLowerCase().trim()}. L'aventure commença un matin ensoleillé lorsque la curiosité mena notre héros à découvrir quelque chose de magique caché dans la forêt. Avec courage et gentillesse, ils ont surmonté tous les défis, se faisant de nouveaux amis en chemin. Et ils vécurent heureux pour toujours.`,
      `Dans un pays lointain, il y avait un conte sur ${prompt.toLowerCase().trim()}. Chaque jour apportait de nouvelles surprises et de merveilleuses découvertes. Grâce au courage et au travail d'équipe, le héros a appris que même les plus petites créatures peuvent faire la plus grande différence. Fin.`,
      `${prompt.charAt(0).toUpperCase() + prompt.slice(1).trim()}. Ce qui a commencé comme une journée ordinaire s'est transformé en un voyage extraordinaire rempli de rires, d'amitié et d'un peu de magie. Et c'est ainsi que l'histoire est devenue une légende racontée pendant des générations.`,
    ],
    es: [
      `Érase una vez, ${prompt.toLowerCase().trim()}. La aventura comenzó en una mañana soleada cuando la curiosidad llevó a nuestro héroe a descubrir algo mágico escondido en el bosque. Con valentía y amabilidad, superaron cada desafío, haciendo nuevos amigos en el camino. Y vivieron felices para siempre.`,
      `En una tierra lejana, había un cuento sobre ${prompt.toLowerCase().trim()}. Cada día traía nuevas sorpresas y maravillosos descubrimientos. A través del valor y el trabajo en equipo, el héroe aprendió que incluso las criaturas más pequeñas pueden hacer la mayor diferencia. Fin.`,
      `${prompt.charAt(0).toUpperCase() + prompt.slice(1).trim()}. Lo que comenzó como un día ordinario se convirtió en un viaje extraordinario lleno de risas, amistad y un poco de magia. Y así es como la historia se convirtió en una leyenda contada durante generaciones.`,
    ],
  };

  const langTemplates = templates[language] || templates.en;
  const randomTemplate = langTemplates[Math.floor(Math.random() * langTemplates.length)];
  return randomTemplate;
}
