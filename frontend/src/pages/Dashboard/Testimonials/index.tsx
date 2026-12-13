import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { confirmDelete, showAlert, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import AdminGuide from '../../../components/DashboardComponents/TestimonialsComponents/AdminGuide'
import StatCards from '../../../components/DashboardComponents/TestimonialsComponents/StatCards'
import TestimonialDetailsModal from '../../../components/DashboardComponents/TestimonialsComponents/TestimonialDetailsModal'
import TestimonialsTable from '../../../components/DashboardComponents/TestimonialsComponents/TestimonialsTable'
import {
  useDeleteTestimonialMutation,
  useGetTestimonialsQuery,
  useUpdateTestimonialMutation,
} from '../../../clients/testimonialApi'
import { getErrorMessage } from '../../../store'
import type { CurrentAdmin } from '../../../types/authTypes'
import type { Testimonial, TestimonialStatus } from '../../../types/testimonialTypes'
import { motion } from 'motion/react'

/** The dashboard home: welcome text, the four counters and the testimonials to moderate. */
export default function Testimonials() {
  const admin = useOutletContext<CurrentAdmin>()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<TestimonialStatus | ''>('')
  const [selected, setSelected] = useState<Testimonial | null>(null)

  // Undefined keys are left out of the cache key, so page 1 without a filter shares the counter's request.
  const { data: testimonials, isFetching } = useGetTestimonialsQuery({
    page: page > 1 ? page : undefined,
    status: statusFilter || undefined,
  })
  const { data: pending } = useGetTestimonialsQuery({ status: 'pending' })
  const [updateTestimonial] = useUpdateTestimonialMutation()
  const [deleteTestimonial] = useDeleteTestimonialMutation()

  const changeFilter = (status: TestimonialStatus | '') => {
    setStatusFilter(status)
    setPage(1)
  }

  // Once per visit, like the live dashboard: tell the admin about testimonials waiting for approval.
  const pendingAlertShown = useRef(false)
  const pendingCount = pending?.meta.total ?? 0
  useEffect(() => {
    if (pendingAlertShown.current || pendingCount === 0) {
      return
    }

    pendingAlertShown.current = true
    showAlert({
      title: '🌸 New Testimonials!',
      text: `You have ${pendingCount} new testimonials waiting for approval 💌`,
      showCancelButton: true,
      confirmButtonText: 'Review now',
      cancelButtonText: 'Later',
      confirmButtonColor: '#de96c0',
      cancelButtonColor: '#aaa',
      background: '#fff9fb',
      color: '#b83b6a',
    }).then(({ isConfirmed }) => {
      if (isConfirmed) {
        changeFilter('pending')
      }
    })
  }, [pendingCount])

  const changeStatus = async (testimonial: Testimonial, status: TestimonialStatus) => {
    if (status === testimonial.status) {
      return
    }

    // Approving and rejecting from the details window asks first; the quick select in the table does not.
    if (selected) {
      const { isConfirmed } = await showAlert({
        icon: 'question',
        title: status === 'approved' ? 'Approve testimonial?' : 'Reject testimonial?',
        showCancelButton: true,
        confirmButtonText: status === 'approved' ? 'Yes, approve' : 'Yes, reject',
        confirmButtonColor: '#de96c0',
      })
      if (!isConfirmed) {
        return
      }
    }

    try {
      await updateTestimonial({ testimonial_id: testimonial.testimonial_id, status }).unwrap()
      setSelected(null)
      showSuccess(status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : 'Updated')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (testimonial: Testimonial) => {
    if (!(await confirmDelete('This testimonial will be permanently deleted.'))) {
      return
    }

    try {
      await deleteTestimonial(testimonial.testimonial_id).unwrap()
      // The last row of a page was deleted: go back one page.
      if (testimonials?.data.length === 1 && page > 1) {
        setPage(page - 1)
      }
      showSuccess('Deleted')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <div className="py-6 text-center">
        <motion.h2
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: 'linear' }}
          className="text-[1.8rem] font-bold text-[#d67ca7]"
          style={{ textShadow: '0 2px 6px rgba(222,150,192,0.25)' }}
        >
          Welcome back, <span className="text-[#b84b7d]">{admin.name}</span>
        </motion.h2>
      </div>

      <StatCards />

      <div className="mt-8 flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 xl:w-[66%]">
          <TestimonialsTable
            testimonials={testimonials}
            isFetching={isFetching}
            statusFilter={statusFilter}
            onStatusFilterChange={changeFilter}
            onPageChange={setPage}
            onChangeStatus={changeStatus}
            onShowDetails={setSelected}
            onDelete={handleDelete}
          />
        </div>
        <div className="xl:w-[30%]">
          <AdminGuide />
        </div>
      </div>

      <TestimonialDetailsModal testimonial={selected} onClose={() => setSelected(null)} onChangeStatus={changeStatus} />
    </div>
  )
}
