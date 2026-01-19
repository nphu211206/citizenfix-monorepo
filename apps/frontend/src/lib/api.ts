/******************************************************************************
 * CitizenFix Frontend - API Client
 * 
 * Axios client with interceptors and SWR hooks for data fetching
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import axios, { AxiosError, AxiosResponse } from 'axios';

// =============================================================================
// CONFIGURATION
// =============================================================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// =============================================================================
// AXIOS INSTANCE
// =============================================================================

export const api = axios.create({
    baseURL: `${API_URL}/api`,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// =============================================================================
// REQUEST INTERCEPTOR
// =============================================================================

api.interceptors.request.use(
    (config) => {
        // Fix double /api prefix if present
        if (config.url?.startsWith('/api/')) {
            config.url = config.url.substring(4);
        }

        // Add auth token if available
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        // Add request ID for tracing
        config.headers['X-Request-ID'] = generateRequestId();

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// =============================================================================
// RESPONSE INTERCEPTOR
// =============================================================================

api.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        // Handle common errors
        if (error.response) {
            const { status } = error.response;

            switch (status) {
                case 401:
                    // Handle unauthorized - redirect to login
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('refreshToken');
                        localStorage.removeItem('user');
                        window.location.href = '/login';
                    }
                    break;
                case 403:
                    // Handle forbidden
                    console.error('Access forbidden');
                    break;
                case 404:
                    console.error('Resource not found');
                    break;
                case 429:
                    console.error('Rate limited - too many requests');
                    break;
                case 500:
                    console.error('Server error');
                    break;
            }
        } else if (error.request) {
            // Network error
            console.error('Network error - no response received');
        }

        return Promise.reject(error);
    }
);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// =============================================================================
// API TYPES
// =============================================================================

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    meta?: {
        timestamp: string;
        requestId?: string;
    };
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasMore: boolean;
    };
}

export interface ApiError {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}

// =============================================================================
// API FUNCTIONS
// =============================================================================

// Reports
export const reportsApi = {
    getAll: (params?: Record<string, string | number>) =>
        api.get('/reports', { params }),

    getById: (id: string) => api.get(`/reports/${id}`),

    create: (data: FormData) =>
        api.post('/reports', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: string, data: Record<string, unknown>) =>
        api.put(`/reports/${id}`, data),

    delete: (id: string) => api.delete(`/reports/${id}`),

    getStats: () => api.get('/reports/stats'),

    getCategoryStats: () => api.get('/reports/stats/categories'),

    getDistrictStats: () => api.get('/reports/stats/districts'),

    getMonthlyStats: () => api.get('/reports/stats/monthly'),
};

// Categories
export const categoriesApi = {
    getAll: (activeOnly = true) =>
        api.get('/categories', { params: { activeOnly } }),

    getById: (id: number) => api.get(`/categories/${id}`),
};

// Health
export const healthApi = {
    check: () => axios.get(`${API_URL}/health`),
    ready: () => axios.get(`${API_URL}/health/ready`),
};

// =============================================================================
// SWR FETCHER
// =============================================================================

export const fetcher = async (url: string) => {
    const response = await api.get(url);
    return response.data;
};

export default api;
