import React, { useState, FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useWishlists } from '../hooks/useWishlists';
import { Wishlist } from '../types';
import Modal from '../components/Modal';
import { useNavigate } from 'react-router-dom';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { wishlists, createWishlist, updateWishlist, deleteWishlist } = useWishlists();
  const navigate = useNavigate();

  const [modalMode, setModalMode] = useState<'new' | 'edit' | null>(null);
  const [currentWishlist, setCurrentWishlist] = useState<Wishlist | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyErrorId, setCopyErrorId] = useState<string | null>(null); // Новое состояние для отслеживания ошибок копирования
  
  const userWishlists = wishlists.filter(w => w.ownerEmail === currentUser?.email);

  const openNewModal = () => {
    setTitle('');
    setDescription('');
    setModalMode('new');
  };

  const openEditModal = (list: Wishlist) => {
    setCurrentWishlist(list);
    setTitle(list.title);
    setDescription(list.description);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setCurrentWishlist(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (modalMode === 'new' && currentUser) {
      await createWishlist(title, description, currentUser.email);
    } else if (modalMode === 'edit' && currentWishlist) {
      updateWishlist(currentWishlist.id, title, description);
    }
    closeModal();
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#/wishlist/${id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopyErrorId(null);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }, () => {
      // Вместо alert() показываем состояние ошибки на кнопке
      setCopiedId(null);
      setCopyErrorId(id);
      setTimeout(() => setCopyErrorId(null), 2000);
    });
  };
  
  const commonInputClasses = "mt-1 block w-full px-4 py-3 bg-background border border-gray-200 rounded-lg text-textPrimary placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all";

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-textPrimary">Мои списки желаний</h1>
        <button
          onClick={openNewModal}
          className="bg-primary text-onPrimary px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Создать новый
        </button>
      </div>
      {userWishlists.length === 0 ? (
        <div className="text-center py-16 bg-surface rounded-xl shadow-sm">
          <p className="text-lg text-textSecondary">У вас пока нет списков желаний.</p>
          <p className="mt-2 text-textSecondary">Нажмите "Создать новый", чтобы начать!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userWishlists.map((list: Wishlist) => {
            const isCopied = copiedId === list.id;
            const isError = copyErrorId === list.id;
            return (
                <div key={list.id} className="bg-surface rounded-xl shadow-sm p-6 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300 group">
                <div className="flex-grow">
                    <h3 className="text-xl font-semibold text-textPrimary truncate cursor-pointer hover:text-primary transition-colors" onClick={() => navigate(`/wishlist/${list.id}`)}>{list.title}</h3>
                    <p className="text-textSecondary mt-2 mb-4 h-12 overflow-hidden text-ellipsis">{list.description}</p>
                </div>
                <div className="flex justify-end items-center gap-2 pt-4 border-t border-gray-100">
                    <button onClick={() => openEditModal(list)} title="Редактировать" className="text-gray-500 hover:text-primary p-2 rounded-full transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></button>
                    <button 
                    onClick={() => handleShare(list.id)} 
                    className={`p-2 rounded-full transition-all duration-300 ${
                        isCopied ? 'bg-secondary/10 text-secondary' : 
                        isError ? 'bg-danger/10 text-danger' : 
                        'text-gray-500 hover:text-secondary'
                    }`}
                    title={
                        isCopied ? 'Скопировано!' :
                        isError ? 'Ошибка' :
                        'Поделиться'
                    }
                    >
                    {isCopied ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    ) : isError ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" /></svg>
                    )}
                    </button>
                    <button onClick={() => deleteWishlist(list.id)} title="Удалить" className="text-gray-500 hover:text-danger p-2 rounded-full transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></button>
                </div>
                </div>
            )
          })}
        </div>
      )}
      <Modal isOpen={modalMode !== null} onClose={closeModal} title={modalMode === 'new' ? "Создать новый список" : "Редактировать список"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-textSecondary">Название</label>
            <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className={commonInputClasses} placeholder="Например, 'Подарки на день рождения'"/>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-textSecondary">Описание</label>
            <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className={commonInputClasses} placeholder="Краткое описание списка..."/>
          </div>
          <div className="flex justify-end pt-2 gap-3">
             <button type="button" onClick={closeModal} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md font-semibold hover:bg-gray-200 transition-colors">Отмена</button>
            <button type="submit" className="bg-primary text-onPrimary px-4 py-2 rounded-md font-semibold hover:bg-indigo-700 transition-colors">{modalMode === 'new' ? 'Создать' : 'Сохранить'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DashboardPage;