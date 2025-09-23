import { ReactNode, useState } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: ReactNode;
  userRole?: 'student' | 'university' | 'employer' | 'admin';
  userName?: string;
}

export function AppLayout({ children, userRole = 'student', userName }: AppLayoutProps) {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-background">
      <Navbar userRole={userRole} userName={userName} />
      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          userRole={userRole} 
        />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}