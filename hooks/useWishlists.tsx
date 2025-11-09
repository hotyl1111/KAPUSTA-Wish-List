
import React, { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Wishlist, Gift } from '../types';

interface WishlistContextType {
  wishlists: Wishlist[];
  getWishlistById: (id: string) => Wishlist | undefined;
  createWishlist: (title: string, description: string, ownerEmail: string) => Promise<Wishlist>;
  updateWishlist: (id: string, title: string, description: string) => void;
  deleteWishlist: (id: string) => Promise<void>;
  addGift: (wishlistId: string, gift: Omit<Gift, 'id' | 'isReserved' | 'reservedBy'>) => Promise<void>;
  updateGift: (wishlistId: string, giftId: string, updatedGiftData: Omit<Gift, 'id' | 'isReserved' | 'reservedBy'>) => void;
  deleteGift: (wishlistId: string, giftId: string) => void;
  updateGiftReservation: (wishlistId: string, giftId: string, reserved: boolean, reservedBy: string | null) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlists, setWishlists] = useLocalStorage<Wishlist[]>('wishlists', []);

  const getWishlistById = (id: string) => wishlists.find(w => w.id === id);

  const createWishlist = async (title: string, description: string, ownerEmail: string): Promise<Wishlist> => {
    const newWishlist: Wishlist = {
      id: crypto.randomUUID(),
      title,
      description,
      ownerEmail,
      gifts: [],
    };
    setWishlists(prev => [...prev, newWishlist]);
    return newWishlist;
  };
  
  const updateWishlist = (id: string, title: string, description: string) => {
    setWishlists(prev => prev.map(w => w.id === id ? { ...w, title, description } : w));
  };

  const deleteWishlist = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот список желаний?')) {
      setWishlists(prev => prev.filter(w => w.id !== id));
    }
  };

  const addGift = async (wishlistId: string, giftData: Omit<Gift, 'id' | 'isReserved' | 'reservedBy'>) => {
    const newGift: Gift = {
      ...giftData,
      id: crypto.randomUUID(),
      isReserved: false,
      reservedBy: null,
    };
    setWishlists(prev => prev.map(w => w.id === wishlistId ? { ...w, gifts: [...w.gifts, newGift] } : w));
  };
  
  const updateGift = (wishlistId: string, giftId: string, updatedGiftData: Omit<Gift, 'id' | 'isReserved' | 'reservedBy'>) => {
    setWishlists(prev => prev.map(w => {
      if (w.id === wishlistId) {
        return {
          ...w,
          gifts: w.gifts.map(g => g.id === giftId ? { ...g, ...updatedGiftData, id: g.id, isReserved: g.isReserved, reservedBy: g.reservedBy } : g),
        };
      }
      return w;
    }));
  };
  
  const deleteGift = (wishlistId: string, giftId: string) => {
     if (window.confirm('Вы уверены, что хотите удалить этот подарок?')) {
        setWishlists(prev => prev.map(w => {
            if (w.id === wishlistId) {
                return {
                    ...w,
                    gifts: w.gifts.filter(g => g.id !== giftId),
                };
            }
            return w;
        }));
     }
  };

  const updateGiftReservation = (wishlistId: string, giftId: string, isReserved: boolean, reservedBy: string | null) => {
    setWishlists(prev => prev.map(w => {
      if (w.id === wishlistId) {
        return {
          ...w,
          gifts: w.gifts.map(g => g.id === giftId ? { ...g, isReserved, reservedBy } : g),
        };
      }
      return w;
    }));
  };

  const value = { wishlists, getWishlistById, createWishlist, updateWishlist, deleteWishlist, addGift, updateGift, deleteGift, updateGiftReservation };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlists = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlists must be used within a WishlistProvider');
  }
  return context;
};
