
import React, { useState } from 'react';
import { User, UserRole } from '../../types';
import { Plus, Edit2, Trash2, Save, X, Shield, ShoppingBag, Truck, User as UserIcon } from 'lucide-react';

interface UserManagerProps {
  users: User[];
  onAddUser: (user: User) => Promise<boolean>;
  onUpdateUser: (user: User) => Promise<boolean>;
  onDeleteUser: (id: string) => Promise<boolean>;
}

const UserManager: React.FC<UserManagerProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({
    name: '', role: UserRole.CAISSE, avatar: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ ...user });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setFormData({ 
        name: '', 
        role: UserRole.CAISSE, 
        avatar: `https://ui-avatars.com/api/?name=New+User&background=random` 
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name) {
        alert("Le nom est obligatoire");
        return;
    }

    setIsSaving(true);

    try {
        const userToSave = {
            id: editingUser ? editingUser.id : `u-${Date.now()}`,
            name: formData.name,
            role: formData.role || UserRole.CAISSE,
            avatar: formData.avatar || `https://ui-avatars.com/api/?name=${formData.name}&background=random`
        } as User;

        let success = false;
        if (editingUser) {
            success = await onUpdateUser(userToSave);
        } else {
            success = await onAddUser(userToSave);
        }

        if (success) {
            setIsModalOpen(false);
        }
    } catch (e) {
        console.error(e);
        alert("Erreur lors de l'enregistrement");
    } finally {
        setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
      if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
          await onDeleteUser(id);
      }
  };

  const getRoleIcon = (role: UserRole) => {
      switch (role) {
          case UserRole.ADMIN: return <Shield size={16} className="text-indigo-600" />;
          case UserRole.CAISSE: return <ShoppingBag size={16} className="text-emerald-600" />;
          case UserRole.GESTOCK: return <Truck size={16} className="text-orange-600" />;
          default: return <UserIcon size={16} />;
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
            <UserIcon className="mr-3 text-indigo-600" />
            Gestion des Utilisateurs
        </h1>
        <button 
          onClick={handleAdd}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={18} className="mr-2" /> Nouvel Utilisateur
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => (
            <div key={user.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                    <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full border border-slate-200" />
                    <div>
                        <h3 className="font-bold text-slate-800">{user.name}</h3>
                        <div className="flex items-center gap-1 text-xs font-medium text-slate-500 uppercase tracking-wide bg-slate-100 px-2 py-0.5 rounded w-fit mt-1">
                            {getRoleIcon(user.role)}
                            {user.role}
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full">
                        <Edit2 size={16} />
                    </button>
                    {users.length > 1 && (
                        <button onClick={() => handleDelete(user.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full">
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">
                {editingUser ? 'Modifier Utilisateur' : 'Créer Utilisateur'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom Complet</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rôle</label>
                <select 
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                    <option value={UserRole.ADMIN}>Administrateur</option>
                    <option value={UserRole.CAISSE}>Caisse</option>
                    <option value={UserRole.GESTOCK}>Gestock (Logistique)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">URL Avatar (Optionnel)</label>
                <input 
                  type="text" 
                  value={formData.avatar}
                  onChange={e => setFormData({...formData, avatar: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-xs"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                    onClick={() => setIsModalOpen(false)} 
                    className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-md"
                    disabled={isSaving}
                >
                    Annuler
                </button>
                <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center disabled:opacity-50"
                >
                    {isSaving ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                        <Save size={18} className="mr-2" /> 
                    )}
                    Enregistrer
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManager;
