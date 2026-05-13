import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Brain, TrendingUp, Shield, DollarSign,
  MessageCircle, Send, Bot, User,
  BarChart3, AlertCircle, CheckCircle, XCircle,
  Zap, Target, Activity
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/Logo';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, Cell
} from 'recharts';

interface Message {
  role: 'user' | 'bot';
  text: string;
  time: string;
}

export function AIAnalysis() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: "👋 Hello! I'm your FinSecure AI Assistant. I can help you with loan advice, credit score improvement, and financial guidance. What would you like to know?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://127.0.0.1:8000/api/ai-analysis/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) { navigate('/login'); return; }
        const data = await res.json();
        setAnalysisData(data);
      } catch (err) {
        console.error('Failed to fetch analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || chatLoading) return;
    const userMsg: Message = {
      role: 'user',
      text: inputMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setChatLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/chatbot/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputMessage }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.reply, time: data.timestamp }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: '❌ Sorry, I could not process your request. Please try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading AI Analysis...</p>
        </div>
      </div>
    );
  }

  const score = analysisData?.credit_score || 0;
  const riskLevel = analysisData?.risk_level || 'Medium';
  const featureImportance = analysisData?.feature_importance || [];
  const aiInsights = analysisData?.ai_insights || [];
  const loanRec = analysisData?.loan_recommendation || {};
  const financial = analysisData?.financial_health || {};
  const modelInfo = analysisData?.model_info || {};
  const modelMetrics = analysisData?.model_metrics || {};
  const riskProbs = analysisData?.risk_probabilities || {};

  const radarData = [
    { subject: 'Cash Flow', value: Math.min(100, (financial.cash_flow / financial.monthly_income * 100) + 50 || 50) },
    { subject: 'Income', value: Math.min(100, financial.monthly_income / 3000 || 50) },
    { subject: 'Stability', value: score },
    { subject: 'History', value: Math.min(100, (analysisData?.years || 1) * 10) },
    { subject: 'Transactions', value: Math.min(100, financial.transaction_count * 5 || 20) },
  ];

  return (
    <div className="min-h-screen bg-background">

      {/* TOP BAR */}
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Logo size="sm" />
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent" />
            <h1 className="text-lg font-semibold">AI Analysis</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => navigate('/business')} className="px-4 py-2 rounded-xl border border-border hover:bg-accent/10 transition-all text-sm">
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">

        {/* MODEL BANNER */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary to-accent rounded-2xl p-6 text-white"
        >
          <div className="mb-4">
            <h2 className="text-2xl font-bold">🤖 Gradient Boosting + Random Forest Ensemble</h2>
            <p className="text-white/70 text-sm mt-1">Trained on Sri Lankan Business Data • Model v3.0</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold">{modelInfo.accuracy || 99}%</div>
              <div className="text-white/70 text-sm mt-1">RF Accuracy</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold">97.65%</div>
              <div className="text-white/70 text-sm mt-1">GB R² Score</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold">{modelInfo.training_samples || 1000}+</div>
              <div className="text-white/70 text-sm mt-1">Training Samples</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold">{modelInfo.features_used || 8}</div>
              <div className="text-white/70 text-sm mt-1">Features</div>
            </div>
          </div>
        </motion.div>

        {/* MODEL PERFORMANCE METRICS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-card rounded-2xl border border-border p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Brain className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">ML Model Performance Metrics</h2>
            <span className="ml-auto text-xs bg-green-500/10 text-green-500 px-3 py-1 rounded-full font-semibold">Expert Level</span>
          </div>
          <div className="grid md:grid-cols-3 gap-6">

            {/* Accuracy Bars */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Model Accuracy</h3>
              {[
                { label: 'Random Forest Accuracy', value: modelMetrics.risk_accuracy || 99, color: 'bg-green-500' },
                { label: 'Gradient Boosting R²', value: modelMetrics.score_r2 || 97.65, color: 'bg-blue-500' },
                { label: 'Cross Validation Score', value: modelMetrics.cv_mean || 99.25, color: 'bg-purple-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-bold">{item.value}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1.5, delay: 0.3 }}
                      className={`h-2 rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Confusion Matrix */}
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Confusion Matrix</h3>
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-muted-foreground">Actual\Pred</th>
                    <th className="p-2 text-green-500">Low</th>
                    <th className="p-2 text-orange-500">Medium</th>
                    <th className="p-2 text-red-500">High</th>
                  </tr>
                </thead>
                <tbody>
                  {['Low', 'Medium', 'High'].map((label, i) => (
                    <tr key={label}>
                      <td className={`p-2 font-semibold ${i === 0 ? 'text-green-500' : i === 1 ? 'text-orange-500' : 'text-red-500'}`}>{label}</td>
                      {(modelMetrics.confusion_matrix?.[i] || [0, 0, 0]).map((val: number, j: number) => (
                        <td key={j} className={`p-2 text-center rounded font-bold ${i === j ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Precision & Recall */}
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Precision & Recall</h3>
              <div className="space-y-3">
                {[
                  { label: 'Low Risk', precision: modelMetrics.precision_low || 99, recall: modelMetrics.recall_low || 99, color: 'text-green-500' },
                  { label: 'Medium Risk', precision: modelMetrics.precision_medium || 98, recall: modelMetrics.recall_medium || 98, color: 'text-orange-500' },
                  { label: 'High Risk', precision: modelMetrics.precision_high || 99, recall: modelMetrics.recall_high || 99, color: 'text-red-500' },
                ].map((item) => (
                  <div key={item.label} className="bg-muted/30 rounded-xl p-3">
                    <div className={`font-semibold text-sm mb-2 ${item.color}`}>{item.label}</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-muted-foreground">Precision: </span><span className="font-bold">{item.precision}%</span></div>
                      <div><span className="text-muted-foreground">Recall: </span><span className="font-bold">{item.recall}%</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* SCORE + RISK + LOAN */}
        <div className="grid md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-border p-6 text-center"
          >
            <div className="flex items-center gap-2 mb-4 justify-center">
              <Target className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Credit Score</h2>
            </div>
            <div className={`text-7xl font-bold mb-2 ${score >= 70 ? 'text-green-500' : score >= 40 ? 'text-orange-500' : 'text-red-500'}`}>{score}</div>
            <div className="text-muted-foreground mb-4">out of 100</div>
            <div className={`inline-block px-4 py-2 rounded-full font-semibold text-sm ${
              riskLevel === 'Low' ? 'bg-green-500/10 text-green-500' :
              riskLevel === 'Medium' ? 'bg-orange-500/10 text-orange-500' :
              'bg-red-500/10 text-red-500'
            }`}>{riskLevel} Risk</div>
            <div className="mt-4 text-sm text-muted-foreground">
              Default Probability: <span className="font-bold text-foreground">{analysisData?.probability_default}%</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl border border-border p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Risk Probabilities</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Low Risk', value: riskProbs['Low'] || 0, color: 'bg-green-500' },
                { label: 'Medium Risk', value: riskProbs['Medium'] || 0, color: 'bg-orange-500' },
                { label: 'High Risk', value: riskProbs['High'] || 0, color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-bold">{item.value}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={`h-3 rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-card rounded-2xl border border-border p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Loan Recommendation</h2>
            </div>
            <div className="space-y-3">
              <div className={`text-center py-3 rounded-xl font-bold text-lg ${
                loanRec.recommendation === 'Approved' ? 'bg-green-500/10 text-green-500' :
                loanRec.recommendation === 'Review Required' ? 'bg-orange-500/10 text-orange-500' :
                'bg-red-500/10 text-red-500'
              }`}>{loanRec.recommendation || 'Calculating...'}</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-muted/30 rounded-xl p-3">
                  <div className="text-muted-foreground mb-1">Max Loan</div>
                  <div className="font-bold">LKR {(loanRec.recommended_amount || 0).toLocaleString()}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <div className="text-muted-foreground mb-1">Interest Rate</div>
                  <div className="font-bold">{loanRec.suggested_interest_rate || 0}%</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <div className="text-muted-foreground mb-1">Monthly Payment</div>
                  <div className="font-bold">LKR {(loanRec.monthly_payment_estimate || 0).toLocaleString()}</div>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <div className="text-muted-foreground mb-1">Affordability</div>
                  <div className={`font-bold ${loanRec.affordability_ratio < 50 ? 'text-green-500' : 'text-red-500'}`}>{loanRec.affordability_ratio || 0}%</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* FEATURE IMPORTANCE + RADAR */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-card rounded-2xl border border-border p-6"
          >
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Feature Importance</h2>
              <span className="text-xs text-muted-foreground ml-auto">Random Forest Analysis</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={featureImportance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis type="number" stroke="currentColor" className="text-muted-foreground" />
                <YAxis type="category" dataKey="feature" width={140} stroke="currentColor" className="text-muted-foreground" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                <Bar dataKey="importance" radius={[0, 8, 8, 0]}>
                  {featureImportance.map((_: any, index: number) => (
                    <Cell key={index} fill={`hsl(${220 + index * 15}, 70%, ${60 - index * 3}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-card rounded-2xl border border-border p-6"
          >
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Financial Health Radar</h2>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="currentColor" className="text-border" />
                <PolarAngleAxis dataKey="subject" stroke="currentColor" className="text-muted-foreground" tick={{ fontSize: 12 }} />
                <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* AI INSIGHTS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="bg-card rounded-2xl border border-border p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Zap className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">AI Financial Insights</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {aiInsights.map((insight: any, index: number) => (
              <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * index }}
                className={`flex items-start gap-3 p-4 rounded-xl border ${
                  insight.type === 'positive' ? 'bg-green-500/5 border-green-500/20' :
                  insight.type === 'warning' ? 'bg-orange-500/5 border-orange-500/20' :
                  'bg-red-500/5 border-red-500/20'
                }`}
              >
                {insight.type === 'positive' ? <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" /> :
                 insight.type === 'warning' ? <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" /> :
                 <XCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />}
                <div>
                  <div className="font-semibold text-sm mb-1">{insight.category}</div>
                  <div className="text-sm text-muted-foreground">{insight.message}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI CHATBOT */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="bg-card rounded-2xl border border-border overflow-hidden"
        >
          <div className="flex items-center gap-3 p-6 border-b border-border bg-gradient-to-r from-primary/10 to-accent/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold">FinSecure AI Assistant</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-muted-foreground">Online • Ready to help</span>
              </div>
            </div>
          </div>
          <div className="h-80 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'bot' ? 'bg-gradient-to-br from-primary to-accent' : 'bg-gradient-to-br from-green-500 to-emerald-500'
                }`}>
                  {msg.role === 'bot' ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white" />}
                </div>
                <div className={`max-w-xs lg:max-w-md ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm whitespace-pre-line ${
                    msg.role === 'bot' ? 'bg-muted/50 text-foreground rounded-tl-none' : 'bg-gradient-to-r from-primary to-accent text-white rounded-tr-none'
                  }`}>{msg.text}</div>
                  <div className="text-xs text-muted-foreground mt-1 px-1">{msg.time}</div>
                </div>
              </motion.div>
            ))}
            {chatLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-muted/50 px-4 py-3 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="px-6 pb-3 flex gap-2 flex-wrap">
            {['How to improve my score?', 'Am I eligible for a loan?', 'Reduce my expenses'].map((q) => (
              <button key={q} onClick={() => setInputMessage(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-border hover:bg-accent/10 transition-colors"
              >{q}</button>
            ))}
          </div>
          <div className="p-4 border-t border-border flex gap-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything about your finances..."
              className="flex-1 px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent transition-colors text-sm"
            />
            <button onClick={sendMessage} disabled={chatLoading || !inputMessage.trim()}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

      </main>
    </div>
  );
}