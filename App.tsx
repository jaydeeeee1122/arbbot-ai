import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { useMarket } from './context/MarketContext';
import { Dashboard } from './components/Dashboard';
import { Scanner } from './components/Scanner';
import { Monitor } from './components/Monitor';
import { Listings } from './components/Listings';
import { Shipping } from './components/Shipping';
import { Settings } from './components/Settings';
import { SubscriptionPage } from './components/SubscriptionPage';
import { ListingGeneratorModal } from './components/ListingGeneratorModal';
import { AuthModal } from './components/AuthModal';
import { Opportunity } from './types';
import { useAutomation } from './hooks/useAutomation';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { selectedRegion, setSelectedRegion } = useMarket();
  const { isAuthModalOpen, closeAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // UI State for Modal
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [currentDraftItem, setCurrentDraftItem] = useState<Opportunity | null>(null);

  // Activate Automation Loop
  useAutomation();

  // Handlers passed to components
  const handleInitiateList = (item: Opportunity) => {
    setCurrentDraftItem(item);
    setListingModalOpen(true);
  };

  const handleCloseModal = () => {
    setListingModalOpen(false);
    setCurrentDraftItem(null);
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      selectedRegion={selectedRegion}
      onRegionChange={setSelectedRegion}
    >
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'monitor' && <Monitor />}

      {activeTab === 'scanner' && (
        <Scanner onSell={handleInitiateList} />
      )}

      {activeTab === 'listings' && <Listings />}
      {activeTab === 'shipping' && <Shipping />}
      {activeTab === 'settings' && <Settings />}
      {activeTab === 'subscription' && <SubscriptionPage />}

      {listingModalOpen && (
        <ListingGeneratorModal
          item={currentDraftItem}
          isOpen={listingModalOpen}
          onClose={handleCloseModal}
        />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />
    </Layout>
  );
}