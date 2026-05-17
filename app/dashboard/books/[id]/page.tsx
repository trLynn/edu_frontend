"use client";

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { studentApi } from '@/lib/api/student';
import { chatApi } from '@/lib/api/chat';

export default function BookReaderPage() {
    const params = useParams();
    const router = useRouter();
    const bookId = params.id as string;

    // စာအုပ်နှင့် သင်ခန်းစာများအတွက် State
    const [book, setBook] = useState<any>(null);
    const [activeSubChapter, setActiveSubChapter] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    // ဝယ်ယူမှု (Purchase/Enroll) အတွက် State များ
    const [needsPurchase, setNeedsPurchase] = useState(false);
    const [isPurchasing, setIsPurchasing] = useState(false);

    // AI Chat အတွက် State များ
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState<any[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [chatSessionId, setChatSessionId] = useState<number | undefined>(undefined);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 🔥 စာသား Highlight ဆွဲခြင်းအတွက် State အသစ်များ
    const [selectedText, setSelectedText] = useState('');
    const [selectionPos, setSelectionPos] = useState<{ x: number, y: number } | null>(null);

    // Component စတင်ချိန်တွင် စာအုပ်ဒေတာဆွဲယူရန်
    useEffect(() => {
        if (bookId) {
            fetchBookDetails();
        }
    }, [bookId]);

    // Chat Message အသစ်ဝင်လာတိုင်း အောက်ဆုံးသို့ Auto-scroll လုပ်ရန်
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages, isChatOpen]);

    // Highlight Tooltip ဖျောက်ရန် (အပြင်ဘက်သို့ Click နှိပ်လျှင်)
    useEffect(() => {
        const handleClickOutside = () => {
            if (selectedText) {
                setSelectionPos(null);
                setSelectedText('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [selectedText]);

    const fetchBookDetails = async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await studentApi.readBook(Number(bookId));
            setBook(data);
            
            if (data.chapters?.length > 0 && data.chapters[0].sub_chapters?.length > 0) {
                setActiveSubChapter(data.chapters[0].sub_chapters[0]);
            }
        } catch (err: any) {
            // စာအုပ်ဝယ်မထားရသေးကြောင်း Backend မှ ပြောလျှင် (402 or 403)
            if (err.response?.status === 403 || err.response?.status === 402) {
                setNeedsPurchase(true);
            } else {
                setError('စာအုပ် ဖွင့်ရာတွင် အခက်အခဲဖြစ်နေပါသည်။');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // စာအုပ်ကို Enroll လုပ်မည့် Function
    const handlePurchase = async () => {
        setIsPurchasing(true);
        try {
            await studentApi.purchaseBook(Number(bookId));
            setNeedsPurchase(false);
            await fetchBookDetails();
        } catch (err: any) {
            alert(err.response?.data?.message || 'ဝယ်ယူမှု မအောင်မြင်ပါ။ ပြန်လည်ကြိုးစားကြည့်ပါ။');
        } finally {
            setIsPurchasing(false);
        }
    };

    // AI သို့ စာပို့မည့် Function
    const handleSendMessage = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!currentMessage.trim()) return;

        const userMsg = { role: 'user', content: currentMessage };
        setChatMessages(prev => [...prev, userMsg]);
        setCurrentMessage('');
        setIsSending(true);

        try {
            const res = await chatApi.sendMessage({
                chat_session_id: chatSessionId,
                sub_chapter_id: activeSubChapter?.id,
                message: userMsg.content,
            });
            
            if (res.chat_session_id) {
                setChatSessionId(res.chat_session_id);
            }

            setChatMessages(prev => [...prev, { role: 'assistant', content: res.response.content }]);
            
        } catch (err: any) {
            setChatMessages(prev => [...prev, { role: 'assistant', content: 'ဆာဗာနှင့် ချိတ်ဆက်ရာတွင် အခက်အခဲရှိနေပါသည်။ နောက်တစ်ကြိမ် ထပ်မေးကြည့်ပါ။' }]);
        } finally {
            setIsSending(false);
        }
    };

    // 🔥 စာသားကို Select မှတ်လိုက်သောအခါ အလုပ်လုပ်မည့် Function
    const handleTextSelection = () => {
        const selection = window.getSelection();
        const text = selection?.toString().trim();

        if (text && text.length > 0) {
            const range = selection?.getRangeAt(0);
            const rect = range?.getBoundingClientRect();

            if (rect) {
                // Select မှတ်လိုက်သော နေရာအပေါ်တည့်တည့်တွင် ခလုတ်ပေါ်လာစေရန် တည်နေရာ တွက်ချက်ခြင်း
                setSelectionPos({
                    x: rect.left + rect.width / 2,
                    y: rect.top - 10 
                });
                setSelectedText(text);
            }
        } else {
            setSelectionPos(null);
            setSelectedText('');
        }
    };

    // 🔥 Ask AI ခလုတ် (Tooltip) ကို နှိပ်လိုက်သောအခါ
    const handleAskHighlightedText = (e: React.MouseEvent) => {
        e.stopPropagation(); 
        setIsChatOpen(true);
        // မေးခွန်းကို Input Box ထဲတွင် အလိုအလျောက် ဖြည့်ပေးထားမည်
        setCurrentMessage(`အောက်ပါစာသားကို ရှင်းပြပေးပါ:\n"${selectedText}"\n\n`);
        setSelectionPos(null); 
    };

    // Block အမျိုးအစားအလိုက် UI ပြောင်းလဲပြသမည့် Function
    const renderBlock = (block: any) => {
        switch (block.type) {
            case 'html':
                return <div className="prose max-w-none text-gray-800" dangerouslySetInnerHTML={{ __html: block.content }} />;
            case 'textbox':
                return <p className="text-gray-700 leading-relaxed text-lg my-4">{block.content}</p>;
            case 'image_link':
                return (
                    <div className="my-6">
                        <img src={block.content} alt="Block Image" className="rounded-xl shadow-sm max-h-[500px] object-cover mx-auto" />
                    </div>
                );
            case 'video_link':
                return (
                    <div className="my-6 aspect-w-16 aspect-h-9">
                        <iframe 
                            src={block.content} 
                            className="w-full h-[400px] rounded-xl shadow-sm"
                            allowFullScreen
                        ></iframe>
                    </div>
                );
            case 'equation':
                return <div className="p-4 my-4 bg-gray-100 rounded-lg font-mono text-center overflow-x-auto text-lg">{block.content}</div>;
            default:
                return null;
        }
    };

    // (၁) Loading ပြနေချိန်
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-medium">စာအုပ်ကို ဖွင့်နေပါသည်...</p>
            </div>
        );
    }

    // (၂) ဝယ်မထားရသေးလျှင် ပြသမည့် UI (Lock Screen)
    if (needsPurchase) {
        return (
            <div className="flex items-center justify-center min-h-[70vh]">
                <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-50 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-50 rounded-full blur-3xl"></div>
                    
                    <div className="relative z-10">
                        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-3">Unlock this Textbook</h2>
                        <p className="text-gray-500 mb-8 leading-relaxed">
                            ဤသင်ခန်းစာများကို ဖတ်ရှုနိုင်ရန် စာအုပ်ကို အရင်ဆုံး Enroll လုပ်ရန် လိုအပ်ပါသည်။
                        </p>
                        
                        <div className="space-y-4">
                            <button 
                                onClick={handlePurchase} 
                                disabled={isPurchasing}
                                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isPurchasing ? (
                                    <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Processing...</>
                                ) : (
                                    'Enroll Now (Free)'
                                )}
                            </button>
                            <button 
                                onClick={() => router.push('/dashboard/books')}
                                className="w-full py-3 text-sm font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                နောက်သို့ ပြန်သွားမည်
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // (၃) Server Error ပြဿနာရှိလျှင်
    if (error) {
        return (
            <div className="max-w-3xl mx-auto mt-10 text-center bg-white p-10 rounded-2xl shadow-sm border border-gray-100">
                <div className="text-red-500 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{error}</h2>
                <button onClick={() => router.push('/dashboard/books')} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    နောက်သို့ ပြန်သွားမည်
                </button>
            </div>
        );
    }

    // (၄) ပုံမှန် စာအုပ်ဖတ်မည့် Main UI
    return (
        <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)] -m-6 md:-m-8 relative overflow-hidden">
            
            {/* ဘယ်ဘက် Sidebar: မာတိကာ (Table of Contents) */}
            <div className="w-full md:w-80 bg-white border-r border-gray-200 overflow-y-auto shrink-0 z-10 shadow-sm md:shadow-none h-64 md:h-auto transition-all">
                <div className="p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <button onClick={() => router.push('/dashboard/books')} className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center mb-3">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                        Back to Library
                    </button>
                    <h2 className="font-extrabold text-xl text-gray-900 line-clamp-2">{book?.title}</h2>
                </div>

                <div className="p-3">
                    {book?.chapters?.map((chapter: any, index: number) => (
                        <div key={chapter.id} className="mb-4">
                            <h3 className="font-bold text-gray-900 px-3 py-2 text-sm uppercase tracking-wider bg-gray-50 rounded-lg mb-1">
                                Chapter {index + 1}: {chapter.title}
                            </h3>
                            <ul className="space-y-1 mt-2">
                                {chapter.sub_chapters?.map((sub: any) => {
                                    const isActive = activeSubChapter?.id === sub.id;
                                    return (
                                        <li key={sub.id}>
                                            <button 
                                                onClick={() => setActiveSubChapter(sub)}
                                                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors duration-200 flex items-center ${
                                                    isActive 
                                                    ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600' 
                                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 border-l-4 border-transparent'
                                                }`}
                                            >
                                                <svg className={`w-4 h-4 mr-2 shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                <span className="line-clamp-2">{sub.title}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* ညာဘက်: Main Reading Area */}
            <div 
                className={`flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10 transition-all duration-300 ${isChatOpen ? 'md:pr-[400px]' : ''}`}
                onMouseUp={handleTextSelection} // 🔥 စာသားကို Select မှတ်သည်နှင့် ဖမ်းမည့် Event
            >
                {activeSubChapter ? (
                    <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 border-b border-gray-100 pb-6">
                            {activeSubChapter.title}
                        </h1>

                        <div className="space-y-6">
                            {activeSubChapter.blocks?.length > 0 ? (
                                activeSubChapter.blocks
                                    .sort((a: any, b: any) => a.order_index - b.order_index)
                                    .map((block: any) => (
                                        <div key={block.id} className="block-wrapper">
                                            {renderBlock(block)}
                                        </div>
                                    ))
                            ) : (
                                <div className="text-center py-10">
                                    <p className="text-gray-500 italic">ဤသင်ခန်းစာတွင် ဒေတာ ထည့်သွင်းထားခြင်း မရှိသေးပါ။</p>
                                </div>
                            )}
                        </div>
                        
                        {/* Ask AI Tutor Button */}
                        <div className="mt-16 pt-8 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={() => setIsChatOpen(true)}
                                className="flex items-center px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                Ask AI Tutor
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500 text-lg">ဘယ်ဘက်မှ သင်ခန်းစာတစ်ခုကို ရွေးချယ်ပါ။</p>
                    </div>
                )}
            </div>

            {/* 🔥 Floating "Ask AI" Tooltip Button (စာသား Highlight မှတ်မှ ပေါ်လာမည်) */}
            {selectionPos && selectedText && (
                <div 
                    className="fixed z-50 transform -translate-x-1/2 -translate-y-full pb-3 drop-shadow-xl animate-fade-in-up"
                    style={{ top: selectionPos.y, left: selectionPos.x }}
                >
                    <button 
                        onClick={handleAskHighlightedText}
                        className="flex items-center px-4 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-black transition-all hover:scale-105 border border-gray-700 shadow-2xl"
                    >
                        <svg className="w-4 h-4 mr-2 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        Ask AI
                    </button>
                    {/* အောက်ဘက်သို့ ညွှန်ပြသော မြှားလေး */}
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-gray-900 rotate-45"></div>
                </div>
            )}

            {/* Slide-out AI Chat Panel */}
            <div className={`absolute top-0 right-0 h-full w-full md:w-[400px] bg-white shadow-2xl border-l border-gray-200 transform transition-transform duration-300 z-50 flex flex-col ${isChatOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                
                {/* Chat Header */}
                <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center shadow-md z-10">
                    <div className="flex items-center">
                        <div className="p-1.5 bg-white/20 rounded-lg mr-3 backdrop-blur-sm">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg leading-tight">AI Tutor</h3>
                            <p className="text-blue-100 text-xs">Always here to help</p>
                        </div>
                    </div>
                    <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {/* Chat Messages Area */}
                <div className="flex-1 overflow-y-auto p-5 bg-slate-50 space-y-4">
                    {chatMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center px-4">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                            </div>
                            <h4 className="font-bold text-gray-800 mb-2">မင်္ဂလာပါ။ ဘာသိချင်ပါသလဲ?</h4>
                            <p className="text-sm text-gray-500">စာပိုဒ်တစ်ခုခုကို နားမလည်တာဖြစ်ဖြစ်၊ ပိုသိချင်တာဖြစ်ဖြစ် မေးမြန်းနိုင်ပါတယ်။</p>
                        </div>
                    ) : (
                        chatMessages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-tr-sm' 
                                    : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'
                                }`}>
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                                </div>
                            </div>
                        ))
                    )}
                    
                    {/* Loading/Typing Indicator */}
                    {isSending && (
                        <div className="flex justify-start">
                            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-200">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input
                            type="text"
                            value={currentMessage}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            placeholder="Type your question..."
                            className="flex-1 border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-800"
                            disabled={isSending}
                        />
                        <button 
                            type="submit" 
                            disabled={isSending || !currentMessage.trim()}
                            className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors flex shrink-0 items-center justify-center"
                        >
                            <svg className="w-5 h-5 translate-x-px -translate-y-px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                        </button>
                    </form>
                </div>
            </div>
            
        </div>
    );
}