import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowLeft, Building2, Phone, MapPin, Calendar,
  TrendingUp, DollarSign, CheckCircle2,
  XCircle, AlertCircle, ThumbsUp, ThumbsDown, Clock,
  ShieldAlert, ShieldCheck, AlertTriangle, Shield
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useTranslation } from 'react-i18next';

interface FraudFlag {
  type: 'warning' | 'danger';
  title: string;
  detail: string;
}

interface FraudAnalysis {
  fraud_score: number;
  fraud_risk: 'LOW' | 'MEDIUM' | 'HIGH';
  flags: FraudFlag[];
  total_checks: number;
  flags_triggered: number;
}

interface ApplicationData {
  id: string;
  business_name: string;
  owner_name: string;
  phone_number: string;
  district: string;
  business_type: string;
  years_in_business: number;
  amount_requested: number;
  purpose: string;
  repayment_period: number;
  description: string;
  status: string;
  bank_notes: string;
  created_at: string;
  credit_score: number;
  risk_level: string;
  monthly_income: number;
  monthly_expenses: number;
  fraud_analysis?: FraudAnalysis;
}

export function ApplicationReview() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
  const [bankNotes, setBankNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<ApplicationData | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) { navigate('/login'); return; }
        const res = await fetch(`http://127.0.0.1:8000/api/bank/application/${id}/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) { navigate('/login'); return; }
        const data = await res.json();
        setApplication(data);
      } catch (err) {
        console.error('Failed to fetch application:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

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

  const getRiskColor = (risk: string) => {
    if (risk === 'Low') return { text: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' };
    if (risk === 'Medium') return { text: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
    return { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
  };

  const getRecommendation = (score: number) => {
    if (score >= 70) return { text: t('appReview.approve'), color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/30', icon: ThumbsUp };
    if (score >= 40) return { text: t('appReview.review'), color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/30', icon: AlertCircle };
    return { text: t('appReview.reject'), color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', icon: ThumbsDown };
  };

  const getConfidenceBadge = (income: number, expenses: number) => {
    if (income === 0 && expenses === 0) return {
      label: '🔴 NO TRANSACTION DATA',
      desc: 'Business owner has no verified transactions. Manual verification required!',
      color: 'text-red-500',
      bg: 'bg-red-500/10 border-red-500/30'
    };
    if (income === 0) return {
      label: '🟡 PARTIAL DATA',
      desc: 'No income transactions found. Income data may be unreliable.',
      color: 'text-orange-500',
      bg: 'bg-orange-500/10 border-orange-500/30'
    };
    return {
      label: '🟢 AUTO-VERIFIED DATA',
      desc: 'Income and expenses calculated from real transaction history.',
      color: 'text-green-500',
      bg: 'bg-green-500/10 border-green-500/30'
    };
  };

  const getFraudRiskStyle = (risk: string) => {
    if (risk === 'LOW') return {
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      icon: ShieldCheck,
      label: '🟢 LOW FRAUD RISK',
      barColor: 'bg-green-500',
    };
    if (risk === 'MEDIUM') return {
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/30',
      icon: Shield,
      label: '🟡 MEDIUM FRAUD RISK',
      barColor: 'bg-orange-500',
    };
    return {
      color: 'text-red-500',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      icon: ShieldAlert,
      label: '🔴 HIGH FRAUD RISK',
      barColor: 'bg-red-500',
    };
  };

  const confirmDecision = async () => {
    if (!application || !decision) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`http://127.0.0.1:8000/api/bank/review/${application.id}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          decision: decision === 'approve' ? 'approved' : 'rejected',
          bank_notes: bankNotes,
        }),
      });
      setShowModal(false);
      navigate('/bank');
    } catch (err) {
      console.error('Failed to submit decision:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('appReview.loading')}</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground">{t('appReview.notFound')}</p>
          <button onClick={() => navigate('/bank')} className="mt-4 px-6 py-2 bg-accent text-white rounded-xl">
            {t('appReview.backToDashboard')}
          </button>
        </div>
      </div>
    );
  }

  const riskColors = getRiskColor(application.risk_level);
  const recommendation = getRecommendation(application.credit_score);
  const RecommendationIcon = recommendation.icon;
  const cashFlow = application.monthly_income - application.monthly_expenses;
  const confidenceBadge = getConfidenceBadge(application.monthly_income, application.monthly_expenses);
  const fraudData = application.fraud_analysis;
  const fraudStyle = fraudData ? getFraudRiskStyle(fraudData.fraud_risk) : null;

  return (
    <div className="min-h-screen bg-background">

      {/* TOP BAR */}
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/bank')} className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-accent/10 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t('appReview.backToDashboard')}
          </button>
          <Logo size="sm" />
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">

        {/* APPLICANT PROFILE CARD */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-accent/10 to-transparent blur-3xl"></div>
          <div className="relative grid md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold">
                  {application.business_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold mb-1">{application.business_name}</h1>
                  <p className="text-muted-foreground">{t('appReview.owner')}: {application.owner_name}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{application.phone_number}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{application.district}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  <span>{application.business_type} — {application.years_in_business} {t('appReview.yearsInBusiness')}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{t('appReview.applied')}: {application.created_at}</span>
                </div>
              </div>
            </div>

            {/* Loan Details */}
            <div className="bg-muted/30 rounded-2xl p-6 space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">{t('appReview.loanAmount')}</div>
                <div className="text-3xl font-bold">LKR {application.amount_requested.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">{t('bank.purpose')}</div>
                <div className="font-semibold">{formatPurpose(application.purpose)}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">{t('appReview.repaymentPeriod')}</div>
                <div className="font-semibold">{application.repayment_period} {t('loans.months')}</div>
              </div>
              {application.description && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">{t('appReview.description')}</div>
                  <div className="text-sm">{application.description}</div>
                </div>
              )}
              <div className="pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground mb-2">{t('loans.status')}</div>
                {application.status === 'pending' && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20 font-semibold">
                    <Clock className="w-4 h-4" />{t('loans.pending')}
                  </span>
                )}
                {application.status === 'approved' && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-500 border border-green-500/20 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />{t('loans.approved')}
                  </span>
                )}
                {application.status === 'rejected' && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 font-semibold">
                    <XCircle className="w-4 h-4" />{t('loans.rejected')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* CREDIT SCORE */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1 bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold mb-6">{t('appReview.creditScore')}</h2>
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle cx="96" cy="96" r="80" fill="none" stroke="currentColor" strokeWidth="12" className="text-muted/20" />
                  <motion.circle
                    cx="96" cy="96" r="80" fill="none" stroke="url(#scoreGradient2)"
                    strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${(application.credit_score / 100) * 502} 502`}
                    initial={{ strokeDasharray: '0 502' }}
                    animate={{ strokeDasharray: `${(application.credit_score / 100) * 502} 502` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                  />
                  <defs>
                    <linearGradient id="scoreGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className={`text-5xl font-bold ${riskColors.text}`}>{application.credit_score}</div>
                  <div className="text-sm text-muted-foreground">/100</div>
                </div>
              </div>
            </div>
            <div className={`text-center px-4 py-2 rounded-full ${riskColors.bg} ${riskColors.text} border ${riskColors.border} font-semibold mb-6`}>
              {application.risk_level} {t('appReview.risk')}
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('appReview.yearsInBusiness')}</span>
                <span className="font-semibold">{application.years_in_business}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('appReview.businessType')}</span>
                <span className="font-semibold capitalize">{application.business_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('appReview.cashFlow')}</span>
                <span className={`font-semibold ${cashFlow >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {cashFlow >= 0 ? t('appReview.positive') : t('appReview.negative')}
                </span>
              </div>
            </div>
          </motion.div>

          {/* FINANCIAL SUMMARY */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold mb-4">{t('appReview.financialSummary')}</h2>

            {/* CONFIDENCE BADGE */}
            <div className={`flex items-start gap-3 p-4 rounded-xl border mb-4 ${confidenceBadge.bg}`}>
              <div className="flex-1">
                <div className={`font-bold text-sm ${confidenceBadge.color}`}>
                  {confidenceBadge.label}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {confidenceBadge.desc}
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">{t('dashboard.monthlyIncome')}</span>
                </div>
                <div className="text-2xl font-bold">LKR {application.monthly_income.toLocaleString()}</div>
              </div>
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-orange-500" />
                  <span className="text-sm text-muted-foreground">{t('dashboard.monthlyExpenses')}</span>
                </div>
                <div className="text-2xl font-bold">LKR {application.monthly_expenses.toLocaleString()}</div>
              </div>
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-muted-foreground">{t('appReview.netCashFlow')}</span>
                </div>
                <div className={`text-2xl font-bold ${cashFlow >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  LKR {cashFlow.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="bg-muted/30 rounded-xl p-6">
              <h3 className="font-semibold mb-4">{t('appReview.loanRepaymentAnalysis')}</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">{t('appReview.loanAmount')}</div>
                  <div className="font-bold">LKR {application.amount_requested.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">{t('loans.monthlyPayment')}</div>
                  <div className="font-bold">LKR {Math.round(application.amount_requested / application.repayment_period).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">{t('appReview.debtToIncome')}</div>
                  <div className={`font-bold ${(Math.round(application.amount_requested / application.repayment_period) / application.monthly_income) < 0.3 ? 'text-green-500' : 'text-orange-500'}`}>
                    {application.monthly_income > 0
                      ? `${((Math.round(application.amount_requested / application.repayment_period) / application.monthly_income) * 100).toFixed(1)}%`
                      : 'N/A'
                    }
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* AI FRAUD DETECTION - NEW SECTION                          */}
        {/* ═══════════════════════════════════════════════════════════ */}
        {fraudData && fraudStyle && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className={`bg-card rounded-2xl border-2 p-6 ${fraudStyle.border}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${fraudStyle.bg}`}>
                <fraudStyle.icon className={`w-6 h-6 ${fraudStyle.color}`} />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  AI Fraud Detection
                  <span className={`text-xs px-2 py-0.5 rounded-full ${fraudStyle.bg} ${fraudStyle.color} font-semibold`}>
                    AI POWERED
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  Automated analysis of {fraudData.total_checks} fraud indicators
                </p>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${fraudStyle.color}`}>{fraudData.fraud_score}</div>
                <div className="text-xs text-muted-foreground">Fraud Score /100</div>
              </div>
            </div>

            {/* Fraud Score Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-sm font-bold ${fraudStyle.color}`}>{fraudStyle.label}</span>
                <span className="text-xs text-muted-foreground">
                  {fraudData.flags_triggered} of {fraudData.total_checks} checks flagged
                </span>
              </div>
              <div className="w-full h-3 bg-muted/30 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${fraudData.fraud_score}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className={`h-full rounded-full ${fraudStyle.barColor}`}
                />
              </div>
            </div>

            {/* Fraud Flags */}
            {fraudData.flags.length > 0 ? (
              <div className="space-y-3">
                {fraudData.flags.map((flag, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className={`flex items-start gap-3 p-4 rounded-xl border ${
                      flag.type === 'danger'
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-orange-500/10 border-orange-500/30'
                    }`}
                  >
                    {flag.type === 'danger' ? (
                      <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className={`font-semibold text-sm ${
                        flag.type === 'danger' ? 'text-red-500' : 'text-orange-500'
                      }`}>
                        {flag.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {flag.detail}
                      </div>
                    </div>
                    <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-semibold ${
                      flag.type === 'danger'
                        ? 'bg-red-500/20 text-red-500'
                        : 'bg-orange-500/20 text-orange-500'
                    }`}>
                      {flag.type === 'danger' ? 'HIGH' : 'MEDIUM'}
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <ShieldCheck className="w-5 h-5 text-green-500" />
                <div>
                  <div className="font-semibold text-sm text-green-500">No Fraud Indicators Detected</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    All {fraudData.total_checks} automated checks passed. Transaction data appears legitimate.
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* AI RECOMMENDATION */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={`bg-card rounded-2xl border-2 p-8 ${recommendation.bg}`}>
          <div className="flex items-start gap-4 mb-6">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
              recommendation.text === t('appReview.approve') ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
              recommendation.text === t('appReview.review') ? 'bg-gradient-to-br from-orange-500 to-yellow-500' :
              'bg-gradient-to-br from-red-500 to-orange-500'
            }`}>
              <RecommendationIcon className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{t('appReview.aiRecommendation')}: <span className={recommendation.color}>{recommendation.text}</span></h2>
              <p className="text-muted-foreground">{t('appReview.basedOn')} <strong>{application.credit_score}/100</strong> {t('appReview.andFinancialData')}</p>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${recommendation.color}`}>{application.credit_score}%</div>
              <div className="text-sm text-muted-foreground">{t('appReview.creditScore')}</div>
            </div>
          </div>
          <div className="bg-muted/30 rounded-xl p-6">
            <h3 className="font-semibold mb-4">{t('appReview.keyFactors')}:</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                {application.credit_score >= 70 ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                <span>{t('appReview.creditScore')}: {application.credit_score}/100</span>
              </div>
              <div className="flex items-center gap-2">
                {cashFlow >= 0 ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                <span>{t('appReview.cashFlow')}: {cashFlow >= 0 ? t('appReview.positive') : t('appReview.negative')}</span>
              </div>
              <div className="flex items-center gap-2">
                {application.years_in_business >= 2 ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-orange-500" />}
                <span>{t('appReview.yearsInBusiness')}: {application.years_in_business}</span>
              </div>
              <div className="flex items-center gap-2">
                {application.monthly_income > application.monthly_expenses ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                <span>{t('appReview.incomeVsExpenses')}: {application.monthly_income > application.monthly_expenses ? t('appReview.profitable') : t('appReview.loss')}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ACTION BUTTONS */}
        {application.status === 'pending' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => { setDecision('reject'); setShowModal(true); }}
              className="px-8 py-4 rounded-xl border-2 border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-500 transition-all duration-300 flex items-center gap-2"
            >
              <XCircle className="w-5 h-5" />
              {t('appReview.rejectApplication')}
            </button>
            <button
              onClick={() => { setDecision('approve'); setShowModal(true); }}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-2xl hover:shadow-green-500/30 transition-all duration-300 hover:scale-105 flex items-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              {t('appReview.approveApplication')}
            </button>
          </motion.div>
        )}
      </main>

      {/* CONFIRMATION MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-3xl border border-border p-8 max-w-md w-full">
            <div className={`w-16 h-16 rounded-2xl mb-6 flex items-center justify-center mx-auto ${
              decision === 'approve' ? 'bg-gradient-to-br from-green-500 to-emerald-500' : 'bg-gradient-to-br from-red-500 to-orange-500'
            }`}>
              {decision === 'approve' ? <CheckCircle2 className="w-8 h-8 text-white" /> : <XCircle className="w-8 h-8 text-white" />}
            </div>
            <h2 className="text-2xl font-bold text-center mb-4">
              {decision === 'approve' ? t('appReview.approveConfirmTitle') : t('appReview.rejectConfirmTitle')}
            </h2>
            <p className="text-muted-foreground text-center mb-4">
              {decision === 'approve' ? t('appReview.approveConfirmText') : t('appReview.rejectConfirmText')}
            </p>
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
              <button onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 rounded-xl border border-border hover:bg-accent/10 transition-all">
                {t('common.cancel')}
              </button>
              <button
                onClick={confirmDecision}
                disabled={submitting}
                className={`flex-1 px-6 py-3 rounded-xl text-white transition-all disabled:opacity-50 ${
                  decision === 'approve'
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                    : 'bg-gradient-to-r from-red-500 to-orange-500'
                }`}
              >
                {submitting ? t('appReview.submitting') : t('appReview.confirm')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}