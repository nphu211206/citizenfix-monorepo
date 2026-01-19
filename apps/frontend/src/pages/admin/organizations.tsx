/******************************************************************************
 * CitizenFix - Organization Management Page
 * 
 * Admin page for managing organizations with:
 * - Create new organizations with auto-generated access codes
 * - Copy access codes for sharing
 * - View organization stats
 * - Manage staff members
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Head from 'next/head';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import {
    Building2,
    Plus,
    Copy,
    Check,
    Users,
    FileText,
    TrendingUp,
    Mail,
    Phone,
    MapPin,
    RefreshCw,
    Edit2,
    Trash2,
    X,
    Eye,
    Sparkles,
    Shield,
    Activity
} from 'lucide-react';

// =============================================================================
// TYPES
// =============================================================================

interface Organization {
    id: number;
    name: string;
    code: string;
    accessCode: string;
    description: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    isActive: boolean;
    stats: {
        totalAssigned: number;
        totalCompleted: number;
        completionRate: number;
    };
    createdAt: string;
}

// =============================================================================
// API FETCHER
// =============================================================================

const fetcher = async (url: string) => {
    const res = await fetch(url);
    const data = await res.json();
    if (!data.success) throw new Error(data.error?.message || 'Lỗi tải dữ liệu');
    return data.data;
};

// =============================================================================
// ORGANIZATION CARD COMPONENT
// =============================================================================

function OrganizationCard({ org, onCopyCode, onEdit, onRefreshCode, onViewStaff }: {
    org: Organization;
    onCopyCode: (code: string) => void;
    onEdit: (org: Organization) => void;
    onRefreshCode: (id: number) => void;
    onViewStaff: (org: Organization) => void;
}) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(org.accessCode);
        setCopied(true);
        onCopyCode(org.accessCode);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative group bg-white dark:bg-surface-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-surface-200/50 dark:border-surface-700/50 overflow-hidden"
        >
            {/* Gradient Background - MUST have pointer-events-none to not block clicks */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-accent-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* Status Badge */}
            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${org.isActive
                ? 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400'
                : 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-400'
                }`}>
                {org.isActive ? '🟢 Hoạt động' : '⚫ Tạm dừng'}
            </div>

            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    {org.name.charAt(0)}
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-1">
                        {org.name}
                    </h3>
                    <p className="text-sm text-surface-500 dark:text-surface-400">
                        Mã: <span className="font-mono font-medium text-primary-600">{org.code}</span>
                    </p>
                </div>
            </div>

            {/* Access Code Section - HIGHLIGHTED */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 border border-primary-200/50 dark:border-primary-700/30">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Mã truy cập cho đối tác
                    </span>
                    <button
                        onClick={() => onRefreshCode(org.id)}
                        className="p-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/30 text-primary-600 transition-colors"
                        title="Tạo mã mới"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <code className="flex-1 px-4 py-3 bg-white dark:bg-surface-800 rounded-lg font-mono text-lg tracking-wider text-surface-900 dark:text-white border border-primary-200 dark:border-primary-700/50">
                        {org.accessCode || '--------'}
                    </code>
                    <button
                        onClick={handleCopy}
                        className={`p-3 rounded-lg transition-all duration-300 ${copied
                            ? 'bg-success-500 text-white'
                            : 'bg-primary-500 text-white hover:bg-primary-600'
                            }`}
                        title="Sao chép mã"
                    >
                        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                </div>
                <p className="mt-2 text-xs text-primary-600/70 dark:text-primary-400/70">
                    Đối tác sử dụng mã này khi đăng ký tài khoản quản lý
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="text-center p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                    <div className="text-2xl font-bold text-surface-900 dark:text-white">
                        {org.stats.totalAssigned}
                    </div>
                    <div className="text-xs text-surface-500 dark:text-surface-400">Đã giao</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-success-50 dark:bg-success-900/20">
                    <div className="text-2xl font-bold text-success-600 dark:text-success-400">
                        {org.stats.totalCompleted}
                    </div>
                    <div className="text-xs text-surface-500 dark:text-surface-400">Hoàn thành</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                    <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                        {org.stats.completionRate}%
                    </div>
                    <div className="text-xs text-surface-500 dark:text-surface-400">Tỷ lệ</div>
                </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 text-sm text-surface-600 dark:text-surface-400 mb-6">
                {org.address && (
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary-500" />
                        <span className="truncate">{org.address}</span>
                    </div>
                )}
                {org.phone && (
                    <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-primary-500" />
                        <span>{org.phone}</span>
                    </div>
                )}
                {org.email && (
                    <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-primary-500" />
                        <span className="truncate">{org.email}</span>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
                <button
                    onClick={() => onEdit(org)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors font-medium"
                >
                    <Edit2 className="w-4 h-4" />
                    Chỉnh sửa
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors font-medium"
                    onClick={() => onViewStaff(org)}
                >
                    <Users className="w-4 h-4" />
                    Xem nhân viên
                </button>
            </div>
        </motion.div>
    );
}

// =============================================================================
// CREATE ORGANIZATION MODAL
// =============================================================================

function CreateOrgModal({ isOpen, onClose, onSuccess }: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [form, setForm] = useState({
        name: '',
        code: '',
        description: '',
        address: '',
        phone: '',
        email: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.code) {
            toast.error('Vui lòng nhập tên và mã tổ chức');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/organizations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (!data.success) throw new Error(data.error?.message);

            toast.success(`Đã tạo tổ chức! Mã truy cập: ${data.data.accessCode}`);
            onSuccess();
            onClose();
            setForm({ name: '', code: '', description: '', address: '', phone: '', email: '' });
        } catch (err: any) {
            toast.error(err.message || 'Lỗi tạo tổ chức');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-lg bg-white dark:bg-surface-800 rounded-3xl shadow-2xl overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-6 bg-gradient-to-r from-primary-500 to-primary-600">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                                    <Building2 className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Tạo Tổ Chức Mới</h2>
                                    <p className="text-white/70 text-sm">Mã truy cập sẽ được tạo tự động</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                    Tên tổ chức *
                                </label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    placeholder="VD: Sở GTVT TP.HCM"
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                    Mã viết tắt *
                                </label>
                                <input
                                    type="text"
                                    value={form.code}
                                    onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                                    placeholder="VD: SOGTVT"
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-mono"
                                    required
                                    maxLength={10}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                Mô tả
                            </label>
                            <textarea
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                placeholder="Mô tả ngắn về tổ chức..."
                                rows={2}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                Địa chỉ
                            </label>
                            <input
                                type="text"
                                value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })}
                                placeholder="Địa chỉ văn phòng"
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                    Điện thoại
                                </label>
                                <input
                                    type="tel"
                                    value={form.phone}
                                    onChange={e => setForm({ ...form, phone: e.target.value })}
                                    placeholder="0901234567"
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    placeholder="contact@org.gov.vn"
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
                            <div className="flex items-start gap-3">
                                <Sparkles className="w-5 h-5 text-primary-500 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-primary-700 dark:text-primary-300">
                                        Mã truy cập tự động
                                    </p>
                                    <p className="text-xs text-primary-600/70 dark:text-primary-400/70 mt-1">
                                        Khi tổ chức được tạo, hệ thống sẽ tự động tạo mã truy cập 8 ký tự.
                                        Đối tác dùng mã này để đăng ký tài khoản quản lý.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-6 py-3 rounded-xl border border-surface-300 dark:border-surface-600 text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors font-medium"
                            >
                                Hủy bỏ
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium hover:from-primary-600 hover:to-primary-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                        Đang tạo...
                                    </>
                                ) : (
                                    <>
                                        <Plus className="w-5 h-5" />
                                        Tạo tổ chức
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

// =============================================================================
// EDIT ORGANIZATION MODAL
// =============================================================================

function EditOrgModal({ isOpen, onClose, onSuccess, org }: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    org: Organization | null;
}) {
    const [form, setForm] = useState({
        name: '',
        description: '',
        address: '',
        phone: '',
        email: '',
        isActive: true
    });
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        if (org) {
            setForm({
                name: org.name,
                description: org.description || '',
                address: org.address || '',
                phone: org.phone || '',
                email: org.email || '',
                isActive: org.isActive
            });
        }
    }, [org]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!org) return;

        setLoading(true);
        try {
            const res = await fetch(`http://localhost:4000/api/organizations/${org.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (!data.success) throw new Error(data.error?.message);

            toast.success('Đã cập nhật tổ chức!');
            onSuccess();
            onClose();
        } catch (err: any) {
            toast.error(err.message || 'Lỗi cập nhật');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !org) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-lg bg-white dark:bg-surface-800 rounded-3xl shadow-2xl overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-6 bg-gradient-to-r from-primary-500 to-primary-600">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                                    <Edit2 className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Chỉnh Sửa Tổ Chức</h2>
                                    <p className="text-white/70 text-sm">{org.code}</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">Tên tổ chức *</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">Mô tả</label>
                            <textarea
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                rows={2}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">Địa chỉ</label>
                            <input
                                type="text"
                                value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">Điện thoại</label>
                                <input
                                    type="text"
                                    value={form.phone}
                                    onChange={e => setForm({ ...form, phone: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-600 bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-50 dark:bg-surface-700/50 border border-surface-200 dark:border-surface-700">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={form.isActive}
                                    onChange={e => setForm({ ...form, isActive: e.target.checked })}
                                />
                                <div className="w-11 h-6 bg-surface-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-surface-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                            </label>
                            <span className="text-sm font-medium text-surface-700 dark:text-surface-300">TRẠNG THÁI HOẠT ĐỘNG</span>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-6 py-3 rounded-xl border border-surface-300 dark:border-surface-600 text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors font-medium"
                            >
                                Hủy bỏ
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium hover:from-primary-600 hover:to-primary-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                Lưu thay đổi
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

// =============================================================================
// VIEW STAFF MODAL
// =============================================================================

function ViewStaffModal({ isOpen, onClose, org }: { isOpen: boolean; onClose: () => void; org: Organization | null }) {
    const { data: staff, isLoading } = useSWR(
        isOpen && org ? `http://localhost:4000/api/organizations/${org.id}/staff` : null,
        fetcher
    );

    if (!isOpen || !org) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-2xl bg-white dark:bg-surface-800 rounded-3xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 shrink-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                                    <Users className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Danh Sách Nhân Viên</h2>
                                    <p className="text-white/70 text-sm">{org.name}</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="p-6 overflow-y-auto">
                        {isLoading ? (
                            <div className="text-center py-10">
                                <RefreshCw className="w-8 h-8 animate-spin text-primary-500 mx-auto" />
                                <p className="text-surface-500 mt-2">Đang tải danh sách...</p>
                            </div>
                        ) : staff?.length === 0 ? (
                            <div className="text-center py-10">
                                <Users className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                                <p className="text-surface-500">Chưa có nhân viên nào</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {staff?.map((member: any) => (
                                    <div key={member.id} className="flex items-center gap-4 p-4 rounded-xl bg-surface-50 dark:bg-surface-700/50 border border-surface-100 dark:border-surface-700">
                                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold">
                                            {member.full_name?.charAt(0) || 'U'}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-surface-900 dark:text-white">{member.full_name}</h4>
                                            <p className="text-sm text-surface-500">{member.email}</p>
                                        </div>
                                        <div className="px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">
                                            {member.role === 'org_manager' ? 'Quản lý' : 'Nhân viên'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

export default function OrganizationsPage() {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
    const [viewingStaffOrg, setViewingStaffOrg] = useState<Organization | null>(null);

    // Fetch organizations
    const { data: organizations, mutate, error, isLoading } = useSWR<Organization[]>(
        'http://localhost:4000/api/organizations',
        fetcher
    );

    const handleCopyCode = (code: string) => {
        toast.success(`Đã sao chép mã: ${code}`);
    };

    const handleRefreshCode = async (orgId: number) => {
        try {
            const res = await fetch(`http://localhost:4000/api/organizations/${orgId}/regenerate-code`, {
                method: 'POST'
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error?.message);

            toast.success(`Mã mới: ${data.data.accessCode}`);
            mutate();
        } catch (err: any) {
            toast.error(err.message || 'Lỗi tạo mã mới');
        }
    };

    return (
        <>
            <Head>
                <title>Quản lý Tổ Chức | CitizenFix Admin</title>
            </Head>

            <div className="min-h-screen bg-surface-50 dark:bg-surface-900 p-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-surface-900 dark:text-white mb-2">
                                Quản lý Đơn vị Xử lý
                            </h1>
                            <p className="text-surface-600 dark:text-surface-400">
                                Tạo và quản lý các cơ quan, đơn vị xử lý sự cố hạ tầng
                            </p>
                        </div>
                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-lg hover:shadow-xl"
                        >
                            <Plus className="w-5 h-5" />
                            Thêm tổ chức mới
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="p-6 rounded-2xl bg-white dark:bg-surface-800 shadow-lg border border-surface-200/50 dark:border-surface-700/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-primary-500" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">
                                    {organizations?.length || 0}
                                </div>
                                <div className="text-sm text-surface-500">Tổng đơn vị</div>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white dark:bg-surface-800 shadow-lg border border-surface-200/50 dark:border-surface-700/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
                                <Activity className="w-6 h-6 text-success-500" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">
                                    {organizations?.filter(o => o.isActive).length || 0}
                                </div>
                                <div className="text-sm text-surface-500">Đang hoạt động</div>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white dark:bg-surface-800 shadow-lg border border-surface-200/50 dark:border-surface-700/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
                                <FileText className="w-6 h-6 text-accent-500" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">
                                    {organizations?.reduce((sum, o) => sum + o.stats.totalAssigned, 0) || 0}
                                </div>
                                <div className="text-sm text-surface-500">Tổng báo cáo giao</div>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white dark:bg-surface-800 shadow-lg border border-surface-200/50 dark:border-surface-700/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-warning-500" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">
                                    {organizations?.length ? Math.round(organizations.reduce((sum, o) => sum + o.stats.completionRate, 0) / organizations.length) : 0}%
                                </div>
                                <div className="text-sm text-surface-500">Tỷ lệ hoàn thành TB</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Organizations Grid */}
                {isLoading ? (
                    <div className="text-center py-20">
                        <RefreshCw className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-4" />
                        <p className="text-surface-500">Đang tải dữ liệu...</p>
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <p className="text-error-500">Lỗi tải dữ liệu: {error.message}</p>
                    </div>
                ) : organizations?.length === 0 ? (
                    <div className="text-center py-20">
                        <Building2 className="w-16 h-16 text-surface-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">
                            Chưa có tổ chức nào
                        </h3>
                        <p className="text-surface-500 mb-6">
                            Tạo tổ chức đầu tiên để bắt đầu phân công xử lý sự cố
                        </p>
                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            Tạo tổ chức mới
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {organizations?.map(org => (
                            <OrganizationCard
                                key={org.id}
                                org={org}
                                onCopyCode={handleCopyCode}
                                onEdit={setEditingOrg}
                                onRefreshCode={handleRefreshCode}
                                onViewStaff={setViewingStaffOrg}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Create Modal */}
            <CreateOrgModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={() => mutate()}
            />

            {/* Edit Modal */}
            <EditOrgModal
                isOpen={!!editingOrg}
                org={editingOrg}
                onClose={() => setEditingOrg(null)}
                onSuccess={() => mutate()}
            />

            {/* View Staff Modal */}
            <ViewStaffModal
                isOpen={!!viewingStaffOrg}
                org={viewingStaffOrg}
                onClose={() => setViewingStaffOrg(null)}
            />
        </>
    );
}
