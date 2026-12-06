'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch, setAdminToken } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Lock, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('admin@shivalik.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      const msg = 'Admin email and password are required.';
      setError(msg);
      toast.error('Login Validation', msg);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAdminToken(res.token);
      toast.success('Admin Signed In', 'Welcome to Shivalik Hospital ERP');
      router.push('/admin');
    } catch (err: any) {
      const msg = err.message || 'Login failed';
      setError(msg);
      toast.error('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Portal Home
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Shivalik Hospital Admin ERP</h1>
          <p className="text-xs text-slate-500 mt-1">Staff Login — Cases, Pharmacy, Billing, Salary &amp; Accounts</p>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}

        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In to Admin ERP'}
          </button>
        </form>
      </div>
    </div>
  );
}
