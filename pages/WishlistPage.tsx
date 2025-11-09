
import React, { useState, FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useWishlists } from '../hooks/useWishlists';
import { Gift } from '../types';
import Modal from '../components/Modal';
import { useLocalStorage } from '../hooks/useLocalStorage';

const currencies = [
  { code: 'USD', name: 'Доллар США' },
  { code: 'EUR', name: 'Евро' },
  { code: 'BGN', name: 'Болгарский лев' },
  { code: 'GBP', name: 'Британский фунт' },
  { code: 'JPY', name: 'Японская иена' },
  { code: 'CHF', name: 'Швейцарский франк' },
  { code: 'CAD', name: 'Канадский доллар' },
  { code: 'AUD', name: 'Австралийский доллар' },
  { code: 'CNY', name: 'Китайский юань' },
];

const WishlistPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { getWishlistById, addGift, updateGift, deleteGift, updateGiftReservation } = useWishlists();
  
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [currentGift, setCurrentGift] = useState<Gift | null>(null);
  const [giftFormData, setGiftFormData] = useState({ name: '', link: '', comment: '', imageUrl: '', price: '', currency: 'USD' });
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const [reservations, setReservations] = useLocalStorage<Record<string, string>>('myReservations', {});

  const wishlist = id ? getWishlistById(id) : undefined;
  
  const isOwner = currentUser?.email === wishlist?.ownerEmail;

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const openAddModal = () => {
    setGiftFormData({ name: '', link: '', comment: '', imageUrl: '', price: '', currency: 'USD' });
    setCurrentGift(null);
    setModalMode('add');
  };

  const openEditModal = (gift: Gift) => {
    setGiftFormData({ 
        name: gift.name, 
        link: gift.link, 
        comment: gift.comment, 
        imageUrl: gift.imageUrl, 
        price: gift.price?.toString() || '',
        currency: gift.currency || 'USD',
    });
    setCurrentGift(gift);
    setModalMode('edit');
  };
  
  const closeModal = () => {
    setModalMode(null);
    setCurrentGift(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        try {
            const base64 = await fileToBase64(e.target.files[0]);
            setGiftFormData(prev => ({...prev, imageUrl: base64}));
        } catch (error) {
            console.error("Error converting file to base64", error);
            alert("Не удалось загрузить изображение. Попробуйте другой файл.");
        }
    }
  };
  
  const handleGiftSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;

    const priceValue = parseFloat(giftFormData.price);
    const giftDataPayload = {
      name: giftFormData.name,
      link: giftFormData.link,
      comment: giftFormData.comment,
      imageUrl: giftFormData.imageUrl,
      price: !isNaN(priceValue) ? priceValue : undefined,
      currency: giftFormData.currency,
    };

    if (modalMode === 'add') {
      await addGift(id, giftDataPayload);
    } else if (modalMode === 'edit' && currentGift) {
      updateGift(id, currentGift.id, giftDataPayload);
    }
    closeModal();
  };

  const handleReservation = (giftId: string, isReserved: boolean) => {
    if (!wishlist) return;
    
    if (isReserved) {
      updateGiftReservation(wishlist.id, giftId, false, null);
      const newReservations = {...reservations};
      delete newReservations[giftId];
      setReservations(newReservations);
    } else {
      const name = prompt("Пожалуйста, введите ваше имя, чтобы забронировать подарок:");
      if (name) {
        updateGiftReservation(wishlist.id, giftId, true, name);
        setReservations(prev => ({ ...prev, [giftId]: name }));
      }
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
        setCopyStatus('success');
        setTimeout(() => setCopyStatus('idle'), 2000);
    }, () => {
        setCopyStatus('error');
        setTimeout(() => setCopyStatus('idle'), 2000);
    });
  };
  
  if (!wishlist) {
    return <div className="text-center py-10">
      <h2 className="text-2xl font-bold">Список желаний не найден</h2>
      <p className="text-textSecondary mt-2">Ссылка может быть недействительной или список был удален.</p>
    </div>;
  }

  const commonInputClasses = "mt-1 block w-full px-4 py-3 bg-background border border-gray-200 rounded-lg text-textPrimary placeholder-textSecondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all";

  return (
    <div>
      <div className="bg-surface rounded-xl shadow-sm p-6 md:p-8 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex-grow">
                <h1 className="text-3xl lg:text-4xl font-bold text-textPrimary">{wishlist.title}</h1>
                <p className="text-textSecondary mt-2 max-w-2xl">{wishlist.description}</p>
            </div>
            <div className="flex-shrink-0 flex items-start gap-2 pt-1 w-full sm:w-auto justify-end sm:justify-start">
                <button 
                    onClick={handleShare}
                    className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-300 border whitespace-nowrap ${
                        copyStatus === 'success' ? 'bg-secondary/10 text-secondary border-secondary/20' : 
                        copyStatus === 'error' ? 'bg-danger/10 text-danger border-danger/20' :
                        'bg-gray-100 text-gray-700 hover:bg-gray-200 border-transparent'
                    }`}
                >
                    {copyStatus === 'success' ? (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span>Скопировано!</span>
                        </>
                    ) : copyStatus === 'error' ? (
                         <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <span>Ошибка</span>
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                            </svg>
                            <span>Поделиться</span>
                        </>
                    )}
                </button>
                {isOwner && (
                    <button onClick={openAddModal} className="bg-primary text-onPrimary px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm hover:shadow-md">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      Добавить подарок
                    </button>
                )}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist.gifts.map((gift: Gift) => (
          <div key={gift.id} className={`bg-surface rounded-xl shadow-sm overflow-hidden flex flex-col transition-all duration-300 ${gift.isReserved ? 'grayscale' : 'hover:shadow-lg'}`}>
            <div className="relative">
              <img src={gift.imageUrl || 'https://i.ibb.co/S7z05s4/placeholder.png'} alt={gift.name} className="w-full h-52 object-cover" />
              {isOwner && !gift.isReserved && (
                <div className="absolute top-2 right-2 flex gap-2">
                  <button onClick={() => openEditModal(gift)} className="bg-white/80 backdrop-blur-sm p-2 rounded-full text-primary hover:bg-white transition-transform duration-200 hover:scale-110 shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                  </button>
                  <button onClick={() => wishlist.id && deleteGift(wishlist.id, gift.id)} className="bg-white/80 backdrop-blur-sm p-2 rounded-full text-danger hover:bg-white transition-transform duration-200 hover:scale-110 shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                  </button>
                </div>
              )}
            </div>
            <div className="p-4 flex flex-col flex-grow">
              <h3 className="text-lg font-semibold text-textPrimary">{gift.name}</h3>
              {gift.price && gift.price > 0 && (
                <p className="text-md font-bold text-primary my-1">
                  {new Intl.NumberFormat('ru-RU', {
                    style: 'currency',
                    currency: gift.currency || 'USD',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  }).format(gift.price)}
                </p>
              )}
              {gift.link && <a href={gift.link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline truncate my-1">Посмотреть товар</a>}
              <p className="text-textSecondary text-sm flex-grow my-2">{gift.comment}</p>
              
              <div className="mt-4 pt-4 border-t border-gray-100">
                {gift.isReserved ? (
                  <div className="text-center">
                    <p className="font-semibold text-secondary">Забронировано: {gift.reservedBy}</p>
                    {reservations[gift.id] === gift.reservedBy && !isOwner && (
                       <button onClick={() => handleReservation(gift.id, true)} className="mt-2 text-sm text-danger hover:underline">Отменить бронь</button>
                    )}
                  </div>
                ) : (
                  <button onClick={() => handleReservation(gift.id, false)} className="w-full bg-secondary text-white py-2 rounded-md font-semibold hover:bg-green-600 transition-colors">
                    Забронировать
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {wishlist.gifts.length === 0 && (
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-4 text-center py-16 bg-surface rounded-xl shadow-sm">
                 <p className="text-lg text-textSecondary">В этом списке желаний пока пусто.</p>
                 {isOwner && <p className="mt-2 text-textSecondary">Нажмите "Добавить подарок", чтобы пополнить список.</p>}
            </div>
        )}
      </div>

      <Modal isOpen={modalMode !== null} onClose={closeModal} title={modalMode === 'add' ? 'Добавить новый подарок' : 'Редактировать подарок'}>
        <form onSubmit={handleGiftSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textSecondary">Название подарка</label>
            <input type="text" value={giftFormData.name} onChange={e => setGiftFormData({ ...giftFormData, name: e.target.value })} required className={commonInputClasses} placeholder="Например, 'Беспроводные наушники'"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary">Ссылка на товар (необязательно)</label>
            <input type="url" value={giftFormData.link} onChange={e => setGiftFormData({ ...giftFormData, link: e.target.value })} className={commonInputClasses} placeholder="https://example.com/product"/>
          </div>
           <div className="flex items-end gap-3">
            <div className="flex-grow">
              <label className="block text-sm font-medium text-textSecondary">Цена (необязательно)</label>
              <input type="number" value={giftFormData.price} onChange={e => setGiftFormData({ ...giftFormData, price: e.target.value })} className={commonInputClasses} placeholder="1999" step="any"/>
            </div>
            <div className="w-1/3">
              <label className="block text-sm font-medium text-textSecondary">Валюта</label>
              <select value={giftFormData.currency} onChange={e => setGiftFormData({...giftFormData, currency: e.target.value})} className={commonInputClasses}>
                {currencies.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
            </div>
           </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary">Изображение</label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
            {giftFormData.imageUrl && <img src={giftFormData.imageUrl} alt="Предпросмотр" className="mt-4 rounded-lg max-h-40 w-auto object-cover" />}
          </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary">Комментарий (необязательно)</label>
            <textarea value={giftFormData.comment} onChange={e => setGiftFormData({ ...giftFormData, comment: e.target.value })} rows={3} className={commonInputClasses} placeholder="Любые детали: цвет, размер и т.д."/>
          </div>
          <div className="flex justify-end pt-2 gap-3">
            <button type="button" onClick={closeModal} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md font-semibold hover:bg-gray-200 transition-colors">Отмена</button>
            <button type="submit" className="bg-primary text-onPrimary px-4 py-2 rounded-md font-semibold hover:bg-indigo-700 transition-colors">{modalMode === 'add' ? 'Добавить подарок' : 'Сохранить'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default WishlistPage;