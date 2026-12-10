import { useState } from 'react'
import { Pencil, Trash } from 'lucide-react'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import TextFormModal from '../Shared/TextFormModal'
import {
  useCreateExtraServiceMutation,
  useDeleteExtraServiceMutation,
  useGetExtraServicesQuery,
  useUpdateExtraServiceMutation,
} from '../../../clients/extraServiceApi'
import { getErrorMessage } from '../../../store'
import type { ExtraService } from '../../../types/extraServiceTypes'
import { validateExtraService } from '../../../validators/extraServiceValidator'

/** The small "extra services" list of the homepage (names only). */
export default function ExtraServicesCard() {
  const { data: services = [] } = useGetExtraServicesQuery()
  const [createService] = useCreateExtraServiceMutation()
  const [updateService] = useUpdateExtraServiceMutation()
  const [deleteService] = useDeleteExtraServiceMutation()
  // undefined = closed, null = adding, a service = editing it.
  const [editing, setEditing] = useState<ExtraService | null | undefined>(undefined)

  const save = async (name: string) => {
    try {
      if (editing) {
        await updateService({ extra_service_id: editing.extra_service_id, name }).unwrap()
        showSuccess('Saved')
      } else {
        await createService({ name }).unwrap()
        showSuccess('Service added')
      }
    } catch (error) {
      showError(getErrorMessage(error))
      throw error
    }
  }

  const handleDelete = async (service: ExtraService) => {
    if (!(await confirmDelete(`"${service.name}" will be deleted.`))) {
      return
    }
    try {
      await deleteService(service.extra_service_id).unwrap()
      showSuccess('Deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const iconClass = 'cursor-pointer rounded-md bg-white/70 p-1 text-[#8b3ad1] transition hover:bg-white'

  return (
    <div className="info-card">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h5 className="info-card-title m-0!">Extra Services</h5>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(null)}>
          + Add Service
        </button>
      </div>
      {services.length === 0 && <p className="text-[#999] italic">No extra services yet.</p>}
      <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-[15px]">
        {services.map((service) => (
          <div key={service.extra_service_id} className="service-box pt-8!">
            <div className="absolute top-2 right-2.5 flex gap-1.5">
              <button type="button" className={iconClass} onClick={() => setEditing(service)} aria-label="Edit">
                <Pencil size={13} />
              </button>
              <button type="button" className={iconClass} onClick={() => handleDelete(service)} aria-label="Delete">
                <Trash size={13} />
              </button>
            </div>
            <p>{service.name}</p>
          </div>
        ))}
      </div>

      <TextFormModal
        open={editing !== undefined}
        title={editing ? 'Edit Extra Service' : 'Add Extra Service'}
        label="Service Name"
        initialValue={editing?.name ?? ''}
        submitText={editing ? 'Save' : 'Add Service'}
        validate={validateExtraService}
        onSubmit={save}
        onClose={() => setEditing(undefined)}
      />
    </div>
  )
}
