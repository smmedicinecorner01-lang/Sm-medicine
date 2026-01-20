
import { Company, Medicine } from './types';

export const INITIAL_COMPANIES: Company[] = [
  { id: '1', name: 'Square Pharmaceuticals', representativeName: 'Karim Ahmed', whatsappNumber: '8801700000000', deliveryDates: 'Saturdays, Tuesdays' },
  { id: '2', name: 'Incepta Pharmaceuticals', representativeName: 'Rahim Ullah', whatsappNumber: '8801800000000', deliveryDates: 'Mondays' },
  { id: '3', name: 'Beximco Pharma', representativeName: 'Mr. Hasan', whatsappNumber: '8801900000000', deliveryDates: 'Daily' }
];

export const INITIAL_MEDICINES: Medicine[] = [
  { id: 'm1', name: 'Napa Extend', strength: '665mg', price: 2.0, companyId: '3' },
  { id: 'm2', name: 'Seclo', strength: '20mg', price: 5.0, companyId: '1' },
  { id: 'm3', name: 'Pantix', strength: '20mg', price: 7.0, companyId: '2' },
];
