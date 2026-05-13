import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowLeft, Download, Printer, Building2, Phone,
  MapPin, Calendar, TrendingUp, CheckCircle2,
  Award, Shield, FileText, XCircle
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/Logo';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Report data interface
interface ReportData {
  business_name: string;
  owner_name: string;
  phone_number: string;
  district: string;
  business_type: string;
  years_in_business: number;
  monthly_income: number;
  monthly_expenses: number;
  credit_score: number;
  risk_level: string;
  score_history: { month: string; score: number }[];
  total_income: number;
  total_expenses: number;
}

export function CreditReport() {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  // Generate unique report ID
  const reportId = `FSR-2026-${Date.now().toString().slice(-6)}`;
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  // Fetch report data from Django backend
  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) { navigate('/login'); return; }

        const res = await fetch('http://127.0.0.1:8000/api/credit-report/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) { navigate('/login'); return; }

        const data = await res.json();
        setReportData(data);
      } catch (err) {
        console.error('Failed to fetch report:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  // Get color based on risk level
  const getRiskColor = (risk: string) => {
    if (risk === 'Low') return 'text-green-500';
    if (risk === 'Medium') return 'text-orange-500';
    return 'text-red-500';
  };

  // Get recommendation based on score
  const getRecommendation = (score: number) => {
    if (score >= 70) return { text: 'RECOMMENDED FOR APPROVAL', color: 'text-green-500', bg: 'from-green-500/10 to-emerald-500/10 border-green-500/30' };
    if (score >= 40) return { text: 'REQUIRES FURTHER REVIEW', color: 'text-orange-500', bg: 'from-orange-500/10 to-yellow-500/10 border-orange-500/30' };
    return { text: 'HIGH RISK - NOT RECOMMENDED', color: 'text-red-500', bg: 'from-red-500/10 to-orange-500/10 border-red-500/30' };
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Generating report...</p>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground">No report data found</p>
          <button onClick={() => navigate('/business')} className="mt-4 px-6 py-2 bg-accent text-white rounded-xl">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const recommendation = getRecommendation(reportData.credit_score);
  const cashFlow = reportData.monthly_income - reportData.monthly_expenses;

  return (
    <div className="min-h-screen bg-background">

      {/* ── TOP BAR ── */}
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6 print:hidden">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-accent/10 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <Logo size="sm" />
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-accent/10 transition-all">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg transition-all">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </header>

      {/* ── REPORT CONTENT ── */}
      <main className="max-w-5xl mx-auto p-8">
        <div className="bg-card rounded-3xl border border-border overflow-hidden">

          {/* ── REPORT HEADER ── */}
          <div className="bg-gradient-to-r from-primary to-accent p-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">AI Credit Evaluation Report</h1>
                <p className="text-white/80">Comprehensive Financial Assessment & Risk Analysis</p>
              </div>
              <div className="text-right">
                <div className="text-sm opacity-80 mb-1">Report ID</div>
                <div className="font-mono font-semibold">{reportId}</div>
                <div className="text-sm opacity-80 mt-3 mb-1">Generated</div>
                <div className="text-sm">{generatedDate}</div>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">

            {/* ── BUSINESS INFORMATION ── */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-6">
                <Building2 className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Business Information</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6 bg-muted/30 rounded-2xl p-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Business Name</div>
                    <div className="font-semibold text-lg">{reportData.business_name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Owner Name</div>
                    <div className="font-semibold">{reportData.owner_name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{reportData.phone_number}</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{reportData.district}</span>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Business Type</div>
                    <div className="font-semibold capitalize">{reportData.business_type}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{reportData.years_in_business} years in business</span>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ── CREDIT SCORE ── */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="flex items-center gap-2 mb-6">
                <Award className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Credit Score Analysis</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {/* Score Card */}
                <div className={`md:col-span-1 rounded-2xl p-6 text-white text-center ${
                  reportData.risk_level === 'Low' ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                  reportData.risk_level === 'Medium' ? 'bg-gradient-to-br from-orange-500 to-yellow-500' :
                  'bg-gradient-to-br from-red-500 to-orange-500'
                }`}>
                  <div className="text-sm opacity-90 mb-2">Credit Score</div>
                  <div className="text-6xl font-bold mb-2">{reportData.credit_score}</div>
                  <div className="text-2xl opacity-90 mb-4">/100</div>
                  <div className="inline-block px-4 py-2 bg-white/20 rounded-full font-semibold">
                    {reportData.risk_level} Risk
                  </div>
                </div>

                {/* Score Details */}
                <div className="md:col-span-2 space-y-4">
                  <div className={`rounded-xl p-4 ${
                    reportData.risk_level === 'Low' ? 'bg-green-500/10 border border-green-500/20' :
                    reportData.risk_level === 'Medium' ? 'bg-orange-500/10 border border-orange-500/20' :
                    'bg-red-500/10 border border-red-500/20'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`font-semibold ${getRiskColor(reportData.risk_level)}`}>Risk Assessment</span>
                      <span className={`text-2xl font-bold ${getRiskColor(reportData.risk_level)}`}>{reportData.risk_level}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {reportData.risk_level === 'Low' && 'Excellent creditworthiness with minimal default risk.'}
                      {reportData.risk_level === 'Medium' && 'Moderate creditworthiness. Some risk factors present.'}
                      {reportData.risk_level === 'High' && 'High risk profile. Significant concerns identified.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/30 rounded-xl p-4">
                      <div className="text-sm text-muted-foreground mb-1">Monthly Income</div>
                      <div className="text-xl font-bold">LKR {reportData.monthly_income.toLocaleString()}</div>
                    </div>
                    <div className="bg-muted/30 rounded-xl p-4">
                      <div className="text-sm text-muted-foreground mb-1">Net Cash Flow</div>
                      <div className={`text-xl font-bold ${cashFlow >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        LKR {cashFlow.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ── SCORE HISTORY CHART ── */}
            {reportData.score_history.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold">Score History</h2>
                </div>
                <div className="bg-muted/30 rounded-2xl p-6">
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={reportData.score_history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                      <XAxis dataKey="month" stroke="currentColor" className="text-muted-foreground" />
                      <YAxis stroke="currentColor" className="text-muted-foreground" domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                      <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.section>
            )}

            {/* ── FINANCIAL SUMMARY ── */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="flex items-center gap-2 mb-6">
                <Shield className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Financial Summary</h2>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-muted/30 rounded-xl p-4">
                  <div className="text-sm text-muted-foreground mb-1">Monthly Income</div>
                  <div className="text-xl font-bold">LKR {reportData.monthly_income.toLocaleString()}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-4">
                  <div className="text-sm text-muted-foreground mb-1">Monthly Expenses</div>
                  <div className="text-xl font-bold">LKR {reportData.monthly_expenses.toLocaleString()}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-4">
                  <div className="text-sm text-muted-foreground mb-1">Net Cash Flow</div>
                  <div className={`text-xl font-bold ${cashFlow >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    LKR {cashFlow.toLocaleString()}
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ── AI RECOMMENDATION ── */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <div className="flex items-center gap-2 mb-6">
                <FileText className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">AI Recommendation</h2>
              </div>
              <div className={`bg-gradient-to-br ${recommendation.bg} border-2 rounded-2xl p-8`}>
                <div className="flex items-start gap-6 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                    reportData.risk_level === 'Low' ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                    reportData.risk_level === 'Medium' ? 'bg-gradient-to-br from-orange-500 to-yellow-500' :
                    'bg-gradient-to-br from-red-500 to-orange-500'
                  }`}>
                    {reportData.risk_level === 'Low' ? <CheckCircle2 className="w-8 h-8 text-white" /> : <XCircle className="w-8 h-8 text-white" />}
                  </div>
                  <div className="flex-1">
                    <div className={`text-3xl font-bold mb-2 ${recommendation.color}`}>
                      {recommendation.text}
                    </div>
                    <p className="text-muted-foreground">
                      Based on AI analysis of financial data, credit history, and risk factors.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${recommendation.color}`}>{reportData.credit_score}</div>
                    <div className="text-sm text-muted-foreground">Credit Score</div>
                  </div>
                </div>

                {/* Key Factors */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-card/50 rounded-xl p-4">
                    <h3 className="font-semibold mb-3">Strengths</h3>
                    <ul className="space-y-2">
                      {reportData.credit_score >= 70 && (
                        <li className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span>Good credit score ({reportData.credit_score}/100)</span>
                        </li>
                      )}
                      {cashFlow >= 0 && (
                        <li className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span>Positive cash flow</span>
                        </li>
                      )}
                      {reportData.years_in_business >= 2 && (
                        <li className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span>{reportData.years_in_business} years in business</span>
                        </li>
                      )}
                      {reportData.monthly_income > reportData.monthly_expenses && (
                        <li className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span>Income exceeds expenses</span>
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="bg-card/50 rounded-xl p-4">
                    <h3 className="font-semibold mb-3">Considerations</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 text-sm">
                        <div className="w-4 h-4 rounded-full bg-blue-500/20 mt-0.5" />
                        <span>Monitor market conditions</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm">
                        <div className="w-4 h-4 rounded-full bg-blue-500/20 mt-0.5" />
                        <span>Verify asset valuations</span>
                      </li>
                      <li className="flex items-start gap-2 text-sm">
                        <div className="w-4 h-4 rounded-full bg-blue-500/20 mt-0.5" />
                        <span>Review business plan viability</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ── FOOTER ── */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="border-t border-border pt-8">
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Generated By</div>
                  <div className="font-semibold mb-1">FinSecure AI System</div>
                  <div className="text-sm text-muted-foreground">Automated Credit Analysis Platform</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Business</div>
                  <div className="font-semibold mb-1">{reportData.business_name}</div>
                  <div className="text-sm text-muted-foreground">{reportData.owner_name}</div>
                </div>
              </div>
              <div className="mt-8 p-6 bg-muted/20 rounded-xl">
                <p className="text-sm text-muted-foreground text-center">
                  This report is generated by FinSecure's AI algorithm. All data is encrypted and secured.
                  This document contains confidential information for authorized personnel only.
                </p>
                <div className="text-center mt-4 text-xs text-muted-foreground">
                  Report ID: {reportId} | Generated: {generatedDate}
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </main>
    </div>
  );
}