
import React, { useState, useEffect, useCallback } from 'react';
import { View, Company, Medicine, CartItem, AppData, MedicineUnit } from './types';
import { INITIAL_COMPANIES, INITIAL_MEDICINES } from './constants';
import Navbar from './components/Navbar';
import CompanyList from './components/CompanyList';
import MedicineList from './components/MedicineList';
import CartView from './components/CartView';
import SettingsView from './components/SettingsView';

const STORAGE_KEY = 'pharma_order_pro_data';

const App: React.FC = () => {
  const [view, setView] = useState<View>('COMPANIES');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [shopName, setShopName] = useState<string>('My Pharmacy');
  const [isLoading, setIsLoading] = useState(true);

  const deduplicateMedicines = (meds: Medicine[]): Medicine[] => {
    const seen = new Set();
    return meds.filter(med => {
      const key = `${med.name.toLowerCase()}-${med.strength.toLowerCase()}-${med.companyId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: AppData = JSON.parse(saved);
        setCompanies(parsed.companies || INITIAL_COMPANIES);
        setMedicines(deduplicateMedicines(parsed.medicines || INITIAL_MEDICINES));
        setShopName(parsed.shopName || 'My Pharmacy');
      } catch (e) {
        setCompanies(INITIAL_COMPANIES);
        setMedicines(deduplicateMedicines(INITIAL_MEDICINES));
      }
    } else {
      setCompanies(INITIAL_COMPANIES);
      setMedicines(deduplicateMedicines(INITIAL_MEDICINES));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const data: AppData = { companies, medicines, shopName };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [companies, medicines, shopName, isLoading]);

  const addToCart = useCallback((medicine: Medicine, quantity: number, unit: MedicineUnit) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === medicine.id && item.unit === unit);
      if (existing) {
        return prev.map(item => 
          (item.id === medicine.id && item.unit === unit) ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...medicine, quantity, unit }];
    });
  }, []);

  const updateCartItem = useCallback((id: string, currentUnit: MedicineUnit, updates: { quantity?: number; unit?: MedicineUnit }) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.unit === currentUnit) {
        return { ...item, ...updates };
      }
      return item;
    }));
  }, []);

  const removeFromCart = useCallback((id: string, unit: MedicineUnit) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.unit === unit)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const addMedicine = useCallback((med: Omit<Medicine, 'id'>) => {
    const isDuplicate = medicines.some(m => 
      m.name.toLowerCase() === med.name.toLowerCase() && 
      m.strength.toLowerCase() === med.strength.toLowerCase() && 
      m.companyId === med.companyId
    );
    
    if (isDuplicate) return;

    const newMed = { ...med, id: Date.now().toString() };
    setMedicines(prev => [...prev, newMed]);
  }, [medicines]);

  const addMedicinesBulk = useCallback((newMeds: Omit<Medicine, 'id'>[]) => {
    setMedicines(prev => {
      const updated = [...prev];
      let addedCount = 0;
      
      newMeds.forEach(med => {
        const isDuplicate = updated.some(m => 
          m.name.toLowerCase() === med.name.toLowerCase() && 
          m.strength.toLowerCase() === med.strength.toLowerCase() && 
          m.companyId === med.companyId
        );
        
        if (!isDuplicate) {
          updated.push({ ...med, id: `${Date.now()}-${addedCount++}` });
        }
      });
      
      return updated;
    });
  }, []);

  const deleteMedicine = useCallback((id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  }, []);

  const addCompany = useCallback((company: Omit<Company, 'id'>) => {
    const newCompany = { ...company, id: Date.now().toString() };
    setCompanies(prev => [...prev, newCompany]);
  }, []);

  const updateCompany = useCallback((updatedCompany: Company) => {
    setCompanies(prev => prev.map(c => c.id === updatedCompany.id ? updatedCompany : c));
    // If the updated company is currently selected, update the selection too
    if (selectedCompany?.id === updatedCompany.id) {
      setSelectedCompany(updatedCompany);
    }
  }, [selectedCompany]);

  const deleteCompany = useCallback((id: string) => {
    if (confirm("Delete this company?")) {
      setCompanies(prev => prev.filter(c => c.id !== id));
    }
  }, []);

  const importData = (data: AppData) => {
    if (data.companies && data.medicines) {
      setCompanies(data.companies);
      setMedicines(deduplicateMedicines(data.medicines));
      if (data.shopName) setShopName(data.shopName);
      alert("Data restored!");
    }
  };

  const handleCompanySelect = (company: Company) => {
    setSelectedCompany(company);
    setView('MEDICINES');
  };

  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto bg-slate-50 shadow-2xl overflow-x-hidden ring-1 ring-slate-200 relative">
      <div className="fixed top-2 left-0 right-0 z-50 max-w-md mx-auto px-2">
        <Navbar 
          view={view} 
          setView={setView} 
          cartCount={cart.length} 
          shopName={shopName}
        />
      </div>

      <main className="p-4 pt-20">
        {view === 'COMPANIES' && (
          <CompanyList 
            companies={companies} 
            onSelect={handleCompanySelect} 
            onUpdateCompany={updateCompany}
            onAddCompany={addCompany}
            onDeleteCompany={deleteCompany}
            shopName={shopName}
          />
        )}

        {view === 'MEDICINES' && selectedCompany && (
          <MedicineList 
            company={selectedCompany} 
            medicines={medicines.filter(m => m.companyId === selectedCompany.id)}
            onAddToCart={addToCart}
            onAddMedicine={addMedicine}
            onAddMedicinesBulk={addMedicinesBulk}
            onDeleteMedicine={deleteMedicine}
            onUpdateCompany={updateCompany}
            onBack={() => setView('COMPANIES')}
          />
        )}

        {view === 'CART' && (
          <CartView 
            cart={cart} 
            shopName={shopName}
            companies={companies}
            onRemove={removeFromCart}
            onUpdate={updateCartItem}
            onClear={clearCart}
          />
        )}

        {view === 'SETTINGS' && (
          <SettingsView 
            shopName={shopName}
            setShopName={setShopName}
            onImport={importData}
            exportData={JSON.stringify({ companies, medicines, shopName })}
            companies={companies}
            currentMedicines={medicines}
          />
        )}
      </main>

      <nav className="fixed bottom-3 left-2 right-2 bg-white/95 backdrop-blur-md border border-slate-200 flex justify-around items-center p-2 z-50 max-w-[calc(448px-1rem)] mx-auto h-16 rounded-2xl shadow-lg ring-1 ring-slate-900/5">
        <button onClick={() => setView('COMPANIES')} className={`flex flex-col items-center flex-1 transition-colors ${view === 'COMPANIES' ? 'text-blue-600' : 'text-slate-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
          <span className="text-[10px] font-semibold mt-0.5">Companies</span>
        </button>
        <button onClick={() => setView('CART')} className={`flex flex-col items-center flex-1 transition-colors relative ${view === 'CART' ? 'text-blue-600' : 'text-slate-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          {cart.length > 0 && <span className="absolute top-0 right-[20%] bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold ring-1 ring-white">{cart.length}</span>}
          <span className="text-[10px] font-semibold mt-0.5">Cart</span>
        </button>
        <button onClick={() => setView('SETTINGS')} className={`flex flex-col items-center flex-1 transition-colors ${view === 'SETTINGS' ? 'text-blue-600' : 'text-slate-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <span className="text-[10px] font-semibold mt-0.5">Settings</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
