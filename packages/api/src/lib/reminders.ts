import { MaintenanceReminder } from '@prisma/client';
import prisma from './prisma';

export async function recalcReminders(carId: string, logType: string, logDate: Date, logMileage: number) {
  const reminders = await prisma.maintenanceReminder.findMany({
    where: { carId, type: logType },
  });

  for (const reminder of reminders) {
    const nextDueAt = calcNextDueAt(reminder, logDate);
    const nextDueKm = calcNextDueKm(reminder, logMileage);
    await prisma.maintenanceReminder.update({
      where: { id: reminder.id },
      data: { lastDoneAt: logDate, lastDoneKm: logMileage, nextDueAt, nextDueKm },
    });
  }
}

function calcNextDueAt(reminder: MaintenanceReminder, logDate: Date): Date | null {
  if (!reminder.intervalDays) return null;
  const next = new Date(logDate);
  next.setDate(next.getDate() + reminder.intervalDays);
  return next;
}

function calcNextDueKm(reminder: MaintenanceReminder, logMileage: number): number | null {
  if (!reminder.intervalKm) return null;
  return logMileage + reminder.intervalKm;
}
