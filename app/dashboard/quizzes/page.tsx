"use client";

import { useEffect, useState } from 'react';
import { quizApi } from '@/lib/api/quiz';
import Link from 'next/link';

export default function QuizzesPage() {
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                // API မှ Quiz စာရင်းများ လှမ်းယူမည်
                const data = await quizApi.getQuizzes();
                // ဥပမာ အနေဖြင့် data မရှိပါက Dummy Data ထည့်ပေးထားနိုင်သည်
                setQuizzes(data?.length > 0 ? data : [
                    { id: 1, title: 'Physics Chapter 1: Motion Quiz', description: 'Test your knowledge on basic motion and velocity.', questions_count: 10, time_limit: 15 },
                    { id: 2, title: 'Chemistry: Acids and Bases', description: 'AI generated questions based on Chapter 3.', questions_count: 5, time_limit: 10 }
                ]);
            } catch (err: any) {
                setError('Quiz များကို ရယူရာတွင် အခက်အခဲဖြစ်နေပါသည်။');
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading quizzes...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">AI Generated Quizzes</h1>
                    <p className="mt-2 text-gray-600">သင်ယူပြီးသော သင်ခန်းစာများကို AI မှ ထုတ်ပေးသော မေးခွန်းများဖြင့် စမ်းသပ်ပါ။</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-100">
                    {error}
                </div>
            )}

            {quizzes.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
                    <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-12 h-12 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">No Quizzes Available</h3>
                    <p className="text-gray-500 mt-2">လတ်တလော ဖြေဆိုရန် မေးခွန်းများ မရှိသေးပါ။</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                            
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                </div>
                                <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                                    {quiz.questions_count} Qs
                                </span>
                            </div>

                            <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1" title={quiz.title}>
                                {quiz.title}
                            </h3>
                            <p className="text-sm text-gray-500 mb-6 line-clamp-2">
                                {quiz.description || "Test your understanding of the concepts learned in this chapter."}
                            </p>
                            
                            <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                                <div className="flex items-center text-sm text-gray-500">
                                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    {quiz.time_limit ? `${quiz.time_limit} Mins` : 'No Limit'}
                                </div>
                                <Link href={`/dashboard/quizzes/${quiz.id}`}>
                                    <button className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/30">
                                        Start Quiz
                                    </button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}