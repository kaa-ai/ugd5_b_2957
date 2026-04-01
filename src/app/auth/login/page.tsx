'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SocialAuth from '../../../components/SocialAuth';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash, FaSync } from 'react-icons/fa';

interface LoginFormData {
  email: string;
  password: string;
  captchaInput: string;
  rememberMe?: boolean;
}

interface ErrorObject {
  email?: string;
  password?: string;
  captcha?: string;
}

const VALID_EMAIL = '2957@gmail.com';
const VALID_PASSWORD = '241712957';
const MAX_ATTEMPTS = 3;

const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const LoginPage = () => {
  const router = useRouter();

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    captchaInput: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState<ErrorObject>({});
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(MAX_ATTEMPTS);

  useEffect(() => {
    setCaptcha(generateCaptcha());
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  };

  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
    setFormData((prev) => ({ ...prev, captchaInput: '' }));
    setErrors((prev) => ({ ...prev, captcha: undefined }));
  };

  const handleResetAttempts = () => {
    if (loginAttempts === 0) {
      setLoginAttempts(MAX_ATTEMPTS);
      toast.success('Kesempatan login berhasil direset!', { position: 'top-right' });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loginAttempts === 0) return;

    const newErrors: ErrorObject = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email tidak boleh kosong';
    } else if (formData.email !== VALID_EMAIL) {
      newErrors.email = 'Email tidak sesuai';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password tidak boleh kosong';
    } else if (formData.password !== VALID_PASSWORD) {
      newErrors.password = 'Password tidak sesuai';
    }

    if (!formData.captchaInput.trim()) {
      newErrors.captcha = 'Captcha belum diisi';
    } else if (formData.captchaInput !== captcha) {
      newErrors.captcha = 'Captcha tidak valid';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      const newAttempts = Math.max(0, loginAttempts - 1);
      setLoginAttempts(newAttempts);

      if (newAttempts === 0) {
        toast.error('Kesempatan login habis!', { position: 'top-right' });
      } else {
        toast.error(`Login gagal! Sisa kesempatan: ${newAttempts}`, { position: 'top-right' });
      }

      refreshCaptcha();
      return;
    }

    toast.success('Login berhasil!', { position: 'top-right' });
    localStorage.setItem('isLoggedIn', 'true');
    router.push('/home');
  };

  const isSignInDisabled = loginAttempts === 0;
  const isResetEnabled = loginAttempts === 0;

  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-100 via-white to-blue-200 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-gray-100 p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Login</h1>
        <p className="text-center text-sm text-gray-500 mb-6">
          Sisa kesempatan: {loginAttempts}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Masukan email"
              className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                errors.email
                  ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-2 focus:ring-blue-200'
              }`}
            />
            {errors.email && (
              <p className="text-sm italic text-red-600">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukan password"
                className={`w-full rounded-lg border px-4 py-3 pr-11 outline-none transition ${
                  errors.password
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-gray-300 focus:ring-2 focus:ring-blue-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm italic text-red-600">{errors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center text-sm text-gray-700">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe || false}
                onChange={handleChange}
                className="mr-2 h-4 w-4 rounded border-gray-300"
              />
              Ingat Saya
            </label>

            <Link
              href="/auth/forgot-password"
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Forgot Password?
            </Link>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-gray-700">Captcha:</span>
              <span className="select-none rounded-lg bg-gray-100 px-3 py-1.5 font-mono text-lg font-bold text-gray-800 tracking-wider">
                {captcha}
              </span>
              <button
                type="button"
                onClick={refreshCaptcha}
                className="text-blue-600 hover:text-blue-800"
                title="Refresh captcha"
              >
                <FaSync size={18} />
              </button>
            </div>

            <input
              type="text"
              name="captchaInput"
              value={formData.captchaInput}
              onChange={handleChange}
              placeholder="Masukan captcha"
              className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                errors.captcha
                  ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-2 focus:ring-blue-200'
              }`}
            />
            {errors.captcha && (
              <p className="text-sm italic text-red-600">{errors.captcha}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSignInDisabled}
            className={`w-full rounded-lg px-4 py-3 font-semibold text-white transition ${
              isSignInDisabled
                ? 'cursor-not-allowed bg-gray-400'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={handleResetAttempts}
            disabled={!isResetEnabled}
            className={`w-full rounded-lg px-4 py-3 font-semibold text-white transition ${
              isResetEnabled
                ? 'cursor-pointer bg-green-500 hover:bg-green-600'
                : 'cursor-not-allowed bg-gray-400'
            }`}
          >
            Reset Kesempatan
          </button>

          <SocialAuth />

          <p className="text-center text-sm text-gray-600">
            Tidak punya akun?{' '}
            <Link
              href="/auth/register"
              className="font-semibold text-blue-600 hover:text-blue-800"
            >
              Daftar
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
};

export default LoginPage;