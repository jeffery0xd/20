import React, { useState, useEffect, Suspense } from 'react';
import Login from './components/Login';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import { ThemeProvider } from './components/ThemeProvider';
import EnhancedHeader from './components/EnhancedHeader';
import EnhancedSidebar from './components/EnhancedSidebar';
import DataOverview from './components/DataOverview';
import ModernDataOverview from './components/ModernDataOverview';
import DailyStatsSimple from './components/DailyStatsSimple';
import DailySummary from './components/DailySummary';
import AdvertisingDataInput from './components/AdvertisingDataInput';
import RechargeInput from './components/RechargeInput';
import DailyOrders from './components/DailyOrders';
import DailyContest from './components/DailyContest';
import AnonymousChat from './components/AnonymousChat';
import AdDataEntry from './components/AdDataEntry';
import Dashboard from './components/Dashboard';
import UnifiedDashboard from './components/UnifiedDashboard';
import NotificationBanner from './components/NotificationBanner';

// Lazy load heavy components
import {
  LazyModernDashboard,
  LazyRewrittenDashboard,
  LazyDataExport,
  LazyROIRanking,
  LazyLeaderboard,
  LazyRechargeManager,
  LazyProductImageDownloader,
  LazyWebsiteChecker,
  LazyAccountReset,
  LazyTestData
} from './components/LazyComponents';


function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Listen for navigation events from dashboard and other components
  useEffect(() => {
    const handleNavigation = (event) => {
      setActiveTab('account-requests');
    };

    const handleModuleNavigation = (event) => {
      const targetModule = event.detail;
      if (targetModule) {
        setActiveTab(targetModule);
      }
    };

    window.addEventListener('navigateToAccountRequests', handleNavigation);
    window.addEventListener('navigateToModule', handleModuleNavigation);
    return () => {
      window.removeEventListener('navigateToAccountRequests', handleNavigation);
      window.removeEventListener('navigateToModule', handleModuleNavigation);
    };
  }, []);

  // 检查登录状态
  useEffect(() => {
    const authStatus = localStorage.getItem('websiteAuth');
    if (authStatus === 'authenticated') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (status) => {
    setIsAuthenticated(status);
  };

  const handleLogout = () => {
    localStorage.removeItem('websiteAuth');
    setIsAuthenticated(false);
    setActiveTab('overview');
  };

  const renderContent = () => {
    const LazyWrapper = ({ children }) => (
      <Suspense fallback={<LoadingSpinner size="lg" text="正在加载模块..." />}>
        {children}
      </Suspense>
    );

    switch (activeTab) {
      case 'overview':
        return (
          <LazyWrapper>
            <LazyRewrittenDashboard />
          </LazyWrapper>
        );
      case 'input':
        return (
          <LazyWrapper>
            <LazyModernDashboard />
          </LazyWrapper>
        );
      case 'recharge-input':
        return <RechargeInput />;
      case 'daily':
        return <DailyStatsSimple />;
      case 'roi-ranking':
        return (
          <LazyWrapper>
            <LazyROIRanking />
          </LazyWrapper>
        );
      case 'leaderboard':
        return (
          <LazyWrapper>
            <LazyLeaderboard />
          </LazyWrapper>
        );
      case 'export':
        return (
          <LazyWrapper>
            <LazyDataExport />
          </LazyWrapper>
        );
      case 'recharge':
        return (
          <LazyWrapper>
            <LazyRechargeManager />
          </LazyWrapper>
        );
      case 'daily-orders':
        return <DailyOrders />;
      case 'product-downloader':
      case 'product-image':
        return (
          <LazyWrapper>
            <LazyProductImageDownloader />
          </LazyWrapper>
        );
      case 'account-reset':
        return (
          <LazyWrapper>
            <LazyAccountReset />
          </LazyWrapper>
        );
      case 'ad-data':
        return <AdDataEntry />;
      case 'test-data':
        return (
          <LazyWrapper>
            <LazyTestData />
          </LazyWrapper>
        );
      case 'website-checker':
        return (
          <LazyWrapper>
            <LazyWebsiteChecker />
          </LazyWrapper>
        );
      default:
        return (
          <LazyWrapper>
            <LazyRewrittenDashboard />
          </LazyWrapper>
        );
    }
  };

  // 如果未登录，显示登录页面
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 transition-colors duration-200">
        <NotificationBanner />
        <EnhancedHeader 
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)} 
          onLogout={handleLogout}
          isAuthenticated={isAuthenticated}
        />
        <div className="flex">
          <EnhancedSidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <main className="flex-1 lg:ml-64 min-h-screen transition-all duration-200 ease-in-out">
            <div className="p-6">
              <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  {renderContent()}
                </div>
              </div>
            </div>
          </main>
        </div>

        <style jsx global>{`
          * {
            scrollbar-width: thin;
            scrollbar-color: #e5e7eb #f9fafb;
          }
          
          *::-webkit-scrollbar {
            width: 6px;
          }
          
          *::-webkit-scrollbar-track {
            background: #f9fafb;
          }
          
          *::-webkit-scrollbar-thumb {
            background-color: #e5e7eb;
            border-radius: 3px;
          }
          
          *::-webkit-scrollbar-thumb:hover {
            background-color: #d1d5db;
          }
          
          .material-shadow {
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
          }
          
          .material-shadow-md {
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          }
          
          .material-shadow-lg {
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          }
          
          .hover-lift {
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          .hover-lift:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          }
          
          .material-ripple {
            position: relative;
            overflow: hidden;
          }
          
          .material-ripple:before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: translate(-50%, -50%);
            transition: width 0.3s, height 0.3s;
          }
          
          .material-ripple:active:before {
            width: 300px;
            height: 300px;
          }
        `}</style>
        </div>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;