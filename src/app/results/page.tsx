"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AnswerRecord {
    question: string;
    correctAnswer: string;
    userAnswer: string | null;
    isCorrect: boolean;
    explanation: string;
    topic?: string;
    pointsEarned: number;
}

interface GameResults {
    answers: AnswerRecord[];
    score: number;
    lives: number;
}

export default function ResultsPage() {
    const router = useRouter();
    const [data, setData] = useState<GameResults | null>(null);

    useEffect(() => {
        const raw = localStorage.getItem("quiz_results");
        if (!raw) { router.push("/"); return; }
        try { setData(JSON.parse(raw)); } catch { router.push("/"); }
    }, [router]);

    if (!data) return null;

    const { answers, score, lives } = data;
    const correct = answers.filter((r) => r.isCorrect).length;
    const total = answers.length;
    const pct = Math.round((correct / total) * 100);

    const grade =
        pct >= 90 ? { label: "Блестяще!", emoji: "🏆", color: "#d4a843" } :
            pct >= 70 ? { label: "Хорошо!", emoji: "⭐", color: "#22c55e" } :
                pct >= 50 ? { label: "Неплохо", emoji: "📚", color: "#f59e0b" } :
                    { label: "Повтори!", emoji: "📖", color: "#ef4444" };

    return (
        <main style={{ minHeight: "100vh", padding: "36px 20px", position: "relative", zIndex: 1, maxWidth: "700px", margin: "0 auto" }}>

            {/* Score card */}
            <div className="card card-glow fade-in" style={{ padding: "36px", textAlign: "center", marginBottom: "28px" }}>
                <div style={{ fontSize: "48px", marginBottom: "8px" }}>{grade.emoji}</div>
                <h1 className="font-cinzel" style={{ fontSize: "clamp(1.3rem, 3vw, 1.8rem)", color: "var(--gold)", marginBottom: "20px" }}>
                    Результаты
                </h1>

                {/* Stats row */}
                <div style={{ display: "flex", justifyContent: "center", gap: "24px", flexWrap: "wrap", marginBottom: "20px" }}>
                    <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "2.4rem", fontWeight: 800, color: grade.color, lineHeight: 1 }}>{pct}%</div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>правильных</div>
                    </div>
                    <div style={{ width: "1px", background: "var(--border)" }} />
                    <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--gold)", lineHeight: 1 }}>{score.toLocaleString()}</div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>очков</div>
                    </div>
                    <div style={{ width: "1px", background: "var(--border)" }} />
                    <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "2.4rem", fontWeight: 800, color: "#ef4444", lineHeight: 1 }}>
                            {"❤️".repeat(lives)}{"🖤".repeat(Math.max(0, 3 - lives))}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", marginTop: "2px" }}>жизней осталось</div>
                    </div>
                </div>

                <div style={{ display: "inline-block", padding: "6px 20px", borderRadius: "20px", background: "rgba(255,255,255,0.06)", color: grade.color, fontWeight: 700, fontSize: "0.95rem" }}>
                    {grade.label}
                </div>
            </div>

            {/* Breakdown */}
            <h2 style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "14px" }}>
                Разбор ответов
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {answers.map((r, i) => (
                    <div key={i} className="card fade-in" style={{
                        padding: "16px 20px",
                        borderColor: r.isCorrect ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)",
                        animationDelay: `${i * 0.04}s`,
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", marginBottom: "6px" }}>
                            <p style={{ fontWeight: 500, fontSize: "0.88rem", flex: 1, lineHeight: 1.5 }}>
                                <span style={{ color: "var(--text-secondary)", marginRight: "8px" }}>#{i + 1}</span>
                                {r.question}
                            </p>
                            <div style={{ flexShrink: 0, textAlign: "right" }}>
                                <div style={{ fontSize: "1.1rem" }}>{r.isCorrect ? "✅" : "❌"}</div>
                                {r.pointsEarned > 0 && <div style={{ fontSize: "0.7rem", color: "var(--gold)", fontWeight: 700 }}>+{r.pointsEarned}</div>}
                            </div>
                        </div>

                        {r.topic && (
                            <span style={{ display: "inline-block", background: "rgba(124,106,247,0.12)", color: "var(--accent-light)", padding: "2px 10px", borderRadius: "12px", fontSize: "0.68rem", marginBottom: "8px" }}>
                                {r.topic}
                            </span>
                        )}

                        {!r.isCorrect && (
                            <div style={{ fontSize: "0.8rem", marginBottom: "4px" }}>
                                <span style={{ color: "#fca5a5" }}>
                                    {r.userAnswer ? `Ваш ответ: ${r.userAnswer}` : "⏰ Время вышло"}
                                </span>
                                <span style={{ color: "#86efac", marginLeft: "8px" }}>→ Правильно: {r.correctAnswer}</span>
                            </div>
                        )}

                        {r.explanation && (
                            <div className="ai-comment" style={{ marginTop: "8px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                                    <span style={{ fontSize: "13px" }}>💡</span>
                                    <span style={{ fontSize: "0.68rem", fontWeight: 600, color: "var(--accent-light)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Объяснение</span>
                                </div>
                                <p style={{ color: "var(--text-primary)", fontSize: "0.81rem", lineHeight: 1.6 }}>{r.explanation}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "28px", justifyContent: "center" }}>
                <button className="btn-primary" onClick={() => { localStorage.removeItem("quiz_results"); router.push("/quiz"); }}>
                    🔁 Сыграть снова
                </button>
                <button className="btn-secondary" onClick={() => { localStorage.removeItem("quiz_results"); router.push("/"); }}>
                    На главную
                </button>
            </div>
        </main>
    );
}
