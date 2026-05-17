import axios from '../axios';

export const studentApi = {
    // ၁။ ရရှိနိုင်သော စာအုပ်များအားလုံးကို ဆွဲထုတ်ရန်
    getAvailableBooks: async () => {
        const response = await axios.get('/api/student/available-books');
        // Laravel ဘက်က ApiResponse Trait သုံးထားရင် ဒေတာက response.data.data အထဲမှာ ရှိတတ်ပါတယ်
        return response.data.data; 
    },

    // ၂။ စာအုပ်တစ်အုပ်ကို ဝယ်ယူရန် (Enroll လုပ်ရန်)
    purchaseBook: async (textbookId: number) => {
        const response = await axios.post(`/api/student/textbooks/${textbookId}/purchase`);
        return response.data;
    },

    // ၃။ ဝယ်ထားသော စာအုပ်ထဲသို့ ဝင်ဖတ်ရန်
    readBook: async (textbookId: number) => {
        const response = await axios.get(`/api/student/textbooks/${textbookId}/read`);
        return response.data.data;
    }
};