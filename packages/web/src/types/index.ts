export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface Car {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number;
  licensePlate?: string;
  mileage: number;
  nickname?: string;
  color?: string;
  apkExpiry?: string | null;
  createdAt: string;
}

export interface MaintenanceLog {
  id: string;
  carId: string;
  type: string;
  description?: string;
  date: string;
  mileage: number;
  cost?: number;
  notes?: string;
  createdAt: string;
}

export interface MaintenanceReminder {
  id: string;
  carId: string;
  type: string;
  intervalKm?: number;
  intervalDays?: number;
  lastDoneAt?: string;
  lastDoneKm?: number;
  nextDueAt?: string;
  nextDueKm?: number;
  createdAt: string;
}

export interface DashboardReminder extends MaintenanceReminder {
  predictedDays: number | null;
}

export interface DashboardData {
  overdue: DashboardReminder[];
  upcoming: DashboardReminder[];
}

export interface StatsData {
  totalCost: number;
  totalLogs: number;
  costByMonth: { month: string; total: number }[];
  costByType: { type: string; total: number }[];
  recentLogs: {
    id: string;
    type: string;
    date: string;
    mileage: number;
    cost: number | null;
    carId: string;
    carName: string;
  }[];
  carStats: {
    carId: string;
    carName: string;
    nickname?: string;
    totalCost: number;
    logCount: number;
    lastServiceDate: string | null;
    avgKmPerMonth: number;
  }[];
}

export interface PaginatedLogs {
  logs: MaintenanceLog[];
  total: number;
  page: number;
  limit: number;
}

export interface RdwVehicleInfo {
  licensePlate: string;
  make: string;
  model: string;
  year: number | null;
  apkExpiry: string | null;
  color: string | null;
  bodyType: string | null;
  displacement: number | null;
  power: number | null;
}

export interface RdwApkEntry {
  date: string | null;
  expiryDate: string | null;
  type: string | null;
}
