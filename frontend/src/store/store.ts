import { configureStore } from '@reduxjs/toolkit';
import { taskManagementApi } from '../services/api';
import { uiReducer } from './uiSlice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    [taskManagementApi.reducerPath]: taskManagementApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(taskManagementApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
