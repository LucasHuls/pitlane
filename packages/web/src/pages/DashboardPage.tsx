import { useQuery } from '@tanstack/react-query';
import { Euro, Wrench, Car, ShieldAlert } from 'lucide-react';
import { useCars } from '@/hooks/useCars';
import StatCard from '@/components/dashboard/StatCard';
import DueCard from '@/components/dashboard/DueCard';
import CostByMonthChart from '@/components/dashboard/CostByMonthChart';
import CostByTypeList from '@/components/dashboard/CostByTypeList';
import RecentActivity from '@/components/dashboard/RecentActivity';
import Card from '@/components/ui/Card';
import { formatCost, formatRelative } from '@/lib/utils';
import api from '@/lib/api';
import type { DashboardData, StatsData } from '@/types';

export default function DashboardPage() {
  const { data: cars } = useCars();

  const { data: dashboard } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
  });

  const { data: stats, isLoading: statsLoading } = useQuery<StatsData>({
    queryKey: ['stats'],
    queryFn: () => api.get('/stats').then((r) => r.data),
  });

  const carMap = Object.fromEntries((cars ?? []).map((c) => [c.id, `${c.year} ${c.make} ${c.model}`]));
  const overdueApk = (cars ?? []).filter(
    (c) => c.apkExpiry && new Date(c.apkExpiry) <= new Date(),
  ).length;

  const totalReminders = (dashboard?.overdue.length ?? 0) + (dashboard?.upcoming.length ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Totale kosten"
          value={stats ? formatCost(stats.totalCost) : '—'}
          sub="over alle auto's"
          icon={Euro}
          accent="default"
        />
        <StatCard
          label="Onderhoudslogboek"
          value={stats?.totalLogs.toString() ?? '—'}
          sub={`${cars?.length ?? 0} auto${(cars?.length ?? 0) !== 1 ? "'s" : ''}`}
          icon={Wrench}
          accent="default"
        />
        <StatCard
          label="Meldingen"
          value={totalReminders.toString()}
          sub={`${dashboard?.overdue.length ?? 0} verlopen`}
          icon={Car}
          accent={totalReminders > 0 ? 'orange' : 'green'}
        />
        <StatCard
          label="APK verlopen"
          value={overdueApk.toString()}
          sub="direct actie vereist"
          icon={ShieldAlert}
          accent={overdueApk > 0 ? 'red' : 'green'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-gray-700">Kosten per maand</h2>
            {statsLoading ? (
              <div className="flex h-48 items-center justify-center text-sm text-gray-400">Laden...</div>
            ) : (
              <CostByMonthChart data={stats?.costByMonth ?? []} />
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-gray-700">Kosten per onderhoudstype</h2>
            {statsLoading ? (
              <p className="text-sm text-gray-400">Laden...</p>
            ) : (
              <CostByTypeList data={stats?.costByType ?? []} />
            )}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {dashboard?.overdue.length === 0 && dashboard?.upcoming.length === 0 ? (
            <Card className="p-5">
              <p className="text-sm text-gray-500">Alles in orde — geen meldingen.</p>
            </Card>
          ) : null}

          {!!dashboard?.overdue.length && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-red-500">Verlopen</h2>
              {dashboard.overdue.map((r) => (
                <DueCard key={r.id} reminder={r} carName={carMap[r.carId] ?? '—'} carId={r.carId} variant="overdue" />
              ))}
            </div>
          )}

          {!!dashboard?.upcoming.length && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-yellow-500">Binnenkort</h2>
              {dashboard.upcoming.map((r) => (
                <DueCard key={r.id} reminder={r} carName={carMap[r.carId] ?? '—'} carId={r.carId} variant="upcoming" />
              ))}
            </div>
          )}

          {stats?.carStats.map((cs) => (
            <Card key={cs.carId} className="p-4">
              <p className="font-medium text-gray-900 text-sm">
                {cs.carName}
                {cs.nickname && <span className="ml-1 text-gray-400 font-normal">({cs.nickname})</span>}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <span className="text-gray-400">Totaal kosten</span>
                <span className="text-right font-medium">{formatCost(cs.totalCost)}</span>
                <span className="text-gray-400">Gem. km/maand</span>
                <span className="text-right font-medium">{cs.avgKmPerMonth.toLocaleString('nl-NL')} km</span>
                <span className="text-gray-400">Laatste service</span>
                <span className="text-right font-medium">
                  {cs.lastServiceDate ? formatRelative(cs.lastServiceDate) : '—'}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Recente activiteit</h2>
        <RecentActivity logs={stats?.recentLogs ?? []} />
      </Card>
    </div>
  );
}
