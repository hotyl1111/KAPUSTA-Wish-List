import React, { useState, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const commonInputClasses = "mt-1 block w-full px-4 py-3 bg-background border border-gray-200 rounded-lg text-textPrimary placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all";

  return (
    <div className="flex items-center justify-center py-12 sm:py-16">
      <div className="w-full max-w-md bg-surface p-8 md:p-10 rounded-2xl shadow-xl">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 mb-8">
          <button onClick={() => setIsLogin(true)} className={`py-2 text-center font-semibold rounded-md transition-colors duration-300 ${isLogin ? 'bg-white shadow text-primary' : 'text-textSecondary hover:bg-gray-200'}`}>
            Вход
          </button>
          <button onClick={() => setIsLogin(false)} className={`py-2 text-center font-semibold rounded-md transition-colors duration-300 ${!isLogin ? 'bg-white shadow text-primary' : 'text-textSecondary hover:bg-gray-200'}`}>
            Регистрация
          </button>
        </div>
        
        <div className="text-center">
            <h2 className="text-3xl font-bold text-textPrimary mb-2">{isLogin ? 'С возвращением!' : 'Создать аккаунт'}</h2>
            <p className="text-textSecondary mb-6">{isLogin ? 'Войдите, чтобы продолжить' : 'Заполните данные для регистрации'}</p>
        </div>

        {error && (
            <div className="flex items-center gap-2 bg-red-50 text-danger text-center p-3 rounded-lg mb-4 text-sm font-medium">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">Адрес электронной почты</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={commonInputClasses}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">Пароль</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={commonInputClasses}
              placeholder="••••••••"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-semibold text-onPrimary bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? 'Обработка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
