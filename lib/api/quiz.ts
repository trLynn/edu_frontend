import axios from '../axios';

export const quizApi = {
    // ၁။ ဖြေဆိုနိုင်သော Quiz စာရင်းများကို ရယူရန်
    getQuizzes: async () => {
        const response = await axios.get('/api/student/quizzes'); 
        return response.data.data || response.data;
    },

    // ၂။ Quiz တစ်ခု၏ မေးခွန်းများကို ရယူရန် (စာမေးပွဲစဖြေရန်)
    getQuiz: async (quizId: number) => {
        const response = await axios.get(`/api/student/quizzes/${quizId}`);
        return response.data.data || response.data;
    },

    // ၃။ ဖြေဆိုပြီးသော အဖြေများကို Submit လုပ်ပြီး အမှတ်စာရင်းတောင်းရန်
    submitQuiz: async (quizId: number, answers: any) => {
        // answers ပုံစံ ဥပမာ - { question_id: "selected_answer_text" }
        const response = await axios.post(`/api/student/quizzes/${quizId}/submit`, { answers });
        return response.data;
    }
};