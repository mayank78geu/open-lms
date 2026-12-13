import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { PasswordInput } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';
import { apiRequest } from '../../lib/http';
import { authStorage } from '../../lib/auth';
import { KeyRound, AlertCircle, LogOut } from 'lucide-react';

export function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, role, logout } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const nextUser = { ...user, ...updated, requirePasswordChange: false };
      authStorage.setUser(nextUser);
      useAuthStore.setState({ user: nextUser });

      const r = String(role || nextUser.role || '').toUpperCase();
      if (r === 'ADMIN') navigate('/admin', { replace: true });
      else if (r === 'FACULTY' || r === 'PROFESSOR') navigate('/professor/overview', { replace: true });
      else navigate('/student/home', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to update password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-ink-border p-8 shadow-soft space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-ink">Password Change Required</h1>
            <p className="text-xs text-ink-muted">
              Please update your temporary password before continuing.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            label="Current / Temporary Password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <PasswordInput
            label="New Password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />
          <PasswordInput
            label="Confirm New Password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
          />

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={LogOut}
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
            >
              Sign out
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
