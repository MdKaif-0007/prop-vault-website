import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Globe } from 'lucide-react';
import { PropVaultProvider, usePropVault } from './context/PropVaultContext';
import Navbar from './components/Navbar';
import ShortlistDrawer from './components/ShortlistDrawer';
import CompareTrayAndModal from './components/CompareTrayAndModal';
import SiteVisitDrawer from './components/SiteVisitDrawer';
import HomePage from './pages/HomePage';
import ExplorerPage from './pages/ExplorerPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import LeadsInboxPage from './pages/LeadsInboxPage';
import InsightsPage from './pages/InsightsPage';
import ToolsPage from './pages/ToolsPage';
import PostPropertyPage from './pages/PostPropertyPage';

function ToastNotification() {
  const { toast } = usePropVault();
  if (!toast) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[60] flex items-center gap-2 rounded-full bg-[#222222] px-4 py-2.5 text-[13px] font-medium text-white shadow-elevated sm:bottom-6 sm:right-6">
      {toast.tone === 'warning' ? (
        <AlertCircle className="h-4 w-4 text-[#ff385c]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-[#ff385c]" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}

function Footer() {
  const { resetDemoData } = usePropVault();
  return (
    <footer className="border-t border-[#ebebeb] bg-[#f7f7f7] text-[#6a6a6a]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[#222222]">Explore Top Cities</h3>
            <ul className="mt-3 space-y-3 text-[14px]">
              {['Bengaluru', 'Mumbai', 'Pune', 'Gurugram', 'Hyderabad'].map((city) => (
                <li key={city}>
                  <Link
                    to={`/properties?city=${encodeURIComponent(city)}`}
                    className="transition hover:text-[#222222]"
                  >
                    Properties in {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-[#222222]">Insights &amp; Tools</h3>
            <ul className="mt-3 space-y-3 text-[14px]">
              <li>
                <Link to="/insights" className="transition hover:text-[#222222]">
                  Price Trends &amp; Locality Ratings
                </Link>
              </li>
              <li>
                <Link to="/tools" className="transition hover:text-[#222222]">
                  EMI &amp; Budget Calculator
                </Link>
              </li>
              <li>
                <Link to="/tools" className="transition hover:text-[#222222]">
                  Indian Area Converter
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?category=commercial&sort=yield_desc"
                  className="transition hover:text-[#222222]"
                >
                  Commercial Rental ROI
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-[#222222]">Owners &amp; Brokers</h3>
            <ul className="mt-3 space-y-3 text-[14px]">
              <li>
                <Link to="/post-property" className="transition hover:text-[#222222]">
                  Post Property FREE
                </Link>
              </li>
              <li>
                <Link to="/leads" className="transition hover:text-[#222222]">
                  Broker Lead Inbox (/leads)
                </Link>
              </li>
              <li>
                <Link to="/properties?postedBy=Owner" className="transition hover:text-[#222222]">
                  Zero Brokerage Owner Deals
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="text-left transition hover:text-[#222222]"
                >
                  Reset Demo State
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#ebebeb] pt-6 text-[14px] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2 text-[#6a6a6a]">
            <span>© 2026 PropVault</span>
            <span>·</span>
            <span>RERA Verified Indian PropTech</span>
            <span>·</span>
            <span>LocalStorage Synced</span>
          </div>

          <div className="flex items-center gap-4 text-[14px] font-medium text-[#222222]">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4" />
              English (IN)
            </span>
            <span>₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PropVaultProvider>
        <div className="flex min-h-screen flex-col bg-[#f7f7f7] text-[#222222]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/properties" element={<ExplorerPage />} />
              <Route path="/property/:slug" element={<PropertyDetailPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/tools" element={<ToolsPage />} />
              <Route path="/post-property" element={<PostPropertyPage />} />
              <Route path="/leads" element={<LeadsInboxPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <ShortlistDrawer />
          <CompareTrayAndModal />
          <SiteVisitDrawer />
          <ToastNotification />
        </div>
      </PropVaultProvider>
    </BrowserRouter>
  );
}
