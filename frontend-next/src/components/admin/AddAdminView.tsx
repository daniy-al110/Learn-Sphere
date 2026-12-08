"use client";

import { useState, useEffect } from "react";
import { toast } from "@/lib/toast-store";
import { apiFetch, postJson } from "@/lib/api";
import { AddButton, BackButton, PLUS_ICON } from "./ui";

interface Admin {
  admin_id: number;
  name: string;
  email: string;
  role_id: number;
  role_name: string;
}

interface Role {
  role_id: number;
  role_name: string;
}

export default function AddAdminView() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  // New Admin Form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [roleId, setRoleId] = useState<string>("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [adminsRes, rolesRes] = await Promise.all([
        apiFetch<any>("/api/super-admin/admins"),
        apiFetch<any>("/api/super-admin/roles")
      ]);
      const resAdmins = adminsRes.body;
      const resRoles = rolesRes.body;
      if (resAdmins?.success) setAdmins(resAdmins.admins);
      if (resRoles?.success) {
        setRoles(resRoles.roles);
        if (resRoles.roles.length > 0) setRoleId(String(resRoles.roles[0].role_id));
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load admins or roles");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !roleId) {
      return toast.warning("All fields are required");
    }

    try {
      const { body: data } = await postJson<any>("/api/super-admin/admins", { name, email, role_id: parseInt(roleId) });
      if (data?.success) {
        toast.success("Admin created! An email has been sent with their password.");
        setName("");
        setEmail("");
        setShowForm(false);
        fetchData();
      } else {
        toast.error(data?.error || "Failed to create admin");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    }
  }

  async function handleDeleteAdmin(id: number) {
    if (!confirm("Are you sure you want to remove this admin?")) return;
    try {
      const { body: data } = await apiFetch<any>(`/api/super-admin/admins/${id}`, { method: "DELETE" });
      if (data?.success) {
        toast.success("Admin removed");
        fetchData();
      } else {
        toast.error(data?.error || "Failed to remove admin");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    }
  }

  if (loading) return <div className="p-6 text-center text-gray-500 animate-pulse">Loading Admins...</div>;

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800" style={{ marginBottom: 0 }}>Manage System Admins</h1>
          <BackButton onClick={() => setShowForm(false)} />
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl">
          <h3 className="text-xl font-semibold mb-4">Add New Admin</h3>
          <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ boxShadow: "none", padding: 0, marginBottom: 0 }}>
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-2 border rounded-sm focus:ring-2 focus:ring-accent outline-none"
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-2 border rounded-sm focus:ring-2 focus:ring-accent outline-none"
                placeholder="admin@university.edu"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Admin Role</label>
              <select
                value={roleId}
                onChange={e => setRoleId(e.target.value)}
                className="w-full p-2 border rounded-sm focus:ring-2 focus:ring-accent outline-none bg-white"
                required
              >
                {roles.map(r => (
                  <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 mt-2 flex gap-3">
              <button
                type="submit"
                className="bg-accent text-white px-6 py-2 rounded-lg hover:bg-accent-hover transition-colors font-medium"
                style={{ width: "auto", marginBottom: 0 }}
              >
                Create Admin Account
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                style={{ width: "auto", background: "none", marginBottom: 0 }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800" style={{ marginBottom: 0 }}>Manage System Admins</h1>
        <AddButton onClick={() => setShowForm(true)}>{PLUS_ICON}Add New Admin</AddButton>
      </div>

      {/* Admin List Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold mb-4">Existing Admins</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {admins.map(admin => (
            <div key={admin.admin_id} className="border border-gray-200 p-4 rounded-lg flex flex-col justify-between bg-white hover:shadow-md transition-shadow">
              <div>
                <div className="font-bold text-lg text-gray-900">{admin.name || "No Name"}</div>
                <div className="text-sm text-gray-500 mb-2">{admin.email}</div>
                <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-semibold">
                  {admin.role_name || "No Role"}
                </span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                <button 
                  onClick={() => handleDeleteAdmin(admin.admin_id)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                >
                  Remove Admin
                </button>
              </div>
            </div>
          ))}
          {admins.length === 0 && (
            <div className="col-span-full p-8 text-center text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              No admins found in the system.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
