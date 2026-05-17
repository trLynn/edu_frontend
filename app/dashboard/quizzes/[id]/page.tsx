"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { quizApi } from '@/lib/api/quiz';
import Link from 'next/link';

export default function QuizTakingPage() {
    const params = useParams();
    const router = useRouter();
    const quizId = params.id as string;

    const [quiz, setQuiz] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // Quiz ဖြေဆိုခြင်းအတွက် State များ
    const [currentIndex, setCurrentIndex] = useState(0); // လက်ရှိရောက်နေသော မေးခွန်းအမှတ်စဉ်
    const [answers, setAnswers] = useState<Record<number, string>>({}); // ရွေးချယ်ထားသော အဖြေများ { question_id: 'option_key' }
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null); // အမှတ်စာရင်း ရလဒ်

    useEffect(() => {
        const fetchQuizData = async () => {
            try {
                // Backend မှ Quiz နှင့် Questions များကို လှမ်းဆွဲမည်
                const data = await quizApi.getQuiz(Number(quizId));
                
                // (Dummy data for testing if backend is empty)
                const quizData = data?.questions ? data : {
                    id: quizId,
                    title: "Physics: Chapter 1 Motion",
                    questions: [
                        { id: 101, question_text: "What is the unit of velocity?", option_a: "m/s", option_b: "m/s²", option_c: "Newton", option_d: "Joule" },
                        { id: 102, question_text: "Gravity on Earth is approximately?", option_a: "9.8 m/s²", option_b: "10.5 m/s²", option_c: "8.9 m/s²", option_d: "Zero" },
                        { id: 103, question_text: "Newton's First Law is also known as?", option_a: "Law of Force", option_b: "Law of Inertia", option_c: "Law of Momentum", option_d: "Law of Energy" }
                    ]
                };
                
                setQuiz(quizData);
            } catch (err: any) {
                setError('မေးခွန်းများကို ရယူရာတွင် အခက်အခဲဖြစ်နေပါသည်။');
            } finally {
                setIsLoading(false);
            }
        };

        if (quizId) fetchQuizData();
    }, [quizId]);

    // အဖြေတစ်ခုကို ရွေးချယ်လိုက်သောအခါ
    const handleSelectOption = (questionId: number, optionKey: string) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: optionKey
        }));
    };

    // 'Next' သို့မဟုတ် 'Submit' ကို နှိပ်သောအခါ
    const handleNextOrSubmit = async () => {
        if (currentIndex < quiz.questions.length - 1) {
            // နောက်မေးခွန်းသို့ သွားမည်
            setCurrentIndex(prev => prev + 1);
        } else {
            // နောက်ဆုံးမေးခွန်းဖြစ်ပါက Submit လုပ်မည်
            setIsSubmitting(true);
            try {
                // အမှန်တကယ် Backend သို့ ပို့မည့်ကုဒ်
                // const res = await quizApi.submitQuiz(Number(quizId), answers);
                // setResult(res);
                
                // Backend အသင့်မဖြစ်သေးပါက Dummy Result အနေဖြင့် ပြရန်
                setTimeout(() => {
                    setResult({
                        score: Object.keys(answers).length, // Just dummy calculation
                        total: quiz.questions.length,
                        percentage: Math.round((Object.keys(answers).length / quiz.questions.length) * 100),
                        message: "Excellent work! Keep it up."
                    });
                    setIsSubmitting(false);
                }, 1500);

            } catch (err) {
                alert('အဖြေများ ပေးပို့ရာတွင် အခက်အခဲဖြစ်နေပါသည်။');
                setIsSubmitting(false);
            }
        }
    };

    // Loading ပြနေချိန်
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-medium">မေးခွန်းများကို ပြင်ဆင်နေပါသည်...</p>
            </div>
        );
    }

    if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;
    if (!quiz || !quiz.questions) return <div className="text-center mt-10 text-gray-500">No questions found.</div>;

    // 🔥 အမှတ်စာရင်းထွက်လာသောအခါ ပြသမည့် UI (Result Screen)
    if (result) {
        const isPassed = result.percentage >= 50;
        return (
            <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-3xl shadow-xl border border-gray-100 text-center animate-fade-in-up">
                <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-inner ${isPassed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {isPassed ? (
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    ) : (
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                    )}
                </div>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
                    {isPassed ? 'Congratulations!' : 'Keep Trying!'}
                </h2>
                <p className="text-gray-500 mb-8">{quiz.title} ကို ဖြေဆိုမှု ပြီးစီးပါပြီ။</p>
                
                <div className="flex justify-center gap-8 mb-10">
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Your Score</p>
                        <p className="text-4xl font-extrabold text-indigo-600">{result.score} <span className="text-2xl text-gray-400">/ {result.total}</span></p>
                    </div>
                    <div className="w-px bg-gray-200"></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Percentage</p>
                        <p className={`text-4xl font-extrabold ${isPassed ? 'text-green-500' : 'text-red-500'}`}>{result.percentage}%</p>
                    </div>
                </div>

                <Link href="/dashboard/quizzes">
                    <button className="px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-lg">
                        Back to Quizzes
                    </button>
                </Link>
            </div>
        );
    }

    // လက်ရှိဖြေဆိုနေရမည့် မေးခွန်း Data များကို ထုတ်ယူခြင်း
    const currentQuestion = quiz.questions[currentIndex];
    const isLastQuestion = currentIndex === quiz.questions.length - 1;
    const progressPercentage = ((currentIndex + 1) / quiz.questions.length) * 100;

    // Backend မှ Data ပုံစံအမျိုးမျိုးကို လက်ခံနိုင်ရန် ပြင်ဆင်ထားခြင်း (option_a သို့ options array)
    const options = [
        { key: 'a', text: currentQuestion.option_a || currentQuestion.options?.a || currentQuestion.options?.[0] },
        { key: 'b', text: currentQuestion.option_b || currentQuestion.options?.b || currentQuestion.options?.[1] },
        { key: 'c', text: currentQuestion.option_c || currentQuestion.options?.c || currentQuestion.options?.[2] },
        { key: 'd', text: currentQuestion.option_d || currentQuestion.options?.d || currentQuestion.options?.[3] }
    ].filter(o => o.text); // အလွတ်ဖြစ်နေသော Option များကို ဖယ်ထုတ်မည်

    const selectedOption = answers[currentQuestion.id];

    return (
        <div className="max-w-3xl mx-auto pb-20">
            {/* Header & Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
                    <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        Question {currentIndex + 1} of {quiz.questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div 
                        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${progressPercentage}%` }}
                    ></div>
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-semibold text-gray-900 mb-8 leading-snug">
                    {currentQuestion.question_text}
                </h2>

                <div className="space-y-4">
                    {options.map((option, idx) => {
                        const isSelected = selectedOption === option.key;
                        const optionLetter = ['A', 'B', 'C', 'D'][idx];

                        return (
                            <button
                                key={option.key}
                                onClick={() => handleSelectOption(currentQuestion.id, option.key)}
                                className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                                    isSelected 
                                    ? 'border-indigo-600 bg-indigo-50 shadow-md shadow-indigo-100' 
                                    : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'
                                }`}
                            >
                                <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full mr-4 font-bold text-sm ${
                                    isSelected ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'
                                }`}>
                                    {optionLetter}
                                </div>
                                <span className={`text-lg ${isSelected ? 'text-indigo-900 font-medium' : 'text-gray-700'}`}>
                                    {option.text}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Bottom Navigation */}
            <div className="mt-8 flex justify-end">
                <button
                    onClick={handleNextOrSubmit}
                    disabled={!selectedOption || isSubmitting}
                    className="flex items-center px-8 py-3.5 bg-indigo-600 text-white font-bold text-lg rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30"
                >
                    {isSubmitting ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Submitting...
                        </>
                    ) : isLastQuestion ? (
                        'Submit Quiz'
                    ) : (
                        <>Next Question <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg></>
                    )}
                </button>
            </div>
        </div>
    );
}