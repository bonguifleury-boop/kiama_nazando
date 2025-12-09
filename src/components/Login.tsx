
import React from 'react';
import { User, UserRole } from '../types';
import { Shield, ShoppingBag, Truck, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  const getRoleConfig = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: 
        return { 
          icon: <Shield className="w-8 h-8 text-indigo-600" />,
          colorClass: "border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50",
          label: "Administrateur",
          description: "Supervision globale, finances et paramètres."
        };
      case UserRole.CAISSE: 
        return { 
          icon: <ShoppingBag className="w-8 h-8 text-emerald-600" />,
          colorClass: "border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50",
          label: "Caisse",
          description: "Encaissements, ventes et relation client."
        };
      case UserRole.GESTOCK: 
        return { 
          icon: <Truck className="w-8 h-8 text-orange-600" />,
          colorClass: "border-orange-200 hover:border-orange-500 hover:bg-orange-50",
          label: "Gestock",
          description: "Gestion des stocks, inventaires et fournisseurs."
        };
      default:
        return {
          icon: <Shield className="w-8 h-8 text-slate-600" />,
          colorClass: "border-slate-200 hover:border-slate-500",
          label: role,
          description: "Accès utilisateur standard."
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">GestPro Enterprise</h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Plateforme de gestion intégrée. Veuillez sélectionner votre poste de travail pour accéder à votre tableau de bord dédié.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {users.map((user) => {
            const config = getRoleConfig(user.role);
            return (
              <button
                key={user.id}
                onClick={() => onLogin(user)}
                className={`relative group bg-white p-8 rounded-2xl shadow-sm border-2 transition-all duration-300 transform hover:-translate-y-1 text-left flex flex-col h-full ${config.colorClass}`}
              >
                <div className="flex items-start justify-between w-full mb-6">
                  <div className="p-4 rounded-xl bg-slate-50 group-hover:bg-white transition-colors shadow-sm">
                    {config.icon}
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
                    <ArrowRight size={24} />
                  </div>
                </div>
                
                <div className="mb-4">
                   <h3 className="text-2xl font-bold text-slate-800 mb-1">{config.label}</h3>
                   <span className="inline-block px-2 py-1 rounded bg-slate-100 text-slate-500 text-xs font-bold tracking-wider uppercase">
                      {user.name}
                   </span>
                </div>
                
                <p className="text-slate-500 text-sm mt-auto leading-relaxed">
                  {config.description}
                </p>
              </button>
            );
          })}
        </div>
        
        <div className="mt-12 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} GestPro Enterprise. Tous droits réservés.
        </div>
      </div>
    </div>
  );
};

export default Login;
