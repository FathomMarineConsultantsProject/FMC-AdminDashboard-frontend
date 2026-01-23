{/**

import {configureStore} from '@reduxjs/toolkit';
import crewReducer from './slices/crewSlice';
import companyReducer from './slices/companySlice';
import shipReducer from './slices/shipSlice';

export const store = configureStore({
    reducer:{
        crew:crewReducer,
        companies:companyReducer,
        ships:shipReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

 */}