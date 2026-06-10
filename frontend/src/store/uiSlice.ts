import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TaskStatus } from '../types/api';

export type AppPage = 'dashboard' | 'users' | 'tasks';

type UiState = {
  activePage: AppPage;
  sidebarOpen: boolean;
  userSearch: string;
  taskSearch: string;
  taskStatus: TaskStatus | 'ALL';
  taskUserId: string | 'ALL';
};

const initialState: UiState = {
  activePage: 'dashboard',
  sidebarOpen: false,
  userSearch: '',
  taskSearch: '',
  taskStatus: 'ALL',
  taskUserId: 'ALL',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActivePage(state, action: PayloadAction<AppPage>) {
      state.activePage = action.payload;
      state.sidebarOpen = false;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    setUserSearch(state, action: PayloadAction<string>) {
      state.userSearch = action.payload;
    },
    setTaskSearch(state, action: PayloadAction<string>) {
      state.taskSearch = action.payload;
    },
    setTaskStatus(state, action: PayloadAction<TaskStatus | 'ALL'>) {
      state.taskStatus = action.payload;
    },
    setTaskUserId(state, action: PayloadAction<string | 'ALL'>) {
      state.taskUserId = action.payload;
    },
  },
});

export const {
  setActivePage,
  setSidebarOpen,
  setTaskSearch,
  setTaskStatus,
  setTaskUserId,
  setUserSearch,
} = uiSlice.actions;

export const uiReducer = uiSlice.reducer;
