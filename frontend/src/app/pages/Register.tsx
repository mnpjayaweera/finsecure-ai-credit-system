import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, User, Mail, Lock, Phone, Building, MapPin, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { Logo } from '../components/Logo';

export function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    owner_name: '',
    email: '',
    password: '',
    phone_number: '',
    business_name: '',
    business_type: 'grocery',
    district: 'colombo',
    monthly_income: '',
    monthly_expenses: '',
    years_in_business: '1',
  });

  // Update form field
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit registration form to Django backend
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          monthly_income: parseFloat(formData.monthly_income),
          monthly_expenses: parseFloat(formData.monthly_expenses),
          years_in_business: parseInt(formData.years_in_business),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Save tokens and redirect to dashboard
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        setSuccess(true);
        setTimeout(() => navigate('/business'), 1500);
      } else {
        setError(data.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure Django is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-cyan-500/5"></div>
      <div className="absolute top-20 right-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-2xl"
      >
        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">

          {/* Back Button */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <Logo size="lg" className="mb-6" />

          <h1 className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-muted-foreground mb-8">Register your business to get started</p>

          {/* Success Message */}
          {success && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-green-50 border border-green-200 rounded-xl text-green-600">
              <CheckCircle className="w-4 h-4" />
              Account created! Redirecting to dashboard...
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">

            {/* ── PERSONAL INFO ── */}
            <div className="grid md:grid-cols-2 gap-4">

              {/* Owner Name */}
              <div>
                <label className="block text-sm mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    name="owner_name"
                    placeholder="Kumar Silva"
                    value={formData.owner_name}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm mb-2">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="tel"
                    name="phone_number"
                    placeholder="0771234567"
                    value={formData.phone_number}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-11 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* ── BUSINESS INFO ── */}
            <div className="border-t border-border pt-4">
              <p className="text-sm font-semibold text-muted-foreground mb-4">Business Information</p>

              {/* Business Name */}
              <div className="mb-4">
                <label className="block text-sm mb-2">Business Name</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    name="business_name"
                    placeholder="Kumar's Grocery Store"
                    value={formData.business_name}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">

                {/* Business Type */}
                <div>
                  <label className="block text-sm mb-2">Business Type</label>
                  <select
                    name="business_type"
                    value={formData.business_type}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="grocery">Grocery Shop</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="textile">Textile Shop</option>
                    <option value="hardware">Hardware Store</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="farmer">Farmer</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* District */}
                <div>
                  <label className="block text-sm mb-2">District</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="colombo">Colombo</option>
                      <option value="gampaha">Gampaha</option>
                      <option value="kalutara">Kalutara</option>
                      <option value="kandy">Kandy</option>
                      <option value="galle">Galle</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Monthly Income */}
                <div>
                  <label className="block text-sm mb-2">Monthly Income (LKR)</label>
                  <input
                    type="number"
                    name="monthly_income"
                    placeholder="250000"
                    value={formData.monthly_income}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>

                {/* Monthly Expenses */}
                <div>
                  <label className="block text-sm mb-2">Monthly Expenses (LKR)</label>
                  <input
                    type="number"
                    name="monthly_expenses"
                    placeholder="180000"
                    value={formData.monthly_expenses}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>

                {/* Years in Business */}
                <div>
                  <label className="block text-sm mb-2">Years in Business</label>
                  <input
                    type="number"
                    name="years_in_business"
                    placeholder="3"
                    value={formData.years_in_business}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-accent hover:underline"
            >
              Log In
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}