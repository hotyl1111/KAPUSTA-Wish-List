export interface Gift {
  id: string;
  name: string;
  link: string;
  comment: string;
  imageUrl: string;
  isReserved: boolean;
  reservedBy: string | null;
  price?: number;
  currency?: string;
}

export interface Wishlist {
  id: string;
  title: string;
  description: string;
  ownerEmail: string;
  gifts: Gift[];
}

export interface User {
  email: string;
}
