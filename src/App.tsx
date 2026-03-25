/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { CategoryBar } from './components/CategoryBar';
import { AdCard } from './components/AdCard';
import { MapView } from './components/MapView';
import { AdDetail } from './components/AdDetail';
import { UserProfileView } from './components/UserProfileView';
import { AdForm } from './components/AdForm';
import { ReviewForm } from './components/ReviewForm';
import { RegistrationForm } from './components/RegistrationForm';
import { ChatView } from './components/ChatView';
import { AdminDashboard } from './components/AdminDashboard';
import { GoogleAdSense } from './components/GoogleAdSense';
import { SimulatedAd } from './components/SimulatedAd';
import { OnboardingView } from './components/OnboardingView';
import { LoginModal } from './components/LoginModal';
import { Ad, Category, UserProfile, Review, AppSettings, UserFeature } from './types';
import { MOCK_ADS, MOCK_USER, MOCK_PROFESSIONALS, MOCK_CLIENTS } from './services/mockData';
import { CATEGORIES, INITIAL_APP_SETTINGS } from './constants';
import { matchesSearch } from './services/searchService';
import { motion, AnimatePresence } from 'motion/react';
import { Search, PlusCircle, User, Star, Shield, MapPin, X, ArrowRight } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<UserProfile[]>([...MOCK_PROFESSIONALS, ...MOCK_CLIENTS]);
  const [ads, setAds] = useState<Ad[]>(MOCK_ADS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [viewingProfile, setViewingProfile] = useState<UserProfile | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeChat, setActiveChat] = useState<UserProfile | null>(null);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isAdminPasswordModalOpen, setIsAdminPasswordModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [appSettings, setAppSettings] = useState<AppSettings>(INITIAL_APP_SETTINGS);
  const [categories, setCategories] = useState<{ label: Category; icon: any }[]>(CATEGORIES);
  const [isReviewing, setIsReviewing] = useState<{ adTitle: string; sellerName: string; adId: string } | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_USER);

  const isFeatureBlocked = (feature: UserFeature) => {
    return currentUser.blockedFeatures?.includes(feature);
  };

  const isCategoryBlocked = (category: Category) => {
    return currentUser.blockedCategories?.includes(category);
  };

  useEffect(() => {
    const handleOpenChat = (e: any) => {
      const recipient = e.detail as UserProfile;
      if (isFeatureBlocked('chat')) {
        alert('Seu acesso ao chat está bloqueado.');
        return;
      }
      // Check for granular chat block (simulated check using recipient UID or a mock chat ID)
      // For demo, we'll check if the recipient's UID is in the blockedChatIds (simulated)
      if (currentUser.blockedChatIds?.includes(recipient.uid)) {
        alert('Esta conversa específica foi bloqueada pela administração.');
        return;
      }
      setActiveChat(recipient);
    };
    window.addEventListener('openChat', handleOpenChat);
    return () => window.removeEventListener('openChat', handleOpenChat);
  }, [MOCK_USER.blockedFeatures]);

  const handleSellerClick = (sellerId: string) => {
    const seller = MOCK_PROFESSIONALS.find(p => p.uid === sellerId) || MOCK_PROFESSIONALS[0];
    setViewingProfile(seller);
    setSelectedAd(null);
  };

  useEffect(() => {
    // Simulate live counter fluctuation
    const interval = setInterval(() => {
      setAppSettings(prev => ({
        ...prev,
        liveCounterValue: Math.max(50, prev.liveCounterValue + (Math.random() > 0.5 ? 1 : -1))
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Apply dynamic colors
    document.documentElement.style.setProperty('--primary-color', appSettings.primaryColor);
    document.documentElement.style.setProperty('--accent-color', appSettings.accentColor);
  }, [appSettings.primaryColor, appSettings.accentColor]);

  const handlePostAd = (newAdData: Partial<Ad>) => {
    if (isFeatureBlocked('ads')) {
      alert('Você está bloqueado de postar novos anúncios.');
      return;
    }
    if (newAdData.category && isCategoryBlocked(newAdData.category)) {
      alert(`Você está bloqueado de postar na categoria ${newAdData.category}.`);
      return;
    }
    const newAd: Ad = {
      id: `ad-${Date.now()}`,
      title: newAdData.title || 'Sem título',
      description: newAdData.description || '',
      price: newAdData.price || 0,
      category: newAdData.category || 'Outros',
      sellerId: currentUser.uid,
      sellerName: currentUser.displayName,
      location: newAdData.location || { lat: -23.5505, lng: -46.6333, address: 'São Paulo, SP' },
      status: 'active',
      createdAt: Date.now(),
      imageUrl: `https://images.unsplash.com/photo-1541888946425-d81bb19480c5?q=80&w=800&h=600&auto=format&fit=crop`,
    };
    setAds([newAd, ...ads]);
    setIsPosting(false);
  };

  const handleReviewSubmit = (rating: number, comment: string) => {
    if (!isReviewing) return;
    if (isFeatureBlocked('reviews')) {
      alert('Seu acesso a avaliações está temporariamente bloqueado.');
      return;
    }
    
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      adId: isReviewing.adId,
      reviewerId: 'current-user',
      reviewerName: 'Visitante',
      targetUserId: currentUser.uid,
      rating,
      comment,
      createdAt: Date.now(),
    };

    setReviews([newReview, ...reviews]);
    setIsReviewing(null);
    
    // Update mock user rating (simulated)
    currentUser.reviewCount += 1;
    currentUser.rating = (currentUser.rating * (currentUser.reviewCount - 1) + rating) / currentUser.reviewCount;
  };

  const handleRegistration = (data: any) => {
    console.log('Registered:', data);
    
    const newUser: UserProfile = {
      uid: `user-${Date.now()}`,
      username: data.displayName.toLowerCase().replace(/\s+/g, '_'),
      displayName: data.displayName,
      role: data.role,
      clientType: data.clientType,
      category: data.category,
      helperSpecialty: data.helperSpecialty,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.displayName)}&background=random`,
      createdAt: Date.now(),
      rating: 5.0,
      reviewCount: 0,
      plan: 'free',
      phone: '(11) 99999-9999',
      location: data.address || 'São Paulo, SP'
    };
    
    setUsers(prev => [...prev, newUser]);
    setIsRegistering(false);
    // Automatically view the new profile
    setViewingProfile(newUser);
  };

  const handleDeleteUser = (uid: string) => {
    setUsers(prev => prev.filter(u => u.uid !== uid));
    setAds(prev => prev.filter(ad => ad.sellerId !== uid));
    setReviews(prev => prev.filter(rev => rev.targetUserId !== uid && rev.reviewerId !== uid));
    if (viewingProfile?.uid === uid) setViewingProfile(null);
    if (activeChat?.uid === uid) setActiveChat(null);
    if (selectedAd?.sellerId === uid) setSelectedAd(null);
  };

  const filteredAds = useMemo(() => {
    const lQuery = locationQuery.toLowerCase().trim();
    
    return ads.filter(ad => {
      const seller = users.find(u => u.uid === ad.sellerId);
      if (seller?.blockedFeatures?.includes('ads')) return false;
      if (seller?.blockedAdIds?.includes(ad.id)) return false;
      if (seller?.blockedCategories?.includes(ad.category)) return false;

      const isSearchMatch = matchesSearch(searchQuery, ad);
      
      const matchesLocation = !lQuery || 
                            ad.location.address.toLowerCase().includes(lQuery);
                            
      const matchesCategory = !selectedCategory || ad.category === selectedCategory;
      
      return isSearchMatch && matchesLocation && matchesCategory;
    });
  }, [ads, searchQuery, locationQuery, selectedCategory, users]);

  const handleOnAdminClick = () => {
    setIsAdminPasswordModalOpen(true);
    setAdminPasswordInput('');
    setAdminPasswordError('');
  };

  const handleAdminPasswordSubmit = () => {
    if (adminPasswordInput === appSettings.adminPassword) {
      setIsAdminDashboardOpen(true);
      setIsAdminPasswordModalOpen(false);
    } else {
      setAdminPasswordError('Senha incorreta!');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <AnimatePresence>
        {!isLoggedIn && (
          <LoginModal 
            users={users} 
            onLogin={(user) => {
              setCurrentUser(user);
              setIsLoggedIn(true);
            }} 
            adminPassword={appSettings.adminPassword}
          />
        )}
      </AnimatePresence>

      <Navbar
        appName={appSettings.appName}
        viewMode={viewMode}
        onSearch={setSearchQuery}
        liveCounter={appSettings.showLiveCounter ? appSettings.liveCounterValue : undefined}
        onViewToggle={() => setViewMode(v => v === 'list' ? 'map' : 'list')}
        onProfileClick={() => {
          if (isFeatureBlocked('profile')) {
            alert('Seu acesso ao perfil está temporariamente bloqueado.');
            return;
          }
          setViewingProfile(currentUser);
        }}
        onPostClick={() => {
          if (isFeatureBlocked('ads')) {
            alert('Você está bloqueado de postar novos anúncios.');
            return;
          }
          setIsPosting(true);
        }}
        onAdminClick={handleOnAdminClick}
        onOnboardingClick={() => setShowOnboarding(true)}
      />

      {appSettings.globalAlert && (
        <div 
          className="text-white py-2 px-4 text-center text-sm font-bold animate-pulse"
          style={{ backgroundColor: 'var(--primary-color)' }}
        >
          {appSettings.globalAlert}
        </div>
      )}
      
      {/* Registration & Ad Banner */}
      <div className="bg-zinc-900 text-white overflow-hidden relative border-b border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between px-4 py-1.5 gap-4">
          <div className="flex items-center gap-4 flex-1 w-full overflow-hidden">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter text-purple-400 shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
              </span>
              Publicidade
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="animate-marquee whitespace-nowrap flex items-center gap-8">
                <SimulatedAd brand="casa-do-construtor" />
                <SimulatedAd brand="campeao-da-construcao" />
                <SimulatedAd brand="castelo-forte" />
                <SimulatedAd brand="casa-do-construtor" />
                <SimulatedAd brand="campeao-da-construcao" />
                <SimulatedAd brand="castelo-forte" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold shrink-0">
            <div className="h-4 w-[1px] bg-white/10 hidden md:block" />
            <span className="opacity-60">Novo por aqui?</span>
            <button 
              onClick={() => setIsRegistering(true)} 
              className="bg-purple-600/20 text-purple-400 px-3 py-1 rounded-full hover:bg-purple-600/30 transition-all border border-purple-500/30"
            >
              Cadastre-se com CPF/CNPJ
            </button>
          </div>
        </div>
      </div>

      {/* Professional Call to Action Banner */}
      <div className="bg-white border-b border-zinc-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-1.5 flex flex-row items-center gap-2 sm:gap-4">
          {/* Banner Verificado (Metade do comprimento) */}
          <div className="w-1/2 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-1.5 sm:p-2 border border-purple-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-1 sm:p-2 opacity-5 group-hover:scale-110 transition-transform duration-700">
              <Star className="w-4 h-4 sm:w-8 sm:h-8 text-purple-600 fill-purple-600" />
            </div>
            
            <div className="relative flex items-center justify-start gap-1.5 sm:gap-3">
              <div className="flex items-center gap-1 sm:gap-3">
                <div className="inline-flex items-center gap-1.5 bg-purple-600 text-white px-3 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest shrink-0 shadow-sm">
                  <Shield className="w-2.5 h-2.5" /> Verificado
                </div>
                <h2 className="text-[9px] sm:text-xs font-black text-zinc-900 tracking-tight leading-tight whitespace-nowrap">
                  Seja qualificada
                  <span className="hidden sm:inline-flex items-center gap-0.5 ml-1.5">
                    {[...Array(3)].map((_, i) => (
                      <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    ))}
                  </span>
                </h2>
              </div>

              <button 
                onClick={() => setIsRegistering(true)}
                className="bg-zinc-900 text-white px-2 sm:px-4 py-1 sm:py-1.5 rounded-md font-black text-[7px] sm:text-[9px] hover:bg-zinc-800 transition-all shadow-sm active:scale-95 shrink-0"
              >
                Validar
              </button>
            </div>
          </div>

          {/* Como Funciona (Destaque colorido e piscando) */}
          <div className="w-1/2 flex items-center justify-center">
            <button
              onClick={() => setShowOnboarding(true)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-zinc-50 border border-zinc-100 hover:bg-zinc-100 transition-all active:scale-95 group shadow-sm w-full justify-center"
            >
              <span className="text-[8px] sm:text-xs font-black uppercase tracking-tighter sm:tracking-widest bg-gradient-to-r from-blue-600 via-purple-600 via-pink-500 via-red-500 via-yellow-500 via-green-500 to-blue-600 bg-clip-text text-transparent animate-rainbow bg-[length:200%_auto] animate-blink">
                Como Funciona
              </span>
              <ArrowRight className="w-2 h-2 sm:w-3 sm:h-3 text-purple-600" />
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto pb-20">
        <AnimatePresence mode="wait">
          {showOnboarding ? (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="pt-8 px-4">
                <button 
                  onClick={() => setShowOnboarding(false)}
                  className="mb-6 text-purple-600 font-bold flex items-center gap-2 hover:underline"
                >
                  ← Voltar para o Marketplace
                </button>
                <OnboardingView 
                  appName={appSettings.appName} 
                  onStart={() => setShowOnboarding(false)} 
                  steps={appSettings.onboardingSteps}
                />
              </div>
            </motion.div>
          ) : viewingProfile ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-8"
            >
              <button 
                onClick={() => setViewingProfile(null)}
                className="mb-6 ml-4 text-emerald-600 font-bold flex items-center gap-2 hover:underline"
              >
                ← Voltar para busca
              </button>
              <UserProfileView
                user={viewingProfile}
                currentUser={currentUser}
                ads={ads}
                reviews={reviews.filter(r => r.targetUserId === viewingProfile.uid)}
                onAdClick={setSelectedAd}
                onMessageClick={setActiveChat}
                onUpdateAdStatus={(adId, status) => {
                  setAds(prev => prev.map(ad => ad.id === adId ? { ...ad, status } : ad));
                }}
                onUpdateProfile={(updates) => {
                  setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, ...updates } : u));
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CategoryBar
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />

              {/* Location Search Bar */}
              <div className="bg-white border-b border-zinc-100 p-4">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4">
                  <div className="relative flex-1 max-w-lg group">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5 group-focus-within:text-purple-500 transition-colors" />
                    <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="Em qual cidade ou bairro?"
                      className="w-full pl-10 pr-4 py-3 bg-zinc-50 border-2 border-transparent rounded-2xl focus:border-purple-500 focus:bg-white transition-all outline-none text-zinc-800 font-medium"
                    />
                    {locationQuery && (
                      <button 
                        onClick={() => setLocationQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-zinc-200 rounded-lg transition-colors text-zinc-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  {(searchQuery || locationQuery || selectedCategory) && (
                    <button 
                      onClick={() => {
                        setSearchQuery('');
                        setLocationQuery('');
                        setSelectedCategory(null);
                      }}
                      className="text-zinc-500 hover:text-purple-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-purple-50 transition-all"
                    >
                      <X className="w-4 h-4" />
                      Limpar Filtros
                    </button>
                  )}
                </div>
              </div>

              {/* Live Stats Section */}
              <div className="max-w-7xl mx-auto px-4 pt-2">
                <div className="bg-zinc-900 rounded-full py-1.5 px-6 relative overflow-hidden shadow-md border border-white/5">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/10 blur-[40px] rounded-full -mr-12 -mt-12" />
                  
                  <div className="relative flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[10px] font-black text-white tracking-tight uppercase">
                        Comunidade <span className="text-purple-400">Ativa</span>
                      </h2>
                    </div>

                    <div className="flex gap-4 sm:gap-6">
                      <div className="flex items-center gap-2">
                        <div className="text-xs font-black text-white tabular-nums">
                          {appSettings.liveCounterValue}
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[6px] font-black text-emerald-400 uppercase tracking-widest">Online</span>
                        </div>
                      </div>
                      
                      <div className="w-[1px] h-3 bg-white/10 self-center" />

                      <div className="flex items-center gap-2">
                        <div className="text-xs font-black text-white tabular-nums">
                          {ads.length}+
                        </div>
                        <div className="text-[6px] font-black text-zinc-500 uppercase tracking-widest">Anúncios</div>
                      </div>

                      <div className="w-[1px] h-3 bg-white/10 self-center" />

                      <div className="flex items-center gap-2">
                        <div className="text-xs font-black text-white tabular-nums">
                          {users.length}+
                        </div>
                        <div className="text-[6px] font-black text-zinc-500 uppercase tracking-widest">Projetos</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                {viewMode === 'list' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredAds.map(ad => (
                      <AdCard key={ad.id} ad={ad} onClick={setSelectedAd} />
                    ))}
                    {filteredAds.length === 0 && (
                      <div className="col-span-full py-20 text-center">
                        <p className="text-zinc-400 font-medium">Nenhum anúncio encontrado para sua busca.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <MapView ads={filteredAds} onAdClick={setSelectedAd} />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {selectedAd && (
          <AdDetail
            ad={selectedAd}
            onClose={() => setSelectedAd(null)}
            onSellerClick={handleSellerClick}
          />
        )}
        {isPosting && (
          <AdForm
            categories={categories}
            onClose={() => setIsPosting(false)}
            onSubmit={handlePostAd}
            isPhotosBlocked={isFeatureBlocked('photos')}
          />
        )}
        {isReviewing && (
          <ReviewForm
            adTitle={isReviewing.adTitle}
            sellerName={isReviewing.sellerName}
            onClose={() => setIsReviewing(null)}
            onSubmit={handleReviewSubmit}
          />
        )}
        {isRegistering && (
          <RegistrationForm
            onClose={() => setIsRegistering(false)}
            onSubmit={handleRegistration}
          />
        )}
        {activeChat && (
          <ChatView
            recipient={activeChat}
            onClose={() => setActiveChat(null)}
          />
        )}
        {isAdminPasswordModalOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center bg-zinc-900/90 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden border border-zinc-100"
            >
              <div className="p-8 space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-zinc-900 rounded-2xl mx-auto flex items-center justify-center text-white shadow-xl">
                    <Shield className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-black text-zinc-900 tracking-tight uppercase">Acesso Restrito</h2>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Digite a senha de administrador</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <input
                      type="password"
                      value={adminPasswordInput}
                      onChange={(e) => {
                        setAdminPasswordInput(e.target.value);
                        setAdminPasswordError('');
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleAdminPasswordSubmit()}
                      placeholder="Senha Admin"
                      autoFocus
                      className="w-full px-4 py-4 bg-zinc-50 border-2 border-transparent focus:border-zinc-900 focus:bg-white rounded-2xl outline-none transition-all font-bold text-zinc-900 text-center"
                    />
                    {adminPasswordError && (
                      <p className="text-red-500 text-[10px] font-black uppercase text-center animate-bounce">
                        {adminPasswordError}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsAdminPasswordModalOpen(false)}
                      className="flex-1 bg-zinc-100 text-zinc-500 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-200 transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleAdminPasswordSubmit}
                      className="flex-[2] bg-zinc-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl flex items-center justify-center gap-2"
                    >
                      Entrar
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {isAdminDashboardOpen && (
          <AdminDashboard
            settings={appSettings}
            onUpdateSettings={setAppSettings}
            categories={categories}
            onUpdateCategories={setCategories}
            users={users}
            onUpdateUsers={setUsers}
            onDeleteUser={handleDeleteUser}
            ads={ads}
            reviews={reviews}
            onClose={() => setIsAdminDashboardOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating Action Button for Reviews (Demo purposes) */}
      {selectedAd && !isReviewing && (
        <button
          onClick={() => setIsReviewing({ adTitle: selectedAd.title, sellerName: selectedAd.sellerName, adId: selectedAd.id })}
          className="fixed bottom-24 right-6 z-[110] bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-full font-black shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
        >
          <Star className="w-5 h-5 fill-white" />
          Avaliar Vendedor
        </button>
      )}

      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 p-3 flex justify-around items-center sm:hidden z-40">
        <button onClick={() => { setViewingProfile(null); setSelectedCategory(null); }} className="p-2 text-purple-600"><Search className="w-6 h-6" /></button>
        <button onClick={handleOnAdminClick} className="p-2 text-zinc-400"><Shield className="w-6 h-6" /></button>
        <button onClick={() => setIsPosting(true)} className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full shadow-lg -mt-8 border-4 border-white"><PlusCircle className="w-6 h-6" /></button>
        <button onClick={() => setViewingProfile(currentUser)} className="p-2 text-zinc-400"><User className="w-6 h-6" /></button>
      </div>
    </div>
  );
}


