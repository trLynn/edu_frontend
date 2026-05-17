"use client";

// Layout မှာ User data တွေ ခေါ်ပြီးသားဖြစ်လို့ ဒီမှာ ထပ်ခေါ်စရာ မလိုတော့ပါဘူး

export default function DashboardPage() {
    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Welcome Back! 👋</h1>
                <p className="mt-2 text-gray-600">Here's an overview of your learning progress today.</p>
            </div>

            {/* Dashboard Stats / Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                    <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Enrolled Books</p>
                        <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                </div>
                
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                    <div className="p-3 bg-green-50 rounded-full text-green-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Quizzes Passed</p>
                        <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
                    <div className="p-3 bg-purple-50 rounded-full text-purple-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">AI Tokens Left</p>
                        <p className="text-2xl font-bold text-gray-900">5 / 5</p>
                    </div>
                </div>
            </div>

            {/* Placeholder for Recent Activity or Recommendations */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900">No books found</h3>
                <p className="text-gray-500 mt-1 mb-6">You haven't enrolled in any textbooks yet.</p>
                <button className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
                    Browse Textbooks
                </button>
            </div>
        </div>
    );
}