import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard, FileText, Users, Settings, Bell,
  Menu, X, ChevronDown, Search, TrendingUp,
  CheckCircle2, XCircle, Clock, LogOut, Eye,
  CheckCheck, Ban
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useTranslation } from 'react-i18next';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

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

export function BankDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [reviewModal, setReviewModal] = useState<{ open: boolean; app: Application | null }>({ open: false, app: null });
  const [bankNotes, setBankNotes] = useState('');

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
      setStats(data.stats || { total: 0, approved: 0, rejected: 0, pending: 0 });
    } catch (err) {
      console.error('Failed to fetch bank data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleReview = async (decision: 'approved' | 'rejected') => {
    if (!reviewModal.app) return;
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`http://127.0.0.1:8000/api/bank/review/${reviewModal.app.id}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decision: decision, bank_notes: bankNotes }),
      });
      setReviewModal({ open: false, app: null });
      setBankNotes('');
      fetchData();
    } catch (err) {
      console.error('Failed to review application:', err);
    }
  };

  const formatPurpose = (purpose: string) => {
    const purposes: Record<string, string> = {
      expansion: t('bank.purposeExpansion'),
      equipment: t('bank.purposeEquipment'),
      inventory: t('bank.purposeInventory'),
      working_capital: t('bank.purposeWorkingCapital'),
      other: t('bank.purposeOther'),
    };
    return purposes[purpose] || purpose;
  };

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

  const riskDistribution = [
    { name: t('bank.lowRisk'), value: applications.filter(a => a.risk_level === 'Low').length, color: '#10b981' },
    { name: t('bank.mediumRisk'), value: applications.filter(a => a.risk_level === 'Medium').length, color: '#f59e0b' },
    { name: t('bank.highRisk'), value: applications.filter(a => a.risk_level === 'High').length, color: '#ef4444' },
  ];

  const statsCards = [
    { label: t('bank.totalApplications'), value: stats.total, icon: FileText, color: 'from-blue-500 to-cyan-500' },
    { label: t('bank.approvedLoans'), value: stats.approved, icon: CheckCircle2, color: 'from-green-500 to-emerald-500' },
    { label: t('bank.rejectedLoans'), value: stats.rejected, icon: XCircle, color: 'from-red-500 to-orange-500' },
    { label: t('bank.pendingReview'), value: stats.pending, icon: Clock, color: 'from-purple-500 to-pink-500' },
  ];

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), active: true, path: '/bank' },
    { icon: FileText, label: t('bank.applications'), active: false, path: '/bank/applications' },
    { icon: Users, label: t('bank.clients'), active: false, path: '/bank/clients' },
    { icon: TrendingUp, label: t('bank.analytics'), active: false, path: '/bank/analytics' },
    { icon: Settings, label: t('nav.settings'), active: false, path: '/settings' },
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
                onClick={() => { if (item.path) navigate(item.path); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  item.active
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

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-semibold">{t('bank.title')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <button onClick={() => navigate('/settings')} className="relative p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Bell className="w-5 h-5" />
              {stats.pending > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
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

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statsCards.map((stat, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="group bg-card rounded-2xl border border-border p-6 hover:shadow-xl transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="text-sm text-muted-foreground mb-1">{stat.label}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-6">{t('bank.riskDistribution')}</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {riskDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-6">{t('bank.applicationsOverview')}</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={[{ name: t('bank.applications'), pending: stats.pending, approved: stats.approved, rejected: stats.rejected }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="name" stroke="currentColor" className="text-muted-foreground" />
                  <YAxis stroke="currentColor" className="text-muted-foreground" />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                  <Legend />
                  <Bar dataKey="pending" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="approved" fill="#10b981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="rejected" fill="#ef4444" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          <motion.div id="applications-table" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-card rounded-2xl border border-border p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h3 className="text-lg font-semibold">{t('bank.loanApplications')}</h3>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder={t('bank.searchPlaceholder')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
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
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.business')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.owner')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.score')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.risk')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.amount')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.date')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('loans.status')}</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">{t('bank.col.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-muted-foreground">
                        {t('bank.noApplications')}
                      </td>
                    </tr>
                  ) : (
                    filteredApplications.map((app) => (
                      <tr key={app.id} className="border-b border-border hover:bg-accent/5 transition-colors">
                        <td className="py-4 px-4 font-semibold">{app.business_name}</td>
                        <td className="py-4 px-4 text-muted-foreground">{app.owner_name}</td>
                        <td className="py-4 px-4 font-semibold">{app.credit_score}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(app.risk_level)}`}>{app.risk_level}</span>
                        </td>
                        <td className="py-4 px-4 font-semibold">LKR {app.amount_requested.toLocaleString()}</td>
                        <td className="py-4 px-4 text-muted-foreground text-sm">{app.created_at}</td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(app.status)}`}>
                            {app.status === 'pending' && <Clock className="w-3 h-3" />}
                            {app.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                            {app.status === 'rejected' && <XCircle className="w-3 h-3" />}
                            {t(`loans.${app.status}`)}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {app.status === 'pending' ? (
                            <button
                              onClick={() => { setReviewModal({ open: true, app }); setBankNotes(''); }}
                              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors text-sm"
                            >
                              <Eye className="w-4 h-4" />
                              {t('bank.review')}
                            </button>
                          ) : (
                            <button
                              onClick={() => navigate(`/bank/application/${app.id}`)}
                              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 transition-colors text-sm"
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </main>
      </div>

      {reviewModal.open && reviewModal.app && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-2xl border border-border p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">{t('bank.reviewApplication')}</h2>
            <div className="space-y-3 mb-6 p-4 bg-background rounded-xl">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('bank.col.business')}</span>
                <span className="font-semibold">{reviewModal.app.business_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('bank.col.owner')}</span>
                <span className="font-semibold">{reviewModal.app.owner_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('bank.col.amount')}</span>
                <span className="font-semibold">LKR {reviewModal.app.amount_requested.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('dashboard.creditScore')}</span>
                <span className="font-semibold">{reviewModal.app.credit_score}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('bank.col.risk')}</span>
                <span className={`px-2 py-0.5 rounded-full text-sm font-semibold ${getRiskColor(reviewModal.app.risk_level)}`}>{reviewModal.app.risk_level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('bank.purpose')}</span>
                <span className="font-semibold">{formatPurpose(reviewModal.app.purpose)}</span>
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm mb-2">{t('bank.bankNotes')}</label>
              <textarea
                value={bankNotes}
                onChange={(e) => setBankNotes(e.target.value)}
                placeholder={t('bank.bankNotesPlaceholder')}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleReview('approved')}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
              >
                <CheckCheck className="w-5 h-5" />
                {t('bank.approve')}
              </button>
              <button
                onClick={() => handleReview('rejected')}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
              >
                <Ban className="w-5 h-5" />
                {t('bank.reject')}
              </button>
            </div>
            <button
              onClick={() => setReviewModal({ open: false, app: null })}
              className="w-full mt-3 py-3 border border-border rounded-xl hover:bg-accent/10 transition-colors"
            >
              {t('common.cancel')}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}