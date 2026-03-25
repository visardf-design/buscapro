import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginModalProps {
  users: UserProfile[];
  onLogin: (user: UserProfile) => void;
  adminPassword?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({ users, onLogin, adminPassword }) => {
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);

  const handleLogin = () => {
    if (isAdminMode) {
      if (password === adminPassword) {
        // Find an admin user or just use the first one for demo
        const adminUser = users.find(u => u.uid === 'pro1') || users[0];
        onLogin(adminUser);
      } else {
        setError('Senha administrativa incorreta');
      }
      return;
    }

    if (!selectedUser) {
      setError('Selecione um usuário');
      return;
    }

    if (password === selectedUser.password) {
      onLogin(selectedUser);
    } else {
      setError('Senha incorreta');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-900/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-zinc-100"
      >
        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-purple-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-xl shadow-purple-200">
              {isAdminMode ? <ShieldCheck className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
            </div>
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight uppercase">
              {isAdminMode ? 'Acesso Administrativo' : 'Entrar no Busca Pro'}
            </h2>
            <p className="text-zinc-500 text-sm font-medium">
              {isAdminMode ? 'Digite a senha mestre para continuar' : 'Escolha seu perfil e digite sua senha'}
            </p>
          </div>

          <div className="space-y-4">
            {!isAdminMode && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Usuário</label>
                <div className="grid grid-cols-2 gap-2">
                  {users.slice(0, 4).map(user => (
                    <button
                      key={user.uid}
                      onClick={() => {
                        setSelectedUser(user);
                        setError('');
                      }}
                      className={`flex items-center gap-2 p-3 rounded-2xl border-2 transition-all text-left ${
                        selectedUser?.uid === user.uid 
                          ? 'border-purple-600 bg-purple-50' 
                          : 'border-zinc-100 hover:border-zinc-200'
                      }`}
                    >
                      <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-black text-zinc-900 truncate">{user.displayName}</p>
                        <p className="text-[8px] font-bold text-zinc-400 uppercase">{user.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Senha</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-purple-600 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  placeholder={isAdminMode ? "Senha Admin" : "Sua senha"}
                  className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-2 border-transparent focus:border-purple-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-zinc-900"
                />
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-[10px] font-black uppercase text-center"
              >
                {error}
              </motion.p>
            )}

            <button
              onClick={handleLogin}
              className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-200 flex items-center justify-center gap-2 group"
            >
              Confirmar Acesso
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex justify-center">
            <button 
              onClick={() => {
                setIsAdminMode(!isAdminMode);
                setSelectedUser(null);
                setPassword('');
                setError('');
              }}
              className="text-[10px] font-black text-purple-600 uppercase tracking-widest hover:underline"
            >
              {isAdminMode ? 'Voltar para Login de Usuário' : 'Acessar como Administrador'}
            </button>
          </div>
        </div>

        <div className="bg-zinc-50 p-4 text-center">
          <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
            Dica: Senha admin é <span className="text-zinc-900">12345678</span> | Usuários são <span className="text-zinc-900">12345</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
