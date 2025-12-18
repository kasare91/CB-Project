import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { getWorkItemPaymentSummary } from '@/app/selectors'
import WorkItemFilters from './components/WorkItemFilters'
import WorkItemList from './components/WorkItemList'
import WorkItemModal from './components/WorkItemModal'

const defaultFilters = {
  status: 'all',
  paymentStatus: 'all',
  partyId: 'all',
  startDate: '',
  endDate: '',
}

const WorkItemsPage = () => {
  const { state } = useAppContext()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState(defaultFilters)
  const [modalState, setModalState] = useState({
    open: false,
    workItem: null,
  })

  const activeWorkItems = useMemo(
    () => state.workItems.filter((item) => !item.isDeleted),
    [state.workItems],
  )

  const workItemsWithMetrics = useMemo(
    () =>
      activeWorkItems.map((workItem) => ({
        ...workItem,
        partyName: state.parties.find((party) => party.id === workItem.partyId)?.name || 'No party',
        paymentSummary: getWorkItemPaymentSummary(workItem, state.transactions),
      })),
    [activeWorkItems, state.parties, state.transactions],
  )

  const statusCounts = useMemo(() => {
    const counts = { all: workItemsWithMetrics.length }
    counts.active = workItemsWithMetrics.filter((item) => item.status !== 'closed').length
    workItemsWithMetrics.forEach((item) => {
      const key = item.status || 'new'
      counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }, [workItemsWithMetrics])

  const paymentStatusCounts = useMemo(() => {
    const counts = { all: workItemsWithMetrics.length }
    workItemsWithMetrics.forEach((item) => {
      const key = item.paymentSummary?.paymentStatus || 'pending'
      counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }, [workItemsWithMetrics])

  const filteredWorkItems = useMemo(
    () => filterWorkItems(workItemsWithMetrics, filters),
    [workItemsWithMetrics, filters],
  )

  const openModal = (workItem = null) =>
    setModalState({
      open: true,
      workItem,
    })

  const closeModal = () =>
    setModalState({
      open: false,
      workItem: null,
    })

  useEffect(() => {
    const statusParam = searchParams.get('status')
    if (statusParam && statusOptionsList.includes(statusParam)) {
      setFilters((prev) => ({ ...prev, status: statusParam }))
    }
  }, [searchParams])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Work Items"
        description="Orders / jobs with statuses, payment states, due dates, and outstanding balances."
        actions={
          <button
            type="button"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={() => openModal()}
          >
            + New order/job
          </button>
        }
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <WorkItemFilters
          filters={filters}
          onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onReset={() => setFilters(defaultFilters)}
          parties={state.parties.filter((party) => !party.isDeleted)}
          statusCounts={statusCounts}
          paymentStatusCounts={paymentStatusCounts}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <WorkItemList
          workItems={filteredWorkItems}
          onSelect={(workItem) => navigate(`/work-items/${workItem.id}`)}
          onEdit={openModal}
          emptyMessage={
            filters.status !== 'all' ||
            filters.paymentStatus !== 'all' ||
            filters.partyId !== 'all' ||
            filters.startDate ||
            filters.endDate
              ? 'No work items match the selected filters.'
              : 'No work items yet. Use “New order/job” to start tracking orders.'
          }
        />
      </section>

      {modalState.open ? (
        <WorkItemModal isOpen={modalState.open} onClose={closeModal} workItem={modalState.workItem} />
      ) : null}
    </div>
  )
}

const filterWorkItems = (items, filters) => {
  const { status, paymentStatus, partyId, startDate, endDate } = filters

  return items.filter((item) => {
    if (status !== 'all') {
      if (status === 'active') {
        if (item.status === 'closed') return false
      } else if (item.status !== status) {
        return false
      }
    }
    if (paymentStatus !== 'all' && item.paymentSummary.paymentStatus !== paymentStatus) {
      return false
    }
    if (partyId !== 'all' && item.partyId !== partyId) {
      return false
    }

    const dateForFilter = item.dueDate || item.createdAt
    if (startDate && !isOnOrAfter(dateForFilter, startDate)) {
      return false
    }
    if (endDate && !isOnOrBefore(dateForFilter, endDate)) {
      return false
    }

    return true
  })
}

const isOnOrAfter = (value, comparator) => {
  if (!value) return false
  const valueDate = new Date(value)
  const comparatorDate = new Date(comparator)
  if (Number.isNaN(valueDate.getTime()) || Number.isNaN(comparatorDate.getTime())) {
    return false
  }
  return valueDate >= comparatorDate
}

const isOnOrBefore = (value, comparator) => {
  if (!value) return false
  const valueDate = new Date(value)
  const comparatorDate = new Date(comparator)
  if (Number.isNaN(valueDate.getTime()) || Number.isNaN(comparatorDate.getTime())) {
    return false
  }
  return valueDate <= comparatorDate
}

export default WorkItemsPage
const statusOptionsList = ['all', 'active', 'new', 'in_progress', 'ready', 'delivered', 'closed']
