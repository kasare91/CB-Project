import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { isPartyOverdue, selectPartyPayable, selectPartyReceivable } from '@/app/selectors'
import PartyFilters from './components/PartyFilters'
import PartyList from './components/PartyList'
import PartyModal from './components/PartyModal'

const defaultFilters = {
  type: 'customers',
  balance: 'all',
  search: '',
}

const PartiesPage = () => {
  const { state } = useAppContext()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState(defaultFilters)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingParty, setEditingParty] = useState(null)

  const activeParties = useMemo(
    () => state.parties.filter((party) => !party.isDeleted),
    [state.parties],
  )

  const partiesWithMetrics = useMemo(
    () =>
      activeParties.map((party) => ({
        ...party,
        receivable: selectPartyReceivable(party.id, state.transactions, state.workItems),
        payable: selectPartyPayable(party.id, state.transactions),
        overdue: isPartyOverdue(party.id, state.transactions, state.workItems),
      })),
    [activeParties, state.transactions, state.workItems],
  )

  const typeCounts = useMemo(() => {
    const counts = {
      customers: 0,
      suppliers: 0,
      all: partiesWithMetrics.length,
    }
    partiesWithMetrics.forEach((party) => {
      if (party.type === 'customer' || party.type === 'both') {
        counts.customers += 1
      }
      if (party.type === 'supplier' || party.type === 'both') {
        counts.suppliers += 1
      }
    })
    return counts
  }, [partiesWithMetrics])

  const filteredParties = useMemo(
    () => filterParties(partiesWithMetrics, filters),
    [partiesWithMetrics, filters],
  )

  const handleAdd = () => {
    setEditingParty(null)
    setModalOpen(true)
  }

  const handleEdit = (party) => {
    setEditingParty(party)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingParty(null)
  }

  useEffect(() => {
    const balanceParam = searchParams.get('balance')
    if (balanceParam && ['all', 'receivable', 'payable', 'overdue'].includes(balanceParam)) {
      setFilters((prev) => ({ ...prev, balance: balanceParam }))
    }
  }, [searchParams])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parties"
        description="Customers, suppliers, balances, overdue status, and ledger views."
        actions={
          <button
            type="button"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={handleAdd}
          >
            + Add party
          </button>
        }
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <PartyFilters
          filters={filters}
          onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onReset={() => setFilters(defaultFilters)}
          typeCounts={typeCounts}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <PartyList
          parties={filteredParties}
          onSelect={(party) => navigate(`/parties/${party.id}`)}
          onEdit={handleEdit}
          emptyMessage={
            filters.search || filters.balance !== 'all' || filters.type !== 'customers'
              ? 'No parties match the selected filters.'
              : 'No customers or suppliers yet. Add your first party to start tracking balances.'
          }
        />
      </section>

      {modalOpen ? <PartyModal isOpen={modalOpen} onClose={closeModal} party={editingParty} /> : null}
    </div>
  )
}

const filterParties = (parties, filters) => {
  const searchTerm = filters.search.trim().toLowerCase()

  return parties.filter((party) => {
    if (
      filters.type === 'customers' &&
      !(party.type === 'customer' || party.type === 'both')
    ) {
      return false
    }
    if (
      filters.type === 'suppliers' &&
      !(party.type === 'supplier' || party.type === 'both')
    ) {
      return false
    }

    if (filters.balance === 'receivable' && !(party.receivable > 0)) return false
    if (filters.balance === 'payable' && !(party.payable > 0)) return false
    if (filters.balance === 'overdue' && !party.overdue) return false

    if (searchTerm) {
      const haystack = [party.name, party.phone, party.email].filter(Boolean).join(' ').toLowerCase()
      if (!haystack.includes(searchTerm)) {
        return false
      }
    }

    return true
  })
}

export default PartiesPage
