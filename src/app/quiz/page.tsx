"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { QuizQuestion } from "@/data/quiz";

const TOTAL_LIVES = 3;
const TIMER_SECONDS = 20;

interface AnswerRecord {
    question: string;
    correctAnswer: string;
    userAnswer: string | null;
    isCorrect: boolean;
    explanation: string;
    topic?: string;
    pointsEarned: number;
}

interface Particle {
    id: number;
    x: number;
    color: string;
    delay: number;
    size: number;
}

function Confetti() {
    const [particles] = useState<Particle[]>(() =>
        Array.from({ length: 30 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            color: ["#d4a843", "#7c6af7", "#22c55e", "#f59e0b", "#a89af9"][Math.floor(Math.random() * 5)],
            delay: Math.random() * 0.4,
            size: 6 + Math.random() * 6,
        }))
    );

    return (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 999, overflow: "hidden" }}>
            {particles.map((p) => (
                <div
                    key={p.id}
                    style={{
                        position: "absolute",
                        left: `${p.x}%`,
                        top: "-10px",
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        borderRadius: "2px",
                        background: p.color,
                        animation: `confettiFall 1.2s ease-in ${p.delay}s forwards`,
                    }}
                />
            ))}
        </div>
    );
}

export default function QuizPage() {
    const router = useRouter();
    const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
    const [current, setCurrent] = useState(0);
    const [selected, setSelected] = useState<string | null>(null);
    const [lives, setLives] = useState(TOTAL_LIVES);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
    const [timerActive, setTimerActive] = useState(false);
    const [answers, setAnswers] = useState<AnswerRecord[]>([]);
    const [showConfetti, setShowConfetti] = useState(false);
    const [feedback, setFeedback] = useState<"correct" | "wrong" | "timeout" | null>(null);
    const [gameOver, setGameOver] = useState(false);
    const [bonusPoints, setBonusPoints] = useState(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        const raw = localStorage.getItem("current_quiz");
        if (!raw) { router.push("/"); return; }
        try {
            const q = JSON.parse(raw);
            setQuiz(q);
            setTimerActive(true);
        } catch { router.push("/"); }
    }, [router]);

    // Timer
    useEffect(() => {
        if (!timerActive || selected || !quiz.length) return;
        timerRef.current = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(timerRef.current!);
                    handleTimeout();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(timerRef.current!);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timerActive, current, quiz.length]);

    const stopTimer = () => {
        clearInterval(timerRef.current!);
        setTimerActive(false);
    };

    const handleTimeout = useCallback(() => {
        stopTimer();
        setFeedback("timeout");
        setSelected("__timeout__");
        const newLives = lives - 1;
        setLives(newLives);
        setStreak(0);
        const q = quiz[current];
        setAnswers((prev) => [...prev, {
            question: q.question,
            correctAnswer: q.answer,
            userAnswer: null,
            isCorrect: false,
            explanation: q.explanation || "",
            topic: q.topic,
            pointsEarned: 0,
        }]);
        if (newLives <= 0) setGameOver(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lives, quiz, current]);

    const question = quiz[current];

    const handleSelect = useCallback((option: string) => {
        if (selected) return;
        stopTimer();
        setSelected(option);
        const q = quiz[current];
        const correct = option === q.answer;
        let pts = 0;

        if (correct) {
            const timebonus = Math.round((timeLeft / TIMER_SECONDS) * 50);
            const multiplier = Math.min(streak + 1, 4);
            pts = (100 + timebonus) * multiplier;
            setBonusPoints(pts);
            setScore((s) => s + pts);
            setStreak((s) => s + 1);
            setFeedback("correct");
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 1500);
        } else {
            const newLives = lives - 1;
            setLives(newLives);
            setStreak(0);
            setFeedback("wrong");
            if (newLives <= 0) setGameOver(true);
        }

        setAnswers((prev) => [...prev, {
            question: q.question,
            correctAnswer: q.answer,
            userAnswer: option,
            isCorrect: correct,
            explanation: q.explanation || "",
            topic: q.topic,
            pointsEarned: pts,
        }]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selected, quiz, current, timeLeft, streak, lives]);

    const handleNext = () => {
        if (gameOver || current + 1 >= quiz.length) {
            localStorage.setItem("quiz_results", JSON.stringify({ answers, score, lives }));
            router.push("/results");
            return;
        }
        setCurrent((c) => c + 1);
        setSelected(null);
        setFeedback(null);
        setTimeLeft(TIMER_SECONDS);
        setBonusPoints(0);
        setTimerActive(true);
    };

    if (!question) {
        return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><div className="spinner" style={{ width: "40px", height: "40px" }} /></div>;
    }

    const timerPct = (timeLeft / TIMER_SECONDS) * 100;
    const timerColor = timeLeft > 10 ? "#22c55e" : timeLeft > 5 ? "#f59e0b" : "#ef4444";
    const letters = ["А", "Б", "В", "Г"];
    const multiplier = Math.min(streak + 1, 4);

    return (
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 20px", position: "relative", zIndex: 1 }}>
            {showConfetti && <Confetti />}

            {/* HUD */}
            <div style={{ width: "100%", maxWidth: "680px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", gap: "12px" }}>
                {/* Lives */}
                <div style={{ display: "flex", gap: "6px" }}>
                    {Array.from({ length: TOTAL_LIVES }).map((_, i) => (
                        <span key={i} style={{ fontSize: "22px", filter: i < lives ? "none" : "grayscale(1) opacity(0.3)", transition: "all 0.3s" }}>❤️</span>
                    ))}
                </div>

                {/* Score */}
                <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--gold)", lineHeight: 1 }}>{score.toLocaleString()}</div>
                    <div style={{ fontSize: "0.65rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>очки</div>
                </div>

                {/* Streak + multiplier */}
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {streak > 0 && (
                        <div style={{ background: "rgba(212,168,67,0.15)", border: "1px solid rgba(212,168,67,0.4)", borderRadius: "10px", padding: "4px 12px", textAlign: "center" }}>
                            <div style={{ fontSize: "0.75rem", color: "var(--gold)", fontWeight: 700 }}>🔥 {streak} серия</div>
                            <div style={{ fontSize: "0.65rem", color: "var(--gold-light)" }}>×{multiplier}</div>
                        </div>
                    )}
                    <div style={{ background: "rgba(124,106,247,0.15)", border: "1px solid var(--border)", borderRadius: "10px", padding: "4px 12px", textAlign: "right" }}>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-secondary)" }}>{current + 1}/{quiz.length}</div>
                    </div>
                </div>
            </div>

            {/* Timer bar */}
            <div style={{ width: "100%", maxWidth: "680px", marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>⏱ Время</span>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: timerColor, transition: "color 0.3s" }}>{timeLeft}с</span>
                </div>
                <div className="progress-bar-track">
                    <div style={{ height: "100%", borderRadius: "4px", background: timerColor, width: `${timerPct}%`, transition: "width 1s linear, background 0.3s" }} />
                </div>
            </div>

            {/* Question card */}
            <div className="card fade-in" style={{ width: "100%", maxWidth: "680px", overflow: "hidden" }} key={current}>

                {/* Image */}
                {question.image && (
                    <div style={{ position: "relative", width: "100%", background: "rgba(0,0,0,0.25)" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={question.image}
                            alt={question.topic || "question"}
                            style={{ width: "100%", height: "auto", maxHeight: "320px", objectFit: "contain", display: "block" }}
                        />
                        {question.topic && (
                            <div style={{ position: "absolute", top: "10px", right: "10px", background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)", color: "var(--accent-light)", padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: 600 }}>
                                {question.topic}
                            </div>
                        )}
                    </div>
                )}

                <div style={{ padding: "24px" }}>
                    <h2 style={{ fontSize: "clamp(1rem, 2.5vw, 1.15rem)", fontWeight: 600, lineHeight: 1.55, marginBottom: "20px", color: "var(--text-primary)" }}>
                        {question.question}
                    </h2>

                    {/* Options */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        {question.options.map((opt, i) => {
                            let cls = "option-btn slide-in";
                            if (selected && selected !== "__timeout__") {
                                if (opt === question.answer) cls += " correct";
                                else if (opt === selected) cls += " wrong";
                            } else if (selected === "__timeout__" && opt === question.answer) {
                                cls += " correct";
                            }
                            return (
                                <button
                                    key={opt}
                                    className={cls}
                                    style={{ animationDelay: `${i * 0.06}s` }}
                                    disabled={!!selected}
                                    onClick={() => handleSelect(opt)}
                                >
                                    <span style={{ color: "var(--accent-light)", fontWeight: 700, marginRight: "12px" }}>{letters[i]}</span>
                                    {opt}
                                </button>
                            );
                        })}
                    </div>

                    {/* Feedback */}
                    {selected && (
                        <div className="fade-in" style={{ marginTop: "20px" }}>
                            {/* Result badge */}
                            <div style={{
                                display: "inline-flex", alignItems: "center", gap: "8px",
                                padding: "7px 18px", borderRadius: "20px", marginBottom: "14px",
                                fontSize: "0.9rem", fontWeight: 700,
                                background: feedback === "correct" ? "var(--success-bg)" : "var(--error-bg)",
                                color: feedback === "correct" ? "#4ade80" : "#f87171",
                            }}>
                                {feedback === "correct"
                                    ? `✓ Верно! +${bonusPoints.toLocaleString()} очков${multiplier > 1 ? ` (×${multiplier})` : ""}`
                                    : feedback === "timeout"
                                        ? `⏰ Время вышло! Правильный ответ: ${question.answer}`
                                        : `✗ Неверно! Правильный ответ: ${question.answer}`}
                            </div>

                            {/* Explanation */}
                            {question.explanation && (
                                <div className="ai-comment" style={{ marginBottom: "16px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                                        <span>💡</span>
                                        <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent-light)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Объяснение</span>
                                    </div>
                                    <p style={{ color: "var(--text-primary)", fontSize: "0.86rem", lineHeight: 1.65 }}>{question.explanation}</p>
                                </div>
                            )}

                            {gameOver ? (
                                <div style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: "2rem", marginBottom: "8px" }}>💀</div>
                                    <p style={{ color: "#f87171", fontWeight: 600, marginBottom: "16px" }}>Жизни закончились!</p>
                                    <button className="btn-primary" onClick={handleNext} style={{ width: "100%" }}>
                                        Посмотреть результаты →
                                    </button>
                                </div>
                            ) : (
                                <button className="btn-primary" onClick={handleNext} style={{ width: "100%" }}>
                                    {current + 1 >= quiz.length ? "Завершить →" : "Следующий вопрос →"}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
        </main>
    );
}
