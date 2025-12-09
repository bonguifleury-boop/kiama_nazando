
import React, { useState, useMemo } from 'react';
import { Transaction, Product } from '../../types';
import { FileText, TrendingUp, DollarSign, Package, Download, Calendar, Filter, RefreshCw } from 'lucide-react';

interface ReportDashboardProps {
  transactions: Transaction[];
  products: Product[];
}

const ReportDashboard: React.FC<ReportDashboardProps> = ({ transactions, products }) => {
  // Date state for filtering
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(today);
  const [filterMode, setFilterMode] = useState<'day' | 'period' | 'all'>('day');

  // Filter Transactions based on date
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tDate = t.date.split('T')[0];
      if (filterMode === 'all') return true;
      if (filterMode === 'day') return tDate === startDate;
      if (filterMode === 'period') return tDate >= startDate && tDate <= endDate;
      return true;
    });
  }, [transactions, startDate, endDate, filterMode]);

  // Financial Calculations (Dynamic based on filter)
  const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalVAT = totalRevenue * 0.20; // TVA 20%
  const totalNet = totalRevenue - totalVAT;
  const averageBasket = filteredTransactions.length > 0 ? totalRevenue / filteredTransactions.length : 0;

  // Inventory Valuation (Static - always current state)
  const stockValueBuy = products.reduce((sum, p) => sum + (p.purchasePrice * p.stock), 0);
  const stockValueSell = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const potentialMargin = stockValueSell - stockValueBuy;

  // Top Products (Dynamic based on filter)
  const productSales = new Map<string, number>();
  filteredTransactions.forEach(t => {
      t.items.forEach(item => {
          const current = productSales.get(item.name) || 0;
          productSales.set(item.name, current + item.quantity);
      });
  });

  const bestSellers = Array.from(productSales.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

  const handlePrint = () => {
      window.print();
  };

  const getReportTitle = () => {
      if (filterMode === 'all') return "Rapport Global (Historique Complet)";
      if (filterMode === 'day') return `Rapport Journalier - ${new Date(startDate).toLocaleDateString()}`;
      return `Rapport de Période - Du ${new Date(startDate).toLocaleDateString()} au ${new Date(endDate).toLocaleDateString()}`;
  };

  return (
    <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
             <div>
                <h1 className="text-2xl font-bold text-slate-800">Rapports Financiers & Ventes</h1>
                <p className="text-sm text-slate-500">Analysez vos performances par période</p>
             </div>
             <button onClick={handlePrint} className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 shadow-sm transition-colors">
                <Download size={18} className="mr-2" /> Imprimer / PDF
             </button>
        </div>

        {/* Filter Controls (Hidden on Print) */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 no-print">
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mr-2">
                    <Filter size={18} />
                    <span>Filtrer par :</span>
                </div>
                
                <div className="flex bg-slate-100 rounded-lg p-1">
                    <button 
                        onClick={() => setFilterMode('day')}
                        className={`px-3 py-1.5 text-sm rounded-md transition-all ${filterMode === 'day' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Journée
                    </button>
                    <button 
                        onClick={() => setFilterMode('period')}
                        className={`px-3 py-1.5 text-sm rounded-md transition-all ${filterMode === 'period' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Période
                    </button>
                    <button 
                        onClick={() => setFilterMode('all')}
                        className={`px-3 py-1.5 text-sm rounded-md transition-all ${filterMode === 'all' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Tout
                    </button>
                </div>

                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    {filterMode === 'day' && (
                        <input 
                            type="date" 
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    )}
                    
                    {filterMode === 'period' && (
                        <div className="flex items-center gap-2">
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                            <span className="text-slate-400">à</span>
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    )}
                </div>
                
                <button 
                    onClick={() => { setStartDate(today); setEndDate(today); setFilterMode('day'); }}
                    className="ml-auto text-slate-400 hover:text-indigo-600 p-2"
                    title="Réinitialiser aujourd'hui"
                >
                    <RefreshCw size={18} />
                </button>
            </div>
        </div>

        {/* PRINT HEADER ONLY */}
        <div className="hidden print:block mb-8 text-center border-b-2 border-slate-800 pb-4">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">GESTPRO ENTERPRISE</h1>
            <h2 className="text-xl text-slate-600 uppercase tracking-wide">{getReportTitle()}</h2>
            <p className="text-sm text-slate-400 mt-2">Généré le {new Date().toLocaleString()}</p>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-sm font-medium text-slate-500 mb-2">Chiffre d'Affaires (Période)</h3>
                <p className="text-3xl font-bold text-indigo-600">{totalRevenue.toFixed(2)} €</p>
                <div className="mt-4 text-xs text-slate-400 flex flex-col gap-1">
                    <div className="flex justify-between">
                        <span>HT:</span>
                        <span className="font-medium text-slate-600">{totalNet.toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between">
                        <span>TVA (20%):</span>
                        <span className="font-medium text-slate-600">{totalVAT.toFixed(2)} €</span>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-sm font-medium text-slate-500 mb-2">Ventes & Panier Moyen</h3>
                <p className="text-3xl font-bold text-slate-800">{filteredTransactions.length}</p>
                <p className="text-xs text-slate-400 mt-1">transactions sur cette période</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs text-slate-500">Panier Moyen</span>
                    <span className="font-bold text-slate-700">{averageBasket.toFixed(2)} €</span>
                </div>
            </div>

            {/* Ces cartes concernent le stock global et ne changent pas selon la date, 
                on ajoute une classe pour potentiellement les masquer si on veut un rapport pur ventes, 
                mais ici on les garde pour info */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:bg-slate-50">
                <h3 className="text-sm font-medium text-slate-500 mb-2">Valeur Stock (Achat)</h3>
                <p className="text-2xl font-bold text-slate-800">{stockValueBuy.toFixed(2)} €</p>
                <p className="text-xs text-slate-400 mt-2">Investissement stock actuel</p>
            </div>

             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:bg-slate-50">
                <h3 className="text-sm font-medium text-slate-500 mb-2">Marge Latente Stock</h3>
                <p className="text-2xl font-bold text-emerald-600">+{potentialMargin.toFixed(2)} €</p>
                <p className="text-xs text-slate-400 mt-2">Profit futur estimé</p>
            </div>
        </div>

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden break-inside-avoid">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <div className="flex items-center">
                        <TrendingUp className="text-indigo-600 mr-2" size={20} />
                        <h3 className="font-bold text-slate-800">Top Ventes (Période)</h3>
                    </div>
                </div>
                <table className="w-full text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                        <tr>
                            <th className="px-6 py-3">Produit</th>
                            <th className="px-6 py-3 text-right">Qté Vendue</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {bestSellers.map(([name, qty], index) => (
                            <tr key={index}>
                                <td className="px-6 py-4 font-medium text-slate-700">{name}</td>
                                <td className="px-6 py-4 text-right text-slate-900 font-bold">{qty}</td>
                            </tr>
                        ))}
                         {bestSellers.length === 0 && (
                            <tr><td colSpan={2} className="p-6 text-center text-slate-400">Aucune vente sur cette période</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

             {/* Transactions Log */}
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden break-inside-avoid">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <div className="flex items-center">
                        <FileText className="text-orange-600 mr-2" size={20} />
                        <h3 className="font-bold text-slate-800">Détail Transactions</h3>
                    </div>
                    <span className="text-xs font-medium bg-white px-2 py-1 rounded border border-slate-200">
                        {filteredTransactions.length} tickets
                    </span>
                </div>
                <div className="overflow-y-auto max-h-[500px] print:max-h-none">
                    <table className="w-full text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                            <tr>
                                <th className="px-4 py-3">Heure</th>
                                <th className="px-4 py-3">ID Ticket</th>
                                <th className="px-4 py-3 text-right">Articles</th>
                                <th className="px-4 py-3 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTransactions.slice().reverse().map((t) => (
                                <tr key={t.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 text-xs text-slate-500">
                                        {new Date(t.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        <span className="hidden print:inline ml-1 text-[10px] text-slate-400">
                                            ({new Date(t.date).toLocaleDateString()})
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs font-mono text-slate-500">#{t.id.slice(-6)}</td>
                                    <td className="px-4 py-3 text-right text-xs text-slate-600">{t.items.length}</td>
                                    <td className="px-4 py-3 text-right font-medium text-slate-900">{t.total.toFixed(2)} €</td>
                                </tr>
                            ))}
                            {filteredTransactions.length === 0 && (
                                <tr><td colSpan={4} className="p-8 text-center text-slate-400">Aucune transaction trouvée</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};

export default ReportDashboard;
