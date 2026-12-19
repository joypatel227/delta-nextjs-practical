'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useProductStore from '@/store/useProductStore';

const formatINR = (value) =>
    `₹${Number(value).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

// Deduplicate concurrent GET /api/products requests (e.g. React Strict Mode in dev)
let inflightProductsPromise = null;

async function getProductsRequest() {
    if (!inflightProductsPromise) {
        inflightProductsPromise = (async () => {
            try {
                const response = await fetch('/api/products');
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch products');
                }

                return data.products || [];
            } finally {
                inflightProductsPromise = null;
            }
        })();
    }

    return inflightProductsPromise;
}

function CategoryCombobox({ categories, value, onChange }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open]);

    const query = value.trim().toLowerCase();
    const matchingCategories = useMemo(() => {
        if (!query) return categories;
        return categories.filter((cat) => cat.toLowerCase().includes(query));
    }, [categories, query]);

    const exactMatch = categories.some(
        (cat) => cat.toLowerCase() === query
    );

    return (
        <div ref={containerRef} className="relative">
            <div className="relative">
                <input
                    id="product-category"
                    type="text"
                    maxLength={50}
                    value={value}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setOpen(true);
                    }}
                    placeholder="Select or type a category"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                />
                <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Toggle category options"
                    onClick={() => setOpen((prev) => !prev)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-600"
                >
                    <svg
                        className={`h-4 w-4 transition-transform duration-150 ${
                            open ? 'rotate-180' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </button>
            </div>

            {open && (matchingCategories.length > 0 || (query && !exactMatch)) && (
                <div className="absolute right-0 left-0 z-30 mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ring-1 ring-slate-900/5">
                    {matchingCategories.map((cat) => {
                        const isSelected = cat.toLowerCase() === query;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                    onChange(cat);
                                    setOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                                    isSelected
                                        ? 'bg-blue-50 font-semibold text-blue-700'
                                        : 'text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span className="truncate">{cat}</span>
                                {isSelected && (
                                    <svg
                                        className="h-4 w-4 shrink-0 text-blue-600"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </button>
                        );
                    })}

                    {query && !exactMatch && (
                        <button
                            type="button"
                            onClick={() => {
                                onChange(value.trim());
                                setOpen(false);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                            <svg
                                className="h-4 w-4 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                            >
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            <span className="truncate">
                                Create &ldquo;{value.trim()}&rdquo;
                            </span>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function CategoryFilterDropdown({ categories, totalCount, value, onChange }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const isActive = value !== 'all';
    const activeLabel = isActive ? value : 'All Categories';

    return (
        <div ref={containerRef} className="relative min-w-0 shrink-0">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label="Filter by category"
                className={`inline-flex w-full min-w-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl border px-3 py-2.5 text-xs font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 sm:w-auto sm:gap-2.5 sm:px-3.5 sm:text-sm ${
                    isActive
                        ? 'border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-50'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
            >
                <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                    <svg
                        className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                    <span className="truncate sm:max-w-[150px]">{activeLabel}</span>
                </span>
                <svg
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </button>

            {open && (
                <div
                    role="listbox"
                    aria-label="Categories"
                    className="absolute left-0 z-30 mt-2 w-60 origin-top-left rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-lg ring-1 ring-slate-900/5 sm:right-0 sm:left-auto sm:origin-top-right"
                >
                    <button
                        type="button"
                        role="option"
                        aria-selected={value === 'all'}
                        onClick={() => {
                            onChange('all');
                            setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                            value === 'all'
                                ? 'bg-blue-50 font-semibold text-blue-700'
                                : 'text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    value === 'all' ? 'bg-blue-600' : 'bg-slate-300'
                                }`}
                            />
                            All Categories
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium tabular-nums text-slate-500">
                                {totalCount}
                            </span>
                            {value === 'all' && (
                                <svg
                                    className="h-4 w-4 text-blue-600"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                >
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            )}
                        </span>
                    </button>

                    {categories.length > 0 && (
                        <div className="my-1 border-t border-slate-100" />
                    )}

                    <div className="max-h-60 overflow-y-auto">
                        {categories.map((cat) => {
                            const isSelected = value === cat.name;
                            return (
                                <button
                                    key={cat.name}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(cat.name);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                                        isSelected
                                            ? 'bg-blue-50 font-semibold text-blue-700'
                                            : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    <span className="truncate pr-2">{cat.name}</span>
                                    <span className="flex shrink-0 items-center gap-2">
                                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium tabular-nums text-slate-500">
                                            {cat.count}
                                        </span>
                                        {isSelected && (
                                            <svg
                                                className="h-4 w-4 text-blue-600"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.2"
                                            >
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

const PRICE_SORT_OPTIONS = [
    { value: 'default', label: 'Default' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
];

function PriceSortDropdown({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const currentOption =
        PRICE_SORT_OPTIONS.find((opt) => opt.value === value) ||
        PRICE_SORT_OPTIONS[0];
    const isActive = value !== 'default';

    const mobileLabel =
        value === 'price-asc'
            ? 'Low → High'
            : value === 'price-desc'
              ? 'High → Low'
              : 'Sort Price';

    return (
        <div ref={containerRef} className="relative min-w-0 shrink-0">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label="Sort by price"
                className={`inline-flex w-full min-w-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl border px-3 py-2.5 text-xs font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 sm:w-auto sm:gap-2.5 sm:px-3.5 sm:text-sm ${
                    isActive
                        ? 'border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-50'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
            >
                <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                    <svg
                        className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 6h18" />
                        <path d="M7 12h10" />
                        <path d="M10 18h4" />
                    </svg>
                    <span className="truncate sm:hidden">{mobileLabel}</span>
                    <span className="hidden sm:inline">
                        {isActive ? currentOption.label : 'Sort by Price'}
                    </span>
                </span>
                <svg
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </button>

            {open && (
                <div
                    role="listbox"
                    aria-label="Sort by price options"
                    className="absolute right-0 z-30 mt-2 w-52 origin-top-right rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-lg ring-1 ring-slate-900/5"
                >
                    {PRICE_SORT_OPTIONS.map((option) => {
                        const isSelected = value === option.value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                    onChange(option.value);
                                    setOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                                    isSelected
                                        ? 'bg-blue-50 font-semibold text-blue-700'
                                        : 'text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span>{option.label}</span>
                                {isSelected && (
                                    <svg
                                        className="h-4 w-4 shrink-0 text-blue-600"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function ProductsPage() {
    // Product list state
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState('');

    // Zustand filter store (search text + selected category)
    const searchQuery = useProductStore((state) => state.searchQuery);
    const selectedCategory = useProductStore((state) => state.selectedCategory);
    const setSearchQuery = useProductStore((state) => state.setSearchQuery);
    const setSelectedCategory = useProductStore(
        (state) => state.setSelectedCategory
    );
    const resetFilters = useProductStore((state) => state.resetFilters);

    // Price sort state
    const [priceSort, setPriceSort] = useState('default');

    // Modal & form state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    // Delete modal state
    const [productToDelete, setProductToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');

    // Toast feedback state
    const [toast, setToast] = useState(null); // { type: 'success' | 'warning', text: string }

    const nameInputRef = useRef(null);

    // Fetch products from GET /api/products (used by Retry)
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setFetchError('');

            const list = await getProductsRequest();
            setProducts(list);
            return true;
        } catch (err) {
            setFetchError(err.message || 'Failed to fetch products');
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        const loadInitialProducts = async () => {
            try {
                const list = await getProductsRequest();

                if (active) {
                    setProducts(list);
                    setFetchError('');
                }
            } catch (err) {
                if (active) {
                    setFetchError(err.message || 'Failed to fetch products');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadInitialProducts();

        return () => {
            active = false;
        };
    }, []);

    // Auto-dismiss toast
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    // Modal focus & Escape key handling
    useEffect(() => {
        if (!isAddModalOpen) return;

        const focusTimer = setTimeout(() => {
            nameInputRef.current?.focus();
        }, 20);

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !saving) {
                setIsAddModalOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(focusTimer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isAddModalOpen, saving]);

    const openAddModal = () => {
        setFormError('');
        setIsAddModalOpen(true);
    };

    const closeAddModal = () => {
        if (saving) return;
        setIsAddModalOpen(false);
        setFormError('');
    };

    // Derived categories with counts for filter dropdown, modal combobox & summary metrics
    const categoryStats = useMemo(() => {
        const counts = new Map();
        for (const p of products) {
            const cat = p.category?.trim();
            if (!cat) continue;
            counts.set(cat, (counts.get(cat) || 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [products]);

    const categories = useMemo(
        () => categoryStats.map((c) => c.name),
        [categoryStats]
    );

    // Filtered & sorted product list (filters by both searchQuery and selectedCategory)
    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const list = products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'all' ||
                product.category?.trim() === selectedCategory;

            const matchesSearch =
                !query ||
                product.name?.toLowerCase().includes(query) ||
                product.category?.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });

        if (priceSort === 'price-asc') {
            return [...list].sort((a, b) => Number(a.price) - Number(b.price));
        }
        if (priceSort === 'price-desc') {
            return [...list].sort((a, b) => Number(b.price) - Number(a.price));
        }

        return list;
    }, [products, searchQuery, selectedCategory, priceSort]);

    // Summary metrics
    const stats = useMemo(() => {
        const count = products.length;
        const totalValue = products.reduce(
            (sum, p) => sum + Number(p.price || 0),
            0
        );
        const avgPrice = count > 0 ? totalValue / count : 0;

        return {
            count,
            categoryCount: categories.length,
            avgPrice,
        };
    }, [products, categories]);

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        selectedCategory !== 'all' ||
        priceSort !== 'default';

    const clearFilters = () => {
        resetFilters();
        setPriceSort('default');
    };

    // POST /api/products
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        const trimmedName = name.trim();
        const trimmedCategory = category.trim();
        const numericPrice = Number(price);

        if (!trimmedName || !trimmedCategory || price === '') {
            setFormError('Please fill in all required fields.');
            return;
        }

        if (trimmedName.length > 100) {
            setFormError('Product name must be 100 characters or fewer.');
            return;
        }

        if (trimmedCategory.length > 50) {
            setFormError('Category must be 50 characters or fewer.');
            return;
        }

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            setFormError('Please enter a valid price greater than 0.');
            return;
        }

        try {
            setSaving(true);

            const response = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: trimmedName,
                    category: trimmedCategory,
                    price: numericPrice,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add product');
            }

            if (data.product) {
                setProducts((prev) => [...prev, data.product]);
            }

            setName('');
            setCategory('');
            setPrice('');
            setIsAddModalOpen(false);

            setToast({
                type: 'success',
                text: `"${trimmedName}" was added to the catalog.`,
            });
        } catch (err) {
            setFormError(err.message || 'Failed to add product');
        } finally {
            setSaving(false);
        }
    };

    // DELETE /api/products/[id]
    const handleDelete = async () => {
        if (!productToDelete) return;
        const target = productToDelete;
        setDeleteError('');

        try {
            setDeletingId(target.id);

            const response = await fetch(`/api/products/${target.id}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete product');
            }

            setProducts((prev) => prev.filter((p) => p.id !== target.id));
            setProductToDelete(null);
            setToast({
                type: 'success',
                text: `"${target.name}" was removed from the catalog.`,
            });
        } catch (err) {
            setDeleteError(err.message || 'Failed to delete product');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {/* Page Header */}
                <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Product Catalog
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage inventory items, categories, and pricing.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:scale-[0.99] sm:w-auto"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.25"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            Add Product
                        </button>
                    </div>
                </header>

                {/* Toast Notification */}
                {toast && (
                    <div
                        role="status"
                        className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xs ${
                            toast.type === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                    >
                        <div className="flex items-center gap-2.5">
                            <svg
                                className="h-4 w-4 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>{toast.text}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setToast(null)}
                            aria-label="Dismiss notification"
                            className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Summary Metrics */}
                <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Total Products
                        </p>
                        <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 sm:mt-2 sm:text-2xl">
                            {loading ? '—' : stats.count}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Categories
                        </p>
                        <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 sm:mt-2 sm:text-2xl">
                            {loading ? '—' : stats.categoryCount}
                        </p>
                    </div>

                    <div className="col-span-2 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:col-span-1 sm:p-5">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Average Price
                        </p>
                        <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 sm:mt-2 sm:text-2xl">
                            {loading ? '—' : formatINR(stats.avgPrice)}
                        </p>
                    </div>
                </section>

                {/* Fetch Error Banner */}
                {fetchError && (
                    <div
                        role="alert"
                        className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                        <div className="flex items-center gap-2.5 font-medium">
                            <svg
                                className="h-4 w-4 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>{fetchError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => fetchProducts()}
                            className="shrink-0 rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-900 transition hover:bg-red-200"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Product List Card */}
                <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                    {/* Search, Category & Price Sort Toolbar */}
                    <div className="border-b border-slate-200/80 p-4 sm:px-6">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
                            <div className="relative flex-1">
                                <svg
                                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search products..."
                                    aria-label="Search products"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-10 pl-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Clear search"
                                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
                                    >
                                        <svg
                                            className="h-3.5 w-3.5"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                        >
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                                <CategoryFilterDropdown
                                    categories={categoryStats}
                                    totalCount={products.length}
                                    value={selectedCategory}
                                    onChange={setSelectedCategory}
                                />

                                <PriceSortDropdown
                                    value={priceSort}
                                    onChange={setPriceSort}
                                />

                                {!loading && hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="col-span-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 sm:col-span-1"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Card List (<640px) */}
                    <div className="divide-y divide-slate-100 sm:hidden">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, idx) => (
                                <div key={idx} className="animate-pulse p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-slate-200/80" />
                                            <div className="space-y-2">
                                                <div className="h-4 w-32 rounded bg-slate-200/80" />
                                                <div className="h-5 w-20 rounded-full bg-slate-200/80" />
                                            </div>
                                        </div>
                                        <div className="h-4 w-16 rounded bg-slate-200/80" />
                                    </div>
                                </div>
                            ))
                        ) : filteredProducts.length > 0 ? (
                            filteredProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className="flex items-center justify-between gap-3 p-4 transition-colors active:bg-slate-50"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-600/10">
                                            {product.name
                                                ?.charAt(0)
                                                ?.toUpperCase() || 'P'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 text-sm font-medium leading-snug text-slate-900">
                                                {product.name}
                                            </p>
                                            <span className="mt-1 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200/70">
                                                {product.category}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="text-sm font-semibold tabular-nums text-slate-900">
                                            {formatINR(product.price)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setDeleteError('');
                                                setProductToDelete(product);
                                            }}
                                            disabled={deletingId === product.id}
                                            aria-label={`Delete ${product.name}`}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                        >
                                            <svg
                                                className="h-4 w-4"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.9"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                <path d="M10 11v6" />
                                                <path d="M14 11v6" />
                                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-12 text-center">
                                <p className="text-sm font-semibold text-slate-900">
                                    {hasActiveFilters
                                        ? 'No matching products'
                                        : 'No products yet'}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {hasActiveFilters
                                        ? 'Try adjusting your search query or category filter.'
                                        : 'Get started by adding your first product to the catalog.'}
                                </p>
                                {hasActiveFilters ? (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="mt-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Clear filters
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={openAddModal}
                                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                                    >
                                        + Add Product
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Tablet / Laptop / Desktop Table (>=640px) */}
                    <div className="hidden overflow-x-auto sm:block">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <th className="px-6 py-3.5">Product</th>
                                    <th className="px-6 py-3.5">Category</th>
                                    <th className="px-6 py-3.5 text-right">Price</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 text-sm">
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, idx) => (
                                        <tr key={idx} className="animate-pulse">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-lg bg-slate-200/80" />
                                                    <div className="h-4 w-40 rounded bg-slate-200/80" />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="h-6 w-24 rounded-full bg-slate-200/80" />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="ml-auto h-4 w-20 rounded bg-slate-200/80" />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="ml-auto h-8 w-8 rounded-lg bg-slate-200/80" />
                                            </td>
                                        </tr>
                                    ))
                                ) : filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => (
                                        <tr
                                            key={product.id}
                                            className="group transition-colors hover:bg-slate-50/90"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3.5">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-600/10">
                                                        {product.name
                                                            ?.charAt(0)
                                                            ?.toUpperCase() || 'P'}
                                                    </div>
                                                    <div className="font-medium text-slate-900">
                                                        {product.name}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200/70">
                                                    {product.category}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-right font-semibold tabular-nums text-slate-900">
                                                {formatINR(product.price)}
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteError('');
                                                        setProductToDelete(product);
                                                    }}
                                                    disabled={deletingId === product.id}
                                                    aria-label={`Delete ${product.name}`}
                                                    title="Delete product"
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.9"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                        <path d="M10 11v6" />
                                                        <path d="M14 11v6" />
                                                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-14 text-center">
                                            <div className="mx-auto flex max-w-sm flex-col items-center">
                                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                    <svg
                                                        className="h-6 w-6"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.75"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                                        <line x1="12" y1="22.08" x2="12" y2="12" />
                                                    </svg>
                                                </div>
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {hasActiveFilters
                                                        ? 'No matching products'
                                                        : 'No products yet'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {hasActiveFilters
                                                        ? 'Try adjusting your search query or category filter.'
                                                        : 'Get started by adding your first product to the catalog.'}
                                                </p>
                                                {hasActiveFilters ? (
                                                    <button
                                                        type="button"
                                                        onClick={clearFilters}
                                                        className="mt-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        Clear filters
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={openAddModal}
                                                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                                                    >
                                                        + Add Product
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Add Product Modal */}
            {isAddModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="add-product-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
                        onClick={closeAddModal}
                    />

                    {/* Modal Panel */}
                    <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                            <div>
                                <h2
                                    id="add-product-title"
                                    className="text-lg font-semibold text-slate-900"
                                >
                                    Add New Product
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Create a new item in your product catalog.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeAddModal}
                                disabled={saving}
                                aria-label="Close modal"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-6">
                            {formError && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                                >
                                    {formError}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="product-name"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Product Name
                                </label>
                                <input
                                    ref={nameInputRef}
                                    id="product-name"
                                    type="text"
                                    maxLength={100}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Wireless Mouse"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="product-category"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Category
                                </label>
                                <CategoryCombobox
                                    categories={categories}
                                    value={category}
                                    onChange={setCategory}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="product-price"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Price (₹)
                                </label>
                                <input
                                    id="product-price"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="e.g. 799.00"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeAddModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? 'Saving...' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {productToDelete && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-product-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
                        onClick={() => {
                            if (!deletingId) {
                                setProductToDelete(null);
                                setDeleteError('');
                            }
                        }}
                    />

                    <div className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                </svg>
                            </div>
                            <div>
                                <h2
                                    id="delete-product-title"
                                    className="text-base font-semibold text-slate-900"
                                >
                                    Delete Product
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Are you sure you want to delete{' '}
                                    <span className="font-medium text-slate-800">
                                        {productToDelete.name}
                                    </span>
                                    ? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        {deleteError && (
                            <div
                                role="alert"
                                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                            >
                                {deleteError}
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setProductToDelete(null);
                                    setDeleteError('');
                                }}
                                disabled={Boolean(deletingId)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={Boolean(deletingId)}
                                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deletingId ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
