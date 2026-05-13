import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight, ArrowDownRight, Plus, X,
  TrendingUp, LayoutDashboard, FileText,
  CreditCard, Settings, Menu, LogOut, Brain,
  AlertTriangle, ShieldCheck, Zap, Eye,
  Upload, Image, Loader2, ExternalLink, Receipt,
  Building2
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: string;
  receipt?: string | null;
}

interface Anomaly {
  type: 'danger' | 'warning' | 'info';
  title: string;
  detail: string;
  transactionId?: string;
}

export function Transactions() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showAnomalies, setShowAnomalies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [viewReceipt, setViewReceipt] = useState<string | null>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) { navigate('/login'); return; }
      const res = await fetch('http://127.0.0.1:8000/api/transactions/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTransactions(data.transactions || []);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const handleReceiptSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      const reader = new FileReader();
      reader.onload = () => setReceiptPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const fd = new FormData();
      fd.append('type', formData.type);
      fd.append('amount', formData.amount);
      fd.append('description', formData.description);
      fd.append('date', formData.date);
      if (receiptFile) {
        fd.append('receipt', receiptFile);
      }

      await fetch('http://127.0.0.1:8000/api/transactions/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fd,
      });

      setShowForm(false);
      setFormData({ type: 'income', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
      setReceiptFile(null);
      setReceiptPreview(null);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to add transaction:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const detectAnomalies = (txs: Transaction[]): Anomaly[] => {
    const anomalies: Anomaly[] = [];
    if (txs.length < 2) return anomalies;
    const incomes = txs.filter(t => t.type === 'income');
    const expenses = txs.filter(t => t.type === 'expense');

    if (incomes.length >= 2) {
      const avgIncome = incomes.reduce((s, t) => s + t.amount, 0) / incomes.length;
      incomes.forEach(t => {
        if (t.amount > avgIncome * 3) {
          anomalies.push({ type: 'warning', title: 'Unusually Large Income', detail: `"${t.description}" (LKR ${t.amount.toLocaleString()}) is ${(t.amount / avgIncome).toFixed(1)}x your average income.`, transactionId: t.id });
        }
      });
    }
    if (expenses.length >= 2) {
      const avgExpense = expenses.reduce((s, t) => s + t.amount, 0) / expenses.length;
      expenses.forEach(t => {
        if (t.amount > avgExpense * 3) {
          anomalies.push({ type: 'danger', title: 'Unusually Large Expense', detail: `"${t.description}" (LKR ${t.amount.toLocaleString()}) is ${(t.amount / avgExpense).toFixed(1)}x your average expense.`, transactionId: t.id });
        }
      });
    }

    for (let i = 0; i < txs.length; i++) {
      for (let j = i + 1; j < txs.length; j++) {
        if (txs[i].amount === txs[j].amount && txs[i].date === txs[j].date && txs[i].type === txs[j].type) {
          anomalies.push({ type: 'warning', title: 'Possible Duplicate', detail: `"${txs[i].description}" and "${txs[j].description}" same amount on same date.`, transactionId: txs[i].id });
          break;
        }
      }
    }

    const monthlyData: Record<string, { income: number; expenses: number }> = {};
    txs.forEach(t => {
      const month = t.date.substring(0, 7);
      if (!monthlyData[month]) monthlyData[month] = { income: 0, expenses: 0 };
      if (t.type === 'income') monthlyData[month].income += t.amount;
      else monthlyData[month].expenses += t.amount;
    });
    Object.entries(monthlyData).forEach(([month, data]) => {
      if (data.expenses > data.income && data.income > 0) {
        anomalies.push({ type: 'danger', title: `Spending Exceeds Income (${month})`, detail: `Expenses LKR ${data.expenses.toLocaleString()} exceeded income LKR ${data.income.toLocaleString()}.` });
      }
    });

    if (incomes.length === 0 && expenses.length > 0) {
      anomalies.push({ type: 'warning', title: 'No Income Recorded', detail: `You have ${expenses.length} expense(s) but no income.` });
    }

    const dates = new Set(txs.map(t => t.date));
    if (dates.size === 1 && txs.length >= 3) {
      anomalies.push({ type: 'info', title: 'All Transactions on Same Date', detail: `All ${txs.length} transactions are on ${txs[0].date}.` });
    }

    if (txs.length >= 2) {
      const sortedDates = txs.map(t => new Date(t.date).getTime()).sort((a, b) => a - b);
      const gap = Math.round((sortedDates[sortedDates.length - 1] - sortedDates[sortedDates.length - 2]) / (1000 * 60 * 60 * 24));
      if (gap > 30) {
        anomalies.push({ type: 'info', title: 'Large Gap Between Transactions', detail: `${gap}-day gap between recent transactions.` });
      }
    }
    return anomalies;
  };

  const anomalies = detectAnomalies(transactions);
  const anomalyIds = new Set(anomalies.map(a => a.transactionId).filter(Boolean));
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpenses;

  const getAnomalyStyle = (type: string) => {
    if (type === 'danger') return { bg: 'bg-red-500/10', border: 'border-red-500/30', color: 'text-red-500', icon: AlertTriangle, label: 'HIGH' };
    if (type === 'warning') return { bg: 'bg-orange-500/10', border: 'border-orange-500/30', color: 'text-orange-500', icon: AlertTriangle, label: 'MEDIUM' };
    return { bg: 'bg-blue-500/10', border: 'border-blue-500/30', color: 'text-blue-500', icon: Eye, label: 'INFO' };
  };

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/business' },
    { icon: TrendingUp, label: t('nav.transactions'), path: '/transactions', active: true },
    { icon: FileText, label: t('nav.reports'), path: '/report' },
    { icon: CreditCard, label: t('nav.loans'), path: '/loans' },
    { icon: Building2, label: 'Compare Banks', path: '/banks' },
    { icon: Brain, label: t('nav.aiAnalysis'), path: '/ai-analysis' },
    { icon: Settings, label: t('nav.settings'), path: '/settings' },
  ];

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <motion.aside initial={false} animate={{ width: sidebarOpen ? 280 : 0 }} className="bg-sidebar border-r border-sidebar-border overflow-hidden">
        <div className="h-full flex flex-col p-6">
          <Logo size="md" className="mb-8" />
          <nav className="flex-1 space-y-2">
            {menuItems.map((item, index) => (
              <button key={index} onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${item.active ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg' : 'text-sidebar-foreground hover:bg-sidebar-accent'}`}>
                <item.icon className="w-5 h-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>
          <button onClick={() => { localStorage.clear(); navigate('/'); }} className="flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all">
            <LogOut className="w-5 h-5" /><span>{t('nav.logout')}</span>
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold">{t('transactions.title')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all">
              <Plus className="w-4 h-4" />{t('transactions.addNew')}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">{t('transactions.income')}</span>
                <ArrowUpRight className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-green-500">LKR {totalIncome.toLocaleString()}</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">{t('transactions.expense')}</span>
                <ArrowDownRight className="w-5 h-5 text-red-500" />
              </div>
              <div className="text-2xl font-bold text-red-500">LKR {totalExpenses.toLocaleString()}</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground text-sm">Net Balance</span>
                <TrendingUp className="w-5 h-5 text-accent" />
              </div>
              <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>LKR {netBalance.toLocaleString()}</div>
            </motion.div>
          </div>

          {transactions.length >= 2 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
              className={`bg-card rounded-2xl border-2 p-6 ${anomalies.some(a => a.type === 'danger') ? 'border-red-500/30' : anomalies.some(a => a.type === 'warning') ? 'border-orange-500/30' : 'border-green-500/30'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${anomalies.length > 0 ? 'bg-gradient-to-br from-orange-500 to-red-500' : 'bg-gradient-to-br from-green-500 to-emerald-500'}`}>
                    {anomalies.length > 0 ? <Zap className="w-5 h-5 text-white" /> : <ShieldCheck className="w-5 h-5 text-white" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">AI Anomaly Detection
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 font-semibold border border-purple-500/30">AI POWERED</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">{anomalies.length > 0 ? `${anomalies.length} unusual pattern(s) detected` : 'No unusual patterns detected!'}</p>
                  </div>
                </div>
                <button onClick={() => setShowAnomalies(!showAnomalies)} className="text-xs px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80">{showAnomalies ? 'Hide' : 'Show'}</button>
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-xs text-muted-foreground">{anomalies.filter(a => a.type === 'danger').length} High</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-xs text-muted-foreground">{anomalies.filter(a => a.type === 'warning').length} Medium</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span className="text-xs text-muted-foreground">{anomalies.filter(a => a.type === 'info').length} Info</span></div>
                <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden flex">
                  {anomalies.filter(a => a.type === 'danger').length > 0 && <div className="h-full bg-red-500" style={{ width: `${(anomalies.filter(a => a.type === 'danger').length / Math.max(anomalies.length, 1)) * 100}%` }} />}
                  {anomalies.filter(a => a.type === 'warning').length > 0 && <div className="h-full bg-orange-500" style={{ width: `${(anomalies.filter(a => a.type === 'warning').length / Math.max(anomalies.length, 1)) * 100}%` }} />}
                  {anomalies.filter(a => a.type === 'info').length > 0 && <div className="h-full bg-blue-500" style={{ width: `${(anomalies.filter(a => a.type === 'info').length / Math.max(anomalies.length, 1)) * 100}%` }} />}
                  {anomalies.length === 0 && <div className="h-full bg-green-500 w-full" />}
                </div>
              </div>
              {showAnomalies && anomalies.length > 0 && (
                <div className="space-y-3">
                  {anomalies.map((anomaly, index) => {
                    const style = getAnomalyStyle(anomaly.type);
                    const AIcon = style.icon;
                    return (
                      <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}
                        className={`flex items-start gap-3 p-4 rounded-xl border ${style.bg} ${style.border}`}>
                        <AIcon className={`w-5 h-5 shrink-0 mt-0.5 ${style.color}`} />
                        <div className="flex-1">
                          <div className={`font-semibold text-sm ${style.color}`}>{anomaly.title}</div>
                          <div className="text-xs text-muted-foreground mt-1">{anomaly.detail}</div>
                        </div>
                        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-semibold ${style.bg} ${style.color} border ${style.border}`}>{style.label}</span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
              {showAnomalies && anomalies.length === 0 && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <div>
                    <div className="font-semibold text-sm text-green-500">All Clear!</div>
                    <div className="text-xs text-muted-foreground mt-1">Your transaction patterns look healthy.</div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">{t('transactions.title')}</h3>
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t('transactions.noTransactions')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div key={tx.id} className={`flex items-center justify-between p-4 rounded-xl bg-background border transition-all ${anomalyIds.has(tx.id) ? 'border-orange-500/50 bg-orange-500/5' : 'border-border hover:border-accent/50'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        {tx.type === 'income' ? <ArrowUpRight className="w-5 h-5 text-green-500" /> : <ArrowDownRight className="w-5 h-5 text-red-500" />}
                      </div>
                      <div>
                        <div className="font-semibold flex items-center gap-2">
                          {tx.description}
                          {anomalyIds.has(tx.id) && <AlertTriangle className="w-4 h-4 text-orange-500" />}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          {tx.date}
                          {tx.receipt && (
                            <button onClick={() => setViewReceipt(tx.receipt!)} className="flex items-center gap-1 text-xs text-accent hover:underline">
                              <Receipt className="w-3 h-3" /> Receipt
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={`font-bold text-lg ${tx.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '-'} LKR {tx.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-2xl border border-border p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">{t('transactions.addNew')}</h2>
              <button onClick={() => { setShowForm(false); setReceiptFile(null); setReceiptPreview(null); }} className="p-2 rounded-xl hover:bg-accent/10"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-sm mb-2">{t('transactions.type')}</label>
                <div className="flex gap-2 p-1 bg-muted rounded-xl">
                  <button type="button" onClick={() => setFormData({ ...formData, type: 'income' })}
                    className={`flex-1 py-2 rounded-lg transition-all ${formData.type === 'income' ? 'bg-green-500 text-white' : 'text-muted-foreground'}`}>
                    {t('transactions.income')}
                  </button>
                  <button type="button" onClick={() => setFormData({ ...formData, type: 'expense' })}
                    className={`flex-1 py-2 rounded-lg transition-all ${formData.type === 'expense' ? 'bg-red-500 text-white' : 'text-muted-foreground'}`}>
                    {t('transactions.expense')}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm mb-2">{t('transactions.amount')} (LKR)</label>
                <input type="number" placeholder="e.g. 25000" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent" required />
              </div>
              <div>
                <label className="block text-sm mb-2">{t('transactions.description')}</label>
                <input type="text" placeholder="e.g. Sold vegetables" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent" required />
              </div>
              <div>
                <label className="block text-sm mb-2">{t('transactions.date')}</label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent" required />
              </div>

              <div>
                <label className="block text-sm mb-2">Receipt / Bill (Optional)</label>
                {receiptPreview ? (
                  <div className="mb-3 relative">
                    <img src={receiptPreview} alt="Receipt" className="w-full h-40 object-cover rounded-xl border border-border" />
                    <button type="button" onClick={() => { setReceiptFile(null); setReceiptPreview(null); }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => receiptInputRef.current?.click()}
                    className="w-full h-32 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center bg-muted/20 hover:bg-muted/30 transition-all">
                    <Upload className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                    <span className="text-sm text-muted-foreground">Click to upload receipt/bill</span>
                    <span className="text-xs text-muted-foreground mt-1">Supports: JPG, PNG, PDF</span>
                  </button>
                )}
                <input ref={receiptInputRef} type="file" accept="image/*,.pdf" onChange={handleReceiptSelect} className="hidden" />
              </div>

              <button type="submit" disabled={submitting}
                className="w-full py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                {submitting ? 'Adding...' : t('transactions.addNew')}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {viewReceipt && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setViewReceipt(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button onClick={() => setViewReceipt(null)} className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30">
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={viewReceipt} alt="Receipt" className="max-w-full max-h-[70vh] object-contain rounded-xl" />
          </motion.div>
        </div>
      )}
    </div>
  );
}
