import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard, FileText, Users, Settings,
  Menu, X, TrendingUp, LogOut, ChevronDown, Bell,
  CheckCircle2, XCircle, Clock, BarChart2
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useTranslation } from 'react-i18next';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Application {
  id: string;
  business_name: string;
  status: 'pending' | 'approved' | 'rejected';
  credit_score: number;
  risk_level: string;
  amount_requested: number;
  created_at: string;
}

export function BankAnalytics() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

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
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Calculate stats
  const total = applications.length;
  const approved = applications.filter(a => a.status === 'approved').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;
  const pending = applications.filter(a => a.status === 'pending').length;
  const lowRisk = applications.filter(a => a.risk_level === 'Low').length;
  const mediumRisk = applications.filter(a => a.risk_level === 'Medium').length;
  const highRisk = applications.filter(a => a.risk_level === 'High').length;
  const avgScore = total > 0
    ? Math.round(applications.reduce((sum, a) => sum + a.credit_score, 0) / total)
    : 0;
  const totalLoanAmount = applications
    .filter(a => a.status === 'approved')
    .reduce((sum, a) => sum + a.amount_requested, 0);

  // Chart data
  const statusPieData = [
    { name: 'Approved', value: approved, color: '#10b981' },
    { name: 'Rejected', value: rejected, color: '#ef4444' },
    { name: 'Pending', value: pending, color: '#f59e0b' },
  ];

  const riskPieData = [
    { name: 'Low Risk', value: lowRisk, color: '#10b981' },
    { name: 'Medium Risk', value: mediumRisk, color: '#f59e0b' },
    { name: 'High Risk', value: highRisk, color: '#ef4444' },
  ];

  const barData = [
    { name: 'Approved', value: approved, fill: '#10b981' },
    { name: 'Rejected', value: rejected, fill: '#ef4444' },
    { name: 'Pending', value: pending, fill: '#f59e0b' },
  ];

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
                  item.path === '/bank/analytics'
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
            <h1 className="text-xl font-semibold">{t('bank.analytics')}</h1>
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

        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* STATS CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <BarChart2 className="w-5 h-5 text-blue-500" />
                </div>
                <span className="text-sm text-muted-foreground">Total</span>
              </div>
              <div className="text-3xl font-bold">{total}</div>
              <div className="text-xs text-muted-foreground mt-1">All Applications</div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <span className="text-sm text-muted-foreground">Approved</span>
              </div>
              <div className="text-3xl font-bold text-green-500">{approved}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {total > 0 ? `${Math.round((approved / total) * 100)}% approval rate` : '0% approval rate'}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-500" />
                </div>
                <span className="text-sm text-muted-foreground">Rejected</span>
              </div>
              <div className="text-3xl font-bold text-red-500">{rejected}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {total > 0 ? `${Math.round((rejected / total) * 100)}% rejection rate` : '0% rejection rate'}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-500" />
                </div>
                <span className="text-sm text-muted-foreground">Pending</span>
              </div>
              <div className="text-3xl font-bold text-orange-500">{pending}</div>
              <div className="text-xs text-muted-foreground mt-1">Awaiting review</div>
            </motion.div>
          </div>

          {/* EXTRA STATS */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="text-sm text-muted-foreground mb-1">Average Credit Score</div>
              <div className="text-4xl font-bold text-accent">{avgScore}</div>
              <div className="text-xs text-muted-foreground mt-1">Out of 100</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-2xl border border-border p-5">
              <div className="text-sm text-muted-foreground mb-1">Total Approved Amount</div>
              <div className="text-4xl font-bold text-green-500">
                LKR {totalLoanAmount.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground mt-1">From approved loans</div>
            </motion.div>
          </div>

          {/* CHARTS ROW */}
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Approved vs Rejected Bar Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-6">Approved vs Rejected vs Pending</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData} barSize={60}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="name" stroke="currentColor" className="text-muted-foreground" />
                  <YAxis stroke="currentColor" className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px'
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Status Pie Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-6">Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px'
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* RISK CHART */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-6">Risk Level Distribution</h3>
            <div className="grid lg:grid-cols-2 gap-6">

              {/* Risk Pie */}
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Risk breakdown cards */}
              <div className="space-y-3 flex flex-col justify-center">
                <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="font-semibold">Low Risk</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-500">{lowRisk}</div>
                    <div className="text-xs text-muted-foreground">
                      {total > 0 ? `${Math.round((lowRisk / total) * 100)}%` : '0%'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="font-semibold">Medium Risk</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-orange-500">{mediumRisk}</div>
                    <div className="text-xs text-muted-foreground">
                      {total > 0 ? `${Math.round((mediumRisk / total) * 100)}%` : '0%'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="font-semibold">High Risk</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-500">{highRisk}</div>
                    <div className="text-xs text-muted-foreground">
                      {total > 0 ? `${Math.round((highRisk / total) * 100)}%` : '0%'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </main>
      </div>
    </div>
  );
}