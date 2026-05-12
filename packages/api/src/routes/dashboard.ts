import { FastifyPluginAsync } from 'fastify';
import prisma from '../lib/prisma';

const UPCOMING_DAYS = 30;
const UPCOMING_KM = 500; // might be too low for highway drivers

function calcAvgKmPerMonth(logs: { mileage: number; date: Date }[]): number {
  if (logs.length < 2) return 0;
  const sorted = [...logs].sort((a, b) => a.date.getTime() - b.date.getTime());
  const kmDiff = sorted[sorted.length - 1].mileage - sorted[0].mileage;
  const monthsDiff =
    (sorted[sorted.length - 1].date.getTime() - sorted[0].date.getTime()) /
    (1000 * 60 * 60 * 24 * 30.44);
  return monthsDiff < 0.5 ? 0 : kmDiff / monthsDiff;
}

function predictDaysUntilDue(
  reminder: { nextDueKm: number | null; nextDueAt: Date | null },
  car: { mileage: number },
  avgKmPerMonth: number,
): number | null {
  if (reminder.nextDueKm && avgKmPerMonth > 0) {
    const kmLeft = reminder.nextDueKm - car.mileage;
    if (kmLeft > 0) return Math.round(kmLeft / (avgKmPerMonth / 30));
  }
  if (reminder.nextDueAt) {
    const daysLeft = Math.round(
      (reminder.nextDueAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    return daysLeft;
  }
  return null;
}

const dashboardRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/dashboard', auth, async (request) => {
    const userId = (request.user as any).userId;
    const now = new Date();
    const upcomingDate = new Date(now.getTime() + UPCOMING_DAYS * 24 * 60 * 60 * 1000);

    const cars = await prisma.car.findMany({ where: { userId } });
    const carIds = cars.map((c) => c.id);
    const carMap = Object.fromEntries(cars.map((c) => [c.id, c]));

    const [reminders, allLogs] = await Promise.all([
      prisma.maintenanceReminder.findMany({
        where: {
          carId: { in: carIds },
          OR: [{ nextDueAt: { not: null } }, { nextDueKm: { not: null } }],
        },
      }),
      prisma.maintenanceLog.findMany({
        where: { carId: { in: carIds } },
        select: { carId: true, mileage: true, date: true },
      }),
    ]);

    const logsByCarId: Record<string, { mileage: number; date: Date }[]> = {};
    for (const l of allLogs) {
      if (!logsByCarId[l.carId]) logsByCarId[l.carId] = [];
      logsByCarId[l.carId].push({ mileage: l.mileage, date: l.date });
    }

    const avgKmByCarId: Record<string, number> = {};
    for (const carId of carIds) {
      avgKmByCarId[carId] = calcAvgKmPerMonth(logsByCarId[carId] ?? []);
    }

    const overdue: (typeof reminders[0] & { predictedDays: number | null })[] = [];
    const upcoming: (typeof reminders[0] & { predictedDays: number | null })[] = [];

    for (const r of reminders) {
      const car = carMap[r.carId];
      const avg = avgKmByCarId[r.carId] ?? 0;
      const predictedDays = predictDaysUntilDue(r, car, avg);

      const dateOverdue = r.nextDueAt && r.nextDueAt <= now;
      const kmOverdue = r.nextDueKm && car.mileage >= r.nextDueKm;

      if (dateOverdue || kmOverdue) {
        overdue.push({ ...r, predictedDays });
        continue;
      }

      const dateSoon = r.nextDueAt && r.nextDueAt <= upcomingDate;
      const kmSoon = r.nextDueKm && r.nextDueKm - car.mileage <= UPCOMING_KM;

      if (dateSoon || kmSoon) {
        upcoming.push({ ...r, predictedDays });
      }
    }

    return { overdue, upcoming };
  });
};

export default dashboardRoutes;
