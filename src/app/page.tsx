"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { defaultQuiz, QuizQuestion } from "@/data/quiz";

export default function Home() {
  const router = useRouter();
  const [uploadedQuiz, setUploadedQuiz] = useState<QuizQuestion[] | null>(null);

  // Auto-load quiz from file if QUIZ_FILE env is set on the server
  useEffect(() => {
    fetch("/api/quiz-file")
      .then((r) => r.json())
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          const normalized: QuizQuestion[] = res.data.map((q: QuizQuestion, i: number) => ({
            id: i + 1,
            question: q.question,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || "",
            topic: q.topic || "",
          }));
          setUploadedQuiz(normalized);
        }
      })
      .catch(() => {/* QUIZ_FILE not set — ignore */ });
  }, []);

  const startQuiz = (quiz: QuizQuestion[]) => {
    localStorage.setItem("current_quiz", JSON.stringify(quiz));
    router.push("/quiz");
  };

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", position: "relative", zIndex: 1 }}>
      {/* Header */}
      <div className="fade-in" style={{ textAlign: "center", marginBottom: "48px" }}>
        <div style={{ fontSize: "56px", marginBottom: "16px" }}>☦️</div>
        <h1 className="font-cinzel" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 700, color: "var(--gold)", marginBottom: "12px", lineHeight: 1.2 }}>
          Православный Катехизис
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem", maxWidth: "460px", lineHeight: 1.6 }}>
          Проверьте свои знания по основам православного вероучения.<br />
          При неправильном ответе вы увидите подробное объяснение.
        </p>
      </div>

      <div style={{ width: "100%", maxWidth: "520px", display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Buttons */}
        <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: "12px", animationDelay: "0.1s" }}>
          <button
            className="btn-primary"
            onClick={() => startQuiz(uploadedQuiz || defaultQuiz)}
            style={{ width: "100%", fontSize: "1rem", padding: "16px" }}
          >
            {uploadedQuiz ? `▶ Начать тест (${uploadedQuiz.length} вопр.)` : "▶ Начать тест Катехизиса"}
          </button>
          {uploadedQuiz && (
            <button className="btn-secondary" onClick={() => startQuiz(defaultQuiz)} style={{ width: "100%" }}>
              Пройти встроенный тест Катехизиса
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
