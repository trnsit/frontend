'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Eye, EyeOff, Loader2 } from 'lucide-react';

import apiRequest, { saveAccessToken } from '@/lib/api';

import Logo from '@/components/Logo';

interface TokenResponse {
  access_token: string;
  token_type: string;
}

const LoginPage = (): React.ReactNode => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [error, setError] = useState<string>('');

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    setError('');
    setIsLoading(true);

    try {
      const response = await apiRequest<TokenResponse>('/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      });

      saveAccessToken(response.access_token);

      router.push('/profile');
    }

    catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
    }

    finally {
      setIsLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'github'): Promise<void> => {
    setError('');
    setIsLoading(true);

    try {
      const data = await apiRequest<{ url: string }>(`/auth/${provider}/login`);

      window.location.href = data.url;
    }

    catch (err) {
      setError(err instanceof Error ? err.message : `Failed to start ${provider} login.`);

      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center px-4 py-12'>
      <div className='w-full max-w-sm'>
        {/* THE LOGO*/}
        <div className='mb-8'>
          <Logo size='md' />
        </div>

        {/* HEADING */}
        <h1 className='text-2xl font-bold tracking-tight text-zinc-950'>
          Sign In
        </h1>
        <p className='text-sm text-zinc-500 mt-1 mb-8'>
          Enter your details to access your account.
        </p>

        {/* THE FORM */}
        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* EMAIL */}
          <div>
            <label className='block text-xs font-semibold text-zinc-600 mb-1.5'>
              Email
            </label>
            <input
              type='email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='name@example.com'
              className='w-full h-11 px-3.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 focus:bg-white transition-all'
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className='block text-xs font-semibold text-zinc-600 mb-1.5'>
              Password
            </label>
            <div className='relative'>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='••••••••••••'
                className='w-full h-11 pl-3.5 pr-10 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 focus:bg-white transition-all'
              />
              <button
                type='button'
                onClick={() => setShowPassword(!showPassword)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors'
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className='p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 font-medium'>
              {error}
            </div>
          )}

          {/* THE SUBMIT BUTTON */}
          <button
            type='submit'
            disabled={isLoading}
            className='w-full h-11 mt-2 bg-zinc-950 hover:bg-zinc-800 text-white rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer'
          >
            {isLoading ? <Loader2 size={16} className='animate-spin' /> : 'Sign In'}
          </button>
        </form>

        {/* OAUTH BUTTONS */}
        <button type='button' disabled={isLoading} onClick={() => handleOAuth('google')}>Login via Google</button>
        <button type='button' disabled={isLoading} onClick={() => handleOAuth('github')}>Login via GitHub</button>

        {/* 4. THE LINK TO THE REGISTER PAGE */}
        <p className='text-center text-xs text-zinc-500 mt-6'>
          Don&apos;t have an account?{' '}
          <Link href='/signup' className='font-semibold text-zinc-950 hover:underline'>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
