
import React from 'react';
import { View } from '../types';

interface NavbarProps {
  view: View;
  setView: (view: View) => void;
  cartCount: number;
  shopName: string;
}

const Navbar: React.FC<NavbarProps> = ({ view, setView, cartCount, shopName }) => {
  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-md h-14 flex items-center px-4 justify-between rounded-xl border border-slate-200">
      <div className="flex items-center space-x-3">
        <div className="bg-blue-600 p-1.5 rounded-lg shadow-sm">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
        </div>
        <h1 className="font-bold text-slate-800 text-base leading-tight truncate max-w-[200px]">
          {shopName}
        </h1>
      </div>
      
      <div className="flex items-center space-x-2">
        <button 
          onClick={() => setView('CART')}
          className="relative p-2 text-slate-500 hover:text-blue-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-bold shadow-sm ring-2 ring-white">
              {cartCount}
            </span>
          )}
        </button>
        <button 
          onClick={() => setView('SETTINGS')}
          className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
