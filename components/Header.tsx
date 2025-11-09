import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Header: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-surface shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        <div 
          className="flex items-center gap-3 cursor-pointer" 
          onClick={() => navigate(currentUser ? '/dashboard' : '/login')}
        >
          <div className="p-2 bg-primary/10 rounded-lg">
             <svg className="h-6 w-6 text-primary" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 8.5V19.5C3 20.3284 3.67157 21 4.5 21H19.5C20.3284 21 21 20.3284 21 19.5V8.5H3Z" />
                <path d="M11.25 3H12.75V8.5H11.25V3Z" />
                <path d="M21 7H3V8.5H21V7Z" />
                <path d="M17 5.75C17.6904 5.75 18.25 5.19036 18.25 4.5C18.25 3.80964 17.6904 3.25 17 3.25H12.75V5.75H17Z" />
                <path d="M7 5.75C6.30964 5.75 5.75 5.19036 5.75 4.5C5.75 3.80964 6.30964 3.25 7 3.25H11.25V5.75H7Z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-textPrimary">
            Списки Желаний
          </h1>
        </div>
        {currentUser && (
          <div className="flex items-center gap-4">
            <span className="text-textSecondary text-sm hidden sm:block">{currentUser.email}</span>
            <button
              onClick={handleLogout}
              className="bg-danger text-onPrimary px-4 py-2 rounded-md font-semibold hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-danger transition-all duration-200"
            >
              Выйти
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;