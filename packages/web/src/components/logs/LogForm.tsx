import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

const schema = z.object({
  type: z.string().min(1, 'Required'),
  date: z.string().min(1, 'Required'),
  mileage: z.number({ coerce: true }).int().min(0),
  cost: z.number({ coerce: true }).optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface LogFormProps {
  onSubmit: (data: FormData) => void;
  loading?: boolean;
  defaultMileage?: number;
}

export default function LogForm({ onSubmit, loading, defaultMileage }: LogFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      mileage: defaultMileage,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Type" id="type" placeholder="Oil change, Brake pads, ..." error={errors.type?.message} {...register('type')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Date" id="date" type="datetime-local" error={errors.date?.message} {...register('date')} />
        <Input label="Mileage (km)" id="mileage" type="number" error={errors.mileage?.message} {...register('mileage', { valueAsNumber: true })} />
      </div>
      <Input label="Cost (€)" id="cost" type="number" step="0.01" {...register('cost', { valueAsNumber: true })} />
      <Input label="Description" id="description" {...register('description')} />
      <div className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium text-gray-700">Notes</label>
        <textarea
          id="notes"
          rows={3}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          {...register('notes')}
        />
      </div>
      <Button type="submit" loading={loading} className="w-full">
        Add log entry
      </Button>
    </form>
  );
}
