import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
  // Sidebar
  sidebarOpen: false,
  sidebarCollapsed: false,
  
  // Modals
  modals: {},
  
  // Loading states
  globalLoading: false,
  pageLoading: false,
  
  // Theme
  theme: 'light',
  
  // Notifications
  showNotifications: false,
  
  // Mobile
  isMobile: false,
  
  // Breadcrumbs
  breadcrumbs: [],
  
  // Page title
  pageTitle: '',
  
  // Filters and search
  activeFilters: {},
  searchQuery: '',
  
  // Table states
  tableStates: {},
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    toggleSidebarCollapse: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
    },

    // Modal actions
    openModal: (state, action) => {
      const { modalId, props = {} } = action.payload;
      state.modals[modalId] = {
        isOpen: true,
        props,
      };
    },
    closeModal: (state, action) => {
      const modalId = action.payload;
      if (state.modals[modalId]) {
        state.modals[modalId].isOpen = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(modalId => {
        state.modals[modalId].isOpen = false;
      });
    },

    // Loading actions
    setGlobalLoading: (state, action) => {
      state.globalLoading = action.payload;
    },
    setPageLoading: (state, action) => {
      state.pageLoading = action.payload;
    },

    // Theme actions
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },

    // Notification actions
    toggleNotifications: (state) => {
      state.showNotifications = !state.showNotifications;
    },
    setShowNotifications: (state, action) => {
      state.showNotifications = action.payload;
    },

    // Mobile actions
    setIsMobile: (state, action) => {
      state.isMobile = action.payload;
    },

    // Breadcrumb actions
    setBreadcrumbs: (state, action) => {
      state.breadcrumbs = action.payload;
    },
    addBreadcrumb: (state, action) => {
      state.breadcrumbs.push(action.payload);
    },
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },

    // Page title actions
    setPageTitle: (state, action) => {
      state.pageTitle = action.payload;
      // Also update document title
      document.title = action.payload ? `${action.payload} - CPMS` : 'CPMS';
    },

    // Filter and search actions
    setActiveFilters: (state, action) => {
      state.activeFilters = { ...state.activeFilters, ...action.payload };
    },
    clearActiveFilters: (state) => {
      state.activeFilters = {};
    },
    removeFilter: (state, action) => {
      const filterKey = action.payload;
      delete state.activeFilters[filterKey];
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    clearSearchQuery: (state) => {
      state.searchQuery = '';
    },

    // Table state actions
    setTableState: (state, action) => {
      const { tableId, tableState } = action.payload;
      state.tableStates[tableId] = {
        ...state.tableStates[tableId],
        ...tableState,
      };
    },
    clearTableState: (state, action) => {
      const tableId = action.payload;
      delete state.tableStates[tableId];
    },

    // Reset UI state
    resetUIState: () => initialState,
  },
});

export const {
  // Sidebar
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapse,
  setSidebarCollapsed,
  
  // Modals
  openModal,
  closeModal,
  closeAllModals,
  
  // Loading
  setGlobalLoading,
  setPageLoading,
  
  // Theme
  setTheme,
  toggleTheme,
  
  // Notifications
  toggleNotifications,
  setShowNotifications,
  
  // Mobile
  setIsMobile,
  
  // Breadcrumbs
  setBreadcrumbs,
  addBreadcrumb,
  clearBreadcrumbs,
  
  // Page title
  setPageTitle,
  
  // Filters and search
  setActiveFilters,
  clearActiveFilters,
  removeFilter,
  setSearchQuery,
  clearSearchQuery,
  
  // Table states
  setTableState,
  clearTableState,
  
  // Reset
  resetUIState,
} = uiSlice.actions;

// Selectors
export const selectUI = (state) => state.ui;
export const selectSidebarOpen = (state) => state.ui.sidebarOpen;
export const selectSidebarCollapsed = (state) => state.ui.sidebarCollapsed;
export const selectModals = (state) => state.ui.modals;
export const selectModal = (modalId) => (state) => state.ui.modals[modalId];
export const selectGlobalLoading = (state) => state.ui.globalLoading;
export const selectPageLoading = (state) => state.ui.pageLoading;
export const selectTheme = (state) => state.ui.theme;
export const selectShowNotifications = (state) => state.ui.showNotifications;
export const selectIsMobile = (state) => state.ui.isMobile;
export const selectBreadcrumbs = (state) => state.ui.breadcrumbs;
export const selectPageTitle = (state) => state.ui.pageTitle;
export const selectActiveFilters = (state) => state.ui.activeFilters;
export const selectSearchQuery = (state) => state.ui.searchQuery;
export const selectTableState = (tableId) => (state) => state.ui.tableStates[tableId];

export default uiSlice.reducer;