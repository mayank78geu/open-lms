import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useAuthStore } from '../../store/authStore';
import {
  listAdminUsers,
  createAdminUser,
  importAdminUsersCsv,
  updateAdminUserPassword,
  deleteAdminUser,
  listAdminCourses,
  createAdminCourse,
  bulkEnrollStudentsCsv,
} from '../../lib/api/adminApi';
import {
  ShieldCheck,
  Users,
  BookOpen,
  UserPlus,
  Upload,
  Download,
  Trash2,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react';

const USERS_CSV_TEMPLATE =
  'name,email,password,requirePasswordChangeOnFirstLogin,userType\n' +
  'Aarav Mehta,aarav.mehta@geu.edu,TempPass123,true,STUDENT\n' +
  'Dr. Neha Kapoor,neha.kapoor@geu.edu,FacultyPass123,false,FACULTY\n';

const ENROLL_CSV_TEMPLATE =
  'name,email\n' +
  'Aarav Mehta,aarav.mehta@geu.edu\n';

function downloadCsv(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [activeTab, setActiveTab] = useState('Users');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Create User State
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    requirePasswordChangeOnFirstLogin: true,
    userType: 'STUDENT',
  });
  const [creatingUser, setCreatingUser] = useState(false);

  // CSV Import Users State
  const usersCsvRef = useRef(null);
  const [importingUsers, setImportingUsers] = useState(false);
  const [usersImportSummary, setUsersImportSummary] = useState(null);

  // Update Password Modal State
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [forceChangeOnReset, setForceChangeOnReset] = useState(true);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Create Course State
  const [newCourse, setNewCourse] = useState({
    facultyId: '',
    courseName: '',
    section: 'Section 01',
    description: '',
    autoEnrollmentEnabled: true,
  });
  const [creatingCourse, setCreatingCourse] = useState(false);

  // Bulk Enroll State
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const enrollCsvRef = useRef(null);
  const [enrollingCsv, setEnrollingCsv] = useState(false);
  const [bulkEnrollSummary, setBulkEnrollSummary] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, coursesData] = await Promise.all([
        listAdminUsers(),
        listAdminCourses(),
      ]);
      const userList = usersData || [];
      const courseList = coursesData || [];
      setUsers(userList);
      setCourses(courseList);

      const firstFaculty = userList.find((u) => u.role === 'FACULTY');
      if (firstFaculty && !newCourse.facultyId) {
        setNewCourse((prev) => ({ ...prev, facultyId: String(firstFaculty.userId) }));
      }
      if (courseList.length > 0 && !selectedCourseId) {
        setSelectedCourseId(String(courseList[0].courseId));
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Failed to load admin data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const facultyUsers = users.filter((u) => u.role === 'FACULTY');
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setBanner({ type: '', text: '' });
    setCreatingUser(true);
    try {
      await createAdminUser(newUser);
      setBanner({ type: 'success', text: `Created account for ${newUser.email}` });
      setNewUser({
        name: '',
        email: '',
        password: '',
        requirePasswordChangeOnFirstLogin: true,
        userType: 'STUDENT',
      });
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Failed to create user' });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUsersCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBanner({ type: '', text: '' });
    setUsersImportSummary(null);
    setImportingUsers(true);
    try {
      const summary = await importAdminUsersCsv(file);
      setUsersImportSummary(summary);
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'CSV import failed' });
    } finally {
      setImportingUsers(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!passwordTarget) return;
    setUpdatingPassword(true);
    setBanner({ type: '', text: '' });
    try {
      await updateAdminUserPassword(passwordTarget.userId, {
        newPassword,
        requirePasswordChangeOnFirstLogin: forceChangeOnReset,
      });
      setBanner({
        type: 'success',
        text: `Updated password for ${passwordTarget.email}`,
      });
      setPasswordTarget(null);
      setNewPassword('');
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Failed to update password' });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Remove user "${u.name}" (${u.email})?`)) return;
    setBanner({ type: '', text: '' });
    try {
      await deleteAdminUser(u.userId);
      setBanner({ type: 'success', text: `Removed user ${u.email}` });
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Failed to remove user' });
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourse.facultyId) {
      setBanner({ type: 'error', text: 'Please select a faculty member.' });
      return;
    }
    setBanner({ type: '', text: '' });
    setCreatingCourse(true);
    try {
      const created = await createAdminCourse({
        ...newCourse,
        facultyId: Number(newCourse.facultyId),
      });
      setBanner({
        type: 'success',
        text: `Created course "${created.courseName}" (ID: ${created.courseId}, Code: ${created.courseCode})`,
      });
      setNewCourse((prev) => ({
        ...prev,
        courseName: '',
        section: 'Section 01',
        description: '',
        autoEnrollmentEnabled: true,
      }));
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Failed to create course' });
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleBulkEnrollUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!selectedCourseId) {
      setBanner({ type: 'error', text: 'Please enter or select a Course ID first.' });
      return;
    }

    setBanner({ type: '', text: '' });
    setBulkEnrollSummary(null);
    setEnrollingCsv(true);
    try {
      const summary = await bulkEnrollStudentsCsv(selectedCourseId, file);
      setBulkEnrollSummary(summary);
      await fetchData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Bulk enrollment failed' });
    } finally {
      setEnrollingCsv(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight">Open-LMS Admin Console</h1>
              <p className="text-[11px] text-slate-300">{user?.email || 'admin@openlms.edu'}</p>
            </div>
          </div>

          <Button
            variant="outline"
            size="xs"
            icon={LogOut}
            className="border-navy-700 text-slate-200 hover:bg-navy-800"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {banner.text && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              banner.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {banner.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {/* Sub-nav Tabs */}
        <div className="border-b border-ink-border flex gap-6">
          {[
            { id: 'Users', label: `Users (${users.length})`, icon: Users },
            { id: 'Courses', label: `Courses & Enrollment (${courses.length})`, icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold flex items-center gap-2 relative transition-colors ${
                  activeTab === tab.id ? 'text-brand-600 font-bold' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'Users' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Create Single Account */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-brand-600" />
                  <h2 className="text-base font-bold text-ink">Create User Account</h2>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-ink">Full Name</label>
                      <input
                        type="text"
                        required
                        value={newUser.name}
                        onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                        placeholder="e.g., Aarav Mehta"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-ink">Email Address</label>
                      <input
                        type="email"
                        required
                        value={newUser.email}
                        onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                        placeholder="user@geu.edu"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-ink">Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newUser.password}
                        onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                        placeholder="Min 6 characters"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-ink">User Type</label>
                      <select
                        value={newUser.userType}
                        onChange={(e) => setNewUser((p) => ({ ...p, userType: e.target.value }))}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="FACULTY">Faculty</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newUser.requirePasswordChangeOnFirstLogin}
                      onChange={(e) =>
                        setNewUser((p) => ({
                          ...p,
                          requirePasswordChangeOnFirstLogin: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>Require password change on first login</span>
                  </label>

                  <Button type="submit" variant="primary" size="sm" isLoading={creatingUser}>
                    Create Account
                  </Button>
                </form>
              </div>

              {/* CSV Import Users */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
                <div>
                  <h2 className="text-base font-bold text-ink">Bulk Import Users (CSV)</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    CSV must strictly match the template columns:{' '}
                    <code className="text-[11px] bg-slate-100 px-1 rounded">
                      name,email,password,requirePasswordChangeOnFirstLogin,userType
                    </code>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    icon={Download}
                    onClick={() => downloadCsv('users-template.csv', USERS_CSV_TEMPLATE)}
                  >
                    Download CSV Template
                  </Button>
                  <input
                    ref={usersCsvRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleUsersCsvUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    icon={Upload}
                    isLoading={importingUsers}
                    onClick={() => usersCsvRef.current?.click()}
                  >
                    Upload Users CSV
                  </Button>
                </div>

                {usersImportSummary && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-ink">Import Summary</p>
                    <p className="text-emerald-700">Created: {usersImportSummary.createdCount}</p>
                    <p className="text-amber-700">
                      Skipped (already exist): {usersImportSummary.skippedCount}
                    </p>
                    <p className="text-rose-700">Errors: {usersImportSummary.errorCount}</p>
                    {usersImportSummary.errors?.length > 0 && (
                      <ul className="list-disc pl-4 text-[11px] text-rose-700 max-h-28 overflow-y-auto">
                        {usersImportSummary.errors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Users List */}
            <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-bold text-ink">All Accounts ({filteredUsers.length})</h2>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, or role..."
                  className="w-full sm:w-64 px-3 py-1.5 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {loading ? (
                <div className="p-8 text-center text-xs text-ink-muted">Loading users...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-ink-muted">
                        <th className="py-2.5 pr-4 font-semibold">User</th>
                        <th className="py-2.5 px-4 font-semibold">Role</th>
                        <th className="py-2.5 px-4 font-semibold">First Login</th>
                        <th className="py-2.5 pl-4 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.userId} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <p className="font-bold text-ink">{u.name}</p>
                            <p className="text-[11px] text-ink-muted">{u.email}</p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={
                                u.role === 'ADMIN'
                                  ? 'danger'
                                  : u.role === 'FACULTY'
                                  ? 'brand'
                                  : 'default'
                              }
                              size="xs"
                            >
                              {u.role}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            {u.requirePasswordChange ? (
                              <Badge variant="warning" size="xs">
                                Must Change Password
                              </Badge>
                            ) : (
                              <span className="text-[11px] text-slate-400">Normal</span>
                            )}
                          </td>
                          <td className="py-3 pl-4 text-right space-x-1">
                            <Button
                              variant="outline"
                              size="xs"
                              icon={KeyRound}
                              onClick={() => {
                                setPasswordTarget(u);
                                setNewPassword('');
                                setForceChangeOnReset(false);
                              }}
                            >
                              Password
                            </Button>
                            {u.userId !== user?.userId && (
                              <Button
                                variant="ghost"
                                size="xs"
                                icon={Trash2}
                                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                onClick={() => handleDeleteUser(u)}
                              >
                                Remove
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'Courses' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Create Course on behalf of Faculty */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-600" />
                  <h2 className="text-base font-bold text-ink">Create Course for Faculty</h2>
                </div>

                <form onSubmit={handleCreateCourse} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-ink">Faculty Member</label>
                    <select
                      required
                      value={newCourse.facultyId}
                      onChange={(e) =>
                        setNewCourse((p) => ({ ...p, facultyId: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="">Select faculty...</option>
                      {facultyUsers.map((f) => (
                        <option key={f.userId} value={f.userId}>
                          {f.name} ({f.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-semibold text-ink">Course Name</label>
                      <input
                        type="text"
                        required
                        value={newCourse.courseName}
                        onChange={(e) =>
                          setNewCourse((p) => ({ ...p, courseName: e.target.value }))
                        }
                        placeholder="e.g., Operating Systems"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-ink">Section</label>
                      <input
                        type="text"
                        value={newCourse.section}
                        onChange={(e) =>
                          setNewCourse((p) => ({ ...p, section: e.target.value }))
                        }
                        placeholder="Section 01"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-ink">Description (Optional)</label>
                    <input
                      type="text"
                      value={newCourse.description}
                      onChange={(e) =>
                        setNewCourse((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Brief course description"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newCourse.autoEnrollmentEnabled}
                      onChange={(e) =>
                        setNewCourse((p) => ({
                          ...p,
                          autoEnrollmentEnabled: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>Enable auto-enrollment via Course Code</span>
                  </label>

                  <Button type="submit" variant="primary" size="sm" isLoading={creatingCourse}>
                    Create Course
                  </Button>
                </form>
              </div>

              {/* Bulk Enroll Students in Course */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
                <div>
                  <h2 className="text-base font-bold text-ink">Bulk Enroll Students via CSV</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Select or enter a Course ID and upload a CSV with{' '}
                    <code className="text-[11px] bg-slate-100 px-1 rounded">name,email</code>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-ink">Select Course</label>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="">Select course...</option>
                      {courses.map((c) => (
                        <option key={c.courseId} value={c.courseId}>
                          ID {c.courseId}: {c.courseName} ({c.courseCode})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-ink">Or Course ID</label>
                    <input
                      type="number"
                      min="1"
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      placeholder="Course ID"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    icon={Download}
                    onClick={() => downloadCsv('enroll-template.csv', ENROLL_CSV_TEMPLATE)}
                  >
                    Download CSV Template
                  </Button>
                  <input
                    ref={enrollCsvRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleBulkEnrollUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    icon={Upload}
                    isLoading={enrollingCsv}
                    onClick={() => enrollCsvRef.current?.click()}
                  >
                    Upload Enrollment CSV
                  </Button>
                </div>

                {bulkEnrollSummary && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-ink">
                      Enrollment Summary — {bulkEnrollSummary.courseName} (ID:{' '}
                      {bulkEnrollSummary.courseId})
                    </p>
                    <p className="text-emerald-700">Enrolled: {bulkEnrollSummary.enrolledCount}</p>
                    <p className="text-slate-600">
                      Already enrolled: {bulkEnrollSummary.alreadyEnrolledCount}
                    </p>
                    <p className="text-amber-700">
                      Not found: {bulkEnrollSummary.notFoundCount}
                      {bulkEnrollSummary.notFoundEmails?.length > 0 &&
                        ` (${bulkEnrollSummary.notFoundEmails.join(', ')})`}
                    </p>
                    {bulkEnrollSummary.errors?.length > 0 && (
                      <ul className="list-disc pl-4 text-[11px] text-rose-700 max-h-24 overflow-y-auto">
                        {bulkEnrollSummary.errors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Courses Table */}
            <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
              <h2 className="text-base font-bold text-ink">All Courses ({courses.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-ink-muted">
                      <th className="py-2.5 pr-4 font-semibold">Course ID</th>
                      <th className="py-2.5 px-4 font-semibold">Course</th>
                      <th className="py-2.5 px-4 font-semibold">Code</th>
                      <th className="py-2.5 px-4 font-semibold">Faculty</th>
                      <th className="py-2.5 px-4 font-semibold">Auto-Enroll</th>
                      <th className="py-2.5 pl-4 text-right font-semibold">Students</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courses.map((c) => (
                      <tr key={c.courseId} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4 font-mono font-bold text-ink">{c.courseId}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-ink">{c.courseName}</p>
                          <p className="text-[11px] text-ink-muted">{c.section}</p>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-brand-700">
                          {c.courseCode}
                        </td>
                        <td className="py-3 px-4 text-ink">{c.professorName}</td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={c.autoEnrollmentEnabled !== false ? 'success' : 'danger'}
                            size="xs"
                          >
                            {c.autoEnrollmentEnabled !== false ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </td>
                        <td className="py-3 pl-4 text-right font-semibold text-ink">
                          {c.enrollmentCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Update Password Modal */}
      <Modal
        isOpen={!!passwordTarget}
        onClose={() => setPasswordTarget(null)}
        title="Update User Password"
        description={passwordTarget ? `Set a new password for ${passwordTarget.email}` : ''}
      >
        <form onSubmit={handleUpdatePassword} className="space-y-4 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={forceChangeOnReset}
              onChange={(e) => setForceChangeOnReset(e.target.checked)}
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>Require password change on next login</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPasswordTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={updatingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
