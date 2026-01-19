/******************************************************************************
 * CitizenFix Frontend - Register Page
 * 
 * Premium registration with:
 * - Glassmorphism design
 * - Role selection (Citizen/Staff/Admin)
 * - Organization code for Staff/Admin
 * - Real-time validation
 * - Smooth animations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
    User,
    Mail,
    Lock,
    Phone,
    Building2,
    Shield,
    Eye,
    EyeOff,
    ArrowRight,
    CheckCircle,
    Sparkles,
    UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';

// =============================================================================
// ROLE OPTIONS
// =============================================================================

const roles = [
    {
        id: 'citizen',
        label: 'Công dân',
        description: 'Báo cáo sự cố',
        icon: User,
        color: 'from-primary-500 to-primary-600'
    },
    {
        id: 'staff',
        label: 'Đơn vị xử lý',
        description: 'Tiếp nhận & xử lý',
        icon: Building2,
        color: 'from-accent-500 to-accent-600'
    },
    {
        id: 'admin',
        label: 'Quản trị viên',
        description: 'Quản lý hệ thống',
        icon: Shield,
        color: 'from-warning-500 to-danger-500'
    }
];

// =============================================================================
// REGISTER PAGE
// =============================================================================

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState('citizen');
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        organizationCode: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const needsOrgCode = selectedRole === 'staff' || selectedRole === 'admin';

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Vui lòng nhập họ tên';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Vui lòng nhập email';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!formData.password) {
            newErrors.password = 'Vui lòng nhập mật khẩu';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        }

        if (needsOrgCode && !formData.organizationCode.trim()) {
            newErrors.organizationCode = 'Vui lòng nhập mã tổ chức';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Vui lòng kiểm tra lại thông tin');
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:4000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    email: formData.email,
                    phone: formData.phone || undefined,
                    password: formData.password,
                    role: selectedRole,
                    organizationCode: needsOrgCode ? formData.organizationCode : undefined
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Đăng ký thất bại');
            }

            // Save tokens
            localStorage.setItem('accessToken', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.data.user));

            toast.success('Đăng ký thành công! 🎉');

            // Redirect based on role
            if (selectedRole === 'admin') {
                router.push('/admin');
            } else if (selectedRole === 'staff') {
                router.push('/agency');
            } else {
                router.push('/');
            }
        } catch (error: any) {
            toast.error(error.message || 'Đăng ký thất bại');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Đăng ký | CitizenFix</title>
            </Head>

            <div className="min-h-screen bg-gradient-to-br from-surface-950 via-primary-950 to-surface-950 flex items-center justify-center p-4 relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(5)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full mix-blend-screen filter blur-3xl opacity-30"
                            style={{
                                background: `radial-gradient(circle, ${i % 2 === 0 ? '#10B981' : '#6366F1'} 0%, transparent 70%)`,
                                width: `${300 + i * 100}px`,
                                height: `${300 + i * 100}px`,
                            }}
                            animate={{
                                x: [0, 100, 0],
                                y: [0, 50, 0],
                                scale: [1, 1.2, 1],
                            }}
                            transition={{
                                duration: 10 + i * 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: i * 0.5,
                            }}
                            initial={{
                                left: `${10 + i * 20}%`,
                                top: `${10 + i * 15}%`,
                            }}
                        />
                    ))}
                </div>

                {/* Register Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative z-10 w-full max-w-lg"
                >
                    <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
                        {/* Header */}
                        <div className="p-8 text-center border-b border-white/10">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', delay: 0.2 }}
                                className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center"
                            >
                                <UserPlus className="w-8 h-8 text-white" />
                            </motion.div>
                            <h1 className="text-2xl font-bold text-white mb-2">Tạo tài khoản mới</h1>
                            <p className="text-white/60 text-sm">
                                Tham gia cùng cộng đồng xây dựng thành phố
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            {/* Role Selection */}
                            <div className="space-y-3">
                                <label className="text-sm font-medium text-white/80">Bạn là</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {roles.map((role) => (
                                        <motion.button
                                            key={role.id}
                                            type="button"
                                            onClick={() => setSelectedRole(role.id)}
                                            className={cn(
                                                "p-4 rounded-xl border-2 transition-all text-center",
                                                selectedRole === role.id
                                                    ? `border-primary-400 bg-gradient-to-br ${role.color}`
                                                    : "border-white/20 bg-white/5 hover:border-white/40"
                                            )}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <role.icon className={cn(
                                                "w-6 h-6 mx-auto mb-2",
                                                selectedRole === role.id ? "text-white" : "text-white/60"
                                            )} />
                                            <div className={cn(
                                                "text-xs font-medium",
                                                selectedRole === role.id ? "text-white" : "text-white/80"
                                            )}>
                                                {role.label}
                                            </div>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            {/* Full Name */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/80">Họ và tên</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className={cn(
                                            "w-full pl-12 pr-4 py-3 bg-white/10 border rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none",
                                            errors.fullName ? "border-danger-500" : "border-white/20"
                                        )}
                                        placeholder="Nguyễn Văn A"
                                    />
                                </div>
                                {errors.fullName && <p className="text-danger-400 text-xs">{errors.fullName}</p>}
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/80">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className={cn(
                                            "w-full pl-12 pr-4 py-3 bg-white/10 border rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none",
                                            errors.email ? "border-danger-500" : "border-white/20"
                                        )}
                                        placeholder="email@example.com"
                                    />
                                </div>
                                {errors.email && <p className="text-danger-400 text-xs">{errors.email}</p>}
                            </div>

                            {/* Phone */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/80">Số điện thoại (tùy chọn)</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                        placeholder="0912345678"
                                    />
                                </div>
                            </div>

                            {/* Organization Code (conditional) */}
                            <AnimatePresence>
                                {needsOrgCode && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2"
                                    >
                                        <label className="text-sm font-medium text-warning-400 flex items-center gap-2">
                                            <Sparkles className="w-4 h-4" />
                                            Mã tổ chức / Mã quản trị
                                        </label>
                                        <div className="relative">
                                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warning-400/60" />
                                            <input
                                                type="text"
                                                value={formData.organizationCode}
                                                onChange={(e) => setFormData({ ...formData, organizationCode: e.target.value })}
                                                className={cn(
                                                    "w-full pl-12 pr-4 py-3 bg-warning-500/10 border rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-warning-500 focus:border-transparent outline-none",
                                                    errors.organizationCode ? "border-danger-500" : "border-warning-500/30"
                                                )}
                                                placeholder="VD: SOGTVT, 211206"
                                            />
                                        </div>
                                        {errors.organizationCode && <p className="text-danger-400 text-xs">{errors.organizationCode}</p>}
                                        <p className="text-xs text-warning-400/60">
                                            Mã được cấp bởi quản trị viên hệ thống
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Password */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/80">Mật khẩu</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className={cn(
                                            "w-full pl-12 pr-12 py-3 bg-white/10 border rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none",
                                            errors.password ? "border-danger-500" : "border-white/20"
                                        )}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-danger-400 text-xs">{errors.password}</p>}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/80">Xác nhận mật khẩu</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        className={cn(
                                            "w-full pl-12 pr-12 py-3 bg-white/10 border rounded-xl text-white placeholder-white/40 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none",
                                            errors.confirmPassword ? "border-danger-500" : "border-white/20"
                                        )}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.confirmPassword && <p className="text-danger-400 text-xs">{errors.confirmPassword}</p>}
                            </div>

                            {/* Submit Button */}
                            <motion.button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-shadow disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                {isLoading ? (
                                    <motion.div
                                        className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    />
                                ) : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Đăng ký
                                    </>
                                )}
                            </motion.button>

                            {/* Login Link */}
                            <p className="text-center text-white/60">
                                Đã có tài khoản?{' '}
                                <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium">
                                    Đăng nhập ngay
                                </Link>
                            </p>
                        </form>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
