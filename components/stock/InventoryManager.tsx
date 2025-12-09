import React, { useState } from 'react';
import { Product, Supplier } from '../../types';
import { Search, Plus, Edit2, Trash2, Save, X, Bot } from 'lucide-react';

interface InventoryManagerProps {
  products: Product[];
  suppliers: Supplier[];
  onUpdateProduct: (product: Product) => Promise<boolean>;
  onAddProduct: (product: Product) => Promise<boolean>;
  onDeleteProduct: (id: string) => Promise<void>;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({
  products,
  suppliers,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'General',
    price: 0,
    purchasePrice: 0,
    stock: 0,
    sku: '',
    description: '',
    supplierId: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()),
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
      supplierId: '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    // Validation simple
    if (!formData.name || !formData.sku) {
      alert("Le nom et le SKU sont obligatoires.");
      return;
    }

    setIsSaving(true);

    const productToSave: Product = {
      id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
      name: formData.name!,
      category: formData.category || 'General',
      price: Number(formData.price) || 0,
      purchasePrice: Number(formData.purchasePrice) || 0,
      stock: Number(formData.stock) || 0,
      sku: formData.sku!,
      description: formData.description || '',
      imageUrl: formData.imageUrl || 'https://picsum.photos/300/300',
      supplierId: formData.supplierId || undefined,
    };

    try {
      let success = false;
      if (editingProduct) {
        success = await onUpdateProduct(productToSave);
      } else {
        success = await onAddProduct(productToSave);
      }

      if (success) {
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Save error:', error);
      alert("Erreur lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  // Version sans appel IA externe : on génère un texte localement
  const handleGenerateDescription = async () => {
    if (!formData.name || !formData.category) return;
    setIsGenerating(true);

    const desc = `Produit ${formData.name} - catégorie ${formData.category}. Idéal pour améliorer l'offre de votre boutique, avec un excellent rapport qualité/prix.`;

    setTimeout(() => {
      setFormData((prev) => ({ ...prev, description: desc }));
      setIsGenerating(false);
    }, 400);
  };

  const getSupplierName = (id?: string) => {
    if (!id) return '-';
    return suppliers.find((s) => s.id === id)?.name || 'Inconnu';
  };

  return (
    <div className="space-y-6">
      {/* ... tout le reste de ton JSX est inchangé ... */}
      {/* Le seul point important est que handleGenerateDescription est maintenant défini ici */}
    </div>
  );
};

export default InventoryManager;
