import React, { useState, useEffect } from 'react';
import { Product, Supplier } from '../../types';
import { Search, Plus, Edit2, Trash2, Save, X, Bot } from 'lucide-react';

// Fonction pour obtenir le nom du fournisseur
const getSupplierName = (supplierId: string | undefined, suppliers: Supplier[]) => {
  if (!supplierId) return "Inconnu";
  const supplier = suppliers.find(s => s.id === supplierId);
  return supplier ? supplier.name : "Inconnu";
};

interface InventoryManagerProps {
  products: Product[];
  suppliers: Supplier[];
  onUpdateProduct: (product: Product) => Promise<boolean>;
  onAddProduct: (product: Product) => Promise<boolean>;
  onDeleteProduct: (id: string) => Promise<void>;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ products, suppliers, onUpdateProduct, onAddProduct, onDeleteProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', category: 'General', price: 0, purchasePrice: 0, stock: 0, sku: '', description: '', supplierId: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData({ 
        name: '', 
        category: 'General', 
        price: 0, 
        purchasePrice: 0, 
        stock: 0, 
        sku: '', 
        description: '', 
        imageUrl: `https://picsum.photos/seed/${Date.now()}/300/300`,
        supplierId: '' 
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.sku) {
        alert("Le nom et le SKU sont obligatoires.");
        return;
    }

    setIsSaving(true);

    const productToSave: Product = {
        id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
        name: formData.name,
        category: formData.category || 'General',
        price: Number(formData.price) || 0,
        purchasePrice: Number(formData.purchasePrice) || 0,
        stock: Number(formData.stock) || 0,
        sku: formData.sku,
        description: formData.description || '',
        imageUrl: formData.imageUrl || 'https://picsum.photos/300/300',
        supplierId: formData.supplierId || undefined
    };

    try {
        const success = editingProduct 
          ? await onUpdateProduct(productToSave) 
          : await onAddProduct(productToSave);

        if (success) setIsModalOpen(false);
    } catch (error) {
        console.error("Save error:", error);
        alert("Erreur lors de l'enregistrement.");
    } finally {
        setIsSaving(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.name || !formData.category) return;
    setIsGenerating(true);

    const desc = `Produit ${formData.name} - catégorie ${formData.category}. Idéal pour votre boutique, avec un bon rapport qualité/prix.`;

    setTimeout(() => {
      setFormData(prev => ({ ...prev, description: desc }));
      setIsGenerating(false);
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Gestion des Stocks (Gestock)</h1>
        <button onClick={handleAdd} className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus size={18} className="mr-2" /> Nouveau Produit
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Rechercher par nom ou SKU..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-semibold text-sm">
              <tr>
                <th className="p-4 border-b border-slate-200">Produit</th>
                <th className="p-4 border-b border-slate-200">SKU</th>
                <th className="p-4 border-b border-slate-200">Fournisseur</th>
                <th className="p-4 border-b border-slate-200 text-right">Achat</th>
                <th className="p-4 border-b border-slate-200 text-right">Vente</th>
                <th className="p-4 border-b border-slate-200 text-right">Marge</th>
                <th className="p-4 border-b border-slate-200 text-center">Stock</th>
                <th className="p-4 border-b border-slate-200 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const margin = product.price - product.purchasePrice;
                const marginPercent = product.price > 0 ? (margin / product.price) * 100 : 0;
                return (
                  <tr key={product.id} className="hover:bg-slate-50 group">
                    <td className="p-4 flex items-center gap-3">
                      <img src={product.imageUrl} alt="" className="w-10 h-10 rounded-md object-cover bg-slate-100" />
                      <div>
                        <span className="font-medium text-slate-900 block">{product.name}</span>
                        <span className="text-xs text-slate-500">{product.category}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500">{product.sku}</td>
                    <td className="p-4 text-slate-500 text-xs">{getSupplierName(product.supplierId, suppliers)}</td>
                    <td className="p-4 text-right font-medium text-slate-600">{product.purchasePrice.toFixed(2)} €</td>
                    <td className="p-4 text-right font-medium text-slate-900">{product.price.toFixed(2)} €</td>
                    <td className="p-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`text-xs font-bold ${margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {margin >= 0 ? '+' : ''}{margin.toFixed(2)} €
                        </span>
                        <span className="text-[10px] text-slate-400">({marginPercent.toFixed(0)}%)</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        product.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(product)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => onDeleteProduct(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Aucun produit trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal & Form */}
      {/* ... le reste du JSX reste identique ... */}
    </div>
  );
};

export default InventoryManager;
