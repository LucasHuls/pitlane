import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

const schema = z.object({
  type: z.string().min(1, 'Required'),
  intervalKm: z.number({ coerce: true }).int().positive().optional(),
  intervalDays: z.number({ coerce: true }).int().positive().optional(),
}).refine((d) => d.intervalKm || d.intervalDays, {
  message: 'Fill in at least one interval',
  path: ['intervalKm'],
});

type FormData = z.infer<typeof schema>;

interface ReminderFormProps {
  onSubmit: (data: FormData) => void;
  loading?: boolean;
}

export default function ReminderForm({ onSubmit, loading }: ReminderFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Type" id="type" placeholder="Oil change, Tyre rotation, ..." error={errors.type?.message} {...register('type')} />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Every X km"
          id="intervalKm"
          type="number"
          placeholder="10000"
          error={errors.intervalKm?.message}
          {...register('intervalKm', { valueAsNumber: true })}
        />
        <Input
          label="Every X days"
          id="intervalDays"
          type="number"
          placeholder="365"
          {...register('intervalDays', { valueAsNumber: true })}
        />
      </div>
      <Button type="submit" loading={loading} className="w-full">
        Add reminder
      </Button>
    </form>
  );
}
