{/**import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import {fetchAllShips} from '@/features/crew/api';
import { Ships } from "@/types/ship";

interface RootState {
    ships:ShipState;
}
interface ShipState {
    list: Ships[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: ShipState = {
    list:[],
    status:'idle',
}

export const fetchShips = createAsyncThunk('ships/fetch', async ()=> {
    const response = await fetchAllShips();
    return response;
});

const  shipSlice = createSlice({
    name: 'ships',
    initialState,
    reducers:{},
    extraReducers: (builder)=> {
        builder.addCase(fetchShips.fulfilled,(state, action)=>{
            state.list = action.payload;
            state.status = 'succeeded';
        });
    },
});
export default shipSlice.reducer;


const selectAllShips = (state:RootState) => state.ships.list;

export const selectShipsByCompany = createSelector(
    [selectAllShips, (state:RootState, companyId: string | null)=> companyId],
    (ships,companyId)=>{
        if(!companyId || companyId === "All Companies")
        {
            return ships;
        }
        return ships.filter((ship)=>String(ship.company_id) === String(companyId));
    }
);
*/}