import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard, TrendingUp, FileText, CreditCard,
  Settings, LogOut, Menu, Plus, X, Clock, CheckCircle,
  XCircle, DollarSign, AlertTriangle, CheckCircle2, Info, Target, Sparkles,
  Building2, Brain
} from 'lucide-react';
import { Logo } from '../components/Logo';

interface LoanApplication {
  id: string;
  amount_requested: number;
  purpose: string;
  repayment_period: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  bank_notes: string;
  created_at: string;
}

interface TransactionSummary {
  avg_monthly_income: number;
  avg_monthly_expenses: number;
  months_of_data: number;
  confidence: 'high' | 'medium' | 'low';
}

interface CreditData {
  credit_score: number;
  years_in_business: number;
}

export function Loans() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [transactionSummary, setTransactionSummary] = useState<TransactionSummary | null>(null);
  const [creditData, setCreditData] = useState<CreditData | null>(null);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  const [formData, setFormData] = useState({
    amount_requested: '',
    purpose: 'expansion',
    repayment_period: '12',
    description: '',
  });

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) { navigate('/login'); return; }
      const res = await fetch('http://127.0.0.1:8000/api/loans/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionSummary = async () => {
    setLoadingTransactions(true);
    try {
      const token = localStorage.getItem('access_token');

      const txRes = await fetch('http://127.0.0.1:8000/api/transactions/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const txData = await txRes.json();
      const transactions = txData.transactions || [];

      const dashRes = await fetch('http://127.0.0.1:8000/api/dashboard/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dashData = await dashRes.json();
      setCreditData({
        credit_score: dashData.credit_score || 0,
        years_in_business: dashData.years_in_business || 0,
      });

      if (transactions.length === 0) {
        setTransactionSummary(null);
        return;
      }

      const monthlyData: Record<string, { income: number; expenses: number }> = {};
      transactions.forEach((t: any) => {
        const month = t.date?.substring(0, 7) || 'unknown';
        if (!monthlyData[month]) monthlyData[month] = { income: 0, expenses: 0 };
        if (t.type === 'income') monthlyData[month].income += parseFloat(t.amount);
        else monthlyData[month].expenses += parseFloat(t.amount);
      });

      const months = Object.keys(monthlyData);
      const monthCount = months.length;
      const totalIncome = months.reduce((sum, m) => sum + monthlyData[m].income, 0);
      const totalExpenses = months.reduce((sum, m) => sum + monthlyData[m].expenses, 0);

      let confidence: 'high' | 'medium' | 'low' = 'low';
      if (monthCount >= 6) confidence = 'high';
      else if (monthCount >= 2) confidence = 'medium';

      setTransactionSummary({
        avg_monthly_income: Math.round(totalIncome / monthCount),
        avg_monthly_expenses: Math.round(totalExpenses / monthCount),
        months_of_data: monthCount,
        confidence,
      });

    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  // Calculate approval probability
  const calculateApprovalProbability = (loanAmount: number): number => {
    if (!transactionSummary) return 0;
    let probability = 0;
    if (creditData) {
      probability += (creditData.credit_score / 100) * 50;
    } else {
      probability += 25;
    }
    const cashFlow = transactionSummary.avg_monthly_income - transactionSummary.avg_monthly_expenses;
    if (cashFlow > 0) probability += 20;
    else probability += 5;
    if (creditData) {
      if (creditData.years_in_business >= 5) probability += 15;
      else if (creditData.years_in_business >= 2) probability += 10;
      else probability += 5;
    } else {
      probability += 10;
    }
    if (loanAmount > 0 && transactionSummary.avg_monthly_income > 0) {
      const monthsToRepay = parseInt(formData.repayment_period);
      const monthlyPayment = loanAmount / monthsToRepay;
      const ratio = monthlyPayment / transactionSummary.avg_monthly_income;
      if (ratio < 0.2) probability += 15;
      else if (ratio < 0.4) probability += 10;
      else if (ratio < 0.6) probability += 5;
    }
    return Math.min(Math.round(probability), 99);
  };

  // Calculate max safe loan amount
  const calculateMaxSafeLoan = (): number => {
    if (!transactionSummary) return 0;
    const monthlyIncome = transactionSummary.avg_monthly_income;
    const monthlyExpenses = transactionSummary.avg_monthly_expenses;
    const cashFlow = monthlyIncome - monthlyExpenses;
    if (cashFlow <= 0) return 0;
    let maxMonthlyPayment = monthlyIncome * 0.3;
    if (creditData) {
      if (creditData.credit_score >= 70) maxMonthlyPayment *= 1.2;
      else if (creditData.credit_score >= 40) maxMonthlyPayment *= 1.0;
      else maxMonthlyPayment *= 0.7;
      if (creditData.years_in_business >= 5) maxMonthlyPayment *= 1.1;
      else if (creditData.years_in_business < 2) maxMonthlyPayment *= 0.8;
    }
    const months = 24;
    const maxLoan = maxMonthlyPayment * months;
    return Math.floor(maxLoan / 10000) * 10000;
  };

  const probability = formData.amount_requested
    ? calculateApprovalProbability(parseFloat(formData.amount_requested))
    : 0;

  const maxSafeLoan = calculateMaxSafeLoan();

  const getProbabilityStyle = (prob: number) => {
    if (prob >= 70) return {
      color: 'text-green-500',
      bg: 'bg-green-500/10 border-green-500/30',
      label: '✅ HIGH CHANCE',
      desc: 'Your application has a very good chance of approval!',
    };
    if (prob >= 40) return {
      color: 'text-orange-500',
      bg: 'bg-orange-500/10 border-orange-500/30',
      label: '⚠️ MEDIUM CHANCE',
      desc: 'Your application may need extra review.',
    };
    return {
      color: 'text-red-500',
      bg: 'bg-red-500/10 border-red-500/30',
      label: '❌ LOW CHANCE',
      desc: 'Consider reducing the loan amount or improving your finances.',
    };
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleOpenForm = () => {
    setShowForm(true);
    fetchTransactionSummary();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('access_token');
      await fetch('http://127.0.0.1:8000/api/loans/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount_requested: parseFloat(formData.amount_requested),
          purpose: formData.purpose,
          repayment_period: parseInt(formData.repayment_period),
          description: formData.description,
        }),
      });
      setShowForm(false);
      setFormData({ amount_requested: '', purpose: 'expansion', repayment_period: '12', description: '' });
      fetchApplications();
    } catch (err) {
      console.error('Failed to submit application:', err);
    }
  };

  const getStatusStyle = (status: string) => {
    if (status === 'approved') return { color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle };
    if (status === 'rejected') return { color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle };
    return { color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Clock };
  };

  const formatPurpose = (purpose: string) => {
    const purposes: Record<string, string> = {
      expansion: 'Business Expansion',
      equipment: 'Equipment Purchase',
      inventory: 'Inventory/Stock',
      working_capital: 'Working Capital',
      other: 'Other',
    };
    return purposes[purpose] || purpose;
  };

  const getConfidenceStyle = (confidence: string) => {
    if (confidence === 'high') return { color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/30', label: '🟢 HIGH CONFIDENCE', desc: 'Based on 6+ months of real transactions' };
    if (confidence === 'medium') return { color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/30', label: '🟡 MEDIUM CONFIDENCE', desc: 'Based on 2-5 months of transactions' };
    return { color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', label: '🔴 LOW CONFIDENCE', desc: 'Less than 1 month of transactions' };
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/business' },
    { icon: TrendingUp, label: 'Transactions', path: '/transactions' },
    { icon: FileText, label: 'Reports', path: '/report' },
    { icon: CreditCard, label: 'Loans', path: '/loans', active: true },
    { icon: Building2, label: 'Compare Banks', path: '/banks' },
    { icon: Brain, label: 'AI Analysis', path: '/ai-analysis' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading applications...</p>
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
          <button
            onClick={() => { localStorage.clear(); navigate('/'); }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold">Loan Applications</h1>
          </div>
          <button
            onClick={handleOpenForm}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            Apply for Loan
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          <div className="grid grid-cols-3 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">Total Applications</span>
                <FileText className="w-5 h-5 text-accent" />
              </div>
              <div className="text-2xl font-bold">{applications.length}</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">Approved</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-green-500">
                {applications.filter(a => a.status === 'approved').length}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">Pending Review</span>
                <Clock className="w-5 h-5 text-orange-500" />
              </div>
              <div className="text-2xl font-bold text-orange-500">
                {applications.filter(a => a.status === 'pending').length}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">All Applications</h3>
            {applications.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No loan applications yet</p>
                <p className="text-sm">Click "Apply for Loan" to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => {
                  const statusStyle = getStatusStyle(app.status);
                  const StatusIcon = statusStyle.icon;
                  return (
                    <div key={app.id} className="p-6 rounded-xl bg-background border border-border hover:border-accent/50 transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="text-2xl font-bold">LKR {app.amount_requested.toLocaleString()}</div>
                          <div className="text-muted-foreground">{formatPurpose(app.purpose)}</div>
                        </div>
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                          <StatusIcon className="w-4 h-4" />
                          <span className="capitalize font-semibold">{app.status}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Repayment Period</div>
                          <div className="font-semibold">{app.repayment_period} months</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Applied On</div>
                          <div className="font-semibold">{app.created_at}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Est. Monthly Payment</div>
                          <div className="font-semibold">LKR {Math.round(app.amount_requested / app.repayment_period).toLocaleString()}</div>
                        </div>
                      </div>
                      {app.description && <div className="mt-3 text-sm text-muted-foreground">{app.description}</div>}
                      {app.bank_notes && (
                        <div className={`mt-3 p-3 rounded-lg text-sm ${statusStyle.bg} ${statusStyle.color}`}>
                          <strong>Bank Notes:</strong> {app.bank_notes}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Apply for Loan</h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingTransactions ? (
              <div className="mb-6 p-4 bg-background rounded-xl border border-border text-center">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading your financial data...</p>
              </div>
            ) : transactionSummary ? (
              <div className="mb-6 space-y-3">
                <div className={`p-3 rounded-xl border ${getConfidenceStyle(transactionSummary.confidence).bg}`}>
                  <div className={`font-semibold text-sm ${getConfidenceStyle(transactionSummary.confidence).color}`}>
                    {getConfidenceStyle(transactionSummary.confidence).label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {getConfidenceStyle(transactionSummary.confidence).desc}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-500 font-semibold">AUTO-VERIFIED</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Monthly Income</div>
                    <div className="text-lg font-bold text-green-500">
                      LKR {transactionSummary.avg_monthly_income.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="w-4 h-4 text-orange-500" />
                      <span className="text-xs text-orange-500 font-semibold">AUTO-VERIFIED</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Monthly Expenses</div>
                    <div className="text-lg font-bold text-orange-500">
                      LKR {transactionSummary.avg_monthly_expenses.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-500">
                    Your income and expenses are automatically calculated from your {transactionSummary.months_of_data} month(s) of transaction history.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mb-6 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-red-500 text-sm">No Transaction History Found!</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Please add your income and expense transactions first.
                  </div>
                  <button
                    onClick={() => { setShowForm(false); navigate('/transactions'); }}
                    className="mt-2 text-xs text-accent underline"
                  >
                    Go to Transactions →
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Loan Amount (LKR)</label>
                <input
                  type="number"
                  placeholder="e.g. 500000"
                  value={formData.amount_requested}
                  onChange={(e) => setFormData({ ...formData, amount_requested: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
              </div>

              {/* SMART LOAN RECOMMENDATION */}
              {transactionSummary && maxSafeLoan > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-xl border-2 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/30"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <span className="text-sm font-bold text-purple-500">SMART AI RECOMMENDATION</span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">You can safely borrow up to:</div>
                  <div className="text-3xl font-bold text-purple-500 mb-2">
                    LKR {maxSafeLoan.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    For 24 months at LKR {Math.round(maxSafeLoan / 24).toLocaleString()}/month
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, amount_requested: maxSafeLoan.toString(), repayment_period: '24' })}
                    className="mt-3 text-xs text-purple-500 underline hover:text-purple-700"
                  >
                    Use this amount →
                  </button>
                </motion.div>
              )}

              {/* APPROVAL PROBABILITY */}
              {formData.amount_requested && transactionSummary && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-4 rounded-xl border-2 ${getProbabilityStyle(probability).bg}`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getProbabilityStyle(probability).bg}`}>
                      <Target className={`w-5 h-5 ${getProbabilityStyle(probability).color}`} />
                    </div>
                    <div className="flex-1">
                      <div className={`text-sm font-bold ${getProbabilityStyle(probability).color}`}>
                        {getProbabilityStyle(probability).label}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Loan Approval Probability
                      </div>
                    </div>
                    <div className={`text-3xl font-bold ${getProbabilityStyle(probability).color}`}>
                      {probability}%
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {getProbabilityStyle(probability).desc}
                  </div>

                  <div className="mt-3 w-full h-2 bg-background rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${probability}%` }}
                      transition={{ duration: 1 }}
                      className={`h-full ${
                        probability >= 70 ? 'bg-green-500' :
                        probability >= 40 ? 'bg-orange-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                </motion.div>
              )}

              <div>
                <label className="block text-sm mb-2">Purpose</label>
                <select
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="expansion">Business Expansion</option>
                  <option value="equipment">Equipment Purchase</option>
                  <option value="inventory">Inventory/Stock</option>
                  <option value="working_capital">Working Capital</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">Repayment Period (months)</label>
                <select
                  value={formData.repayment_period}
                  onChange={(e) => setFormData({ ...formData, repayment_period: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="6">6 months</option>
                  <option value="12">12 months</option>
                  <option value="24">24 months</option>
                  <option value="36">36 months</option>
                  <option value="48">48 months</option>
                  <option value="60">60 months</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">Description (optional)</label>
                <textarea
                  placeholder="Explain why you need this loan..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  rows={3}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all"
              >
                Submit Application
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
