
import React, { useState } from 'react';
import { Company } from '../types';

interface CompanyListProps {
  companies: Company[];
  onSelect: (company: Company) => void;
  onUpdateCompany: (company: Company) => void;
  onAddCompany: (company: Omit<Company, 'id'>) => void;
  onDeleteCompany: (id: string) => void;
  shopName: string;
}

const CompanyList: React.FC<CompanyListProps> = ({ 
  companies, onSelect, onUpdateCompany, onAddCompany, onDeleteCompany, shopName
}) => {
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompany, setNewCompany] = useState({ name: '', representativeName: '', whatsappNumber: '', deliveryDates: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const handleEditClick = (e: React.MouseEvent, company: Company) => {
    e.stopPropagation();
    setEditingCompany({ ...company, deliveryDates: company.deliveryDates || '' });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCompany) {
      onUpdateCompany(editingCompany);
      setEditingCompany(null);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.name || !newCompany.whatsappNumber) return;
    onAddCompany(newCompany);
    setNewCompany({ name: '', representativeName: '', whatsappNumber: '', deliveryDates: '' });
    setShowAddForm(false);
  };

  const openWhatsAppChat = (e: React.MouseEvent, company: Company) => {
    e.stopPropagation();
    const message = `Hello ${company.representativeName}, I am contacting you from ${shopName} regarding pharmaceutical orders.`;
    const encodedMsg = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${company.whatsappNumber}?text=${encodedMsg}`;
    window.open(whatsappUrl, '_blank');
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Companies</h2>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-3.5 py-2 rounded-xl text-sm font-bold flex items-center space-x-1.5 shadow-md hover:bg-blue-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          <span>New Company</span>
        </button>
      </div>

      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
          placeholder="Search companies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-start justify-center p-4 z-[60] pt-20 animate-in fade-in duration-200 overflow-y-auto">
          <form onSubmit={handleAddSubmit} className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in duration-200 my-4">
            <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-2">
              <h3 className="font-bold text-lg text-slate-800">New Pharmaceutical</h3>
              <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Company Name</label>
                <input 
                  autoFocus
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. Square Pharmaceuticals" 
                  value={newCompany.name} 
                  onChange={e => setNewCompany({...newCompany, name: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Representative Name</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. Karim Ahmed" 
                  value={newCompany.representativeName} 
                  onChange={e => setNewCompany({...newCompany, representativeName: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">WhatsApp Number</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. 8801700000000" 
                  value={newCompany.whatsappNumber} 
                  onChange={e => setNewCompany({...newCompany, whatsappNumber: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Delivery Dates</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  placeholder="e.g. Saturdays, Tuesdays" 
                  value={newCompany.deliveryDates} 
                  onChange={e => setNewCompany({...newCompany, deliveryDates: e.target.value})} 
                />
              </div>
            </div>
            <div className="flex space-x-2 pt-2">
              <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 py-3 text-sm text-slate-500 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Discard</button>
              <button type="submit" className="flex-1 py-3 text-sm bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Create</button>
            </div>
          </form>
        </div>
      )}

      {editingCompany && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-start justify-center p-4 z-[60] pt-20 animate-in fade-in duration-200 overflow-y-auto">
          <form onSubmit={handleUpdate} className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in duration-200 my-4">
            <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-2">
              <h3 className="font-bold text-lg text-slate-800">Modify Representative</h3>
              <button type="button" onClick={() => setEditingCompany(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Company Name</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  value={editingCompany.name} 
                  onChange={e => setEditingCompany({...editingCompany, name: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Representative Name</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  value={editingCompany.representativeName} 
                  onChange={e => setEditingCompany({...editingCompany, representativeName: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">WhatsApp Number</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  value={editingCompany.whatsappNumber} 
                  onChange={e => setEditingCompany({...editingCompany, whatsappNumber: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Delivery Dates</label>
                <input 
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:bg-white text-slate-900 text-sm shadow-inner transition-all" 
                  value={editingCompany.deliveryDates || ''} 
                  onChange={e => setEditingCompany({...editingCompany, deliveryDates: e.target.value})} 
                />
              </div>
            </div>
            <div className="flex flex-col space-y-2 pt-2">
              <div className="flex space-x-2">
                <button type="button" onClick={() => setEditingCompany(null)} className="flex-1 py-3 text-sm text-slate-500 font-bold border border-slate-200 rounded-xl transition-colors hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-3 text-sm bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Update Info</button>
              </div>
              <button type="button" onClick={() => {onDeleteCompany(editingCompany.id); setEditingCompany(null);}} className="w-full py-2 text-red-500 text-xs font-bold bg-red-50 rounded-xl transition-colors hover:bg-red-100">Remove from System</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        {filteredCompanies.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm italic bg-white rounded-xl border border-dashed border-slate-200">No companies found</div>
        ) : (
          filteredCompanies.map((company) => (
            <div key={company.id} className="relative group">
              <button onClick={() => onSelect(company)} className="w-full flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all active:scale-[0.98]">
                <div className="text-left pr-10 overflow-hidden">
                  <p className="font-bold text-slate-800 text-lg truncate leading-snug">{company.name}</p>
                  <div className="flex flex-col space-y-1 mt-1">
                    <div className="flex items-center text-xs text-slate-500 space-x-2">
                      <div className="flex items-center space-x-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        <span>{company.representativeName}</span>
                      </div>
                      <button 
                        onClick={(e) => openWhatsAppChat(e, company)}
                        className="p-1 bg-green-50 text-green-600 rounded-full hover:bg-green-100 transition-colors shadow-sm ring-1 ring-green-200"
                        title="Quick Message"
                      >
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.438 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                      </button>
                    </div>
                    {company.deliveryDates && (
                      <div className="flex items-center text-[10px] text-blue-500 font-semibold italic space-x-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <span>Delivery: {company.deliveryDates}</span>
                      </div>
                    )}
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
              </button>
              <button onClick={(e) => handleEditClick(e, company)} className="absolute right-12 top-1/2 -translate-y-1/2 p-2.5 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CompanyList;
