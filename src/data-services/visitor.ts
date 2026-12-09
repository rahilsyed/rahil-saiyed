import api from "../api/axios";
import { getVisitorData } from "../utilities/helpers";

export const _trackVisitor = async () => {
    try {
        const response = await api.post('/api/visitor/track', getVisitorData());
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to track visitor');
    }
}
export const _getVisitorsData = async()=>{
    try{
        const response = await api.get('/api/visitor/getAll');
        return response.data
    }catch(error:any){
        throw new Error(error.response?.data?.message || 'Failed to fetch data from api')
    }
}

export const _deleteVisitorData = async(id:string)=>{
    try{
        const response = await api.delete(`/api/visitor/deleteOne/${id}`);
        return response.data;
    }catch(error:any){
        throw new Error(error.response?.data?.message || 'Failed to delete visitor data');
    }
}