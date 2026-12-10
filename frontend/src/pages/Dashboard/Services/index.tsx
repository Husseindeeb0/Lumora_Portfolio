import { useState } from 'react'
import { Flower2, Plus } from 'lucide-react'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import ServicesSectionSettings from '../../../components/DashboardComponents/ServicesComponents/ServicesSectionSettings'
import SpaServiceDetailsModal from '../../../components/DashboardComponents/ServicesComponents/SpaServiceDetailsModal'
import SpaServiceFormModal from '../../../components/DashboardComponents/ServicesComponents/SpaServiceFormModal'
import SpaServicesTable from '../../../components/DashboardComponents/ServicesComponents/SpaServicesTable'
import { confirmDelete, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteSpaServiceMutation, useGetSpaServicesQuery, useReorderSpaServicesMutation } from '../../../clients/spaServiceApi'
import { getErrorMessage } from '../../../store'
import type { SpaServiceSummary } from '../../../types/spaServiceTypes'

export default function Services() {
  const { data: services, isLoading } = useGetSpaServicesQuery()
  const [reorderServices, { isLoading: isReordering }] = useReorderSpaServicesMutation()
  const [deleteService] = useDeleteSpaServiceMutation()
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [detailsId, setDetailsId] = useState<number | null>(null)

  const openForm = (service: SpaServiceSummary | null) => {
    setEditingId(service?.spa_service_id ?? null)
    setFormOpen(true)
  }

  const handleReorder = async (ids: number[]) => {
    try {
      await reorderServices({ ids }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (service: SpaServiceSummary) => {
    if (!(await confirmDelete(`"${service.name}" and its benefits will be permanently deleted.`))) {
      return
    }

    try {
      await deleteService(service.spa_service_id).unwrap()
      showSuccess('Service deleted')
    } catch (error) {
      // 409 while gallery images use the service: the message says what to do.
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <PageHeader title="Services" icon={Flower2} />

      <ServicesSectionSettings />

      <div className="mb-3 flex justify-end">
        <button type="button" className="btn btn-danger" onClick={() => openForm(null)}>
          <Plus size={16} /> Add Services
        </button>
      </div>

      <SpaServicesTable
        services={services}
        isLoading={isLoading}
        isReordering={isReordering}
        onReorder={handleReorder}
        onEdit={openForm}
        onDelete={handleDelete}
        onShowDetails={(service) => setDetailsId(service.spa_service_id)}
      />

      <SpaServiceFormModal open={formOpen} spaServiceId={editingId} onClose={() => setFormOpen(false)} />
      <SpaServiceDetailsModal spaServiceId={detailsId} onClose={() => setDetailsId(null)} />
    </div>
  )
}
