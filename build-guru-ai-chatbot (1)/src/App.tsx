import { useState } from 'react';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import AdminPanel from './components/AdminPanel';

export function App() {
  const [showAdmin, setShowAdmin] = useState(false);

  return (
    <div className="min-h-screen bg-dark-bg text-slate-200">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-purple/[0.03] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-cyan/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-purple/[0.015] rounded-full blur-[150px]" />
      </div>

      {/* App content */}
      <div className="relative z-10">
        <Header
          onAdminClick={() => setShowAdmin(true)}
          showAdmin={showAdmin}
          onBackToChat={() => setShowAdmin(false)}
        />
        {showAdmin ? <AdminPanel /> : <ChatInterface />}
      </div>
    </div>
  );
}
