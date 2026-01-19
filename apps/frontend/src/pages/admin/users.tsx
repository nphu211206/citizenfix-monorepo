import { useState } from 'react';
import Head from 'next/head';
import useSWR from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Search, MoreVertical, Shield, ShieldAlert, UserCheck,
    Plus, X, Edit, Trash2, ChevronLeft, ChevronRight, Building2, Mail, Save
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface User {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
    role: 'admin' | 'staff' | 'citizen' | 'agency_manager';
    organizationCode?: string;
    organizationName?: string;
    isActive: boolean;
    createdAt: string;
}

const ROLES = [
    { value: 'citizen', label: 'Công dân', icon: UserCheck, color: 'slate' },
    { value: 'staff', label: 'Nhân viên', icon: Shield, color: 'blue' },
    { value: 'agency_manager', label: 'Quản lý', icon: Building2, color: 'purple' },
    { value: 'admin', label: 'Admin', icon: ShieldAlert, color: 'red' },
];

export default function UsersPage() {
    const [page, setPage] = useState(1);
    const [roleFilter, setRoleFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<User | null>(null);
    const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        email: '', fullName: '', phone: '', role: 'citizen', organizationCode: ''
    });

    const { data, mutate, isLoading } = useSWR(
        ['/api/admin/users', page, roleFilter, searchTerm],
        async ([url, p, role, search]) => {
            const params: any = { page: p, limit: 10 };
            if (role) params.role = role;
            if (search) params.search = search;
            return (await api.get(url, { params })).data;
        }
    );

    const users: User[] = data?.data || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

    const { data: orgsData } = useSWR('/api/organizations', async (url) => (await api.get(url)).data);
    const organizations = orgsData?.data || [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await api.put(`/api/admin/users/${editingUser.id}`, formData);
                toast.success('Cập nhật thành công!');
            } else {
                await api.post('/api/admin/users', formData);
                toast.success('Tạo người dùng thành công!');
            }
            setShowAddModal(false);
            setEditingUser(null);
            setFormData({ email: '', fullName: '', phone: '', role: 'citizen', organizationCode: '' });
            mutate();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    const handleDelete = async () => {
        if (!showDeleteConfirm) return;
        try {
            await api.delete(`/api/admin/users/${showDeleteConfirm.id}`);
            toast.success('Đã xóa người dùng');
            setShowDeleteConfirm(null);
            mutate();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        setFormData({
            email: user.email,
            fullName: user.fullName,
            phone: user.phone || '',
            role: user.role,
            organizationCode: user.organizationCode || ''
        });
        setShowAddModal(true);
        setActionMenuOpen(null);
    };

    const getRoleInfo = (role: string) => ROLES.find(r => r.value === role) || ROLES[0];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
            <Head><title>Quản lý người dùng - CitizenFix Admin</title></Head>

            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Quản lý người dùng</h1>
                    <p className="text-slate-500">Quản lý tài khoản, phân quyền và trạng thái.</p>
                </div>
                <button
                    onClick={() => { setEditingUser(null); setFormData({ email: '', fullName: '', phone: '', role: 'citizen', organizationCode: '' }); setShowAddModal(true); }}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" /> Thêm người dùng
                </button>
            </header>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                            placeholder="Tìm kiếm..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={roleFilter}
                        onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                        className="px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 font-medium"
                    >
                        <option value="">Tất cả vai trò</option>
                        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4 text-left">Người dùng</th>
                                <th className="px-6 py-4 text-left">Vai trò</th>
                                <th className="px-6 py-4 text-left">Tổ chức</th>
                                <th className="px-6 py-4 text-left">Trạng thái</th>
                                <th className="px-6 py-4 text-left">Ngày tham gia</th>
                                <th className="px-6 py-4 text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500">Đang tải...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-500">Không có người dùng</td></tr>
                            ) : users.map((user, i) => {
                                const roleInfo = getRoleInfo(user.role);
                                const RoleIcon = roleInfo.icon;
                                return (
                                    <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold">{user.fullName.charAt(0)}</div>
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-white">{user.fullName}</div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn("px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit",
                                                roleInfo.color === 'red' ? "bg-red-100 text-red-700" :
                                                    roleInfo.color === 'blue' ? "bg-blue-100 text-blue-700" :
                                                        roleInfo.color === 'purple' ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-700"
                                            )}><RoleIcon className="w-3.5 h-3.5" />{roleInfo.label}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{user.organizationName || '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
                                                {user.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                                        <td className="px-6 py-4 text-right relative">
                                            <button onClick={() => setActionMenuOpen(actionMenuOpen === user.id ? null : user.id)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                                                <MoreVertical className="w-5 h-5 text-slate-400" />
                                            </button>
                                            <AnimatePresence>
                                                {actionMenuOpen === user.id && (
                                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute right-6 top-12 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                                                        <button onClick={() => openEditModal(user)} className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3">
                                                            <Edit className="w-4 h-4 text-blue-500" /> Chỉnh sửa
                                                        </button>
                                                        <button onClick={() => { setShowDeleteConfirm(user); setActionMenuOpen(null); }} className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-red-50 flex items-center gap-3 text-red-600">
                                                            <Trash2 className="w-4 h-4" /> Xóa
                                                        </button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50">
                    <div className="text-sm text-slate-500">Hiển thị {users.length} / {pagination.total}</div>
                    <div className="flex gap-2">
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 flex items-center gap-1 font-medium text-sm">
                            <ChevronLeft className="w-4 h-4" /> Trước
                        </button>
                        <span className="px-4 py-2 font-bold text-sm">{page} / {pagination.totalPages || 1}</span>
                        <button onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page >= pagination.totalPages} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 flex items-center gap-1 font-medium text-sm">
                            Sau <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl">
                            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="text-xl font-bold">{editingUser ? 'Chỉnh sửa' : 'Thêm người dùng'}</h3>
                                <button onClick={() => { setShowAddModal(false); setEditingUser(null); }} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Email *</label>
                                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required disabled={!!editingUser} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 disabled:opacity-60" placeholder="user@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Họ và tên *</label>
                                    <input type="text" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500" placeholder="Nguyễn Văn A" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Số điện thoại</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500" placeholder="0901234567" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Vai trò *</label>
                                    <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500">
                                        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                    </select>
                                </div>
                                {(formData.role === 'staff' || formData.role === 'agency_manager') && (
                                    <div>
                                        <label className="block text-sm font-bold mb-2">Tổ chức</label>
                                        <select value={formData.organizationCode} onChange={(e) => setFormData({ ...formData, organizationCode: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500">
                                            <option value="">-- Chọn tổ chức --</option>
                                            {organizations.map((org: any) => <option key={org.code} value={org.code}>{org.name}</option>)}
                                        </select>
                                    </div>
                                )}
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => { setShowAddModal(false); setEditingUser(null); }} className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-medium hover:bg-slate-50">Hủy</button>
                                    <button type="submit" className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2">
                                        <Save className="w-4 h-4" />{editingUser ? 'Cập nhật' : 'Tạo mới'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 className="w-8 h-8 text-red-600" /></div>
                            <h3 className="text-xl font-bold mb-2">Xác nhận xóa</h3>
                            <p className="text-slate-500 mb-6">Bạn có chắc muốn xóa <b>{showDeleteConfirm.fullName}</b>?</p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-medium hover:bg-slate-50">Hủy</button>
                                <button onClick={handleDelete} className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-500/30">Xóa</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
