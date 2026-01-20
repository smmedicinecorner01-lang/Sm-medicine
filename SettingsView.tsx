
import React, { useState } from 'react';
import { Company, Medicine, AppData } from '../types';

interface SettingsViewProps {
  shopName: string;
  setShopName: (name: string) => void;
  onImport: (data: AppData) => void;
  exportData: string;
  companies: Company[];
  currentMedicines: Medicine[];
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  shopName, setShopName, onImport, exportData, companies, currentMedicines 
}) => {
  const [importText, setImportText] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(exportData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText);
      onImport(parsed);
      setImportText('');
    } catch (e) {
      alert("Invalid code! Restoration failed.");
    }
  };

  const importFromSheets = async () => {
    if (!sheetUrl.includes('/pub?output=csv') && !sheetUrl.includes('/export?format=csv')) {
      alert("Please provide a valid CSV published link from Google Sheets.");
      return;
    }

    setIsFetching(true);
    try {
      const response = await fetch(sheetUrl);
      const text = await response.text();
      const rows = text.split('\n').map(row => row.split(','));
      const newMeds: Medicine[] = [];
      const startIdx = (rows[0][0].toLowerCase().includes('name') || rows[0][0].toLowerCase().includes('medicine')) ? 1 : 0;

      for (let i = startIdx; i < rows.length; i++) {
        const [name, strength, companyName] = rows[i].map(s => s?.trim());
        if (!name || !companyName) continue;

        const company = companies.find(c => c.name.toLowerCase().includes(companyName.toLowerCase()));
        if (company) {
          newMeds.push({
            id: `sheet-${Date.now()}-${i}`,
            name,
            strength: strength || 'N/A',
            price: 0,
            companyId: company.id
          });
        }
      }

      if (newMeds.length > 0) {
        const combinedMedicines = [...currentMedicines, ...newMeds];
        onImport({ companies, medicines: combinedMedicines, shopName });
        alert(`${newMeds.length} medicines imported successfully!`);
        setSheetUrl('');
      } else {
        alert("No matching medicines found for existing companies.");
      }
    } catch (e) {
      alert("Error importing from Sheets.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-slate-800">App Settings</h2>

      <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-200 space-y-3">
        <label className="text-xs font-bold text-slate-500 block uppercase tracking-wider">Pharmacy Shop Name</label>
        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" value={shopName} onChange={e => setShopName(e.target.value)} />
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-200 space-y-4">
        <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          <span>Sheets Bulk Import (CSV)</span>
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">Import medicines from a public CSV link. Expected columns: <b>Name, Strength, Company.</b></p>
        <div className="space-y-3">
          <input type="url" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500" placeholder="Paste CSV published link..." value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} />
          <button disabled={!sheetUrl || isFetching} onClick={importFromSheets} className="w-full py-3 bg-green-600 text-white text-sm font-bold rounded-xl disabled:opacity-50 shadow-lg shadow-green-100 transition-transform active:scale-95">
            {isFetching ? 'Processing...' : 'Import Now'}
          </button>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-200 space-y-4">
        <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
          <span>Manual Data Backup</span>
        </h3>
        <div className="space-y-3">
          <button onClick={copyToClipboard} className="w-full py-3 bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-all active:scale-95">
            {copied ? 'Code Copied!' : 'Copy Backup Code'}
          </button>
          <textarea className="w-full h-20 p-3 text-[10px] font-mono bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500" placeholder="Paste your backup code here to restore..." value={importText} onChange={e => setImportText(e.target.value)} />
          <button disabled={!importText} onClick={handleImport} className="w-full py-3 bg-slate-800 text-white text-xs font-bold rounded-xl disabled:opacity-50 active:scale-95 transition-all">Restore from Code</button>
        </div>
      </div>
      
      <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-xl">
        <h4 className="font-bold text-base mb-2">Instructions</h4>
        <ul className="text-xs space-y-2 opacity-90 leading-relaxed">
          <li>• Manage companies manually via the main list.</li>
          <li>• Select Box, Strip, or Piece units in the medicine list.</li>
          <li>• Duplicates are automatically removed on import.</li>
          <li>• WhatsApp orders include your shop name and representative info.</li>
        </ul>
      </div>
    </div>
  );
};

export default SettingsView;
