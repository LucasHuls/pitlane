import { FastifyPluginAsync } from 'fastify';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import prisma from '../lib/prisma';

function avgKmPerMonth(logs: { mileage: number; date: Date }[]): number {
  if (logs.length < 2) return 0;
  const sorted = [...logs].sort((a, b) => a.date.getTime() - b.date.getTime());
  const kmDiff = sorted[sorted.length - 1].mileage - sorted[0].mileage;
  const months = (sorted[sorted.length - 1].date.getTime() - sorted[0].date.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
  return months < 0.5 ? 0 : Math.round(kmDiff / months);
}

const statsRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/stats', auth, async (request) => {
    const userId = (request.user as any).userId;

    const cars = await prisma.car.findMany({ where: { userId } });
    const carIds = cars.map((c) => c.id);
    const carMap = Object.fromEntries(cars.map((c) => [c.id, c]));

    const allLogs = await prisma.maintenanceLog.findMany({
      where: { carId: { in: carIds } },
      orderBy: { date: 'desc' },
    });

    const totalCost = allLogs.reduce((sum, l) => sum + (l.cost ? Number(l.cost) : 0), 0);
    const totalLogs = allLogs.length;

    const now = new Date();
    const costByMonth = Array.from({ length: 12 }, (_, i) => {
      const month = subMonths(now, 11 - i);
      const total = allLogs
        .filter((l) => l.date >= startOfMonth(month) && l.date <= endOfMonth(month) && l.cost)
        .reduce((sum, l) => sum + Number(l.cost), 0);
      return { month: format(month, 'MMM yy'), total: Math.round(total * 100) / 100 };
    });

    const typeMap: Record<string, number> = {};
    for (const l of allLogs) {
      if (!l.cost) continue;
      typeMap[l.type] = (typeMap[l.type] ?? 0) + Number(l.cost);
    }
    const costByType = Object.entries(typeMap)
      .map(([type, total]) => ({ type, total: Math.round(total * 100) / 100 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    const recentLogs = allLogs.slice(0, 6).map((l) => ({
      id: l.id,
      type: l.type,
      date: l.date,
      mileage: l.mileage,
      cost: l.cost ? Number(l.cost) : null,
      carId: l.carId,
      carName: `${carMap[l.carId]?.year} ${carMap[l.carId]?.make} ${carMap[l.carId]?.model}`,
    }));

    const carStats = cars.map((car) => {
      const logs = allLogs.filter((l) => l.carId === car.id);
      const carCost = logs.reduce((sum, l) => sum + (l.cost ? Number(l.cost) : 0), 0);
      return {
        carId: car.id,
        carName: `${car.year} ${car.make} ${car.model}`,
        nickname: car.nickname,
        totalCost: Math.round(carCost * 100) / 100,
        logCount: logs.length,
        lastServiceDate: logs[0]?.date ?? null,
        avgKmPerMonth: avgKmPerMonth(logs),
      };
    });

    return { totalCost, totalLogs, costByMonth, costByType, recentLogs, carStats };
  });
};

export default statsRoutes;
