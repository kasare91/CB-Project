import PageHeader from '@/components/common/PageHeader'

const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Business info, template selection, accounts/categories, backups, and data safety."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Business info</h3>
        <p className="text-sm text-slate-500">
          Business name input, template type (Trader/Tailor/Service) with warning modal, currency display (GHS).
        </p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Accounts & categories</h3>
        <p className="text-sm text-slate-500">
          Cash, MoMo, Bank accounts plus income/expense category management, validation on delete.
        </p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Data management</h3>
        <p className="text-sm text-slate-500">
          Export backup JSON, import/restore (merge or replace) with validation, demo data load, reset app.
        </p>
      </section>
    </div>
  )
}

export default SettingsPage
