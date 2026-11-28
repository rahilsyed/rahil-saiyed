import api from "../api/axios";

export const _login = async (email: string, password: string) => {
    try {
        const response = await api.post('/api/user/login', { email, password });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Login failed');
    }
}


