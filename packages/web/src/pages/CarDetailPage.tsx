import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useCar, useDeleteCar } from '@/hooks/useCars';
import { useLogs, useCreateLog, useDeleteLog } from '@/hooks/useLogs';
import { useReminders, useCreateReminder, useDeleteReminder } from '@/hooks/useReminders';
import LogItem from '@/components/logs/LogItem';
import LogForm from '@/components/logs/LogForm';
import ReminderCard from '@/components/reminders/ReminderCard';
import ReminderForm from '@/components/reminders/ReminderForm';
import VehicleInfo from '@/components/cars/VehicleInfo';
import ApkSection from '@/components/cars/ApkSection';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatKm } from '@/lib/utils';

export default function CarDetailPage() {
  const { carId } = useParams<{ carId: string }>();
  const navigate = useNavigate();

  const [showLogForm, setShowLogForm] = useState(false);
  const [showReminderForm, setShowReminderForm] = useState(false);

  const { data: car, isLoading } = useCar(carId!);
  const { data: logsData } = useLogs(carId!);
  const { data: reminders } = useReminders(carId!);

  const createLog = useCreateLog(carId!);
  const deleteLog = useDeleteLog(carId!);
  const createReminder = useCreateReminder(carId!);
  const deleteReminder = useDeleteReminder(carId!);
  const deleteCar = useDeleteCar();

  if (isLoading) return <div className="text-sm text-gray-500">Laden...</div>;
  if (!car) return <div className="text-sm text-red-500">Auto niet gevonden.</div>;

  const handleDeleteCar = async () => {
    if (!confirm(`${car.year} ${car.make} ${car.model} verwijderen? Alle logs en herinneringen worden ook verwijderd.`)) return;
    await deleteCar.mutateAsync(car.id);
    navigate('/cars');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {car.year} {car.make} {car.model}
            {car.nickname && <span className="ml-2 text-base font-normal text-gray-400">({car.nickname})</span>}
          </h1>
          <p className="text-sm text-gray-500">
            {formatKm(car.mileage)}
            {car.licensePlate && ` · ${car.licensePlate}`}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleDeleteCar}>
          <Trash2 className="h-4 w-4 text-red-400" />
        </Button>
      </div>

      {(car.licensePlate) && (
        <Card className="divide-y divide-gray-100">
          <div className="px-4 py-3">
            <ApkSection car={car} />
          </div>
          <div className="px-4 py-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Voertuiginfo</p>
            <VehicleInfo licensePlate={car.licensePlate} />
          </div>
        </Card>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Herinneringen</h2>
          <Button size="sm" variant="secondary" onClick={() => setShowReminderForm(true)}>
            <Plus className="h-4 w-4" /> Toevoegen
          </Button>
        </div>
        <Card className="px-4 divide-y divide-gray-100">
          {!reminders?.length && <p className="py-4 text-sm text-gray-400">Geen herinneringen ingesteld.</p>}
          {reminders?.map((r) => (
            <ReminderCard
              key={r.id}
              reminder={r}
              currentMileage={car.mileage}
              onDelete={(id) => deleteReminder.mutate(id)}
            />
          ))}
        </Card>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Onderhoudshistorie
          </h2>
          <Button size="sm" variant="secondary" onClick={() => setShowLogForm(true)}>
            <Plus className="h-4 w-4" /> Toevoegen
          </Button>
        </div>
        <Card className="px-4 divide-y divide-gray-100">
          {!logsData?.logs.length && <p className="py-4 text-sm text-gray-400">Nog geen entries.</p>}
          {logsData?.logs.map((log) => (
            <LogItem key={log.id} log={log} onDelete={(id) => deleteLog.mutate(id)} />
          ))}
        </Card>
      </section>

      <Modal open={showLogForm} onOpenChange={setShowLogForm} title="Onderhoudslog toevoegen">
        <LogForm
          defaultMileage={car.mileage}
          loading={createLog.isPending}
          onSubmit={async (data) => {
            await createLog.mutateAsync({ ...data, date: new Date(data.date).toISOString() });
            setShowLogForm(false);
          }}
        />
      </Modal>

      <Modal open={showReminderForm} onOpenChange={setShowReminderForm} title="Herinnering toevoegen">
        <ReminderForm
          loading={createReminder.isPending}
          onSubmit={async (data) => {
            await createReminder.mutateAsync(data);
            setShowReminderForm(false);
          }}
        />
      </Modal>
    </div>
  );
}
