import axios from '../axios';

export const chatApi = {
    // AI ဆီသို့ မက်ဆေ့ခ်ျ ပို့ရန်
    sendMessage: async (data: { chat_session_id?: number; sub_chapter_id?: number; message: string; highlighted_text?: string }) => {
        const response = await axios.post('/api/chat/send', data);
        return response.data;
    },

    // ယခင် Chat History များကို ပြန်ခေါ်ရန် (လိုအပ်လျှင် သုံးရန်)
    getHistory: async (sessionId: number) => {
        const response = await axios.get(`/api/chat/${sessionId}`);
        return response.data.data;
    }
};