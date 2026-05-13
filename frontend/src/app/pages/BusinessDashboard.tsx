import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, TrendingUp, DollarSign, FileText,
  Settings, Bell, Menu, X, Plus, Download, ChevronDown,
  Activity, CreditCard, PieChart, BarChart3,
  ArrowUpRight, ArrowDownRight, LogOut, RefreshCw, Brain,
  Sparkles, TrendingDown, ArrowRight, CheckCircle2, XCircle, AlertCircle,
  Building2
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import {
  LineChart, Line, PieChart as RechartsPie, Pie, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';

interface PredictionFactor {
  factor: string;
  impact: 'positive' | 'negative' | 'neutral';
  detail: string;
}

interface Prediction {
  predicted_score: number;
  predicted_risk: string;
  score_change: number;
  factors: PredictionFactor[];
  months_ahead: number;
}

export function BusinessDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generatingScore, setGeneratingScore] = useState(false);
  const [scoreMessage, setScoreMessage] = useState('');

  const [dashboardData, setDashboardData] = useState({
    business_name: '',
    owner_name: '',
    monthly_income: 0,
    monthly_expenses: 0,
    credit_score: 0,
    risk_level: 'Medium',
    score_history: [] as any[],
    years_in_business: 0,
    prediction: null as Prediction | null,
  });

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) { navigate('/login'); return; }

      const res = await fetch('http://127.0.0.1:8000/api/dashboard/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401) { navigate('/login'); return; }

      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleGenerateScore = async () => {
    setGeneratingScore(true);
    setScoreMessage('');
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/generate-my-score/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setScoreMessage(`✅ ${t('dashboard.generateScore')}: ${data.score} (${data.risk_level} Risk)`);
        fetchDashboard();
      }
    } catch (err) {
      setScoreMessage(`❌ ${t('dashboard.failedScore')}`);
    } finally {
      setGeneratingScore(false);
    }
  };

  const creditScore = dashboardData.credit_score;
  const riskLevel = dashboardData.risk_level;
  const prediction = dashboardData.prediction;

  const financialSummary = [
    { label: t('dashboard.monthlyIncome'), value: `LKR ${dashboardData.monthly_income.toLocaleString()}`, change: '+12.5%', trend: 'up', icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
    { label: t('dashboard.monthlyExpenses'), value: `LKR ${dashboardData.monthly_expenses.toLocaleString()}`, change: '-5.2%', trend: 'down', icon: ArrowDownRight, color: 'from-orange-500 to-red-500' },
    { label: t('dashboard.activeLoans'), value: '0', change: t('dashboard.noLoans'), trend: 'up', icon: CreditCard, color: 'from-blue-500 to-cyan-500' },
    { label: t('bank.creditScore'), value: creditScore.toString(), change: riskLevel + ' Risk', trend: 'up', icon: DollarSign, color: 'from-purple-500 to-pink-500' }
  ];

  const expenseData = [
    { name: t('dashboard.operations'), value: dashboardData.monthly_expenses * 0.5, color: '#3b82f6' },
    { name: t('dashboard.salaries'), value: dashboardData.monthly_expenses * 0.3, color: '#06b6d4' },
    { name: t('dashboard.other'), value: dashboardData.monthly_expenses * 0.2, color: '#8b5cf6' },
  ];

  const getRiskColor = (score: number) => {
    if (score >= 70) return { text: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' };
    if (score >= 40) return { text: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
    return { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
  };

  const riskColors = getRiskColor(creditScore);

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/business', active: true },
    { icon: TrendingUp, label: t('nav.transactions'), path: '/transactions', active: false },
    { icon: FileText, label: t('nav.reports'), path: '/report', active: false },
    { icon: CreditCard, label: t('nav.loans'), path: '/loans', active: false },
    { icon: Building2, label: 'Compare Banks', path: '/banks', active: false },
    { icon: Brain, label: t('nav.aiAnalysis'), path: '/ai-analysis', active: false },
    { icon: Settings, label: t('nav.settings'), path: '/settings', active: false },
  ];

  const initials = dashboardData.owner_name
    ? dashboardData.owner_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'U';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('dashboard.loadingDashboard')}</p>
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
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{dashboardData.owner_name || 'User'}</div>
                <div className="text-sm text-sidebar-foreground/60 truncate">{t('nav.businessOwner')}</div>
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
            <h1 className="text-xl font-semibold">{t('dashboard.title')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <button onClick={() => navigate('/settings')} className="relative p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-accent/10 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-semibold">
                  {initials}
                </div>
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

          {/* CREDIT SCORE WIDGET */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-accent/20 to-transparent blur-3xl"></div>
            <div className="relative grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-semibold mb-2">{t('dashboard.creditScore')}</h2>
                <p className="text-muted-foreground mb-6">{t('dashboard.updatedOn')} {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-baseline gap-2 mb-2">
                      <div className={`text-6xl font-bold ${riskColors.text}`}>{creditScore}</div>
                      <div className="text-2xl text-muted-foreground">/100</div>
                    </div>
                    <div className={`inline-block px-4 py-2 rounded-full ${riskColors.bg} ${riskColors.text} border ${riskColors.border} font-semibold`}>
                      {riskLevel} {t('dashboard.risk')}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-4">
                    <div>
                      <div className="text-xl font-bold">{dashboardData.business_name || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">Business</div>
                    </div>
                    <div>
                      <div className={`text-xl font-bold ${riskColors.text}`}>{riskLevel}</div>
                      <div className="text-sm text-muted-foreground">{t('bank.riskLevel')}</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-green-500">{creditScore}</div>
                      <div className="text-sm text-muted-foreground">{t('bank.creditScore')}</div>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateScore}
                    disabled={generatingScore}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${generatingScore ? 'animate-spin' : ''}`} />
                    {generatingScore ? t('common.generating') : t('dashboard.generateScore')}
                  </button>

                  {scoreMessage && (
                    <div className="text-sm font-semibold text-green-500">{scoreMessage}</div>
                  )}
                </div>
              </div>

              {/* Score Circle */}
              <div className="flex items-center justify-center">
                <div className="relative">
                  <svg className="w-64 h-64 transform -rotate-90">
                    <circle cx="128" cy="128" r="100" fill="none" stroke="currentColor" strokeWidth="16" className="text-muted/20" />
                    <motion.circle
                      cx="128" cy="128" r="100" fill="none" stroke="url(#scoreGradient)"
                      strokeWidth="16" strokeLinecap="round"
                      strokeDasharray={`${(creditScore / 100) * 628} 628`}
                      initial={{ strokeDasharray: '0 628' }}
                      animate={{ strokeDasharray: `${(creditScore / 100) * 628} 628` }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className={`w-16 h-16 ${riskColors.text}`} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ══════════════════════════════════════════════════════════ */}
          {/* AI CREDIT SCORE PREDICTOR — NEW SECTION                  */}
          {/* ══════════════════════════════════════════════════════════ */}
          {prediction && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-card rounded-2xl border-2 border-purple-500/30 p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/10 to-blue-500/10 blur-3xl"></div>

              <div className="relative">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      AI Credit Score Predictor
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 font-semibold border border-purple-500/30">
                        AI POWERED
                      </span>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Predicted score in {prediction.months_ahead} months based on current trends
                    </p>
                  </div>
                </div>

                {/* Score Comparison */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {/* Current Score */}
                  <div className="text-center p-5 rounded-xl bg-muted/30 border border-border">
                    <div className="text-sm text-muted-foreground mb-2">Current Score</div>
                    <div className={`text-4xl font-bold ${riskColors.text}`}>{creditScore}</div>
                    <div className={`text-xs mt-1 px-3 py-1 rounded-full inline-block ${riskColors.bg} ${riskColors.text}`}>
                      {riskLevel} Risk
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex flex-col items-center justify-center">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                      prediction.score_change > 0
                        ? 'bg-green-500/10 border-2 border-green-500/30'
                        : prediction.score_change < 0
                        ? 'bg-red-500/10 border-2 border-red-500/30'
                        : 'bg-gray-500/10 border-2 border-gray-500/30'
                    }`}>
                      {prediction.score_change > 0 ? (
                        <TrendingUp className="w-7 h-7 text-green-500" />
                      ) : prediction.score_change < 0 ? (
                        <TrendingDown className="w-7 h-7 text-red-500" />
                      ) : (
                        <ArrowRight className="w-7 h-7 text-gray-500" />
                      )}
                    </div>
                    <div className={`text-lg font-bold mt-2 ${
                      prediction.score_change > 0 ? 'text-green-500' :
                      prediction.score_change < 0 ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      {prediction.score_change > 0 ? '+' : ''}{prediction.score_change}
                    </div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>

                  {/* Predicted Score */}
                  <div className={`text-center p-5 rounded-xl border-2 ${
                    prediction.predicted_score >= 70
                      ? 'bg-green-500/5 border-green-500/30'
                      : prediction.predicted_score >= 40
                      ? 'bg-orange-500/5 border-orange-500/30'
                      : 'bg-red-500/5 border-red-500/30'
                  }`}>
                    <div className="text-sm text-muted-foreground mb-2">In 3 Months</div>
                    <div className={`text-4xl font-bold ${getRiskColor(prediction.predicted_score).text}`}>
                      {prediction.predicted_score}
                    </div>
                    <div className={`text-xs mt-1 px-3 py-1 rounded-full inline-block ${getRiskColor(prediction.predicted_score).bg} ${getRiskColor(prediction.predicted_score).text}`}>
                      {prediction.predicted_risk} Risk
                    </div>
                  </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>0</span>
                    <span>Current: {creditScore}</span>
                    <span>Predicted: {prediction.predicted_score}</span>
                    <span>100</span>
                  </div>
                  <div className="relative w-full h-4 bg-muted/30 rounded-full overflow-hidden">
                    {/* Current score bar */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${creditScore}%` }}
                      transition={{ duration: 1 }}
                      className="absolute h-full bg-blue-500/40 rounded-full"
                    />
                    {/* Predicted score bar */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${prediction.predicted_score}%` }}
                      transition={{ duration: 1.5, delay: 0.5 }}
                      className={`absolute h-full rounded-full ${
                        prediction.predicted_score >= 70 ? 'bg-green-500' :
                        prediction.predicted_score >= 40 ? 'bg-orange-500' : 'bg-red-500'
                      }`}
                      style={{ opacity: 0.7 }}
                    />
                  </div>
                </div>

                {/* Prediction Factors */}
                <div>
                  <h3 className="text-sm font-semibold mb-3">Prediction Factors:</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {prediction.factors.map((factor, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        className={`flex items-start gap-3 p-3 rounded-xl border ${
                          factor.impact === 'positive'
                            ? 'bg-green-500/5 border-green-500/20'
                            : factor.impact === 'negative'
                            ? 'bg-red-500/5 border-red-500/20'
                            : 'bg-orange-500/5 border-orange-500/20'
                        }`}
                      >
                        {factor.impact === 'positive' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        ) : factor.impact === 'negative' ? (
                          <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className={`text-xs font-bold ${
                            factor.impact === 'positive' ? 'text-green-500' :
                            factor.impact === 'negative' ? 'text-red-500' : 'text-orange-500'
                          }`}>
                            {factor.factor}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {factor.detail}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* FINANCIAL SUMMARY CARDS */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {financialSummary.map((item, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.1 }} className="group bg-card rounded-2xl border border-border p-6 hover:shadow-xl hover:shadow-accent/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  {item.trend === 'up' ? <ArrowUpRight className="w-5 h-5 text-green-500" /> : <ArrowDownRight className="w-5 h-5 text-orange-500" />}
                </div>
                <div className="text-sm text-muted-foreground mb-1">{item.label}</div>
                <div className="text-2xl font-bold mb-2">{item.value}</div>
                <div className={`text-sm font-semibold ${item.trend === 'up' ? 'text-green-500' : 'text-orange-500'}`}>{item.change}</div>
              </motion.div>
            ))}
          </div>

          {/* CHARTS */}
          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">{t('dashboard.scoreHistory')}</h3>
                  <p className="text-sm text-muted-foreground">{t('dashboard.scoreOverTime')}</p>
                </div>
                <BarChart3 className="w-5 h-5 text-accent" />
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={
                  prediction
                    ? [
                        ...(dashboardData.score_history.length > 0 ? dashboardData.score_history : [{ month: 'Now', score: creditScore }]),
                        { month: '+3mo', score: prediction.predicted_score }
                      ]
                    : (dashboardData.score_history.length > 0 ? dashboardData.score_history : [{ month: 'Now', score: creditScore }])
                }>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" stroke="currentColor" className="text-muted-foreground" />
                  <YAxis stroke="currentColor" className="text-muted-foreground" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                  <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} strokeDasharray="" />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">{t('dashboard.expenseBreakdown')}</h3>
                  <p className="text-sm text-muted-foreground">{t('dashboard.currentPeriod')}</p>
                </div>
                <PieChart className="w-5 h-5 text-accent" />
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPie>
                  <Pie data={expenseData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                    {expenseData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* QUICK ACTIONS */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">{t('dashboard.quickActions')}</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <button onClick={() => navigate('/transactions')} className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-border hover:border-accent hover:bg-accent/5 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold">{t('dashboard.addTransaction')}</span>
              </button>
              <button onClick={() => navigate('/loans')} className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-border hover:border-accent hover:bg-accent/5 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold">{t('dashboard.applyLoan')}</span>
              </button>
              <button onClick={() => navigate('/banks')} className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-border hover:border-accent hover:bg-accent/5 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold">Compare Banks</span>
              </button>
            </div>
          </motion.div>

        </main>
      </div>
    </div>
  );
}
