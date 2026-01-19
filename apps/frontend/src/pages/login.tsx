/******************************************************************************
 * CitizenFix Frontend - Premium Login Page
 * 
 * "Master Pro" level login with:
 * - Glassmorphism design
 * - 3D animated background
 * - Role-based login (Citizen/Staff/Admin)
 * - Organization code validation
 * - Micro-animations everywhere
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
    LogIn,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Building2,
    User,
    Shield,
    ChevronRight,
    Sparkles,
    Zap,
    ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

type UserRole = 'citizen' | 'staff' | 'admin';

interface LoginForm {
    email: string;
    password: string;
    organizationCode: string;
}

// =============================================================================
// ANIMATED BACKGROUND
// =============================================================================

function AnimatedBackground() {
    return (
        <div className="fixed inset-0 -z-10 overflow-hidden">
            {/* Base gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-primary-950 to-surface-950" />

            {/* Animated orbs */}
            <motion.div
                className="absolute w-[800px] h-[800px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
                    top: '-20%',
                    left: '-10%',
                }}
                animate={{
                    scale: [1, 1.2, 1],
                    x: [0, 50, 0],
                    y: [0, 30, 0],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            <motion.div
                className="absolute w-[600px] h-[600px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(236,72,153,0.25) 0%, transparent 70%)',
                    bottom: '-10%',
                    right: '-5%',
                }}
                animate={{
                    scale: [1, 1.3, 1],
                    x: [0, -40, 0],
                    y: [0, -50, 0],
                }}
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            <motion.div
                className="absolute w-[400px] h-[400px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)',
                    top: '40%',
                    left: '50%',
                }}
                animate={{
                    scale: [1, 1.4, 1],
                    rotate: [0, 180, 360],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />

            {/* Grid overlay */}
            <div
                className="absolute inset-0 opacity-20"
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
                    `,
                    backgroundSize: '50px 50px',
                }}
            />

            {/* Floating particles */}
            {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white/30 rounded-full"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                    }}
                    animate={{
                        y: [-20, 20],
                        opacity: [0.2, 0.8, 0.2],
                    }}
                    transition={{
                        duration: 3 + Math.random() * 4,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                    }}
                />
            ))}
        </div>
    );
}

// =============================================================================
// ROLE SELECTOR
// =============================================================================

interface RoleSelectorProps {
    selectedRole: UserRole;
    onSelect: (role: UserRole) => void;
}

function RoleSelector({ selectedRole, onSelect }: RoleSelectorProps) {
    const roles: { id: UserRole; label: string; icon: React.ReactNode; description: string }[] = [
        {
            id: 'citizen',
            label: 'Công dân',
            icon: <User className="w-5 h-5" />,
            description: 'Báo cáo sự cố đô thị'
        },
        {
            id: 'staff',
            label: 'Đơn vị xử lý',
            icon: <Building2 className="w-5 h-5" />,
            description: 'Tiếp nhận & xử lý nhiệm vụ'
        },
        {
            id: 'admin',
            label: 'Quản trị viên',
            icon: <Shield className="w-5 h-5" />,
            description: 'Quản lý toàn bộ hệ thống'
        },
    ];

    return (
        <div className="grid grid-cols-3 gap-3 mb-8">
            {roles.map((role) => (
                <motion.button
                    key={role.id}
                    type="button"
                    onClick={() => onSelect(role.id)}
                    className={cn(
                        'relative p-4 rounded-xl border-2 transition-all duration-300 text-left group overflow-hidden',
                        selectedRole === role.id
                            ? 'border-primary-500 bg-primary-500/10'
                            : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    {/* Glow effect */}
                    {selectedRole === role.id && (
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-primary-500/20 to-accent-500/20"
                            layoutId="roleGlow"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                        />
                    )}

                    <div className="relative">
                        <div className={cn(
                            'w-10 h-10 rounded-lg flex items-center justify-center mb-2 transition-colors',
                            selectedRole === role.id
                                ? 'bg-primary-500 text-white'
                                : 'bg-white/10 text-white/70 group-hover:text-white'
                        )}>
                            {role.icon}
                        </div>
                        <div className={cn(
                            'font-semibold text-sm transition-colors',
                            selectedRole === role.id ? 'text-white' : 'text-white/80'
                        )}>
                            {role.label}
                        </div>
                        <div className="text-[10px] text-white/50 mt-1 leading-tight">
                            {role.description}
                        </div>
                    </div>

                    {/* Selected indicator */}
                    {selectedRole === role.id && (
                        <motion.div
                            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary-400"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring' }}
                        />
                    )}
                </motion.button>
            ))}
        </div>
    );
}

// =============================================================================
// LOGIN PAGE
// =============================================================================

export default function LoginPage() {
    const router = useRouter();
    const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<LoginForm>({
        email: '',
        password: '',
        organizationCode: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:4000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    organizationCode: selectedRole !== 'citizen' ? formData.organizationCode : undefined,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Handle different error formats
                let errorMessage = 'Đăng nhập thất bại';
                if (typeof data.error === 'string') {
                    errorMessage = data.error;
                } else if (data.error?.message) {
                    errorMessage = data.error.message;
                } else if (data.message) {
                    errorMessage = data.message;
                }
                throw new Error(errorMessage);
            }

            // Store tokens
            localStorage.setItem('accessToken', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.data.user));

            toast.success(`Chào mừng ${data.data.user.fullName}! 🎉`);

            // Redirect based on role
            if (data.data.user.role === 'admin') {
                router.push('/admin');
            } else if (data.data.user.role === 'staff') {
                router.push('/agency');
            } else {
                router.push('/');
            }
        } catch (error: any) {
            console.error('Login error:', error);
            toast.error(error.message || 'Đăng nhập thất bại');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Đăng nhập | CitizenFix</title>
            </Head>

            <AnimatedBackground />

            <div className="min-h-screen flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="w-full max-w-md"
                >
                    {/* Back to home */}
                    <Link href="/">
                        <motion.div
                            className="flex items-center gap-2 text-white/60 hover:text-white mb-8 cursor-pointer"
                            whileHover={{ x: -5 }}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="text-sm">Về trang chủ</span>
                        </motion.div>
                    </Link>

                    {/* Card */}
                    <div className="relative">
                        {/* Glow effect behind card */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 rounded-3xl blur-xl opacity-30" />

                        <div className="relative bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 p-8 shadow-2xl">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <motion.div
                                    className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 mb-4 shadow-lg shadow-primary-500/30"
                                    whileHover={{ rotate: [0, -10, 10, 0] }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <Sparkles className="w-8 h-8 text-white" />
                                </motion.div>
                                <h1 className="text-2xl font-display font-bold text-white mb-2">
                                    Đăng nhập CitizenFix
                                </h1>
                                <p className="text-white/60 text-sm">
                                    Nền tảng quản lý hạ tầng đô thị thông minh
                                </p>
                            </div>

                            {/* Role Selector */}
                            <RoleSelector selectedRole={selectedRole} onSelect={setSelectedRole} />

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Email */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/80">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="you@example.com"
                                            required
                                            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-primary-500 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/80">
                                        Mật khẩu
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            required
                                            className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-primary-500 focus:bg-white/10 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Organization Code (for Staff/Admin) */}
                                <AnimatePresence>
                                    {selectedRole !== 'citizen' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="space-y-2 overflow-hidden"
                                        >
                                            <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                                                <Zap className="w-4 h-4 text-warning-400" />
                                                Mã tổ chức / Mã quản trị
                                            </label>
                                            <div className="relative">
                                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                                <input
                                                    type="text"
                                                    name="organizationCode"
                                                    value={formData.organizationCode}
                                                    onChange={handleChange}
                                                    placeholder={selectedRole === 'admin' ? '211206' : 'SOGTVT, CTCS...'}
                                                    required
                                                    className="w-full pl-12 pr-4 py-3 bg-warning-500/10 border border-warning-500/30 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-warning-500 transition-all"
                                                />
                                            </div>
                                            <p className="text-xs text-warning-400/80">
                                                {selectedRole === 'admin'
                                                    ? 'Nhập mã quản trị viên được cấp'
                                                    : 'Nhập mã đơn vị được Admin cấp'}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Submit Button */}
                                <motion.button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-bold rounded-xl shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    {isLoading ? (
                                        <motion.div
                                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        />
                                    ) : (
                                        <>
                                            <LogIn className="w-5 h-5" />
                                            <span>Đăng nhập</span>
                                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            {/* Footer */}
                            <div className="mt-8 pt-6 border-t border-white/10 text-center">
                                <p className="text-white/50 text-sm">
                                    Chưa có tài khoản?{' '}
                                    <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium">
                                        Đăng ký ngay
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Demo credentials */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-6 p-4 bg-surface-900/50 backdrop-blur rounded-xl border border-white/10"
                    >
                        <p className="text-white/60 text-xs mb-2 font-medium">🔐 Tài khoản demo:</p>
                        <div className="space-y-1 text-xs text-white/40">
                            <p>Admin: admin@citizenfix.vn / Admin@123 / Mã: 211206</p>
                            <p>Hoặc đăng ký tài khoản mới</p>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </>
    );
}
