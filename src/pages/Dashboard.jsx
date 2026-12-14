import { useEffect, useState } from 'react'
import DepartmentHoursCard from '../components/DepartmentHoursCard.jsx'
import PageTitle from '../components/PageTitle.jsx'
import StatusCountCard from '../components/StatusCountCard.jsx'
import ToolRankingCard from '../components/ToolRankingCard.jsx'
import TotalHoursCard from '../components/TotalHoursCard.jsx'
import { countByStatus, hoursByDepartment, topTools, totalHours } from '../lib/dashboardStats.js'
import { listAllUseCases, listDepartments } from '../lib/useCases.js'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [useCases, departments] = await Promise.all([listAllUseCases(), listDepartments()])
        if (!cancelled) setData({ useCases, departments })
      } catch {
        if (!cancelled) setError('Could not load the dashboard. Refresh the page to try again.')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const empty = data?.useCases.length === 0

  return (
    <>
      <PageTitle sticker="Manager">Dashboard</PageTitle>

      {error ? (
        <p role="alert" className="rounded-2xl bg-pink px-4 py-3">
          {error}
        </p>
      ) : data === null ? (
        <p role="status" className="text-ink/60">
          Loading…
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 md:items-start">
          <TotalHoursCard hours={totalHours(data.useCases)} empty={empty} />
          <StatusCountCard counts={countByStatus(data.useCases)} />
          <DepartmentHoursCard
            departments={hoursByDepartment(data.useCases, data.departments)}
            empty={empty}
          />
          <ToolRankingCard tools={topTools(data.useCases)} />
        </div>
      )}
    </>
  )
}
