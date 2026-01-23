{/**import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import axios from 'axios';
import { CrewMember, CrewFilterPayload } from '@/types/crew';
interface CrewFilters {
    search :string;
    companyId: string;
    shipName:string;
    rank: string;
    status:string;
}

interface CrewState {
    data: CrewMember[];
    filters: CrewFilters;
    loading: boolean;
    error: string | null;
}

const initialState:CrewState = {
    data:[],
    filters: {
        search:'',
        companyId:'All Companies',
        shipName:'All Ships',
        rank:'All Rank',
        status:'All Status',
    },
    loading: false,
    error: null,
};

interface RootState {
    crew: CrewState;
}

export const fetchFilteredCrew = createAsyncThunk('users/fetchFiltered', async(_,{getState})=> {
    const state = getState() as any;
    const currentFilters = state.crew.filters;

    const response = await axios.post('/api/crew/filter', currentFilters);
    return response.data;
});

const crewSlice = createSlice({
    name:'crew',
    initialState,
    reducers:{
        setCrewFilter: (state, action:PayloadAction<Partial<CrewFilters>>)=>{
            state.filters ={...state.filters, ...action.payload};
        },
        resetCrewFilters: (state) => {
            state.filters = initialState.filters;
        }
    },
    extraReducers: (builder)=>{
        builder
            .addCase(fetchFilteredCrew.pending, (state)=> {state.loading=true;})
            .addCase(fetchFilteredCrew.fulfilled,(state,action)=>{
                state.loading=false;
                state.data=action.payload;
            });
    }
});

export const {setCrewFilter, resetCrewFilters} = crewSlice.actions;
export default crewSlice.reducer;

*/}