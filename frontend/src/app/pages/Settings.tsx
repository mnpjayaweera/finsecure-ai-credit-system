import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  User, Building2, Lock, LogOut,
  Save, Eye, EyeOff, CheckCircle, AlertCircle, Settings as SettingsIcon, Globe,
  Camera, Upload, FileText, MapPin, Image, Loader2, ExternalLink
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';

export function Settings() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isBusiness, setIsBusiness] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCert, setUploadingCert] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({
    owner_name: '', email: '', phone_number: '', district: '',
    business_name: '', business_type: '', monthly_income: '', monthly_expenses: '',
    years_in_business: '', business_photo: '', registration_certificate: '',
    business_address: '', business_latitude: '', business_longitude: '',
  });

  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) { navigate('/login'); return; }
        const res = await fetch('http://127.0.0.1:8000/api/settings/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) { navigate('/login'); return; }
        const data = await res.json();
        setIsBusiness(data.is_business);
        setProfile({
          owner_name: data.owner_name || '', email: data.email || '',
          phone_number: data.phone_number || '', district: data.district || '',
          business_name: data.business_name || '', business_type: data.business_type || '',
          monthly_income: data.monthly_income || '', monthly_expenses: data.monthly_expenses || '',
          years_in_business: data.years_in_business || '', business_photo: data.business_photo || '',
          registration_certificate: data.registration_certificate || '',
          business_address: data.business_address || '', business_latitude: data.business_latitude || '',
          business_longitude: data.business_longitude || '',
        });
      } catch (err) { console.error('Failed to fetch profile:', err); }
      finally { setLoading(false); }
    };
    fetchProfile();
  }, []);

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/settings/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.success) showMsg('success', 'Profile updated successfully!');
      else showMsg('error', 'Failed to update profile');
    } catch { showMsg('error', 'Something went wrong'); }
    finally { setSaving(false); }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const token = localStorage.getItem('access_token');
      const fd = new FormData();
      fd.append('photo', file);
      const res = await fetch('http://127.0.0.1:8000/api/upload-photo/', {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setProfile({ ...profile, business_photo: data.photo_url });
        showMsg('success', 'Business photo uploaded!');
      }
    } catch { showMsg('error', 'Failed to upload photo'); }
    finally { setUploadingPhoto(false); }
  };

  const handleUploadCert = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCert(true);
    try {
      const token = localStorage.getItem('access_token');
      const fd = new FormData();
      fd.append('certificate', file);
      const res = await fetch('http://127.0.0.1:8000/api/upload-certificate/', {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setProfile({ ...profile, registration_certificate: data.certificate_url });
        showMsg('success', 'Certificate uploaded!');
      }
    } catch { showMsg('error', 'Failed to upload certificate'); }
    finally { setUploadingCert(false); }
  };

  const handleChangePassword = async () => {
    if (passwords.new_password !== passwords.confirm_password) { showMsg('error', 'Passwords do not match'); return; }
    if (passwords.new_password.length < 6) { showMsg('error', 'Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/settings/change-password/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ current_password: passwords.current_password, new_password: passwords.new_password }),
      });
      const data = await res.json();
      if (data.success) {
        showMsg('success', 'Password changed!');
        setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      } else showMsg('error', data.error || 'Failed');
    } catch { showMsg('error', 'Something went wrong'); }
    finally { setSaving(false); }
  };

  const tabs = [
    { id: 'profile', label: 'Profile Info', icon: User },
    ...(isBusiness ? [{ id: 'business', label: 'Business Info', icon: Building2 }] : []),
    { id: 'password', label: 'Change Password', icon: Lock },
    { id: 'language', label: 'Language', icon: Globe },
  ];

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Logo size="sm" />
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            <h1 className="text-lg font-semibold">Settings</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <ThemeToggle />
          <button onClick={() => navigate(-1)} className="px-4 py-2 rounded-xl border border-border hover:bg-accent/10 transition-all text-sm">Back</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {message && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className={`mb-6 flex items-center gap-3 px-4 py-3 rounded-xl border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-600' : 'bg-red-500/10 border-red-500/30 text-red-600'}`}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{message.text}</span>
          </motion.div>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-1 space-y-2">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeTab === tab.id ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg' : 'hover:bg-accent/10 text-muted-foreground'}`}>
                <tab.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
            <button onClick={() => { localStorage.clear(); navigate('/login'); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-red-500/10 text-red-500 mt-4">
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>

          <div className="md:col-span-3">

            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center gap-2 mb-6">
                  <User className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Profile Information</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
                    <input type="text" value={profile.owner_name} onChange={(e) => setProfile({ ...profile, owner_name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                    <input type="email" value={profile.email} disabled className="w-full px-4 py-3 rounded-xl border border-border bg-muted/30 text-muted-foreground cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Phone Number</label>
                    <input type="text" value={profile.phone_number} onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">District</label>
                    <input type="text" value={profile.district} onChange={(e) => setProfile({ ...profile, district: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                  </div>
                  <button onClick={handleSaveProfile} disabled={saving} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50">
                    <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'business' && isBusiness && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Building2 className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-bold">Business Information</h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Business Name</label>
                      <input type="text" value={profile.business_name} onChange={(e) => setProfile({ ...profile, business_name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Business Type</label>
                      <input type="text" value={profile.business_type} onChange={(e) => setProfile({ ...profile, business_type: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Monthly Income</label>
                        <input type="number" value={profile.monthly_income} onChange={(e) => setProfile({ ...profile, monthly_income: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Monthly Expenses</label>
                        <input type="number" value={profile.monthly_expenses} onChange={(e) => setProfile({ ...profile, monthly_expenses: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Years in Business</label>
                      <input type="number" value={profile.years_in_business} onChange={(e) => setProfile({ ...profile, years_in_business: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                    </div>
                    <button onClick={handleSaveProfile} disabled={saving} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50">
                      <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Camera className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold">Business Photo</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">Upload a photo of your business/shop</p>
                  {profile.business_photo ? (
                    <div className="mb-4">
                      <img src={profile.business_photo} alt="Business" className="w-full max-w-md h-48 object-cover rounded-xl border border-border" />
                    </div>
                  ) : (
                    <div className="mb-4 w-full max-w-md h-48 rounded-xl border-2 border-dashed border-border flex items-center justify-center bg-muted/20">
                      <div className="text-center text-muted-foreground">
                        <Image className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No photo uploaded yet</p>
                      </div>
                    </div>
                  )}
                  <input ref={photoInputRef} type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
                  <button onClick={() => photoInputRef.current?.click()} disabled={uploadingPhoto} className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:bg-accent/10 transition-all disabled:opacity-50">
                    {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {uploadingPhoto ? 'Uploading...' : profile.business_photo ? 'Change Photo' : 'Upload Photo'}
                  </button>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold">Registration Certificate</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">Upload your business registration document</p>
                  {profile.registration_certificate ? (
                    <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div className="flex-1">
                        <div className="font-semibold text-sm text-green-600">Certificate Uploaded</div>
                        <div className="text-xs text-muted-foreground">Your certificate is on file</div>
                      </div>
                      <a href={profile.registration_certificate} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-accent hover:underline">
                        <ExternalLink className="w-4 h-4" /> View
                      </a>
                    </div>
                  ) : (
                    <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/30">
                      <AlertCircle className="w-5 h-5 text-orange-500" />
                      <div>
                        <div className="font-semibold text-sm text-orange-600">No Certificate Uploaded</div>
                        <div className="text-xs text-muted-foreground">Upload to improve loan approval chances</div>
                      </div>
                    </div>
                  )}
                  <input ref={certInputRef} type="file" accept="image/*,.pdf" onChange={handleUploadCert} className="hidden" />
                  <button onClick={() => certInputRef.current?.click()} disabled={uploadingCert} className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:bg-accent/10 transition-all disabled:opacity-50">
                    {uploadingCert ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {uploadingCert ? 'Uploading...' : profile.registration_certificate ? 'Change Certificate' : 'Upload Certificate'}
                  </button>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold">Business Location</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">Enter your business address and location</p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Business Address</label>
                      <input type="text" placeholder="e.g. No. 45, Main Street, Kurunegala" value={profile.business_address} onChange={(e) => setProfile({ ...profile, business_address: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Latitude</label>
                        <input type="text" placeholder="e.g. 7.4867" value={profile.business_latitude} onChange={(e) => setProfile({ ...profile, business_latitude: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground mb-1 block">Longitude</label>
                        <input type="text" placeholder="e.g. 80.3647" value={profile.business_longitude} onChange={(e) => setProfile({ ...profile, business_longitude: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent" />
                      </div>
                    </div>
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-blue-600">To get coordinates: Open Google Maps, right-click your business location, click the coordinates to copy.</p>
                    </div>
                    {profile.business_latitude && profile.business_longitude && (
                      <a href={`https://www.google.com/maps?q=${profile.business_latitude},${profile.business_longitude}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 transition-all">
                        <MapPin className="w-5 h-5 text-green-500" />
                        <span className="text-sm font-semibold text-green-600">View on Google Maps</span>
                      </a>
                    )}
                    <button onClick={handleSaveProfile} disabled={saving} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50">
                      <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Location'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'password' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Lock className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Change Password</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Current Password</label>
                    <div className="relative">
                      <input type={showPasswords.current ? 'text' : 'password'} value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent pr-12" />
                      <button onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">New Password</label>
                    <div className="relative">
                      <input type={showPasswords.new ? 'text' : 'password'} value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent pr-12" />
                      <button onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Confirm Password</label>
                    <div className="relative">
                      <input type={showPasswords.confirm ? 'text' : 'password'} value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:border-accent pr-12" />
                      <button onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button onClick={handleChangePassword} disabled={saving} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50">
                    <Lock className="w-4 h-4" />{saving ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'language' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Globe className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Language Preference</h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setLanguage('en')} className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all ${language === 'en' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-accent'}`}>
                    <span className="text-4xl">🇬🇧</span>
                    <span className="font-bold text-lg">English</span>
                    {language === 'en' && <span className="text-xs bg-primary text-white px-2 py-1 rounded-full">Active</span>}
                  </button>
                  <button onClick={() => setLanguage('si')} className={`flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all ${language === 'si' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-accent'}`}>
                    <span className="text-4xl">🇱🇰</span>
                    <span className="font-bold text-lg">සිංහල</span>
                    {language === 'si' && <span className="text-xs bg-primary text-white px-2 py-1 rounded-full">සක්‍රිය</span>}
                  </button>
                </div>
              </motion.div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}