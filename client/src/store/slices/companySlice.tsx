{/**
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import { fetchAllCompanies } from '@/features/crew/api';

interface CompanyState {
    list: any[];
    status:'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: CompanyState ={
    list: [],
    status: 'idle',
};

export const fetchCompanies = createAsyncThunk('companies/fetch', async ()=>{
    const response = await fetchAllCompanies();
    return response;
});

const companySlice = createSlice({
    name: 'companies',
    initialState,
    reducers: {},
    extraReducers: (builder)=>{
        builder.addCase(fetchCompanies.fulfilled,(state,action)=>{
            state.list = action.payload;
            state.status = 'succeeded';
        });
    },
});

export const selectAllCompanies =(state:any) => state.companies.list;
export default companySlice.reducer;
*/}