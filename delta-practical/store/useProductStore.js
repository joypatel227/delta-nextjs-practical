import { create } from 'zustand';

const useProductStore = create((set) => ({
    searchQuery: '',
    selectedCategory: 'all',

    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
    resetFilters: () => set({ searchQuery: '', selectedCategory: 'all' }),
}));

export default useProductStore;

