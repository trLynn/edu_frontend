"use client";

import { useEffect, useState } from 'react';
import { studentApi } from '@/lib/api/student';
import Link from 'next/link';

export default function BooksPage() {
    // စာအုပ်ဒေတာများ သိမ်းရန် State
    const [books, setBooks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        // စာမျက်နှာစပွင့်တာနဲ့ Backend ဆီက စာအုပ်တွေ လှမ်းတောင်းမည်
        const fetchBooks = async () => {
            try {
                const data = await studentApi.getAvailableBooks();
                setBooks(data);
            } catch (err: any) {
                setError('စာအုပ်များ ရယူရာတွင် အခက်အခဲဖြစ်ပေါ်နေပါသည်။');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBooks();
    }, []);

    // Loading ပြနေချိန်
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-medium">စာအုပ်များ ရှာဖွေနေပါသည်...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Textbooks Collection</h1>
                    <p className="mt-2 text-gray-600">Explore available textbooks and start your learning journey.</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-100">
                    {error}
                </div>
            )}

            {books.length === 0 && !error ? (
                // စာအုပ် တစ်အုပ်မှ မရှိသေးချိန် ပြမည့် UI
                <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">No Books Available</h3>
                    <p className="text-gray-500 mt-2">ဆရာများမှ စာအုပ်များ တင်ထားခြင်း မရှိသေးပါ။ ခေတ္တစောင့်ဆိုင်းပေးပါ။</p>
                </div>
            ) : (
                // စာအုပ်များ ရှိနေလျှင် Grid ဖြင့် ချပြမည်
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {books.map((book) => (
                        <div key={book.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                            
                            {/* Book Cover Design */}
                            <div className="h-48 bg-gradient-to-br from-blue-500 to-indigo-600 relative flex items-center justify-center p-4">
                                <div className="absolute top-3 right-3">
                                    <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30 shadow-sm">
                                        {book.price == 0 ? 'Free' : `$${book.price}`}
                                    </span>
                                </div>
                                <span className="text-white font-extrabold text-2xl text-center leading-snug drop-shadow-md group-hover:scale-105 transition-transform duration-300">
                                    {book.title}
                                </span>
                            </div>

                            {/* Book Details */}
                            <div className="p-5 flex flex-col flex-1">
                                <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1" title={book.title}>
                                    {book.title}
                                </h3>
                                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                                    {book.chapters?.length || 0} Chapters available for this course.
                                </p>
                                
                                <div className="mt-auto">
                                    {/* Link to Read/View Book Page */}
                                    <Link href={`/dashboard/books/${book.id}`}>
                                        <button className="w-full py-2.5 text-sm font-semibold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-colors duration-200 shadow-sm">
                                            Start Reading ➔
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}