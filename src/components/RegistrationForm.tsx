import React, { useState } from 'react';
import { UserRole, ClientType, Category, HelperSpecialty } from '../types';
import { X, Search, Check, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES } from '../constants';

interface RegistrationFormProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onClose, onSubmit }) => {
  const [role, setRole] = useState<UserRole>('client');
  const [clientType, setClientType] = useState<ClientType>('final_client');
  const [selectedCategory, setSelectedCategory] = useState<Category | ''>('');
  const [helperSpecialty, setHelperSpecialty] = useState<HelperSpecialty | ''>('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [fetchedData, setFetchedData] = useState<any>(null);

  const handleDocumentLookup = () => {
    if (documentNumber.length < 11) return;
    
    setIsSearching(true);
    // Mocking API lookup
    setTimeout(() => {
      const isCnpj = documentNumber.length > 11;
      setFetchedData({
        displayName: isCnpj ? 'CONSTRUTORA EXEMPLO LTDA' : 'ROBERTO ALMEIDA SANTOS',
        email: isCnpj ? 'contato@construtoraexemplo.com' : 'roberto.almeida@email.com',
        address: 'Rua das Obras, 123 - São Paulo, SP'
      });
      setIsSearching(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <h2 className="text-xl font-black">Cadastro Busca &gt; Pro</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto space-y-6">
          {/* Role Selection */}
          <div className="space-y-3">
            <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Tipo de Perfil</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setRole('client')}
                className={`p-4 rounded-2xl border-2 transition-all font-bold ${role === 'client' ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-zinc-100 text-zinc-500'}`}
              >
                Sou Cliente
              </button>
              <button 
                onClick={() => setRole('professional')}
                className={`p-4 rounded-2xl border-2 transition-all font-bold ${role === 'professional' ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-zinc-100 text-zinc-500'}`}
              >
                Sou Profissional
              </button>
            </div>
          </div>

          {role === 'client' && (
            <div className="space-y-3">
              <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Você é:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'final_client', label: 'Cliente Final' },
                  { id: 'architect', label: 'Arquiteto' },
                  { id: 'engineer', label: 'Engenheiro' },
                  { id: 'real_estate', label: 'Imobiliária' }
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setClientType(type.id as ClientType)}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all ${clientType === type.id ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-500'}`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {role === 'professional' && (
            <div className="space-y-3">
              <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Sua Categoria Principal:</label>
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as Category)}
                className="w-full p-4 bg-zinc-50 rounded-2xl border-none focus:ring-2 focus:ring-purple-500 outline-none font-bold text-sm"
              >
                <option value="">Selecione uma categoria</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.label} value={cat.label}>{cat.label}</option>
                ))}
              </select>
            </div>
          )}

          {role === 'professional' && selectedCategory === 'Ajudante' && (
            <div className="space-y-3">
              <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Especificação de Ajudante:</label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  'ajudante de eletricista',
                  'ajudante de pedreiro',
                  'ajudante de gesseiro',
                  'ajudante de serralheiro',
                  'ajudante de Bombeiro Hidraulico',
                  'ajudante carpinteiro',
                  'ajudante de pintor',
                  'ajudante de marceneiro',
                  'ajudante de pos obra'
                ].map((spec) => (
                  <button
                    key={spec}
                    onClick={() => setHelperSpecialty(spec as HelperSpecialty)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-left ${helperSpecialty === spec ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-zinc-50 text-zinc-500 border-zinc-100'}`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Document Lookup */}
          <div className="space-y-3">
            <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">CPF ou CNPJ</label>
            <div className="relative">
              <input 
                type="text" 
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="Apenas números"
                className="w-full p-4 bg-zinc-50 rounded-2xl border-none focus:ring-2 focus:ring-purple-500 outline-none font-bold"
              />
              <button 
                onClick={handleDocumentLookup}
                disabled={documentNumber.length < 11 || isSearching}
                className="absolute right-2 top-2 bottom-2 bg-purple-600 text-white px-4 rounded-xl font-bold text-xs hover:bg-purple-700 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Buscar
              </button>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium italic">* Buscamos seus dados automaticamente na rede.</p>
          </div>

          {fetchedData && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-2"
            >
              <div className="flex items-center gap-2 text-emerald-700 font-black text-sm">
                <Check className="w-4 h-4" /> Dados Encontrados!
              </div>
              <div className="text-xs text-emerald-600 space-y-1">
                <p><strong>Nome/Razão:</strong> {fetchedData.displayName}</p>
                <p><strong>E-mail:</strong> {fetchedData.email}</p>
                <p><strong>Endereço:</strong> {fetchedData.address}</p>
              </div>
            </motion.div>
          )}

          <button 
            onClick={() => onSubmit({ 
              role, 
              clientType: role === 'client' ? clientType : undefined, 
              category: role === 'professional' ? selectedCategory : undefined,
              helperSpecialty: (role === 'professional' && selectedCategory === 'Ajudante') ? helperSpecialty : undefined,
              documentNumber, 
              ...fetchedData 
            })}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-purple-100 hover:opacity-90 transition-all"
          >
            Finalizar Cadastro
          </button>
        </div>
      </motion.div>
    </div>
  );
};
