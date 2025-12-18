import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from '@/app/AppProvider'
import AppLayout from '@/components/layout/AppLayout'
import DashboardPage from '@/features/dashboard/DashboardPage'
import TransactionsPage from '@/features/transactions/TransactionsPage'
import PartiesPage from '@/features/parties/PartiesPage'
import PartyDetailPage from '@/features/parties/PartyDetailPage'
import WorkItemsPage from '@/features/workItems/WorkItemsPage'
import WorkItemDetailPage from '@/features/workItems/WorkItemDetailPage'
import InventoryPage from '@/features/inventory/InventoryPage'
import ProductDetailPage from '@/features/inventory/ProductDetailPage'
import ReportsPage from '@/features/reports/ReportsPage'
import SettingsPage from '@/features/settings/SettingsPage'
import NotFoundPage from '@/features/misc/NotFoundPage'
import { ToastProvider } from '@/components/common/ToastProvider'
import ErrorBoundary from '@/components/common/ErrorBoundary'

const App = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <ToastProvider>
            <AppLayout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/transactions" element={<TransactionsPage />} />
                <Route path="/parties" element={<PartiesPage />} />
                <Route path="/parties/:partyId" element={<PartyDetailPage />} />
                <Route path="/work-items" element={<WorkItemsPage />} />
                <Route path="/work-items/:workItemId" element={<WorkItemDetailPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/inventory/products/:productId" element={<ProductDetailPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </AppLayout>
          </ToastProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
