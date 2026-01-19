/******************************************************************************
 * CitizenFix Frontend - Layout Component
 * 
 * Main layout wrapper with Header, Footer, and animated page transitions
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Header from './Header';
import Chatbot from './Chatbot';
import EmergencySOSButton from './EmergencySOSButton';
import { cn } from '@/lib/utils';
import { Toaster } from 'react-hot-toast';

// =============================================================================
// TYPES
// =============================================================================

interface LayoutProps {
    children: React.ReactNode;
    className?: string;
    fullWidth?: boolean;
    noPadding?: boolean;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function Layout({
    children,
    className,
    fullWidth = false,
    noPadding = false,
}: LayoutProps) {
    return (
        <div className="min-h-screen flex flex-col bg-mesh">
            {/* Toast Notifications */}
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#fff',
                        color: '#0f172a',
                        borderRadius: '12px',
                        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
                    },
                    success: {
                        iconTheme: {
                            primary: '#22c55e',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#ef4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />

            {/* Header */}
            <Header />

            {/* Main Content */}
            <main className="flex-1">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                        !fullWidth && 'container-app',
                        !noPadding && 'py-8 md:py-12',
                        className
                    )}
                >
                    {children}
                </motion.div>
            </main>

            {/* Emergency SOS Button */}
            <EmergencySOSButton />

            {/* Chatbot */}
            <Chatbot />

            {/* Footer */}
            <footer className="border-t border-surface-100 dark:border-surface-800 bg-white/50 dark:bg-surface-900/50 backdrop-blur-xl">
                <div className="container-app py-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        {/* Logo & Copyright */}
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                <span className="text-white font-bold text-sm">CF</span>
                            </div>
                            <div>
                                <span className="font-display font-bold text-surface-900 dark:text-surface-100">
                                    CitizenFix
                                </span>
                                <p className="text-xs text-surface-500">
                                    © 2026 CitizenFix. All rights reserved.
                                </p>
                            </div>
                        </div>

                        {/* Links */}
                        <div className="flex items-center gap-6 text-sm text-surface-500 dark:text-surface-400">
                            <a href="#" className="hover:text-primary-500 transition-colors">
                                Về chúng tôi
                            </a>
                            <a href="#" className="hover:text-primary-500 transition-colors">
                                Điều khoản
                            </a>
                            <a href="#" className="hover:text-primary-500 transition-colors">
                                Liên hệ
                            </a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Background Blobs */}
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="blob blob-1 w-96 h-96 bg-primary-400 top-0 left-0" />
                <div className="blob blob-2 w-96 h-96 bg-accent-400 top-1/2 right-0" />
                <div className="blob blob-3 w-96 h-96 bg-warning-400 bottom-0 left-1/3" />
            </div>
        </div>
    );
}
