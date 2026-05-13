import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard, FileText, Users, Settings,
  Menu, X, TrendingUp, Search, LogOut,
  ChevronDown, Bell, MapPin, Building2, Phone
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useTranslation } from 'react-i18next';

interface Client {
  id: string;
  business_name: string;
  owner_name: string;
  phone_number: string;
  district: string;
  business_type: string;
  credit_score: number;
  risk_level: string;
  status: string;
}

export function BankClients() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filterRisk, setFilterRisk] = useState<'all' | 'Low' | 'Medium' | 'High'>('all');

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
        setClients(data.applications || []);
      } catch (err) {
        console.error('Failed to fetch clients:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Medium': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      default: return 'bg-red-500/10 text-red-500 border-red-500/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const filteredClients = clients
    .filter(c => filterRisk === 'all' || c.risk_level === filterRisk)
    .filter(c =>
      c.business_name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.owner_name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.district.toLowerCase().includes(searchText.toLowerCase())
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
          <p className="text-muted-foreground">{t('common.loading')}</p>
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
                  item.path === '/bank/clients'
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
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-semibold">{t('bank.clients')}</h1>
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

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-blue-500">{clients.length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.totalApplications')}</div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-green-500">{clients.filter(c => c.risk_level === 'Low').length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.lowRisk')}</div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <div className="text-3xl font-bold text-red-500">{clients.filter(c => c.risk_level === 'High').length}</div>
              <div className="text-sm text-muted-foreground mt-1">{t('bank.highRisk')}</div>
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
                {(['all', 'Low', 'Medium', 'High'] as const).map((risk) => (
                  <button key={risk} onClick={() => setFilterRisk(risk)} className={`px-3 py-1 rounded-lg text-sm transition-all ${filterRisk === risk ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}>
                    {risk === 'all' ? t('bank.filter.all') : risk}
                  </button>
                ))}
              </div>
            </div>

            {/* Clients Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClients.length === 0 ? (
                <div className="col-span-3 py-12 text-center text-muted-foreground">
                  {t('bank.noApplications')}
                </div>
              ) : (
                filteredClients.map((client) => (
                  <motion.div
                    key={client.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-background rounded-xl border border-border p-5 hover:border-accent/30 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                        {client.business_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold">{client.business_name}</div>
                        <div className="text-sm text-muted-foreground">{client.owner_name}</div>
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Building2 className="w-4 h-4" />
                        <span>{client.business_type}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{client.district}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{client.phone_number}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div>
                        <div className="text-xs text-muted-foreground">{t('bank.col.score')}</div>
                        <div className={`text-xl font-bold ${getScoreColor(client.credit_score)}`}>
                          {client.credit_score}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getRiskColor(client.risk_level)}`}>
                        {client.risk_level}
                      </span>
                    </div>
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