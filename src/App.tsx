import { useState, useEffect } from 'react';
import { UploadFoundItem } from './components/UploadFoundItem';
import { ReportLostItem } from './components/ReportLostItem';
import { MyMatches } from './components/MyMatches';
import { ZnalezioneHero } from './components/ZnalezioneHero';
import { ZnajdekLogo } from './components/ZnajdekLogo';
import { OfficialWizard } from './components/OfficialWizard';
import { Search } from 'lucide-react';

type View = 'home' | 'upload' | 'report' | 'matches' | 'official';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('official');
  const [lostItemId, setLostItemId] = useState<string | null>(null);

  // Check for saved lost item ID
  useEffect(() => {
    const savedId = localStorage.getItem('findx_lost_item_id');
    if (savedId) {
      setLostItemId(savedId);
    }
  }, []);

  const handleLostItemSubmitted = (itemId: string) => {
    setLostItemId(itemId);
    localStorage.setItem('findx_lost_item_id', itemId);
    setCurrentView('matches');
  };

  // Show official wizard as default (home page)
  return <OfficialWizard onBack={() => setCurrentView('official')} />;
}