import { useState, useEffect } from 'react';
import { RecipeGenerator } from './RecipeGenerator';
import { RecipeList } from './RecipeList';
import { ProfileSettings } from './ProfileSettings';
import { DietCalendar } from './DietCalendar';
import { ChefHat, BookMarked, User, Calendar } from 'lucide-react';

import { projectId } from '@/utils/supabase/info';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface DashboardProps {
  session: any;
  onSignOut: () => void;
}

export function Dashboard({ session, onSignOut }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('generator');
  const [membership, setMembership] = useState<any>(null);

  useEffect(() => {
    fetchMembership();
  }, []);

  const fetchMembership = async () => {
    try {
      const response = await fetch(`${serverUrl}/membership`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMembership(data.membership);
      }
    } catch (error) {
      console.error('Failed to fetch membership:', error);
    }
  };

  const tabs = [
    { id: 'generator', label: '生成食谱', icon: ChefHat },
    { id: 'recipes', label: '我的食谱', icon: BookMarked },
    { id: 'calendar', label: '饮食日历', icon: Calendar },
    { id: 'profile', label: '个人中心', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F8FBF8] pb-20">
      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === 'generator' && <RecipeGenerator session={session} membership={membership} />}
        {activeTab === 'recipes' && <RecipeList session={session} />}
        {activeTab === 'calendar' && <DietCalendar session={session} />}
        {activeTab === 'profile' && <ProfileSettings session={session} onSignOut={onSignOut} membership={membership} />}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#F8FBF8]/95 backdrop-blur-sm border-t border-gray-200/50 z-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-4 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center py-3 transition-all ${
                    isActive 
                      ? 'text-[#4CAF50]' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Icon className={`w-6 h-6 mb-1 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  <span className={`text-xs ${isActive ? 'font-semibold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}