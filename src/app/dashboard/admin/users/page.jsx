"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, label } from "@/lib/format";

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [search, setSearch] = useState("");
  const [blockTarget, setBlockTarget] = useState(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    setState("loading");
    const params = new URLSearchParams();
    if (roleFilter) params.set("role", roleFilter);
    if (search.trim()) params.set("search", search.trim());
    apiRequest(`/api/users/admin${params.toString() ? `?${params}` : ""}`)
      .then((result) => {
        setUsers(result.users || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, [roleFilter, search]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  async function changeRole(user, role) {
    setBusy(`role:${user.id}`);
    try {
      await apiRequest(`/api/users/admin/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`${user.name} is now ${label(role)}.`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function confirmBlock() {
    if (!blockTarget) return;
    const nextValue = !blockTarget.isBlocked;
    setBusy(`block:${blockTarget.id}`);
    try {
      await apiRequest(`/api/users/admin/${blockTarget.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: nextValue }),
      });
      toast.success(nextValue ? "Account blocked." : "Account unblocked.");
      setBlockTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <DashboardLayout role="admin" title="Users & Roles" subtitle="Manage role assignments and account access. Admin promotion requires the secure bootstrap script.">
      {state === "loading" && <Loading text="Loading accounts..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <div className="panel">
          <div className="panel-head">
            <div className="button-row" style={{ flex: 1 }}>
              <div style={{ position: "relative", minWidth: 220, flex: 1, maxWidth: 320 }}>
                <Search size={15} style={{ position: "absolute", left: 12, top: 12, color: "var(--muted)" }} />
                <input
                  aria-label="Search users"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  style={{ paddingLeft: 34 }}
                />
              </div>
              <select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} style={{ width: 170 }}>
                <option value="">All roles</option>
                <option value="user">Patient</option>
                <option value="operator">Doctor / Operator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="button" className="btn btn-outline btn-small" onClick={load}>Refresh</button>
          </div>

          {users.length === 0 ? (
            <EmptyState icon={Users} title="No accounts found" description="Try a different search term or role filter." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>User</th><th>Role</th><th>Doctor status</th><th>Joined</th><th>Access</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td><strong>{user.name}</strong><br /><span className="muted">{user.email}</span></td>
                      <td><StatusBadge value={user.role} /></td>
                      <td>{user.doctorStatus ? <StatusBadge value={user.doctorStatus} /> : <span className="muted">—</span>}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td><StatusBadge value={user.isBlocked ? "cancelled" : "approved"} /></td>
                      <td>
                        <div className="table-actions">
                          {user.role !== "admin" && (
                            <select
                              aria-label={`Change role for ${user.name}`}
                              value={user.role}
                              disabled={busy === `role:${user.id}`}
                              onChange={(event) => changeRole(user, event.target.value)}
                            >
                              <option value="user">Patient</option>
                              <option value="operator">Doctor / Operator</option>
                            </select>
                          )}
                          {user.role !== "admin" && (
                            <button
                              type="button"
                              className={`btn ${user.isBlocked ? "btn-primary" : "btn-danger"} btn-small`}
                              disabled={busy === `block:${user.id}`}
                              onClick={() => setBlockTarget(user)}
                            >
                              {user.isBlocked ? "Unblock" : "Block"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        title={blockTarget?.isBlocked ? "Unblock this account?" : "Block this account?"}
        description={
          blockTarget?.isBlocked
            ? `Restore dashboard and booking access for ${blockTarget.name}.`
            : `Block ${blockTarget?.name}? Their active sessions will be rejected by the API immediately.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock" : "Block account"}
        danger={!blockTarget?.isBlocked}
        busy={Boolean(busy)}
        onConfirm={confirmBlock}
        onClose={() => setBlockTarget(null)}
      />
    </DashboardLayout>
  );
}
