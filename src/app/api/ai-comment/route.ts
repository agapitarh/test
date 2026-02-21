import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { question, options, correctAnswer, userAnswer, apiKey } = await req.json();

        if (!apiKey) {
            return NextResponse.json({ error: "API ключ не указан" }, { status: 400 });
        }

        const isCorrect = userAnswer === correctAnswer;
        const prompt = isCorrect
            ? `Вопрос теста: "${question}"
Варианты ответов: ${options.join(", ")}
Правильный ответ: "${correctAnswer}"
Пользователь ответил ПРАВИЛЬНО.

Дай короткий (2-3 предложения) образовательный комментарий на русском языке, который расширяет знания по данной теме.`
            : `Вопрос теста: "${question}"
Варианты ответов: ${options.join(", ")}
Правильный ответ: "${correctAnswer}"
Пользователь выбрал: "${userAnswer}" — это НЕПРАВИЛЬНЫЙ ответ.

Дай короткий (2-3 предложения) образовательный комментарий на русском языке, который объясняет почему правильный ответ именно "${correctAnswer}".`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { maxOutputTokens: 200, temperature: 0.7 },
                }),
            }
        );

        if (!response.ok) {
            const err = await response.json();
            return NextResponse.json(
                { error: err?.error?.message || "Ошибка Gemini API" },
                { status: response.status }
            );
        }

        const data = await response.json();
        const comment = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Нет комментария.";
        return NextResponse.json({ comment, isCorrect });
    } catch (e) {
        return NextResponse.json({ error: "Ошибка сервера: " + String(e) }, { status: 500 });
    }
}
