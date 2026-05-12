import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useRdwLookup } from '@/hooks/useRdwLookup';
import type { Car } from '@/types';

const schema = z.object({
  make: z.string().min(1, 'Required'),
  model: z.string().min(1, 'Required'),
  year: z.number({ coerce: true }).int().min(1900).max(new Date().getFullYear() + 1),
  licensePlate: z.string().optional(),
  mileage: z.number({ coerce: true }).int().min(0),
  nickname: z.string().optional(),
  color: z.string().optional(),
  apkExpiry: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface CarFormProps {
  defaultValues?: Partial<Car>;
  onSubmit: (data: FormData) => void;
  loading?: boolean;
}

export default function CarForm({ defaultValues, onSubmit, loading }: CarFormProps) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as FormData,
  });

  const { lookup, loading: rdwLoading, error: rdwError } = useRdwLookup();
  const licensePlate = watch('licensePlate');
  const apkExpiry = watch('apkExpiry');

  const handleRdwLookup = async () => {
    if (!licensePlate) return;
    // strips dashes before sending
    const result = await lookup(licensePlate);
    if (!result) return;
    setValue('make', result.make, { shouldValidate: true });
    setValue('model', result.model, { shouldValidate: true });
    if (result.year) setValue('year', result.year, { shouldValidate: true });
    if (result.color) setValue('color', result.color);
    if (result.apkExpiry) setValue('apkExpiry', result.apkExpiry);
    setValue('licensePlate', result.licensePlate);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium text-gray-700">Kenteken</label>
        <div className="flex gap-2">
          <input
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="AB-12-CD"
            {...register('licensePlate')}
          />
          <Button
            type="button"
            variant="secondary"
            loading={rdwLoading}
            onClick={handleRdwLookup}
            disabled={!licensePlate}
            title="Opzoeken in RDW"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
        {rdwError && <p className="text-xs text-red-600">{rdwError}</p>}
        {apkExpiry && (
          <p className="text-xs text-green-600">APK geldig tot: {new Date(apkExpiry).toLocaleDateString('nl-NL')}</p>
        )}
        <p className="text-xs text-gray-400">Vul kenteken in en klik zoeken, gegevens worden automatisch ingevuld</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Merk" id="make" error={errors.make?.message} {...register('make')} />
        <Input label="Model" id="model" error={errors.model?.message} {...register('model')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Jaar" id="year" type="number" error={errors.year?.message} {...register('year', { valueAsNumber: true })} />
        <Input label="Huidige kilometerstand" id="mileage" type="number" error={errors.mileage?.message} {...register('mileage', { valueAsNumber: true })} />
      </div>
      <Input label="Bijnaam (optioneel)" id="nickname" placeholder="Daily, Track car, ..." {...register('nickname')} />
      <Button type="submit" loading={loading} className="w-full">
        Opslaan
      </Button>
    </form>
  );
}
