"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api/auth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname(); // လက်ရှိရောက်နေတဲ့ လမ်းကြောင်းကို သိရန်

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userData = await authApi.getUser();
                setUser(userData);
            } catch (err) {
                router.push('/login');
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, [router]);

    const handleLogout = async () => {
        try {
            await authApi.logout();
            router.push('/login');
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    // Menu Item များ သတ်မှတ်ခြင်း
    const menuItems = [
        { name: 'Dashboard', path: '/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { name: 'My Books', path: '/dashboard/books', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
        { name: 'Quizzes', path: '/dashboard/quizzes', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
        { name: 'AI Tutor', path: '/dashboard/ai-tutor', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }, // Lightning icon
        { name: 'Settings', path: '/dashboard/settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            
            {/* Sidebar (ဘယ်ဘက် မီနူး) */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10 hidden md:flex">
                {/* Logo Area */}
                <div className="h-16 flex items-center px-6 border-b border-gray-100">
                    <div className="p-2 bg-blue-600 rounded-lg mr-3 shadow-md shadow-blue-500/20">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path>
                        </svg>
                    </div>
                    <span className="font-extrabold text-xl text-gray-900 tracking-tight">EduLMS</span>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Main Menu</p>
                    
                    {menuItems.map((item) => {
                        const isActive = pathname === item.path;
                        return (
                            <Link key={item.name} href={item.path}>
                                <div className={`flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${
                                    isActive 
                                    ? 'bg-blue-50 text-blue-700 font-semibold' 
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}>
                                    <svg className={`w-5 h-5 mr-3 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}></path>
                                    </svg>
                                    {item.name}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile Area (Bottom) */}
                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center px-3 py-3 rounded-xl bg-gray-50 border border-gray-100">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 flex-1 overflow-hidden">
                            <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content (ညာဘက် အပိုင်း) */}
            <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Topbar */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-0">
                    <div className="flex items-center">
                        <h2 className="text-lg font-semibold text-gray-800 capitalize">
                            {pathname.split('/').pop() === 'dashboard' ? 'Overview' : pathname.split('/').pop()?.replace('-', ' ')}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Premium Badge (Optional) */}
                        {user?.is_quiz_premium && (
                            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 shadow-sm">
                                Premium
                            </span>
                        )}
                        <button 
                            onClick={handleLogout}
                            className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100"
                        >
                            Log out
                        </button>
                    </div>
                </header>

                {/* Page Content (ဒီနေရာမှာ Dashboard Page ဝင်လာပါမည်) */}
                <main className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-8">
                    {children}
                </main>
            </div>
            
        </div>
    );
}