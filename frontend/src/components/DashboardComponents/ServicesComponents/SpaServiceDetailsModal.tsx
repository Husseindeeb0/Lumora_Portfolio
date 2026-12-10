import { useState } from 'react'
import { Pencil, Plus, Trash } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import ReorderButtons from '../Shared/ReorderButtons'
import TextFormModal from '../Shared/TextFormModal'
import {
  useCreateServiceBenefitMutation,
  useDeleteServiceBenefitMutation,
  useReorderServiceBenefitsMutation,
  useUpdateServiceBenefitMutation,
} from '../../../clients/serviceBenefitApi'
import { useGetSpaServiceQuery, useUpdateSpaServiceMutation } from '../../../clients/spaServiceApi'
import { getErrorMessage } from '../../../store'
import type { ServiceBenefit } from '../../../types/serviceBenefitTypes'
import { validateServiceBenefit } from '../../../validators/serviceBenefitValidator'
import { optionalText } from '../../../validators/sharedValidator'

interface SpaServiceDetailsModalProps {
  spaServiceId: number | null
  onClose: () => void
}

/** What shows on the service's own page: the long description and the benefits list. */
type TextForm = { kind: 'description' } | { kind: 'addBenefit' } | { kind: 'editBenefit'; benefit: ServiceBenefit } | null

export default function SpaServiceDetailsModal({ spaServiceId, onClose }: SpaServiceDetailsModalProps) {
  const { data: service, isFetching } = useGetSpaServiceQuery(spaServiceId ?? 0, { skip: spaServiceId === null })
  const [updateService] = useUpdateSpaServiceMutation()
  const [createBenefit] = useCreateServiceBenefitMutation()
  const [updateBenefit] = useUpdateServiceBenefitMutation()
  const [reorderBenefits, { isLoading: isReordering }] = useReorderServiceBenefitsMutation()
  const [deleteBenefit] = useDeleteServiceBenefitMutation()
  const [textForm, setTextForm] = useState<TextForm>(null)

  const benefits = service?.benefits ?? []
  const benefitIds = benefits.map((benefit) => benefit.service_benefit_id)

  /** Runs a request; shows the error and throws again so the text window stays open. */
  const run = async (request: () => Promise<unknown>, successMessage: string) => {
    try {
      await request()
      showSuccess(successMessage)
    } catch (error) {
      showError(getErrorMessage(error))
      throw error
    }
  }

  const saveText = async (value: string) => {
    if (!service || !textForm) {
      return
    }

    if (textForm.kind === 'description') {
      await run(
        () => updateService({ spa_service_id: service.spa_service_id, long_description: value === '' ? null : value }).unwrap(),
        'Description updated',
      )
    } else if (textForm.kind === 'addBenefit') {
      await run(() => createBenefit({ spa_service_id: service.spa_service_id, text: value }).unwrap(), 'Benefit added')
    } else {
      await run(
        () =>
          updateBenefit({
            spa_service_id: service.spa_service_id,
            service_benefit_id: textForm.benefit.service_benefit_id,
            text: value,
          }).unwrap(),
        'Benefit updated',
      )
    }
  }

  const handleDeleteBenefit = async (benefit: ServiceBenefit) => {
    if (!service || !(await confirmDelete('This benefit will be permanently deleted.'))) {
      return
    }

    try {
      await deleteBenefit({ spa_service_id: service.spa_service_id, service_benefit_id: benefit.service_benefit_id }).unwrap()
      showSuccess('Benefit deleted')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleReorder = async (ids: number[]) => {
    if (!service) {
      return
    }
    try {
      await reorderBenefits({ spa_service_id: service.spa_service_id, ids }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const iconButton = 'cursor-pointer rounded-md p-1 transition hover:bg-[#fdf0f7]'

  return (
    <>
      <Modal open={spaServiceId !== null} onClose={onClose} size="lg" title="Service Details">
        {!service ? (
          <p className="text-center text-[#888]">Loading...</p>
        ) : (
          <div className={`p-2 transition-opacity ${isFetching ? 'opacity-70' : ''}`}>
            <h3 className="mb-4 text-[1.75rem] font-semibold text-[#c87cb5]">{service.name}</h3>

            <div className="mb-2 flex items-center gap-2">
              <h4 className="text-2xl font-medium text-[#d88484]">Description</h4>
              <button type="button" className={`${iconButton} text-[#d88484]`} onClick={() => setTextForm({ kind: 'description' })} aria-label="Edit description">
                <Pencil size={18} />
              </button>
            </div>
            <p className="mb-6 whitespace-pre-line text-[#444]">
              {service.long_description ?? <span className="text-[#999]">No description yet. {service.short_description}</span>}
            </p>

            <div className="mb-2 flex items-center gap-2">
              <h4 className="text-2xl font-medium text-[#d88484]">Benefits</h4>
              <button type="button" className={`${iconButton} text-[#d88484]`} onClick={() => setTextForm({ kind: 'addBenefit' })} aria-label="Add benefit">
                <Plus size={20} />
              </button>
            </div>
            {benefits.length === 0 && <p className="text-[#999]">No benefits yet.</p>}
            <ul className="space-y-2">
              {benefits.map((benefit, index) => (
                <li key={benefit.service_benefit_id} className="flex items-center gap-3 rounded-lg bg-[#fff2f6] px-3 py-2">
                  <ReorderButtons ids={benefitIds} index={index} onReorder={handleReorder} disabled={isReordering} />
                  <span className="flex-1">{benefit.text}</span>
                  <button
                    type="button"
                    className={`${iconButton} text-[#198754]`}
                    onClick={() => setTextForm({ kind: 'editBenefit', benefit })}
                    aria-label="Edit benefit"
                  >
                    <Pencil size={16} />
                  </button>
                  <button type="button" className={`${iconButton} text-[#dc3545]`} onClick={() => handleDeleteBenefit(benefit)} aria-label="Delete benefit">
                    <Trash size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

      <TextFormModal
        open={textForm !== null}
        title={textForm?.kind === 'description' ? 'Edit Description' : textForm?.kind === 'addBenefit' ? 'Add Benefit' : 'Edit Benefit'}
        rows={textForm?.kind === 'description' ? 8 : undefined}
        initialValue={
          textForm?.kind === 'description'
            ? (service?.long_description ?? '')
            : textForm?.kind === 'editBenefit'
              ? textForm.benefit.text
              : ''
        }
        placeholder={textForm?.kind === 'description' ? undefined : 'Benefit'}
        submitText={textForm?.kind === 'addBenefit' ? 'Add Benefit' : 'Save'}
        validate={textForm?.kind === 'description' ? (value) => optionalText(value, 'Description', 5000) : validateServiceBenefit}
        onSubmit={saveText}
        onClose={() => setTextForm(null)}
      />
    </>
  )
}
