import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogin, useRegister } from '@/hooks/useAuth';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const navigate = useNavigate();
  const login = useLogin();
  const register_ = useRegister();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const mutation = mode === 'login' ? login : register_;
    await mutation.mutateAsync(data);
    navigate('/');
  };

  const error = (login.error || register_.error) as any;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-brand-600">Pitlane</h1>
          <p className="mt-1 text-sm text-gray-500">Car maintenance tracker</p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-gray-900">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Email" id="email" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Password" id="password" type="password" error={errors.password?.message} {...register('password')} />

            {error && (
              <p className="text-sm text-red-600">{error.response?.data?.error ?? 'Something went wrong'}</p>
            )}

            <Button type="submit" loading={login.isPending || register_.isPending} className="w-full">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-700"
          >
            {mode === 'login' ? 'No account? Register' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
