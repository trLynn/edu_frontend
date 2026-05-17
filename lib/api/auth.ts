import axios from "../axios";

export const authApi = {
  // 1. Get the CSRF Cookie from Laravel (Must be called before login)
  getCsrfCookie: async () => {
    return await axios.get("/sanctum/csrf-cookie");
  },

  // 2. Login
  login: async (credentials: { email: string; password: string }) => {
    await authApi.getCsrfCookie();
    return await axios.post("/login", credentials);
  },

  register: async (data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => {
    await authApi.getCsrfCookie();
    return await axios.post("/register", data);
  },

  // 3. Logout
  logout: async () => {
    return await axios.post("/logout");
  },

  // 4. Get Current Logged-in User
  getUser: async () => {
    const response = await axios.get("/api/user");
    return response.data;
  },
};
