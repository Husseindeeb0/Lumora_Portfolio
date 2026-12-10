import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Pencil, Plus, Trash, Users } from 'lucide-react'
import AdminFormModal from '../../../components/DashboardComponents/AdminsComponents/AdminFormModal'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import { confirmDelete, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteAdminMutation, useGetAdminsQuery } from '../../../clients/adminApi'
import { getErrorMessage } from '../../../store'
import type { Admin } from '../../../types/adminTypes'
import type { CurrentAdmin } from '../../../types/authTypes'

/** "Users" in the sidebar: the admin accounts. */
export default function Admins() {
  const currentAdmin = useOutletContext<CurrentAdmin>()
  const { data: admins, isLoading } = useGetAdminsQuery()
  const [deleteAdmin] = useDeleteAdminMutation()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Admin | null>(null)

  const openModal = (admin: Admin | null) => {
    setEditing(admin)
    setModalOpen(true)
  }

  const handleDelete = async (admin: Admin) => {
    if (!(await confirmDelete('This will remove the admin.'))) {
      return
    }

    try {
      await deleteAdmin(admin.admin_id).unwrap()
      showSuccess('Admin deleted')
    } catch (error) {
      // e.g. 409: you cannot delete yourself or the last admin.
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <PageHeader
        title="Admins"
        icon={Users}
        actions={
          <button type="button" className="btn btn-danger" onClick={() => openModal(null)}>
            <Plus size={16} /> Add Admin
          </button>
        }
      />

      <div className="dashboard-card hover:transform-none!">
        <div className="dashboard-card-header pt-4">Admins List</div>
        <div className="dashboard-card-body">
          <div className="table-responsive">
            <table className="data-table striped hover min-w-150!">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="w-35">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={3} className="text-center! text-[#888]">
                      Loading...
                    </td>
                  </tr>
                )}
                {admins?.map((admin) => (
                  <tr key={admin.admin_id}>
                    <td>
                      {admin.name}
                      {admin.admin_id === currentAdmin.admin_id && <span className="ml-2 text-sm text-lumora-pink">(you)</span>}
                    </td>
                    <td>{admin.email}</td>
                    <td>
                      <div className="flex gap-2">
                        <button type="button" className="btn btn-info btn-sm" onClick={() => openModal(admin)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(admin)}
                          disabled={admin.admin_id === currentAdmin.admin_id}
                          title={admin.admin_id === currentAdmin.admin_id ? 'You cannot delete yourself' : 'Delete'}
                          aria-label="Delete"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AdminFormModal open={modalOpen} admin={editing} onClose={() => setModalOpen(false)} />
    </div>
  )
}
