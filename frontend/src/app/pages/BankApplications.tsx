import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard, FileText, Users, Settings,
  Menu, X, TrendingUp, CheckCircle2, XCircle,
  Clock, Search, Eye, LogOut, ChevronDown, Bell
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useTranslation } from 'react-i18next';

interface Application {
  id: string;
  business_name: string;
  owner_name: string;
  amount_requested: number;
  purpose: string;
  repayment_period: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  credit_score: number;
  risk_level: string;
}

export function BankApplications() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://127.0.0.1:8000/api/bank/dashboard/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) { navigate('/login'); return; }
        const data = await res.json();
        setApplications(data.applications || []);
      } catch (err) {
        console.error('Failed to fetch applications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'bg-green-500/10 text-green-500';
      case 'Medium': return 'bg-orange-500/10 text-orange-500';
      default: return 'bg-red-500/10 text-red-500';
    }
  };

  const filteredApplications = applications
    .filter(app => filterStatus === 'all' || app.status === filterStatus)
    .filter(app =>
      app.business_name.toLowerCase().includes(searchText.toLowerCase()) ||
      app.owner_name.toLowerCase().includes(searchText.toLowerCase())
    );

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/bank' },
    { icon: FileText, label: t('bank.applications'), path: '/bank/applications' },
    { icon: Users, label: t('bank.clients'), path: '/bank/clients' },
    { icon: TrendingUp, label: t('bank.analytics'), path: '/bank/analytics' },
    { icon: Settings, label: t('nav.settings'), path: '/settings' },
  ];

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('bank.loadingDashboard')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 0 }}
        className="bg-sidebar border-r border-sidebar-border overflow-hidden"
      >
        <div className="h-full flex flex-col p-6">
          <Logo size="md" className="mb-8" />
          <nav className="flex-1 space-y-2">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  item.path === '/bank/applications'
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="pt-6 border-t border-sidebar-border">
            <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-accent rounded-xl">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-semibold">
                AJ
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{t('bank.bankOfficer')}</div>
                <div className="text-sm text-sidebar-foreground/60 truncate">{t('bank.loanOfficer')}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-semibold">{t('bank.loanApplications')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <button className="relative p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-accent/10 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-semibold">AJ</div>
                <ChevronDown className="w-4 h-4" />
              </button>
              {profileOpen && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-xl shadow-xl p-2 z-50">
                  <button onClick={() => navigate('/settings')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent/10 transition-colors text-left">
                    <Settings className="w-4 h-4" />{t('nav.settings')}
                  </button>
                  <button onClick={() => { localStorage.clear(); navigate('/'); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors text-left">
                    <LogOut className="w-4 h-4" />{t('nav.logout')}
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-orange-500">{applications.filter(a => a.status === 'pending').length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.pendingReview')}</div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-green-500">{applications.filter(a => a.status === 'approved').length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.approvedLoans')}</div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-red-500">{applications.filter(a => a.status === 'rejected').length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.rejectedLoans')}</div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('bank.searchPlaceholder')}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div className="flex gap-1 p-1 bg-muted rounded-xl">
                {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                  <button key={status} onClick={() => setFilterStatus(status)} className={`px-3 py-1 rounded-lg text-sm transition-all ${filterStatus === status ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}>
                    {t(`bank.filter.${status}`)}
                  </button>
                ))}
              </div>
            </div>

            {/* Applications List */}
            <div className="space-y-3">
              {filteredApplications.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  {t('bank.noApplications')}
                </div>
              ) : (
                filteredApplications.map((app) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 bg-background rounded-xl border border-border hover:border-accent/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                        {app.business_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold">{app.business_name}</div>
                        <div className="text-sm text-muted-foreground">{app.owner_name}</div>
                      </div>
                    </div>

                    <div className="hidden md:flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">{t('bank.col.score')}</div>
                        <div className="font-bold">{app.credit_score}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">{t('bank.col.amount')}</div>
                        <div className="font-bold">LKR {app.amount_requested.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(app.risk_level)}`}>
                          {app.risk_level}
                        </span>
                      </div>
                      <div>
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(app.status)}`}>
                          {app.status === 'pending' && <Clock className="w-3 h-3" />}
                          {app.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                          {app.status === 'rejected' && <XCircle className="w-3 h-3" />}
                          {t(`loans.${app.status}`)}
                        </span>
                      </div>
                    </div>

                    <button
                     onClick={() => navigate(`/bank/application/${app.id}`)}
                     className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors text-sm font-semibold ${
                      app.status === 'pending'
                      ? 'bg-accent/10 hover:bg-accent/20'
                      : 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-500'
                     }`}
                   >
                    <Eye className="w-4 h-4" />
                    {app.status === 'pending' ? t('bank.review') : 'View Details'} 
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}