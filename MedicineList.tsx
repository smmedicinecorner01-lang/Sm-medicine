
import React, { useState, useMemo } from 'react';
import { Company, Medicine, MedicineUnit } from '../types';

interface MedicineListProps {
  company: Company;
  medicines: Medicine[];
  onAddToCart: (medicine: Medicine, quantity: number, unit: MedicineUnit) => void;
  onAddMedicine: (med: Omit<Medicine, 'id'>) => void;
  onAddMedicinesBulk: (meds: Omit<Medicine, 'id'>[]) => void;
  onDeleteMedicine: (id: string) => void;
  onUpdateCompany: (company: Company) => void;
  onBack: () => void;
}

type SortCriteria = 'name' | 'strength';
type AddMode = 'single' | 'bulk' | 'suggestions';

const COMMON_SUGGESTIONS = [
  { name: 'Napa', strength: '500mg' },
  { name: 'Napa Extend', strength: '665mg' },
  { name: 'Ace', strength: '500mg' },
  { name: 'Seclo', strength: '20mg' },
  { name: 'Pantix', strength: '20mg' },
  { name: 'Sergel', strength: '20mg' },
  { name: 'Fenadin', strength: '120mg' },
  { name: 'Fexo', strength: '120mg' },
  { name: 'Alatrol', strength: '10mg' },
  { name: 'Tofen', strength: '1mg' },
  { name: 'Zimax', strength: '500mg' },
  { name: 'Azithcin', strength: '500mg' },
];

const MedicineList: React.FC<MedicineListProps> = ({ 
  company, medicines, onAddToCart, onAddMedicine, onAddMedicinesBulk, onDeleteMedicine, onUpdateCompany, onBack 
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [addMode, setAddMode] = useState<AddMode>('suggestions');
  const [isEditingDelivery, setIsEditingDelivery] = useState(false);
  const [tempDeliveryDates, setTempDeliveryDates] = useState(company.deliveryDates || '');
  
  const [newMed, setNewMed] = useState({ name: '', strength: '', price: 0 });
  const [bulkText, setBulkText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>('name');
  const [selection, setSelection] = useState<Record<string, { qty: number, unit: MedicineUnit }>>({});

  const handleSelectionChange = (id: string, qty: number, unit: MedicineUnit) => {
    setSelection(prev => ({ ...prev, [id]: { qty, unit } }));
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name || !newMed.strength) return;
    onAddMedicine({ ...newMed, companyId: company.id });
    setNewMed({ name: '', strength: '', price: 0 });
    setShowAddForm(false);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText.split('\n');
    const parsedMeds: Omit<Medicine, 'id'>[] = [];
    
    lines.forEach(line => {
      const parts = line.split(/[,|]/);
      if (parts.length >= 1) {
        const name = parts[0].trim();
        const strength = parts[1] ? parts[1].trim() : 'N/A';
        if (name) {
          parsedMeds.push({ name, strength, price: 0, companyId: company.id });
        }
      }
    });

    if (parsedMeds.length > 0) {
      onAddMedicinesBulk(parsedMeds);
      setBulkText('');
      setShowAddForm(false);
    }
  };

  const handleUpdateDelivery = () => {
    onUpdateCompany({ ...company, deliveryDates: tempDeliveryDates });
    setIsEditingDelivery(false);
  };

  const addSuggestion = (s: { name: string, strength: string }) => {
    onAddMedicine({ ...s, price: 0, companyId: company.id });
  };

  const sortedAndFilteredMedicines = useMemo(() => {
    const filtered = medicines.filter(med =>
      med.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return [...filtered].sort((a, b) => {
      if (sortCriteria === 'name') {
        return a.name.localeCompare(b.name);
      } else {
        return a.strength.localeCompare(b.strength, undefined, { numeric: true, sensitivity: 'base' });
      }
    });
  }, [medicines, searchTerm, sortCriteria]);

  return (
    <div className="space-y-4 animate-in slide-in-from-right duration-300">
      <div className="flex items-center space-x-2">
        <button onClick={onBack} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <h2 className="text-lg font-bold text-slate-800 truncate leading-tight">{company.name}</h2>
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">Representative</p>
            <p className="font-bold text-slate-700 text-sm truncate">{company.representativeName}</p>
          </div>
          <button onClick={() => setShowAddForm(!showAddForm)} className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 shadow-md hover:bg-blue-700 active:scale-95 transition-all">
            {showAddForm ? 'Close Form' : 'Add Medicine'}
          </button>
        </div>
        
        <div className="pt-2 border-t border-blue-100 flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">Delivery Schedule</p>
            {isEditingDelivery ? (
              <div className="flex items-center space-x-2 mt-1">
                <input 
                  autoFocus
                  className="flex-1 p-2 bg-white border border-blue-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-400"
                  value={tempDeliveryDates}
                  onChange={e => setTempDeliveryDates(e.target.value)}
                  placeholder="e.g. Saturdays, Tuesdays"
                />
                <button onClick={handleUpdateDelivery} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between mt-0.5 group cursor-pointer" onClick={() => setIsEditingDelivery(true)}>
                <p className="text-xs text-slate-600 font-medium italic truncate pr-4">
                  {company.deliveryDates || 'Click to set delivery dates...'}
                </p>
                <button className="text-blue-400 group-hover:text-blue-600 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white p-5 rounded-xl shadow-lg border-2 border-blue-100 space-y-4 animate-in zoom-in duration-200">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setAddMode('suggestions')}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${addMode === 'suggestions' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
            >
              SUGGESTIONS
            </button>
            <button 
              onClick={() => setAddMode('single')}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${addMode === 'single' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
            >
              SINGLE
            </button>
            <button 
              onClick={() => setAddMode('bulk')}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${addMode === 'bulk' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
            >
              PASTE LIST
            </button>
          </div>

          {addMode === 'suggestions' && (
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {COMMON_SUGGESTIONS.map((s, idx) => {
                const isAlreadyAdded = medicines.some(m => m.name.toLowerCase() === s.name.toLowerCase() && m.strength === s.strength);
                return (
                  <button
                    key={idx}
                    disabled={isAlreadyAdded}
                    onClick={() => addSuggestion(s)}
                    className={`text-left p-2 rounded-lg border transition-all flex flex-col items-start ${isAlreadyAdded ? 'bg-slate-50 border-slate-100 opacity-50' : 'bg-blue-50/50 border-blue-100 hover:bg-blue-100 active:scale-95'}`}
                  >
                    <span className="text-[11px] font-bold text-slate-800">{s.name}</span>
                    <span className="text-[9px] text-slate-500">{s.strength}</span>
                    {isAlreadyAdded && <span className="text-[8px] text-green-600 font-bold mt-1">Added</span>}
                  </button>
                );
              })}
            </div>
          )}

          {addMode === 'single' && (
            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Medicine Name</label>
                <input 
                  autoFocus
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. Napa Extend" 
                  value={newMed.name} 
                  onChange={e => setNewMed({...newMed, name: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Strength/Power</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. 500mg" 
                  value={newMed.strength} 
                  onChange={e => setNewMed({...newMed, strength: e.target.value})} 
                  required 
                />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md shadow-blue-100 hover:bg-blue-700 transition-colors">Save Medicine</button>
            </form>
          )}

          {addMode === 'bulk' && (
            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Pasted List (Name, Strength)</label>
                <textarea 
                  autoFocus
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner h-32 font-mono transition-all" 
                  placeholder="Napa, 500mg&#10;Seclo, 20mg" 
                  value={bulkText} 
                  onChange={e => setBulkText(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md shadow-blue-100 hover:bg-blue-700 transition-colors">Bulk Save All</button>
            </form>
          )}
        </div>
      )}

      <div className="flex flex-col space-y-2">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input type="text" className="block w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm" placeholder="Search medicines..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>

        <div className="flex items-center space-x-2 p-1 bg-slate-100 rounded-lg w-fit">
          <span className="text-[10px] font-bold text-slate-500 px-2 uppercase">Sort by:</span>
          <button 
            onClick={() => setSortCriteria('name')}
            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${sortCriteria === 'name' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
          >
            NAME
          </button>
          <button 
            onClick={() => setSortCriteria('strength')}
            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${sortCriteria === 'strength' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
          >
            STRENGTH
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {sortedAndFilteredMedicines.map(med => {
          const s = selection[med.id] || { qty: 1, unit: 'Box' };
          return (
            <div key={med.id} className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 hover:border-blue-200 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-bold text-slate-800 leading-tight truncate text-base">{med.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{med.strength}</p>
                </div>
                <button onClick={() => onDeleteMedicine(med.id)} className="p-1.5 text-red-300 hover:text-red-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex-shrink-0">
                  <input type="number" min="1" className="w-16 p-2 bg-slate-50 border border-slate-300 rounded-lg text-center font-bold text-slate-700 text-sm outline-none focus:ring-1 focus:ring-blue-400" value={s.qty} onChange={e => handleSelectionChange(med.id, parseInt(e.target.value) || 1, s.unit)} />
                </div>
                <div className="flex-grow">
                  <select className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-700 text-sm outline-none appearance-none focus:ring-1 focus:ring-blue-400" value={s.unit} onChange={e => handleSelectionChange(med.id, s.qty, e.target.value as MedicineUnit)}>
                    <option value="Box">Box</option>
                    <option value="Strip">Strip</option>
                    <option value="Piece">Piece</option>
                  </select>
                </div>
                <button onClick={() => { onAddToCart(med, s.qty, s.unit); handleSelectionChange(med.id, 1, s.unit); }} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-bold active:scale-95 shadow-md shadow-blue-50 transition-all">
                  Add
                </button>
              </div>
            </div>
          );
        })}
        {sortedAndFilteredMedicines.length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm italic">No medicines found.</div>
        )}
      </div>
    </div>
  );
};

export default MedicineList;
