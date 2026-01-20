
export type MedicineUnit = 'Box' | 'Strip' | 'Piece';

export interface Medicine {
  id: string;
  name: string;
  strength: string;
  price: number;
  companyId: string;
}

export interface Company {
  id: string;
  name: string;
  representativeName: string;
  whatsappNumber: string;
  deliveryDates?: string;
}

export interface CartItem extends Medicine {
  quantity: number;
  unit: MedicineUnit;
}

export interface AppData {
  companies: Company[];
  medicines: Medicine[];
  shopName: string;
}

export type View = 'COMPANIES' | 'MEDICINES' | 'CART' | 'SETTINGS';
