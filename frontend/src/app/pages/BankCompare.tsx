import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, TrendingUp, FileText, Settings, Bell,
  Menu, X, ChevronDown, CreditCard, Brain, LogOut,
  Building2, Search, MapPin, Phone, Mail, Globe,
  MessageCircle, Send, CheckCircle2, XCircle,
  Sparkles, Loader2, AlertCircle, Facebook, Clock
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';

interface NearestBranch {
  id?: string;
  name: string;
  address?: string;
  distance_km: number;
  phone?: string;
}

interface Bank {
  id: string;
  name: string;
  short_name?: string;
  logo_url?: string;
  interest_rate: number;
  min_credit_score: number;
  max_loan_amount: number;
  min_monthly_income: number;
  min_business_years: number;
  email?: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  facebook?: string;
  address?: string;
  hours?: string;
  description?: string;
  is_eligible: boolean;
  match_score: number;
  reasons?: string[];
  nearest_branch?: NearestBranch | null;
}

export function BankCompare() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [banks, setBanks] = useState<Bank[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'match' | 'interest' | 'distance'>('match');
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  const [loanAmount, setLoanAmount] = useState(500000);
  const [loanTerm, setLoanTerm] = useState(12);
  const [sending, setSending] = useState(false);
  const [sendMessage, setSendMessage] = useState('');

  const [userInfo, setUserInfo] = useState({
    business_name: '',
    owner_name: '',
    credit_score: 0,
  });

  // Fetch banks list with eligibility + match score
  const fetchBanks = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) { navigate('/login'); return; }

      const res = await fetch('http://127.0.0.1:8000/api/banks/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401) { navigate('/login'); return; }

      const data = await res.json();
      // Support multiple response shapes
      const list = data.banks || data.results || (Array.isArray(data) ? data : []);
      setBanks(list);
    } catch (err) {
      console.error('Failed to fetch banks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user info from dashboard endpoint
  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/dashboard/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setUserInfo({
        business_name: data.business_name || '',
        owner_name: data.owner_name || '',
        credit_score: data.credit_score || 0,
      });
    } catch (err) {
      console.error('Failed to fetch user info:', err);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchBanks();
  }, []);

  // Calculate monthly EMI payment
  const calculateEMI = (principal: number, ratePercent: number, months: number) => {
    if (principal <= 0 || months <= 0) return 0;
    const monthlyRate = ratePercent / 100 / 12;
    if (monthlyRate === 0) return Math.round(principal / months);
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
                (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(emi);
  };

  // Filter + sort banks
  const filteredBanks = banks
    .filter(bank => {
      if (eligibleOnly && !bank.is_eligible) return false;
      if (searchQuery && !bank.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'match') return (b.match_score || 0) - (a.match_score || 0);
      if (sortBy === 'interest') return a.interest_rate - b.interest_rate;
      if (sortBy === 'distance') {
        const da = a.nearest_branch?.distance_km ?? 9999;
        const db = b.nearest_branch?.distance_km ?? 9999;
        return da - db;
      }
      return 0;
    });

  const toggleSelect = (bankId: string) => {
    setSelectedBanks(prev =>
      prev.includes(bankId)
        ? prev.filter(id => id !== bankId)
        : [...prev, bankId]
    );
  };

  // Send loan application to multiple banks
  const handleSendToMultiple = async () => {
    if (selectedBanks.length === 0) {
      setSendMessage('❌ Please select at least one bank');
      return;
    }
    setSending(true);
    setSendMessage('');
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/loans/send-to-multiple/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bank_ids: selectedBanks,
          amount: loanAmount,
          term_months: loanTerm,
        }),
      });
      const data = await res.json();
      if (res.ok && (data.success || data.created)) {
        setSendMessage(`✅ Sent loan application to ${selectedBanks.length} bank(s)!`);
        setSelectedBanks([]);
        setTimeout(() => setSendMessage(''), 5000);
      } else {
        setSendMessage(`❌ ${data.error || data.detail || 'Failed to send'}`);
      }
    } catch (err) {
      setSendMessage('❌ Failed to send to banks. Try again.');
    } finally {
      setSending(false);
    }
  };

  // Sidebar menu items - same as BusinessDashboard + Compare Banks (active)
  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/business', active: false },
    { icon: TrendingUp, label: t('nav.transactions'), path: '/transactions', active: false },
    { icon: FileText, label: t('nav.reports'), path: '/report', active: false },
    { icon: CreditCard, label: t('nav.loans'), path: '/loans', active: false },
    { icon: Building2, label: 'Compare Banks', path: '/banks', active: true },
    { icon: Brain, label: t('nav.aiAnalysis'), path: '/ai-analysis', active: false },
    { icon: Settings, label: t('nav.settings'), path: '/settings', active: false },
  ];

  const initials = userInfo.owner_name
    ? userInfo.owner_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'U';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading banks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* SIDEBAR — exact same pattern as BusinessDashboard */}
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
                <div className="font-semibold truncate">{userInfo.owner_name || 'User'}</div>
                <div className="text-sm text-sidebar-foreground/60 truncate">{t('nav.businessOwner')}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* HEADER — same pattern as BusinessDashboard */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-semibold">Compare Banks</h1>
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

          {/* HERO CARD */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 blur-3xl"></div>
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shrink-0">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  Find Your Best Bank Match
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 font-semibold border border-purple-500/30">
                    AI POWERED
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  Compare 8 Sri Lankan banks with AI-powered eligibility check & nearest branch
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Your Credit Score</div>
                <div className={`text-3xl font-bold ${
                  userInfo.credit_score >= 70 ? 'text-green-500' :
                  userInfo.credit_score >= 40 ? 'text-orange-500' : 'text-red-500'
                }`}>
                  {userInfo.credit_score}
                </div>
              </div>
            </div>
          </motion.div>

          {/* LOAN CALCULATOR */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Loan Calculator
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">Loan Amount (LKR)</label>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={e => setLoanAmount(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                  min={10000}
                  step={10000}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">Term</label>
                <select
                  value={loanTerm}
                  onChange={e => setLoanTerm(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value={6}>6 months</option>
                  <option value={12}>12 months (1 year)</option>
                  <option value={24}>24 months (2 years)</option>
                  <option value={36}>36 months (3 years)</option>
                  <option value={48}>48 months (4 years)</option>
                  <option value={60}>60 months (5 years)</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* SEARCH + FILTERS */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-4">
            <div className="grid md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search banks..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'match' | 'interest' | 'distance')}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="match">Sort: Best Match</option>
                <option value="interest">Sort: Lowest Interest</option>
                <option value="distance">Sort: Nearest Branch</option>
              </select>
              <label className="flex items-center justify-center gap-2 cursor-pointer px-4 py-3 bg-background border border-border rounded-xl hover:bg-accent/5 transition-colors">
                <input
                  type="checkbox"
                  checked={eligibleOnly}
                  onChange={e => setEligibleOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-accent"
                />
                <span className="text-sm font-medium">Show eligible only</span>
              </label>
            </div>
          </motion.div>

          {/* MULTI-SELECT ACTION BAR */}
          {selectedBanks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between text-white shadow-xl gap-3"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <div className="font-semibold">{selectedBanks.length} bank(s) selected</div>
                  <div className="text-sm text-white/80">Ready to send your loan application</div>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setSelectedBanks([])}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm"
                >
                  Clear
                </button>
                <button
                  onClick={handleSendToMultiple}
                  disabled={sending}
                  className="flex-1 sm:flex-none px-6 py-2 rounded-xl bg-white text-blue-600 font-semibold hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sending ? 'Sending...' : 'Send Loan Application'}
                </button>
              </div>
            </motion.div>
          )}

          {/* SEND MESSAGE */}
          {sendMessage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`p-4 rounded-xl border font-semibold ${
                sendMessage.startsWith('✅')
                  ? 'bg-green-500/10 border-green-500/30 text-green-500'
                  : 'bg-red-500/10 border-red-500/30 text-red-500'
              }`}
            >
              {sendMessage}
            </motion.div>
          )}

          {/* BANK CARDS */}
          {filteredBanks.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border p-12 text-center">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No banks found</h3>
              <p className="text-muted-foreground">Try changing your search or filter</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-4">
              {filteredBanks.map((bank, index) => {
                const emi = calculateEMI(loanAmount, bank.interest_rate, loanTerm);
                const totalPayment = emi * loanTerm;
                const totalInterest = Math.max(totalPayment - loanAmount, 0);
                const isSelected = selectedBanks.includes(bank.id);

                return (
                  <motion.div
                    key={bank.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className={`bg-card rounded-2xl border-2 p-6 transition-all hover:shadow-xl ${
                      isSelected
                        ? 'border-blue-500 shadow-lg shadow-blue-500/20'
                        : bank.is_eligible
                        ? 'border-border hover:border-accent'
                        : 'border-border opacity-80'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                          {(bank.short_name || bank.name).charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg leading-tight">{bank.name}</h3>
                          <div className="flex items-center gap-2 text-xs mt-1">
                            {bank.is_eligible ? (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 font-semibold">
                                <CheckCircle2 className="w-3 h-3" /> Eligible
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 font-semibold">
                                <XCircle className="w-3 h-3" /> Not Eligible
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Match Score */}
                      <div className="text-right shrink-0">
                        <div className="text-xs text-muted-foreground">Match</div>
                        <div className={`text-2xl font-bold ${
                          bank.match_score >= 70 ? 'text-green-500' :
                          bank.match_score >= 40 ? 'text-orange-500' : 'text-red-500'
                        }`}>
                          {bank.match_score}%
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4 p-3 rounded-xl bg-muted/30">
                      <div>
                        <div className="text-xs text-muted-foreground">Interest</div>
                        <div className="font-bold text-blue-500">{bank.interest_rate}%</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Min Score</div>
                        <div className="font-bold">{bank.min_credit_score}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Max Loan</div>
                        <div className="font-bold text-xs">
                          LKR {(bank.max_loan_amount / 1000000).toFixed(1)}M
                        </div>
                      </div>
                    </div>

                    {/* EMI Calculator */}
                    <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                      <div className="text-xs text-muted-foreground mb-1">Your Monthly Payment (EMI)</div>
                      <div className="text-2xl font-bold text-blue-500">
                        LKR {emi.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Total: LKR {totalPayment.toLocaleString()} | Interest: LKR {totalInterest.toLocaleString()}
                      </div>
                    </div>

                    {/* Nearest Branch */}
                    {bank.nearest_branch && (
                      <div className="mb-4 p-3 rounded-xl border border-border">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="w-4 h-4 text-orange-500" />
                          <span className="text-sm font-semibold">Nearest Branch</span>
                          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500 font-semibold">
                            {bank.nearest_branch.distance_km.toFixed(1)} km
                          </span>
                        </div>
                        <div className="text-sm font-medium">{bank.nearest_branch.name}</div>
                        {bank.nearest_branch.address && (
                          <div className="text-xs text-muted-foreground">{bank.nearest_branch.address}</div>
                        )}
                      </div>
                    )}

                    {/* Reasons (eligibility info) */}
                    {bank.reasons && bank.reasons.length > 0 && (
                      <div className="mb-4 space-y-1">
                        {bank.reasons.slice(0, 3).map((reason, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs">
                            <AlertCircle className="w-3 h-3 mt-0.5 shrink-0 text-orange-500" />
                            <span className="text-muted-foreground">{reason}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Hours */}
                    {bank.hours && (
                      <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{bank.hours}</span>
                      </div>
                    )}

                    {/* Contact buttons */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {bank.phone && (
                        <a href={`tel:${bank.phone}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-colors text-xs font-medium">
                          <Phone className="w-3 h-3" /> Call
                        </a>
                      )}
                      {bank.whatsapp && (
                        <a href={`https://wa.me/${bank.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors text-xs font-medium">
                          <MessageCircle className="w-3 h-3" /> WhatsApp
                        </a>
                      )}
                      {bank.email && (
                        <a href={`mailto:${bank.email}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 transition-colors text-xs font-medium">
                          <Mail className="w-3 h-3" /> Email
                        </a>
                      )}
                      {bank.website && (
                        <a href={bank.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-500 hover:bg-cyan-500/20 transition-colors text-xs font-medium">
                          <Globe className="w-3 h-3" /> Website
                        </a>
                      )}
                      {bank.facebook && (
                        <a href={bank.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-600 hover:bg-blue-600/20 transition-colors text-xs font-medium">
                          <Facebook className="w-3 h-3" /> Facebook
                        </a>
                      )}
                    </div>

                    {/* Select for Application button */}
                    <button
                      onClick={() => toggleSelect(bank.id)}
                      disabled={!bank.is_eligible}
                      className={`w-full py-3 rounded-xl font-semibold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                          : bank.is_eligible
                          ? 'bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20'
                          : 'bg-muted/50 text-muted-foreground cursor-not-allowed'
                      }`}
                    >
                      {isSelected
                        ? '✓ Selected'
                        : bank.is_eligible
                        ? 'Select for Application'
                        : 'Not Eligible'}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
