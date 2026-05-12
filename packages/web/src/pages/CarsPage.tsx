import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCars, useCreateCar } from '@/hooks/useCars';
import CarCard from '@/components/cars/CarCard';
import CarForm from '@/components/cars/CarForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

export default function CarsPage() {
  const [showForm, setShowForm] = useState(false);
  const { data: cars, isLoading } = useCars();
  const createCar = useCreateCar();

  const handleCreate = async (data: Parameters<typeof createCar.mutateAsync>[0]) => {
    await createCar.mutateAsync(data);
    setShowForm(false);
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Cars</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" />
          Add car
        </Button>
      </div>

      {isLoading && <p className="text-sm text-gray-500">Loading...</p>}

      {cars && cars.length === 0 && (
        <p className="text-sm text-gray-500">No cars yet. Add your first one.</p>
      )}

      <div className="space-y-2">
        {cars?.map((car) => <CarCard key={car.id} car={car} />)}
      </div>

      <Modal open={showForm} onOpenChange={setShowForm} title="Add car">
        <CarForm onSubmit={handleCreate} loading={createCar.isPending} />
      </Modal>
    </div>
  );
}
