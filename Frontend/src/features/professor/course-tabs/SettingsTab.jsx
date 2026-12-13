import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { updateCourseSettings } from '../../../lib/api/coursesApi';
import { Settings, ShieldCheck, ShieldOff, CheckCircle2, AlertCircle } from 'lucide-react';

export function SettingsTab({ courseId, course, onCourseUpdated }) {
  const [autoEnrollmentEnabled, setAutoEnrollmentEnabled] = useState(
    course?.autoEnrollmentEnabled !== false
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (course && course.autoEnrollmentEnabled !== undefined) {
      setAutoEnrollmentEnabled(Boolean(course.autoEnrollmentEnabled));
    }
  }, [course?.autoEnrollmentEnabled]);

  const handleToggle = async (nextValue) => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await updateCourseSettings(courseId, {
        autoEnrollmentEnabled: nextValue,
      });
      setAutoEnrollmentEnabled(updated.autoEnrollmentEnabled !== false);
      if (onCourseUpdated) {
        onCourseUpdated(updated);
      }
      setMessage(
        nextValue
          ? 'Auto-enrollment via course code is now enabled.'
          : 'Auto-enrollment via course code is now disabled.'
      );
    } catch (err) {
      setError(err.message || 'Failed to update course settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-ink">Class Settings</h3>
          <p className="text-xs text-ink-muted">
            Configure enrollment access and class behavior for {course?.title || 'this course'}.
          </p>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2">
            {autoEnrollmentEnabled ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            ) : (
              <ShieldOff className="w-4 h-4 text-rose-600" />
            )}
            <h4 className="text-sm font-bold text-ink">Auto-Enrollment via Course Code</h4>
            <Badge variant={autoEnrollmentEnabled ? 'success' : 'danger'} size="xs">
              {autoEnrollmentEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            When enabled, any student with the course code{' '}
            <span className="font-mono font-bold text-ink">{course?.code}</span> can join this
            class automatically. When disabled, students attempting to join with the code will see:
            &quot;Auto-enrollment feature is disabled for this course&quot;.
          </p>
        </div>

        <div className="shrink-0">
          <Button
            variant={autoEnrollmentEnabled ? 'outline' : 'primary'}
            size="sm"
            isLoading={saving}
            onClick={() => handleToggle(!autoEnrollmentEnabled)}
          >
            {autoEnrollmentEnabled ? 'Disable Auto-Enrollment' : 'Enable Auto-Enrollment'}
          </Button>
        </div>
      </div>
    </div>
  );
}
