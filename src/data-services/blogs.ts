import api from "../api/axios"
import type { BlogFormTypes } from "../types/Blogs";

export const _fetchBlogs = async () => {
    try {
        const response = await api.get('/api/blogs/getAllPosts');
        return response.data
    } catch (error: any) {
        throw new Error(error.response.data.message || 'Failed to fetch dashboard data');
    }
}


export const _addBlog = async (data: BlogFormTypes) => {
    try {
        const fd = new FormData();
        fd.append('title', data.title)
        fd.append('description', data.description);
        fd.append('category', data.category);
        if (data.image) fd.append('image', data.image);
        const response = await api.post('/api/blogs/add', fd);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to add blog');
    }
}