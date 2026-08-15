"use client";

import { useState } from "react";
import { CheckCircle, XCircle, HelpCircle, RotateCcw, Trophy, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface QuizOption { text: string; isCorrect: boolean; }
interface QuizQuestion { question: string; options: QuizOption[]; explanation?: string; }

interface QuizPlayerProps {
    lesson: {
        quizQuestions: QuizQuestion[];
        passingScore?: number;
        content?: string; // instructions
    };
    isCompleted: boolean;
    onPass: () => void; // called when student passes — marks lesson complete
}

export function QuizPlayer({ lesson, isCompleted, onPass }: QuizPlayerProps) {
    const questions = lesson.quizQuestions || [];
    const passingScore = lesson.passingScore ?? 70;

    // selected[qi] = index of chosen option
    const [selected, setSelected] = useState<(number | null)[]>(
        Array(questions.length).fill(null)
    );
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState<number | null>(null);

    const allAnswered = selected.every((s) => s !== null);

    const handleSelect = (qi: number, oi: number) => {
        if (submitted) return; // lock after submit
        setSelected((prev) => prev.map((v, i) => (i === qi ? oi : v)));
    };

    const handleSubmit = () => {
        let correct = 0;
        questions.forEach((q, qi) => {
            const chosenOpt = selected[qi];
            if (chosenOpt !== null && q.options[chosenOpt]?.isCorrect) correct++;
        });
        const pct = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
        setScore(pct);
        setSubmitted(true);
        if (pct >= passingScore) {
            onPass();
        }
    };

    const handleRetry = () => {
        setSelected(Array(questions.length).fill(null));
        setSubmitted(false);
        setScore(null);
    };

    if (questions.length === 0) {
        return (
            <div className="p-8 text-center bg-amber-50 rounded-xl border border-amber-200">
                <HelpCircle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                <p className="text-amber-800 font-medium">No questions added yet.</p>
                <p className="text-amber-600 text-sm mt-1">The instructor hasn't added any questions for this quiz.</p>
            </div>
        );
    }

    const passed = score !== null && score >= passingScore;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-amber-600" />
                    <div>
                        <p className="font-semibold text-amber-900">
                            {questions.length} Question{questions.length !== 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-amber-700">Pass with {passingScore}% or above</p>
                    </div>
                </div>
                {submitted && score !== null && (
                    <div className={`px-4 py-2 rounded-lg font-bold text-lg ${passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {score}%
                    </div>
                )}
            </div>

            {/* Instructions */}
            {lesson.content && (
                <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg text-sm text-blue-800">
                    {lesson.content}
                </div>
            )}

            {/* Result banner */}
            {submitted && score !== null && (
                <div className={`p-5 rounded-xl border-2 flex items-center gap-4 ${passed
                    ? 'bg-green-50 border-green-400'
                    : 'bg-red-50 border-red-300'
                    }`}>
                    {passed
                        ? <Trophy className="w-8 h-8 text-green-600 shrink-0" />
                        : <XCircle className="w-8 h-8 text-red-500 shrink-0" />
                    }
                    <div className="flex-1">
                        <p className={`font-bold text-lg ${passed ? 'text-green-800' : 'text-red-800'}`}>
                            {passed ? 'You passed!' : 'Not quite — try again!'}
                        </p>
                        <p className={`text-sm ${passed ? 'text-green-700' : 'text-red-700'}`}>
                            Score: {score}% · Needed: {passingScore}% ·{' '}
                            {questions.filter((q, qi) => selected[qi] !== null && q.options[selected[qi] as number]?.isCorrect).length}/{questions.length} correct
                        </p>
                    </div>
                    {!passed && (
                        <Button onClick={handleRetry} variant="secondary" className="shrink-0 flex items-center gap-1">
                            <RotateCcw className="w-4 h-4" /> Retry
                        </Button>
                    )}
                </div>
            )}

            {/* Questions */}
            {questions.map((q, qi) => {
                const chosenIdx = selected[qi];
                const isAnswered = chosenIdx !== null;
                const isCorrect = submitted && isAnswered && q.options[chosenIdx!]?.isCorrect;
                const isWrong = submitted && isAnswered && !q.options[chosenIdx!]?.isCorrect;

                return (
                    <div key={qi} className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
                        <div className="flex items-start gap-3 mb-4">
                            <span className="shrink-0 text-sm font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                Q{qi + 1}
                            </span>
                            <p className="font-medium text-gray-800 leading-relaxed">{q.question}</p>
                        </div>

                        <div className="space-y-2">
                            {q.options.map((opt, oi) => {
                                const isSelected = chosenIdx === oi;
                                const showCorrect = submitted && opt.isCorrect;
                                const showWrong = submitted && isSelected && !opt.isCorrect;

                                let optClass = 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300';
                                if (!submitted && isSelected) optClass = 'border-primary-500 bg-primary-50';
                                if (showCorrect) optClass = 'border-green-500 bg-green-50';
                                if (showWrong) optClass = 'border-red-400 bg-red-50';

                                return (
                                    <button
                                        key={oi}
                                        onClick={() => handleSelect(qi, oi)}
                                        disabled={submitted}
                                        className={`w-full flex items-center gap-3 px-4 py-3 border-2 rounded-lg text-left transition ${optClass} ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                                    >
                                        {/* Circle indicator */}
                                        <span className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center
                                            ${showCorrect ? 'border-green-500 bg-green-500' : ''}
                                            ${showWrong ? 'border-red-500 bg-red-500' : ''}
                                            ${!submitted && isSelected ? 'border-primary-600 bg-primary-600' : ''}
                                            ${!submitted && !isSelected ? 'border-gray-300' : ''}
                                        `}>
                                            {(showCorrect) && <CheckCircle className="w-3 h-3 text-white" />}
                                            {(showWrong) && <XCircle className="w-3 h-3 text-white" />}
                                        </span>
                                        <span className={`text-sm ${showCorrect ? 'text-green-800 font-medium' : showWrong ? 'text-red-800' : 'text-gray-700'}`}>
                                            {opt.text}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Explanation after submit */}
                        {submitted && q.explanation && (
                            <div className="mt-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                                <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-1">Explanation</p>
                                <p className="text-sm text-blue-700">{q.explanation}</p>
                            </div>
                        )}

                        {/* Correct answer hint when student got it wrong */}
                        {submitted && isWrong && (
                            <div className="mt-2 text-xs text-green-700 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Correct answer: {q.options.find(o => o.isCorrect)?.text}
                            </div>
                        )}
                    </div>
                );
            })}

            {/* Submit button */}
            {!submitted && (
                <div className="flex items-center justify-between pt-2">
                    {!allAnswered && (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Answer all questions before submitting.
                        </p>
                    )}
                    <Button
                        onClick={handleSubmit}
                        disabled={!allAnswered}
                        className="ml-auto bg-amber-600 hover:bg-amber-700 text-white px-8"
                    >
                        Submit Quiz
                    </Button>
                </div>
            )}

            {/* Already completed indicator */}
            {isCompleted && !submitted && (
                <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    You already passed this quiz. You can retake it for practice.
                </div>
            )}
        </div>
    );
}
