"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Search, 
  UserPlus, 
  RefreshCw, 
  Download, 
  Printer, 
  Trash2, 
  Edit3, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X,
  Shield,
  Clock,
  History,
  FileText,
  MoreHorizontal,
  KeyRound,
  EyeOff,
  Copy,
  Send,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { DataTableSkeleton } from "@/components/ui/data-table-skeleton";
import { UnifiedDeleteModal } from "@/components/ui/unified-delete-modal";
import { confirmAction } from "@/components/ui/custom-confirm-modal";
import { PermissionSelector, DEFAULT_ROLE_PERMS } from "./PermissionSelector";
import { CustomPagination } from "@/components/ui/custom-pagination";

interface LoginRecord {
  date: string;
  ip?: string;
  device?: string;
}

interface ActivityRecord {
  action: string;
  details?: string;
  timestamp: string;
}

interface MongoUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  avatar?: string;
  status: string;
  lastLogin?: string;
  department?: string;
  permissions?: string[];
  loginHistory?: LoginRecord[];
  activityLogs?: ActivityRecord[];
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<MongoUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  // Pagination & Sorting State
  const [sortField, setSortField] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const { data: session } = useSession();
  const currentUserRole = (session?.user as any)?.role;
  const isSuperAdmin = currentUserRole === "SUPER_ADMIN";
  const isAdmin = currentUserRole === "ADMIN";
  const canManagePermissions = isSuperAdmin || isAdmin;

  // Invite Modal State
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "MANAGER",
    designation: "Staff",
    department: "Clinical Operations",
  });
  const [inviting, setInviting] = useState(false);

  // Modal State
  const [selectedUser, setSelectedUser] = useState<MongoUser | null>(null);
  const [deleteTargetUser, setDeleteTargetUser] = useState<MongoUser | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Form State
  const [editForm, setEditForm] = useState<any>({});
  const [createForm, setCreateForm] = useState<any>({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "MANAGER",
    department: "Administration",
    permissions: DEFAULT_ROLE_PERMS["MANAGER"] || ["VIEW_DASHBOARD", "VIEW_REGISTRATIONS"],
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

  const generateRandomPassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let pass = "Med#";
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass + "!";
  };

  // Bulk state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  async function loadUsers() {
    setLoading(true);
    try {
      let query = `/api/users?search=${search}`;
      if (roleFilter) query += `&role=${roleFilter}`;
      if (statusFilter) query += `&status=${statusFilter}`;
      if (deptFilter) query += `&department=${deptFilter}`;

      const res = await fetch(query);
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      toast.error("Failed to load users from database.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter, statusFilter, deptFilter]);

  // Sorting
  const handleSort = (field: string) => {
    const isAsc = sortField === field && sortOrder === "asc";
    setSortOrder(isAsc ? "desc" : "asc");
    setSortField(field);
  };

  const getSortedUsers = () => {
    return [...users].sort((a, b) => {
      let valA: any = a[sortField as keyof MongoUser] || "";
      let valB: any = b[sortField as keyof MongoUser] || "";

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  };

  // Pagination
  const sortedUsers = getSortedUsers();
  const pageCount = Math.ceil(sortedUsers.length / limit);
  const paginatedUsers = sortedUsers.slice((page - 1) * limit, page * limit);

  // Bulk operation handlers
  const handleSelectAll = (e: any) => {
    if (e.target.checked) {
      setSelectedIds(paginatedUsers.map(u => u._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (userId: string) => {
    setSelectedIds(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const confirmed = await confirmAction({
      title: "Delete Users",
      message: `Are you sure you want to delete ${selectedIds.length} users?`,
      confirmText: "Yes, Delete Users",
      variant: "destructive",
    });
    if (!confirmed) return;

    try {
      let successCount = 0;
      for (const id of selectedIds) {
        const res = await fetch(`/api/users?userId=${id}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) successCount++;
      }
      toast.success(`Deleted ${successCount} user records.`);
      setSelectedIds([]);
      loadUsers();
    } catch (err) {
      toast.error("Error performing bulk delete.");
    }
  };

  const handleBulkStatus = async (status: string) => {
    if (selectedIds.length === 0) return;
    try {
      let successCount = 0;
      for (const id of selectedIds) {
        const res = await fetch("/api/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: id, status })
        });
        const data = await res.json();
        if (data.success) successCount++;
      }
      toast.success(`Updated ${successCount} users to ${status}.`);
      setSelectedIds([]);
      loadUsers();
    } catch (err) {
      toast.error("Error performing bulk status update.");
    }
  };

  // CRUD actions
  const handleEditOpen = (user: MongoUser) => {
    let perms: string[] = [];
    if (Array.isArray(user.permissions)) {
      perms = [...user.permissions];
    } else if (typeof user.permissions === "string") {
      perms = String(user.permissions).split(",").map((p: string) => p.trim()).filter(Boolean);
    } else {
      perms = DEFAULT_ROLE_PERMS[user.role] || ["VIEW_DASHBOARD"];
    }

    setEditForm({
      userId: user._id,
      name: user.name,
      email: user.email,
      password: "",
      phone: user.phone || "",
      role: user.role,
      targetRole: user.role,
      department: user.department || "General",
      permissions: perms,
    });
    setShowEditPassword(false);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        userId: editForm.userId,
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,
        role: editForm.role,
        department: editForm.department,
        permissions: Array.isArray(editForm.permissions) ? editForm.permissions : [],
      };
      if (editForm.password && editForm.password.trim().length >= 6) {
        payload.password = editForm.password.trim();
      }

      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        toast.success("User account saved successfully!");
        setIsEditOpen(false);
        loadUsers();
      } else {
        toast.error(data.error || "Save operation failed.");
      }
    } catch (err) {
      toast.error("Network error saving changes.");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createForm.name,
          email: createForm.email,
          password: createForm.password,
          phone: createForm.phone,
          role: createForm.role,
          department: createForm.department,
          permissions: Array.isArray(createForm.permissions) ? createForm.permissions : ["VIEW_DASHBOARD"],
        })
      });
      const data = await res.json();
      if (data.success) {
        if (data.initialPassword) {
          toast.success(`User created! Generated Password: ${data.initialPassword}`, { duration: 12000 });
        } else {
          toast.success(`User account (${createForm.role}) created successfully!`);
        }
        setIsCreateOpen(false);
        setCreateForm({
          name: "",
          email: "",
          password: "",
          phone: "",
          role: "ADMIN",
          department: "Administration",
          permissions: DEFAULT_ROLE_PERMS["ADMIN"] || ["VIEW_DASHBOARD"],
        });
        loadUsers();
      } else {
        toast.error(data.error || "Creation failed.");
      }
    } catch (err) {
      toast.error("Network error creating user.");
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inviteForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Invitation sent successfully!");
        setIsInviteOpen(false);
        setInviteForm({
          email: "",
          role: isSuperAdmin ? "ADMIN" : "MANAGER",
          designation: "Staff",
          department: "Clinical Operations",
        });
      } else {
        toast.error(data.error || "Failed to send invitation.");
      }
    } catch {
      toast.error("Network error sending invitation.");
    } finally {
      setInviting(false);
    }
  };

  const handleDelete = (targetUser: MongoUser) => {
    setDeleteTargetUser(targetUser);
    setIsDeleteModalOpen(true);
  };

  // Exports
  const handleExportCSV = () => {
    const headers = ["User ID", "Name", "Email", "Phone", "Role", "Department", "Status", "Last Login"];
    const rows = users.map(u => [
      u._id,
      u.name,
      u.email,
      u.phone || "N/A",
      u.role,
      u.department || "General",
      u.status,
      u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "Never"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `users_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV file downloaded successfully!");
  };

  return (
    <div className="space-y-6 pb-12 print:bg-white print:p-0 print:space-y-4">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-[#162d34] dark:text-white tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-500 fill-blue-500/10" /> User Credentials Console
          </h1>
          <p className="text-xs text-[#536c72]">
            Control center to modify platform roles, RBAC access groups, departments, and inspect login histories.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={loadUsers} variant="outline" className="rounded-xl text-xs gap-1 border-[#1d3840]/12">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Accounts
          </Button>
          <Button onClick={() => setIsInviteOpen(true)} variant="outline" className="rounded-xl text-xs gap-1.5 font-bold border-teal-200 text-[#285b63] hover:bg-teal-50">
            <Send className="w-3.5 h-3.5" /> Invite Staff
          </Button>
          <Button onClick={() => setIsCreateOpen(true)} className="rounded-xl bg-[#285b63] hover:bg-[#1d464d] text-white text-xs gap-1.5 font-bold shadow-md shadow-teal-900/10">
            <UserPlus className="w-4 h-4" /> Add User Account
          </Button>
        </div>
      </div>

      {/* Bulk Operations Panel */}
      {selectedIds.length > 0 && (
        <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 print:hidden">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            Selected {selectedIds.length} Accounts for Bulk Processing
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => handleBulkStatus("ACTIVE")} variant="outline" className="h-8 rounded-lg text-emerald-600 border-emerald-200 bg-emerald-500/5 hover:bg-emerald-500/10 text-xs">
              Bulk Activate
            </Button>
            <Button size="sm" onClick={() => handleBulkStatus("SUSPENDED")} variant="outline" className="h-8 rounded-lg text-amber-600 border-amber-200 bg-amber-500/5 hover:bg-amber-500/10 text-xs">
              Bulk Suspend
            </Button>
            {isSuperAdmin && (
              <Button size="sm" onClick={handleBulkDelete} className="h-8 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs gap-1">
                <Trash2 className="w-3.5 h-3.5" /> Delete Selected
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Filter and Search Panel */}
      <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 space-y-4 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Global search */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[#536c72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by candidate name, email, phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Role selection */}
          <div>
            <select
              className="w-full h-8.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            >
              <option value="">Role (All)</option>
              {["SUPER_ADMIN", "ADMIN", "DOCTOR", "STAFF", "RECEPTIONIST", "DONOR", "RECIPIENT"].map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              className="w-full h-8.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">Status (All)</option>
              <option value="ACTIVE">Active Users</option>
              <option value="INACTIVE">Inactive Users</option>
              <option value="SUSPENDED">Suspended Users</option>
            </select>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1d3840]/10 dark:border-slate-900">
          <div className="text-xs font-semibold text-[#536c72]">
            Displaying {paginatedUsers.length} of {sortedUsers.length} matches
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleExportCSV} variant="outline" className="h-8 rounded-lg text-xs gap-1 border-[#1d3840]/12">
              <Download className="w-3.5 h-3.5" /> Export CSV / Excel
            </Button>
            <Button onClick={() => window.print()} variant="outline" className="h-8 rounded-lg text-xs gap-1 border-[#1d3840]/12">
              <Printer className="w-3.5 h-3.5" /> Print Records
            </Button>
          </div>
        </div>
      </Card>

      {/* Main Table Card */}
      <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
        {loading ? (
          <DataTableSkeleton rows={6} />
        ) : paginatedUsers.length === 0 ? (
          <div className="text-center py-20 text-[#536c72] text-xs">No matching user accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#faf7f0]/70 dark:bg-slate-900 text-[#536c72] font-semibold border-b border-[#1d3840]/10 dark:border-slate-800 print:bg-[#edf5f2]">
                <tr>
                  <th className="p-3.5 w-10 text-center print:hidden">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll} 
                      checked={selectedIds.length === paginatedUsers.length}
                      className="rounded accent-blue-600 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5 w-16">Profile</th>
                  <th className="p-3.5 cursor-pointer hover:bg-[#edf5f2] dark:hover:bg-slate-900" onClick={() => handleSort("name")}>Name</th>
                  <th className="p-3.5">Email Address</th>
                  <th className="p-3.5">Phone Mobile</th>
                  <th className="p-3.5 cursor-pointer hover:bg-[#edf5f2] dark:hover:bg-slate-900" onClick={() => handleSort("role")}>Role (RBAC)</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Last Login</th>
                  <th className="p-3.5 text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-900">
                {paginatedUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-900/50 group">
                    <td className="p-3.5 text-center print:hidden">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(user._id)}
                        onChange={() => handleSelectOne(user._id)}
                        className="rounded accent-blue-600 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5">
                      <img loading="lazy" 
                        src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80"} 
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-[#1d3840]/12 dark:border-slate-800"
                      />
                    </td>
                    <td className="p-3.5 font-bold text-[#162d34] dark:text-white">{user.name}</td>
                    <td className="p-3.5 text-[#41595f]">{user.email}</td>
                    <td className="p-3.5 text-[#536c72] font-medium">{user.phone || "N/A"}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400">
                        {user.role}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#41595f] font-semibold">{user.department || "General"}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        user.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" :
                        user.status === "SUSPENDED" ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400" :
                        "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                      }`}>
                        {user.status || "ACTIVE"}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#536c72]">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
                    </td>
                    <td className="p-3.5 text-right print:hidden">
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-8 w-8 p-0 rounded-lg text-[#536c72] hover:text-foreground hover:bg-[#edf5f2] dark:hover:bg-slate-800"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              onClick={() => { setSelectedUser(user); setIsDetailOpen(true); }}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <Eye className="w-4 h-4 text-sky-500" />
                              View Credentials
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleEditOpen(user)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <Edit3 className="w-4 h-4 text-amber-500" />
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDelete(user)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/50"
                            >
                              <Trash2 className="w-4 h-4 text-rose-600" />
                              {isSuperAdmin ? "Delete User (Permanent)" : "Request Deletion"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && sortedUsers.length > 0 && (
          <CustomPagination
            currentPage={page}
            totalPages={Math.max(1, pageCount)}
            totalCount={sortedUsers.length}
            pageSize={limit}
            onPageChange={setPage}
            onPageSizeChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            itemName="users"
          />
        )}
      </Card>

      {/* Detailed Credentials View */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="rounded-2xl max-w-3xl bg-white dark:bg-slate-950 border dark:border-slate-800 p-6 max-h-[85vh] overflow-y-auto">
          {selectedUser && (
            <div className="space-y-6">
              
              {/* Header profile info */}
              <div className="flex items-center gap-5 border-b pb-5 border-[#1d3840]/10 dark:border-slate-900">
                <img loading="lazy" 
                  src={selectedUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"} 
                  alt={selectedUser.name}
                  className="w-14 h-14 rounded-full object-cover border border-[#1d3840]/12 dark:border-slate-800"
                />
                <div>
                  <h2 className="text-lg font-bold text-[#162d34] dark:text-white flex items-center gap-2">
                    {selectedUser.name}
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 text-[10px] font-bold">
                      {selectedUser.role}
                    </span>
                  </h2>
                  <p className="text-xs text-[#536c72]">User ID: {selectedUser._id}</p>
                  <p className="text-xs font-semibold text-[#536c72] mt-0.5">Status: <span className="text-emerald-500">{selectedUser.status}</span></p>
                </div>
              </div>

              {/* Grid content sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                
                {/* 1. Personal & Account */}
                <div className="p-4 rounded-xl border border-[#1d3840]/10 dark:border-slate-900 bg-[#faf7f0]/70 dark:bg-slate-900/30 space-y-3">
                  <h3 className="font-bold text-[#162d34] dark:text-white border-b pb-1 border-[#1d3840]/10 dark:border-slate-800 text-sm">Account Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-[#536c72]">Email Address:</span>
                      <p className="font-semibold text-[#162d34] dark:text-slate-200">{selectedUser.email}</p>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Mobile Phone:</span>
                      <p className="font-semibold text-[#162d34] dark:text-slate-200">{selectedUser.phone || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Department Assign:</span>
                      <p className="font-semibold text-[#162d34] dark:text-slate-200">{selectedUser.department || "General"}</p>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Registration Date:</span>
                      <p className="font-semibold text-[#162d34] dark:text-slate-200">
                        {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Role & Permissions */}
                <div className="p-4 rounded-xl border border-[#1d3840]/10 dark:border-slate-900 bg-[#faf7f0]/70 dark:bg-slate-900/30 space-y-3">
                  <h3 className="font-bold text-[#162d34] dark:text-white border-b pb-1 border-[#1d3840]/10 dark:border-slate-800 text-sm">Roles & Key Permissions</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-[#536c72]">Role level:</span>
                      <p className="font-bold text-blue-600 mt-0.5">{selectedUser.role}</p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#536c72]">Access Permissions:</span>
                        {selectedUser.role === "ADMIN" && (
                          <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300">
                            Full Operations Authority
                          </span>
                        )}
                      </div>

                      {selectedUser.role === "SUPER_ADMIN" ? (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 font-bold text-xs">
                            <Shield className="w-3.5 h-3.5 text-amber-600" />
                            Full Root Authority (*) — System Administration & Direct Record Deletions
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-1 mt-1.5 max-h-36 overflow-y-auto pr-1">
                            {(selectedUser.role === "ADMIN"
                              ? (selectedUser.permissions && selectedUser.permissions.length > 5
                                  ? selectedUser.permissions
                                  : DEFAULT_ROLE_PERMS.ADMIN)
                              : (selectedUser.permissions || [])
                            ).map((p) => (
                              <span
                                key={p}
                                className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                                  selectedUser.role === "ADMIN"
                                    ? "bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800"
                                    : "bg-slate-200 text-[#1d3840] dark:bg-slate-800 dark:text-slate-300"
                                }`}
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                          {selectedUser.role === "ADMIN" && (
                            <p className="text-[10px] text-[#536c72] mt-2 italic">
                              * All operational modules enabled by default. Permanent record deletion is exclusively reserved for Super Admin.
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Login History */}
                <div className="p-4 rounded-xl border border-[#1d3840]/10 dark:border-slate-900 bg-[#faf7f0]/70 dark:bg-slate-900/30 space-y-3">
                  <h3 className="font-bold text-[#162d34] dark:text-white border-b pb-1 border-[#1d3840]/10 dark:border-slate-800 text-sm flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-500" /> Recent Logins History
                  </h3>
                  <div className="space-y-2 max-h-[140px] overflow-y-auto">
                    {selectedUser.loginHistory && selectedUser.loginHistory.length > 0 ? (
                      selectedUser.loginHistory.map((hist, idx) => (
                        <div key={idx} className="flex items-center justify-between pb-1.5 border-b border-[#1d3840]/10 dark:border-slate-800 last:border-0">
                          <div>
                            <p className="font-semibold text-[#1d3840] dark:text-slate-300">{hist.device || "Browser Session"}</p>
                            <span className="text-[10px] text-[#536c72]">{hist.ip || "127.0.0.1"}</span>
                          </div>
                          <span className="text-[10px] text-[#536c72]">{new Date(hist.date).toLocaleDateString()}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-[#536c72] italic py-2">No login logs recorded.</div>
                    )}
                  </div>
                </div>

                {/* 4. Activity Logs */}
                <div className="p-4 rounded-xl border border-[#1d3840]/10 dark:border-slate-900 bg-[#faf7f0]/70 dark:bg-slate-900/30 space-y-3">
                  <h3 className="font-bold text-[#162d34] dark:text-white border-b pb-1 border-[#1d3840]/10 dark:border-slate-800 text-sm flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-blue-500" /> User Activity Logs
                  </h3>
                  <div className="space-y-2 max-h-[140px] overflow-y-auto">
                    {selectedUser.activityLogs && selectedUser.activityLogs.length > 0 ? (
                      selectedUser.activityLogs.map((log, idx) => (
                        <div key={idx} className="space-y-0.5 pb-1.5 border-b border-[#1d3840]/10 dark:border-slate-800 last:border-0">
                          <p className="font-bold text-[#1d3840] dark:text-slate-300 leading-tight">{log.action}</p>
                          <p className="text-[10px] text-[#536c72] leading-none">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-[#536c72] italic py-2">No activities logged yet.</div>
                    )}
                  </div>
                </div>

              </div>
              <div className="flex justify-end pt-2">
                <Button onClick={() => setIsDetailOpen(false)} className="rounded-xl text-xs bg-slate-900 text-white dark:bg-[#edf5f2] dark:text-[#162d34]">
                  Close panel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border dark:border-slate-800 p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Edit User Details</DialogTitle>
            <DialogDescription className="text-xs text-[#536c72]">Update account credentials or security roles.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-[#1d3840] dark:text-slate-300">Full Name</label>
              <Input value={editForm.name || ""} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#1d3840] dark:text-slate-300">Email Address</label>
              <Input type="email" value={editForm.email || ""} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Reset Password (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setEditForm({ ...editForm, password: generateRandomPassword() })}
                  className="text-[11px] text-teal-700 hover:underline flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" /> Generate
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showEditPassword ? "text" : "password"}
                  placeholder="Leave blank to keep existing password"
                  value={editForm.password || ""}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowEditPassword(!showEditPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500">Only fill this if you want to reset the user's login password.</p>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#1d3840] dark:text-slate-300">Phone Number</label>
              <Input value={editForm.phone || ""} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-[#1d3840] dark:text-slate-300">Role</label>
                <select 
                  className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 focus:outline-none disabled:bg-[#edf5f2] dark:disabled:bg-slate-900 disabled:opacity-75 disabled:cursor-not-allowed"
                  value={editForm.role || ""}
                  disabled={!isSuperAdmin && (editForm.targetRole === "ADMIN" || editForm.targetRole === "SUPER_ADMIN" || !canManagePermissions)}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                >
                  {(editForm.targetRole === "ADMIN" || editForm.targetRole === "SUPER_ADMIN") && !isSuperAdmin ? (
                    <option value={editForm.targetRole}>{editForm.targetRole} (Admin - Protected)</option>
                  ) : (
                    (isSuperAdmin 
                      ? ["SUPER_ADMIN", "ADMIN", "MANAGER", "EMPLOYEE", "DOCTOR", "STAFF", "RECEPTIONIST"] 
                      : ["MANAGER", "EMPLOYEE", "DOCTOR", "STAFF", "RECEPTIONIST"]
                    ).map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))
                  )}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[#1d3840] dark:text-slate-300">Department</label>
                <Input value={editForm.department || ""} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} />
              </div>
            </div>
            <div className="pt-1">
              <PermissionSelector
                selectedPermissions={Array.isArray(editForm.permissions) ? editForm.permissions : []}
                onChange={(newPerms) => setEditForm({ ...editForm, permissions: newPerms })}
                role={editForm.role || "STAFF"}
                isSuperAdmin={isSuperAdmin}
                disabled={!isSuperAdmin && (editForm.targetRole === "ADMIN" || editForm.targetRole === "SUPER_ADMIN" || !canManagePermissions)}
                disabledMessage={
                  !isSuperAdmin && (editForm.targetRole === "ADMIN" || editForm.targetRole === "SUPER_ADMIN")
                    ? "Administrator Authority Restriction: Administrators cannot modify another Administrator's role or permissions. Only the Super Administrator has authority to change Administrator permissions."
                    : !canManagePermissions
                    ? "Staff Restricted: Staff accounts do not have permission to modify role access levels."
                    : undefined
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} className="rounded-xl text-xs">Cancel</Button>
              <Button type="submit" className="rounded-xl bg-[#285b63] hover:bg-[#1d464d] text-white text-xs">Save Account Changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add User Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border dark:border-slate-800 p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Register Admin / Staff User</DialogTitle>
            <DialogDescription className="text-xs text-[#536c72]">
              Create an administrative or staff account with full Better-Auth portal login credentials.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold">Full Name</label>
              <Input placeholder="e.g. Dr. Rajesh Verma" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <label className="font-semibold">Email Address</label>
              <Input type="email" placeholder="e.g. rajesh@mediyaz.com" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-teal-700" />
                  Portal Password
                </label>
                <button
                  type="button"
                  onClick={() => setCreateForm({ ...createForm, password: generateRandomPassword() })}
                  className="text-[11px] text-teal-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <KeyRound className="w-3 h-3" /> Auto-Generate
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 characters (or click Auto-Generate)"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500">Leave blank to auto-generate a secure password automatically.</p>
            </div>
            <div className="space-y-1">
              <label className="font-semibold">Phone Number</label>
              <Input placeholder="+91 9876543210" value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold">Role</label>
                <select 
                  className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 focus:outline-none font-medium"
                  value={createForm.role}
                  onChange={(e) => {
                    const newRole = e.target.value;
                    setCreateForm({
                      ...createForm,
                      role: newRole,
                      permissions: DEFAULT_ROLE_PERMS[newRole] || createForm.permissions,
                    });
                  }}
                >
                  {(isSuperAdmin 
                    ? ["ADMIN", "MANAGER", "EMPLOYEE", "DOCTOR", "STAFF", "RECEPTIONIST"] 
                    : ["MANAGER", "EMPLOYEE", "DOCTOR", "STAFF", "RECEPTIONIST"]
                  ).map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold">Department</label>
                <Input placeholder="e.g. Clinical Operations" value={createForm.department} onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })} />
              </div>
            </div>
            <div className="pt-1">
              <PermissionSelector
                selectedPermissions={Array.isArray(createForm.permissions) ? createForm.permissions : []}
                onChange={(newPerms) => setCreateForm({ ...createForm, permissions: newPerms })}
                role={createForm.role || "MANAGER"}
                isSuperAdmin={isSuperAdmin}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} className="rounded-xl text-xs">Cancel</Button>
              <Button type="submit" className="rounded-xl bg-[#285b63] hover:bg-[#1d464d] text-white text-xs">
                Create & Grant Access
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invite Staff Dialog */}
      <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <DialogContent className="rounded-2xl max-w-md bg-white dark:bg-slate-900 border dark:border-slate-800 p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Send className="w-5 h-5 text-[#285b63]" />
              Invite Team Member
            </DialogTitle>
            <DialogDescription className="text-xs text-[#536c72]">
              Send a cryptographically signed invitation link with role pre-configuration. The recipient will set their password to activate their account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold">Recipient Email Address</label>
              <Input
                type="email"
                placeholder="staff.member@mediyazartbank.com"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold">Assigned Role</label>
                <select
                  className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 focus:outline-none font-medium"
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                >
                  {(isSuperAdmin ? ["ADMIN", "MANAGER", "EMPLOYEE"] : ["MANAGER", "EMPLOYEE"]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold">Designation</label>
                <Input
                  placeholder="e.g. Doctor, Lab Tech"
                  value={inviteForm.designation}
                  onChange={(e) => setInviteForm({ ...inviteForm, designation: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="font-semibold">Department</label>
              <Input
                placeholder="Clinical Operations"
                value={inviteForm.department}
                onChange={(e) => setInviteForm({ ...inviteForm, department: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setIsInviteOpen(false)} className="rounded-xl text-xs">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={inviting}
                className="rounded-xl bg-[#285b63] hover:bg-[#1d464d] text-white text-xs font-bold"
              >
                {inviting ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Unified Role-Aware Delete / Deletion Request Modal */}
      {deleteTargetUser && (
        <UnifiedDeleteModal
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          resourceType="USER"
          resourceTitle={`${deleteTargetUser.name} (${deleteTargetUser.email} - ${deleteTargetUser.role})`}
          resourceId={deleteTargetUser._id}
          deleteEndpoint={`/api/users?userId=${deleteTargetUser._id}`}
          onSuccess={loadUsers}
          requireIdConfirmation={isSuperAdmin}
        />
      )}

    </div>
  );
}
