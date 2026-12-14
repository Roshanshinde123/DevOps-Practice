import React, { useMemo, useState } from 'react';
import { Edit2, Eye, PlusCircle, Power, ShieldAlert } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { DemoUser, EngineeringBranch, UserRole } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validateNewPassword,
  validatePersonName,
  validatePhone,
  validateTitleText,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { AdminLayout } from './AdminLayout';

export const AdminUsersPage: React.FC<{ lockedRole?: UserRole; pageTitle?: string }> = ({
  lockedRole,
  pageTitle,
}) => {
  const { dataset, createUserByAdmin, updateUserStatus, updateUserByAdmin } = useDemoData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>(lockedRole ?? 'ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [viewUser, setViewUser] = useState<DemoUser | null>(null);
  const [editUser, setEditUser] = useState<DemoUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('STUDENT');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('Mitaoe@123');
  const [newRole, setNewRole] = useState<UserRole>(lockedRole ?? 'FACULTY');
  const [newDept, setNewDept] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newBranch, setNewBranch] = useState<EngineeringBranch>('Computer Engineering');
  const [createErrors, setCreateErrors] = useState<
    FieldErrors<'name' | 'email' | 'password' | 'phone' | 'dept'>
  >({});
  const [editErrors, setEditErrors] = useState<FieldErrors<'name' | 'phone' | 'dept'>>({});

  const validateDeptText = (val: string) =>
    validateTitleText(val, 'Department / Designation', {
      required: false,
      minLength: 2,
      maxLength: 140,
      pattern: /^[A-Za-z0-9\s&.,'()\-/•]+$/,
    });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<'name' | 'email' | 'password' | 'phone' | 'dept'> = {
      name: validatePersonName(newName, 'Full name'),
      email: validateEmail(newEmail, 'Institutional email'),
      password: validateNewPassword(newPassword, 'Initial password'),
      phone: validatePhone(newPhone, false),
      dept: validateDeptText(newDept),
    };
    setCreateErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix user details', 'warning', firstErr);
      return;
    }
    try {
      createUserByAdmin({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
        departmentOrTitle: newDept.trim() || newRole,
        phone: newPhone.trim() || undefined,
        assignedBranch: newRole === 'FACULTY' ? newBranch : undefined,
      });
      setCreateOpen(false);
      setNewName('');
      setNewEmail('');
      setNewDept('');
      setNewPhone('');
      setCreateErrors({});
      showToast('User account created', 'success', `${newName.trim()} (${newRole})`);
    } catch (err) {
      showToast('Unable to create user', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const activeRoleFilter = lockedRole ?? roleFilter;

  const filtered = useMemo(() => {
    return dataset.users.filter((u) => {
      if (activeRoleFilter !== 'ALL' && u.role !== activeRoleFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (search.trim()) {
        const hay = `${u.name} ${u.email} ${u.role} ${u.departmentOrTitle ?? ''}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [dataset.users, activeRoleFilter, statusFilter, search]);

  const openEdit = (u: DemoUser) => {
    setEditUser(u);
    setEditName(u.name);
    setEditPhone(u.phone || '');
    setEditDept(u.departmentOrTitle || '');
    setEditRole(u.role);
    setEditErrors({});
  };

  const handleToggleStatus = (u: DemoUser) => {
    const next = u.status === 'Active' ? 'Inactive' : 'Active';
    try {
      updateUserStatus(u.id, next);
      showToast(`User ${next}`, next === 'Active' ? 'success' : 'warning', `${u.name} (${u.role})`);
    } catch (err) {
      showToast('Cannot update status', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    const nextErrors: FieldErrors<'name' | 'phone' | 'dept'> = {
      name: validatePersonName(editName, 'Full name'),
      phone: validatePhone(editPhone, false),
      dept: validateDeptText(editDept),
    };
    setEditErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix user details', 'warning', firstErr);
      return;
    }
    try {
      updateUserByAdmin(editUser.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        departmentOrTitle: editDept.trim(),
        role: editRole,
      });
      setEditUser(null);
      setEditErrors({});
      showToast('User account updated', 'success', editName.trim());
    } catch (err) {
      showToast('Update error', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const columns: TableColumn<DemoUser>[] = [
    {
      key: 'name',
      header: 'Name & Email',
      render: (u) => (
        <div>
          <p className="font-bold text-[#14264B]">{u.name}</p>
          <p className="text-xs font-mono text-[#667085]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge status={u.role}>{u.role}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => <Badge status={u.status}>{u.status}</Badge>,
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (u) => <span className="text-xs tabular-nums">{formatDate(u.createdAt)}</span>,
    },
    {
      key: 'lastActiveAt',
      header: 'Last Activity',
      render: (u) => (
        <span className="text-xs text-slate-500 tabular-nums">{formatDateTime(u.lastActiveAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button variant="outline" size="xs" onClick={() => setViewUser(u)}>
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
          <Button variant="outline" size="xs" onClick={() => openEdit(u)}>
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button
            variant={u.status === 'Active' ? 'ghost' : 'success'}
            size="xs"
            className={u.status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : ''}
            onClick={() => handleToggleStatus(u)}
          >
            <Power className="h-3.5 w-3.5" /> {u.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              {pageTitle || 'User Management'}
            </h1>
            <p className="text-xs text-[#667085]">
              Create, edit, activate, or deactivate institutional portal accounts across all roles.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setCreateErrors({});
              setCreateOpen(true);
            }}
          >
            <PlusCircle className="h-4 w-4" /> Add User
          </Button>
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search by name, email, or department..."
          filters={[
            ...(lockedRole
              ? []
              : [
                  {
                    id: 'roleFilter',
                    label: 'Role filter',
                    value: roleFilter,
                    onChange: (v: string) => {
                      setRoleFilter(v);
                      setPage(1);
                    },
                    options: [
                      { label: 'All Roles', value: 'ALL' },
                      { label: 'STUDENT', value: 'STUDENT' },
                      { label: 'FACULTY', value: 'FACULTY' },
                      { label: 'RECRUITER', value: 'RECRUITER' },
                      { label: 'TPO', value: 'TPO' },
                      { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
                    ],
                  },
                ]),
            {
              id: 'statusFilter',
              label: 'Status filter',
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Blocked', value: 'Blocked' },
              ],
            },
          ]}
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(u) => u.id}
          page={page}
          pageSize={8}
          onPageChange={setPage}
          mobileCardRender={(u) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#141D49]">{u.name}</p>
                  <p className="text-xs font-mono text-slate-500">{u.email}</p>
                </div>
                <div className="flex gap-1">
                  <Badge status={u.role}>{u.role}</Badge>
                  <Badge status={u.status}>{u.status}</Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="xs" onClick={() => setViewUser(u)}>
                  View
                </Button>
                <Button variant="outline" size="xs" onClick={() => openEdit(u)}>
                  Edit
                </Button>
                <Button
                  variant={u.status === 'Active' ? 'ghost' : 'success'}
                  size="xs"
                  className={u.status === 'Active' ? 'text-rose-600' : ''}
                  onClick={() => handleToggleStatus(u)}
                >
                  {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>
          )}
        />
      </div>

      {/* View Modal */}
      <Modal
        open={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
        title={viewUser?.name || ''}
        subtitle={viewUser?.email}
        size="sm"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewUser(null)}>
            Close
          </Button>
        }
      >
        {viewUser && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Badge status={viewUser.role}>{viewUser.role}</Badge>
              <Badge status={viewUser.status}>{viewUser.status}</Badge>
            </div>
            <p>
              <strong>Title / Dept:</strong> {viewUser.departmentOrTitle || '—'}
            </p>
            <p>
              <strong>Phone:</strong> {viewUser.phone || '—'}
            </p>
            <p>
              <strong>Created:</strong> {formatDateTime(viewUser.createdAt)}
            </p>
            <p>
              <strong>Last Activity:</strong> {formatDateTime(viewUser.lastActiveAt)}
            </p>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Edit User: ${editUser?.name || ''}`}
        subtitle="Admin-controlled profile & role simulation"
        size="md"
      >
        <form onSubmit={handleSaveEdit} noValidate className="space-y-4">
          <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              In production Auth Service (:8081), normal users cannot assign themselves privileged
              roles. Only Super Admin controls role assignment here.
            </span>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => {
                const val = e.target.value;
                setEditName(val);
                setEditErrors((prev) => ({
                  ...prev,
                  name: val ? validatePersonName(val, 'Full name') : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                editErrors.name
              )}`}
            />
            <FieldError message={editErrors.name} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Phone</label>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditPhone(val);
                  setEditErrors((prev) => ({
                    ...prev,
                    phone: val.trim() ? validatePhone(val, false) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  editErrors.phone
                )}`}
              />
              <FieldError message={editErrors.phone} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Assigned Role</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="RECRUITER">RECRUITER</option>
                <option value="TPO">TPO</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Department / Designation</label>
            <input
              type="text"
              value={editDept}
              onChange={(e) => {
                const val = e.target.value;
                setEditDept(val);
                setEditErrors((prev) => ({
                  ...prev,
                  dept: val.trim() ? validateDeptText(val) : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                editErrors.dept
              )}`}
            />
            <FieldError message={editErrors.dept} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision New Portal Account"
        subtitle="Create a Student, Faculty Coordinator, Recruiter, TPO, or Admin user"
        size="md"
      >
        <form onSubmit={handleCreateUser} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">Full Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => {
                const val = e.target.value;
                setNewName(val);
                setCreateErrors((prev) => ({
                  ...prev,
                  name: val ? validatePersonName(val, 'Full name') : undefined,
                }));
              }}
              placeholder="e.g., Snehal Kulkarni"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                createErrors.name
              )}`}
            />
            <FieldError message={createErrors.name} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Institutional Email</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewEmail(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    email: val.trim() ? validateEmail(val, 'Institutional email') : undefined,
                  }));
                }}
                placeholder="user@mitaoe.test"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.email
                )}`}
              />
              <FieldError message={createErrors.email} />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Initial Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewPassword(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    password: val ? validateNewPassword(val, 'Initial password') : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.password
                )}`}
              />
              <FieldError message={createErrors.password} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="RECRUITER">RECRUITER</option>
                <option value="TPO">TPO</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Phone</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewPhone(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    phone: val.trim() ? validatePhone(val, false) : undefined,
                  }));
                }}
                placeholder="+91 98XXXXXXXX"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.phone
                )}`}
              />
              <FieldError message={createErrors.phone} />
            </div>
          </div>
          {newRole === 'FACULTY' && (
            <div>
              <label className="block text-xs font-bold text-[#202B3C]">Assigned Department Branch</label>
              <select
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value as EngineeringBranch)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                <option value="Computer Engineering">Computer Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Telecommunication">Electronics &amp; Telecommunication</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Chemical Engineering">Chemical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-[#202B3C]">Department / Designation</label>
            <input
              type="text"
              value={newDept}
              onChange={(e) => {
                const val = e.target.value;
                setNewDept(val);
                setCreateErrors((prev) => ({
                  ...prev,
                  dept: val.trim() ? validateDeptText(val) : undefined,
                }));
              }}
              placeholder="e.g., School of Computer Engineering"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                createErrors.dept
              )}`}
            />
            <FieldError message={createErrors.dept} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
