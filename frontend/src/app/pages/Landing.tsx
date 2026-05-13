import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Brain, 
  TrendingUp, 
  Shield, 
  CheckCircle2,
  BarChart3,
  Zap,
  Lock,
  Star,
  Twitter,
  Linkedin,
  Github
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/Logo';

export function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: 'AI Risk Analysis',
      description: 'Advanced machine learning algorithms analyze financial patterns to deliver accurate credit assessments in seconds.'
    },
    {
      icon: TrendingUp,
      title: 'Real-Time Financial Insights',
      description: 'Monitor business performance with live data visualization and predictive analytics for informed decision-making.'
    },
    {
      icon: Shield,
      title: 'Secure Bank Integration',
      description: 'Enterprise-grade encryption and compliance with industry standards ensure your financial data stays protected.'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Business Data Input',
      description: 'Connect your financial accounts securely and provide basic business information.'
    },
    {
      number: '02',
      title: 'AI Score Generation',
      description: 'Our AI engine analyzes your data and generates a comprehensive credit score in real-time.'
    },
    {
      number: '03',
      title: 'Loan Decision Support',
      description: 'Banks receive detailed reports with AI recommendations for faster loan approvals.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'CEO, TechStart Inc',
      content: 'FinSecure helped us secure funding 3x faster than traditional methods. The AI-powered insights are game-changing.',
      rating: 5
    },
    {
      name: 'Michael Rodriguez',
      role: 'Loan Officer, Capital Bank',
      content: 'The risk assessment accuracy is outstanding. We\'ve reduced loan processing time by 60% since implementing FinSecure.',
      rating: 5
    },
    {
      name: 'Emily Watson',
      role: 'CFO, GrowthCo',
      content: 'Finally, a platform that understands modern businesses. The dashboard gives us insights we never had before.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Logo size="md" />
          </motion.div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-foreground/70 hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-foreground/70 hover:text-foreground transition-colors">How It Works</a>
            <a href="#testimonials" className="text-foreground/70 hover:text-foreground transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-2 rounded-xl border border-border hover:bg-accent/10 transition-all duration-300"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg hover:shadow-accent/30 transition-all duration-300 hover:scale-105"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-block px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 mb-6">
                <span className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  AI-Powered Credit Intelligence
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                <span className="bg-gradient-to-r from-primary via-accent to-cyan-500 bg-clip-text text-transparent">
                  Smarter Credit Decisions
                </span>
                <br />
                Powered by AI
              </h1>
              
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Transform your lending process with intelligent credit scoring. 
                Fast, accurate, and secure financial assessments that help businesses 
                grow and banks lend with confidence.
              </p>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate('/register')}
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white hover:shadow-2xl hover:shadow-accent/40 transition-all duration-300 hover:scale-105 flex items-center gap-2 group"
                >
                  Get Started Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-8 py-4 rounded-xl border-2 border-primary text-primary hover:bg-primary/5 transition-all duration-300"
                >
                  Login
                </button>
              </div>

              <div className="flex items-center gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold text-primary">98%</div>
                  <div className="text-sm text-muted-foreground">Accuracy Rate</div>
                </div>
                <div className="w-px h-12 bg-border"></div>
                <div>
                  <div className="text-3xl font-bold text-accent">60s</div>
                  <div className="text-sm text-muted-foreground">Avg. Processing</div>
                </div>
                <div className="w-px h-12 bg-border"></div>
                <div>
                  <div className="text-3xl font-bold text-cyan-500">10k+</div>
                  <div className="text-sm text-muted-foreground">Businesses</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl"></div>
              <div className="relative bg-card/50 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">
                <div className="space-y-4">
                  {/* Mock Dashboard Preview */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="font-semibold">Dashboard Overview</div>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-primary to-accent rounded-2xl p-6 text-white">
                    <div className="text-sm opacity-80 mb-2">Credit Score</div>
                    <div className="text-5xl font-bold mb-4">782</div>
                    <div className="inline-block px-3 py-1 bg-green-500/20 rounded-full text-sm">
                      Low Risk
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Revenue', value: '$2.4M', trend: '+12%' },
                      { label: 'Expenses', value: '$1.8M', trend: '-5%' },
                      { label: 'Cash Flow', value: '$600K', trend: '+18%' },
                      { label: 'Loans', value: '3 Active', trend: 'On Track' }
                    ].map((item, i) => (
                      <div key={i} className="bg-muted/50 rounded-xl p-4">
                        <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                        <div className="font-semibold mb-1">{item.value}</div>
                        <div className="text-xs text-green-500">{item.trend}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
              Features
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Intelligent Credit Solutions
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powered by advanced AI and designed for the modern financial ecosystem
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="bg-card rounded-2xl p-8 border border-border hover:border-accent/50 transition-all duration-300 hover:shadow-xl hover:shadow-accent/10 h-full">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-block px-4 py-2 rounded-full bg-accent/10 text-accent mb-4">
              How It Works
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Simple, Fast, Powerful
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get your credit score in three easy steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-accent to-transparent -translate-x-1/2 z-0"></div>
                )}
                
                <div className="relative bg-card rounded-2xl p-8 border border-border hover:border-accent/50 transition-all duration-300">
                  <div className="text-6xl font-bold text-accent/20 mb-4">{step.number}</div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                  <CheckCircle2 className="w-8 h-8 text-green-500 mt-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
              Testimonials
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Trusted by Thousands
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              See what our customers have to say about FinSecure
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-2xl p-8 border border-border hover:shadow-xl hover:shadow-accent/10 transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden bg-gradient-to-br from-primary via-accent to-cyan-500 rounded-3xl p-12 md:p-16 text-center text-white"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30"></div>
            
            <div className="relative">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Transform Your Lending?
              </h2>
              <p className="text-xl mb-8 opacity-90">
                Join thousands of businesses and banks using FinSecure
              </p>
              <button
                onClick={() => navigate('/register')}
                className="px-10 py-4 bg-white text-primary rounded-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 font-semibold inline-flex items-center gap-2"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Logo size="md" className="mb-4" />
              <p className="text-muted-foreground text-sm">
                AI-powered credit scoring platform for modern businesses.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="hover:text-foreground cursor-pointer transition-colors">Features</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Pricing</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Security</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">API</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="hover:text-foreground cursor-pointer transition-colors">About</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Blog</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Careers</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Contact</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted hover:bg-accent/10 flex items-center justify-center cursor-pointer transition-colors">
                  <Twitter className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-xl bg-muted hover:bg-accent/10 flex items-center justify-center cursor-pointer transition-colors">
                  <Linkedin className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-xl bg-muted hover:bg-accent/10 flex items-center justify-center cursor-pointer transition-colors">
                  <Github className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <div>© 2026 FinSecure. All rights reserved.</div>
            <div className="flex gap-6">
              <div className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</div>
              <div className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</div>
              <div className="hover:text-foreground cursor-pointer transition-colors">Cookie Policy</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}