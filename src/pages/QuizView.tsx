import React, { useState } from 'react';
import { Award, CheckCircle2, XCircle, Clock, RotateCcw, ArrowRight, Sparkles, HelpCircle } from 'lucide-react';
import { MODULE_QUIZZES } from '../data/quizzes';
import { useApp } from '../context/AppContext';

interface QuizViewProps {
  initialQuizId?: string;
  navigate: (path: string) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ initialQuizId, navigate }) => {
  const { user, recordQuizAttempt, showToast, triggerConfetti } = useApp();

  const [activeQuizId, setActiveQuizId] = useState<string | null>(initialQuizId || null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const activeQuiz = MODULE_QUIZZES.find((q) => q.id === activeQuizId) || null;

  const handleSelectAnswer = (questionId: string, optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    if (!activeQuiz) return 0;
    let correct = 0;
    activeQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswerIndex) {
        correct++;
      }
    });
    return Math.round((correct / activeQuiz.questions.length) * 100);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    setIsSubmitted(true);
    const score = calculateScore();
    recordQuizAttempt(activeQuiz.id, score);

    if (score >= 80) {
      triggerConfetti();
      showToast('success', `Quiz Passed with ${score}%!`, `Great job! You earned XP bonus.`);
    } else {
      showToast('info', `Quiz Completed: ${score}%`, `Review explanations to reinforce knowledge.`);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setIsSubmitted(false);
  };

  if (activeQuiz) {
    const currentQ = activeQuiz.questions[currentQuestionIndex];
    const score = isSubmitted ? calculateScore() : 0;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Top Action Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveQuizId(null)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ← Back to Quiz Catalog
          </button>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
            {activeQuiz.title}
          </span>
        </div>

        {!isSubmitted ? (
          <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 shadow-xs space-y-6">
            
            {/* Question Header */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-400">
                Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}
              </span>
              <span className="font-semibold text-amber-500 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> +{activeQuiz.xpReward} XP Reward
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {currentQ.question}
            </h3>

            {/* Code Snippet if applicable */}
            {currentQ.codeSnippet && (
              <pre className="p-4 rounded-xl bg-slate-950 text-sky-300 font-mono text-xs overflow-x-auto border border-slate-800">
                {currentQ.codeSnippet}
              </pre>
            )}

            {/* Multiple Choice Options */}
            <div className="space-y-3">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentQ.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectAnswer(currentQ.id, optIdx)}
                    className={`w-full p-4 rounded-xl text-left text-xs font-medium border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/70 border-sky-500 text-sky-900 dark:text-sky-200 font-bold shadow-xs'
                        : 'bg-slate-50/50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span>{option}</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-400'}`}>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Pagination & Next Button */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setCurrentQuestionIndex((i) => Math.max(0, i - 1))}
                disabled={currentQuestionIndex === 0}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs disabled:opacity-40"
              >
                Previous
              </button>

              {currentQuestionIndex < activeQuiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex((i) => Math.min(activeQuiz.questions.length - 1, i + 1))}
                  className="px-6 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-xs"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < activeQuiz.questions.length}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  Submit Assessment
                </button>
              )}
            </div>

          </div>
        ) : (
          /* Score Breakdown & Review */
          <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 shadow-xs space-y-6">
            <div className="text-center space-y-2 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="w-16 h-16 rounded-2xl mx-auto bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
                <Award className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Assessment Complete!</h2>
              <div className="text-4xl font-black text-sky-600 dark:text-sky-400">{score}%</div>
              <p className="text-xs text-slate-500">
                {score >= 80 ? 'Mastery demonstrated! Outstanding retention.' : 'Good effort! Review the detailed answers below.'}
              </p>
            </div>

            {/* Question Breakdown List */}
            <div className="space-y-4">
              {activeQuiz.questions.map((q, idx) => {
                const userAns = selectedAnswers[q.id];
                const isCorrect = userAns === q.correctAnswerIndex;
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-2xl border text-xs space-y-2 ${
                      isCorrect
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-900 dark:text-white">
                        {idx + 1}. {q.question}
                      </span>
                      {isCorrect ? (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                          <XCircle className="w-4 h-4" /> Incorrect
                        </span>
                      )}
                    </div>

                    <p className="text-slate-600 dark:text-slate-300">
                      <strong>Correct Answer:</strong> {q.options[q.correctAnswerIndex]}
                    </p>

                    <p className="text-slate-500 dark:text-slate-400 italic">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={handleRetake}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Retake Quiz
              </button>
              <button
                onClick={() => setActiveQuizId(null)}
                className="px-6 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs"
              >
                Done
              </button>
            </div>

          </div>
        )}

      </div>
    );
  }

  // Quiz Catalog
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-7 h-7 text-indigo-500" /> SQL Skill Assessments & Quizzes
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Validate your conceptual understanding, operator precedence, syntax rules, and query prediction skills.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MODULE_QUIZZES.map((quiz) => {
          const attempt = user.completedQuizzes.find((q) => q.quizId === quiz.id);
          return (
            <div
              key={quiz.id}
              onClick={() => {
                setActiveQuizId(quiz.id);
                setSelectedAnswers({});
                setCurrentQuestionIndex(0);
                setIsSubmitted(false);
              }}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:shadow-lg transition-all cursor-pointer space-y-4 group"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {quiz.questions.length} Questions
                </span>
                <span className="font-bold text-amber-500">+{quiz.xpReward} XP</span>
              </div>

              <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                {quiz.title}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {quiz.description}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                {attempt ? (
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    Score: {attempt.score}%
                  </span>
                ) : (
                  <span className="text-slate-400">Not Attempted</span>
                )}
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  Start Quiz <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
