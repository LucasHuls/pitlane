import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const d = (n: number) => new Date(Date.now() - n * 864e5);
const f = (n: number) => new Date(Date.now() + n * 864e5);

async function main() {
  const passwordHash = await bcrypt.hash('demo1234', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@pitlane.app' },
    update: {},
    create: { email: 'demo@pitlane.app', passwordHash },
  });

  await prisma.car.deleteMany({ where: { userId: user.id } });

  const golf = await prisma.car.create({
    data: {
      userId: user.id,
      make: 'Volkswagen',
      model: 'Golf 1.6 TDI',
      year: 2019,
      licensePlate: 'SXND67',
      mileage: 87400,
      nickname: 'Daily',
      color: 'GRIJS',
      apkExpiry: f(42),
    },
  });

  await prisma.maintenanceLog.createMany({
    data: [
      { carId: golf.id, type: 'Olieverversing',  date: d(730), mileage: 57400, cost: 89.50, notes: 'Castrol Edge 5W-30, filter erbij' },
      { carId: golf.id, type: 'APK',              date: d(680), mileage: 59200, cost: 45.00 },
      { carId: golf.id, type: 'Remblokken voor',  date: d(610), mileage: 62800, cost: 224.00, notes: 'Brembo OE' },
      { carId: golf.id, type: 'Olieverversing',  date: d(530), mileage: 66200, cost: 94.00 },
      { carId: golf.id, type: 'Airco service',    date: d(480), mileage: 68500, cost: 95.00 },
      { carId: golf.id, type: 'Banden (4x)',      date: d(400), mileage: 72000, cost: 487.00, notes: 'Michelin CrossClimate+ 205/55 R16' },
      { carId: golf.id, type: 'Olieverversing',  date: d(270), mileage: 76800, cost: 89.50 },
      { carId: golf.id, type: 'APK',              date: d(310), mileage: 74900, cost: 45.00 },
      { carId: golf.id, type: 'Ruitenwissers',   date: d(180), mileage: 80200, cost: 28.50 },
      { carId: golf.id, type: 'Olieverversing',  date: d(90),  mileage: 84100, cost: 94.00 },
      { carId: golf.id, type: 'Remvloeistof',    date: d(90),  mileage: 84100, cost: 32.00 },
      { carId: golf.id, type: 'Interieurfilter', date: d(45),  mileage: 86300, cost: 22.00 },
    ],
  });

  await prisma.maintenanceReminder.createMany({
    data: [
      { carId: golf.id, type: 'Olieverversing', intervalKm: 15000, intervalDays: 365, lastDoneKm: 84100, lastDoneAt: d(90),  nextDueKm: 99100, nextDueAt: f(275) },
      { carId: golf.id, type: 'APK',             intervalDays: 365, lastDoneAt: d(310), nextDueAt: f(42) },
      { carId: golf.id, type: 'Remblokken voor', intervalKm: 30000, lastDoneKm: 62800, nextDueKm: 92800 },
      { carId: golf.id, type: 'Banden',          intervalKm: 40000, intervalDays: 1460, lastDoneKm: 72000, lastDoneAt: d(400), nextDueKm: 112000, nextDueAt: f(660) },
    ],
  });

  const bmw = await prisma.car.create({
    data: {
      userId: user.id,
      make: 'BMW',
      model: '318i',
      year: 2021,
      licensePlate: 'XTB29D',
      mileage: 42200,
      nickname: 'Weekend',
      color: 'ZWART',
      apkExpiry: f(290),
    },
  });

  await prisma.maintenanceLog.createMany({
    data: [
      { carId: bmw.id, type: 'Olieverversing', date: d(720), mileage: 14200, cost: 198.00, notes: 'BMW Longlife-04, dealerservice' },
      { carId: bmw.id, type: 'APK',             date: d(650), mileage: 16800, cost: 45.00 },
      { carId: bmw.id, type: 'Ruitenwissers',  date: d(580), mileage: 19500, cost: 38.00 },
      { carId: bmw.id, type: 'Olieverversing', date: d(350), mileage: 28400, cost: 215.00, notes: 'BMW Longlife-04' },
      { carId: bmw.id, type: 'Remvloeistof',   date: d(350), mileage: 28400, cost: 55.00 },
      { carId: bmw.id, type: 'APK',             date: d(280), mileage: 31200, cost: 45.00 },
      { carId: bmw.id, type: 'Microfilter',    date: d(200), mileage: 35800, cost: 65.00 },
      { carId: bmw.id, type: 'Olieverversing', date: d(60),  mileage: 40900, cost: 215.00 },
    ],
  });

  await prisma.maintenanceReminder.createMany({
    data: [
      { carId: bmw.id, type: 'Olieverversing', intervalKm: 15000, intervalDays: 365, lastDoneKm: 40900, lastDoneAt: d(60), nextDueKm: 55900, nextDueAt: f(305) },
      { carId: bmw.id, type: 'APK',             intervalDays: 365, lastDoneAt: d(280), nextDueAt: f(290) },
      { carId: bmw.id, type: 'Remblokken voor', intervalKm: 35000, lastDoneKm: 0, nextDueKm: 35000 },
    ],
  });

  console.log('done — demo@pitlane.app / demo1234');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
