
import React from 'react';
import { CartItem, Company, MedicineUnit } from '../types';

interface CartViewProps {
  cart: CartItem[];
  shopName: string;
  companies: Company[];
  onRemove: (id: string, unit: MedicineUnit) => void;
  onUpdate: (id: string, currentUnit: MedicineUnit, updates: { quantity?: number; unit?: MedicineUnit }) => void;
  onClear: () => void;
}

const CartView: React.FC<CartViewProps> = ({ cart, shopName, companies, onRemove, onUpdate, onClear }) => {
  const itemsByCompany = cart.reduce((acc, item) => {
    if (!acc[item.companyId]) acc[item.companyId] = [];
    acc[item.companyId].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>);

  const sendOrder = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (!company) return;

    const items = itemsByCompany[companyId];
    let message = `*Order From: ${shopName}*\n`;
    message += `Rep: ${company.representativeName}\n`;
    message += `------------------\n`;
    
    items.forEach((item, index) => {
      message += `${index + 1}. ${item.name} (${item.strength}) - ${item.quantity} ${item.unit}\n`;
    });
    
    message += `------------------\nThank you!`;

    const encodedMsg = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${company.whatsappNumber}?text=${encodedMsg}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Order Cart</h2>
        {cart.length > 0 && (
          <button onClick={onClear} className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-lg hover:bg-red-100 transition-colors">Clear All</button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-slate-500">
          <div className="bg-slate-100 p-8 rounded-full">
            <svg className="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
          <p className="font-medium">Cart is empty. Add medicines.</p>
        </div>
      ) : (
        <div className="space-y-4 pb-10">
          {(Object.entries(itemsByCompany) as [string, CartItem[]][]).map(([companyId, items]) => {
            const company = companies.find(c => c.id === companyId);
            return (
              <div key={companyId} className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b flex justify-between items-center">
                  <h3 className="font-bold text-slate-700 text-sm truncate mr-2">{company?.name || 'Unknown'}</h3>
                  <span className="shrink-0 text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{items.length} items</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {items.map(item => (
                    <div key={`${item.id}-${item.unit}`} className="px-4 py-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 pr-4">
                          <p className="font-bold text-slate-800 text-sm truncate">{item.name}</p>
                          <p className="text-[11px] text-slate-400">{item.strength}</p>
                        </div>
                        <button onClick={() => onRemove(item.id, item.unit)} className="text-red-300 hover:text-red-500 p-1 transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex-shrink-0">
                          <input 
                            type="number" 
                            min="1" 
                            className="w-16 p-2 bg-slate-50 border border-slate-200 rounded-lg text-center font-bold text-slate-700 text-sm outline-none focus:ring-1 focus:ring-blue-400" 
                            value={item.quantity} 
                            onChange={e => onUpdate(item.id, item.unit, { quantity: parseInt(e.target.value) || 1 })}
                          />
                        </div>
                        <div className="flex-grow">
                          <select 
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 text-sm outline-none appearance-none focus:ring-1 focus:ring-blue-400" 
                            value={item.unit} 
                            onChange={e => onUpdate(item.id, item.unit, { unit: e.target.value as MedicineUnit })}
                          >
                            <option value="Box">Box</option>
                            <option value="Strip">Strip</option>
                            <option value="Piece">Piece</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-slate-50 border-t">
                   <button onClick={() => sendOrder(companyId)} className="w-full bg-green-600 text-white py-3 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 active:scale-[0.98] shadow-lg shadow-green-100 transition-all hover:bg-green-700">
                     <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.438 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                     <span>Send via WhatsApp</span>
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CartView;
