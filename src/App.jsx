import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Briefcase, FileText, BarChart, Users, Settings,
  Search, Bell, ChevronRight, Upload, CheckCircle,
  Sparkles, Layers, Target, Zap, LayoutDashboard,
  LogOut, Plus, ArrowRight, TrendingUp, Filter, UserPlus,
  ChevronDown, X, MoreHorizontal, MapPin, Clock, Star,
  Moon, Sun, PieChart, Shield, Download, Mail, ExternalLink, Calendar, BrainCircuit
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart as ReBarChart, Bar,
  Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { cn } from './lib/utils';


// --- Shared UI Components ---

const Button = React.forwardRef(({ className, variant = "primary", size = "md", icon: Icon, children, ...props }, ref) => {
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-premium shadow-indigo-600/10",
    secondary: "bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-soft",
    outline: "bg-transparent text-indigo-600 border border-indigo-200 hover:bg-indigo-50 hover:border-indigo-600",
    ghost: "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100",
    danger: "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs h-9",
    md: "px-5 py-2.5 text-sm h-11",
    lg: "px-7 py-3.5 text-base h-14",
  };

  return (
    <motion.button
      ref={ref}
      whileHover={{ y: -1, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon className={cn("w-4 h-4", children ? "" : "w-5 h-5")} />}
      {children}
    </motion.button>
  );
});

const Card = ({ children, className, hover = false, glass = false, noPadding = false }) => (
  <motion.div
    initial={hover ? { y: 0 } : false}
    whileHover={hover ? { y: -5, shadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" } : false}
    className={cn(
      "rounded-3xl border border-slate-100 overflow-hidden",
      glass ? "bg-white/80 backdrop-blur-2xl border-white/50" : "bg-white",
      !noPadding && "p-6",
      className
    )}
  >
    {children}
  </motion.div>
);

const Badge = ({ children, variant = 'indigo', className }) => {
  const variants = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-100/50 shadow-sm",
    blue: "bg-blue-50 text-blue-700 border-blue-100/50 shadow-sm",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100/50 shadow-sm",
    slate: "bg-slate-50 text-slate-600 border-slate-200/50 shadow-sm",
    amber: "bg-amber-50 text-amber-700 border-amber-100/50 shadow-sm",
    rose: "bg-rose-50 text-rose-700 border-rose-100/50 shadow-sm"
  };
  return (
    <span className={cn("px-3 py-1 text-[10px] font-black rounded-xl border uppercase tracking-wider", variants[variant], className)}>
      {children}
    </span>
  );
};

const ProgressBar = ({ progress, color = 'indigo', showLabel = false, size = "md" }) => {
  const colors = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500"
  };
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {showLabel && <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-tighter"><span>Match Accuracy</span><span>{progress}%</span></div>}
      <div className={cn("flex-1 bg-slate-100 rounded-full overflow-hidden", size === "sm" ? "h-1.5" : "h-2.5")}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.2, ease: "circOut" }}
          className={cn("h-full rounded-full shadow-sm", colors[color])}
        />
      </div>
    </div>
  );
};

const Avatar = ({ name = '', src, size = 'md' }) => {
  const sizes = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
    xl: "w-20 h-20 text-2xl"
  };
  const initials = name ? name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'U';

  return (
    <div className={cn(
      "rounded-full flex items-center justify-center shrink-0 border-2 border-white shadow-soft overflow-hidden",
      !src && "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white font-black",
      sizes[size]
    )}>
      {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : initials}
    </div>
  );
};

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    className="h-full"
  >
    {children}
  </motion.div>
);


// --- Constants ---
const API = 'http://localhost:5000';

// --- Page Components ---

const LandingPage = ({ setView, user }) => {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-white text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-[1000px] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50/50 via-white to-transparent -z-10"></div>

      {/* Optimized Header */}
      <nav className="relative z-50 flex items-center justify-between px-10 py-6 max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className="w-11 h-11 rounded-[14px] bg-indigo-600 flex items-center justify-center shadow-premium shadow-indigo-200 group-hover:scale-105 transition-transform duration-300">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Smart<span className="text-indigo-600">Screen</span>
          </span>
        </motion.div>



        <div className="flex gap-4">
          {user ? (
            <Button onClick={() => setView('hr')} className="px-8 bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200">Dashboard</Button>
          ) : (
            <Button onClick={() => setView('login_hr')} className="px-8 bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200">HR Login</Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main id="overview" className="relative z-10 max-w-[1400px] mx-auto px-10 pt-24 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="indigo" className="mb-8 px-5 py-2 rounded-full text-xs font-black shadow-soft">
            <Sparkles className="w-4 h-4 mr-2 inline text-amber-500" />
            Enterprise Resume Intelligence
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900 leading-[0.95] max-w-5xl mx-auto mb-8"
        >
          AI Resume Screening & <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-400">
            Intelligent Matching.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed mb-12 font-medium"
        >
          An enterprise-grade platform demonstrating NLP-driven resume parsing, skill extraction, and automated candidate ranking for modern HR teams.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          {user ? (
            <Button size="lg" onClick={() => setView('hr')} icon={LayoutDashboard} className="w-full sm:w-auto px-12 h-16 group">
              Open Dashboard
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          ) : (
            <Button size="lg" onClick={() => setView('login_hr')} icon={LayoutDashboard} className="w-full sm:w-auto px-12 h-16 group">
              Open HR Dashboard
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
        </motion.div>

        {/* Hero Visual - Animated Mockup */}
        <motion.div
          style={{ y: y1 }}
          className="mt-24 relative mx-auto w-full max-w-6xl"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-20 pointer-events-none h-full"></div>

          <Card glass noPadding className="p-3 shadow-[0_50px_100px_-20px_rgba(79,70,229,0.15)] border-white/60">
            <div className="bg-slate-50/50 rounded-2xl overflow-hidden flex h-[500px]">
              {/* Sidebar Mock */}
              <div className="w-64 border-r border-slate-100/50 p-8 hidden md:flex flex-col gap-8 bg-white/40">
                <div className="h-6 w-32 bg-slate-200/50 rounded-full mb-2"></div>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg"></div>
                    <div className="h-4 w-24 bg-slate-100 rounded-md"></div>
                  </div>
                ))}
              </div>

              {/* Main Content Mock */}
              <div className="flex-1 p-10 flex flex-col gap-10 overflow-hidden relative">
                {/* AI Scan Line */}
                <motion.div
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent z-30"
                />

                <div className="flex justify-between items-center">
                  <div className="h-8 w-48 bg-slate-900 rounded-xl"></div>
                  <div className="flex gap-2">
                    <div className="w-10 h-10 rounded-full bg-slate-200/50"></div>
                    <div className="w-10 h-10 rounded-full bg-slate-200/50"></div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-32 bg-white rounded-3xl border border-slate-100 shadow-soft p-6">
                      <div className="w-8 h-8 bg-indigo-50 rounded-lg mb-4"></div>
                      <div className="h-4 w-12 bg-slate-200 rounded-full mb-2"></div>
                      <div className="h-6 w-20 bg-slate-100 rounded-lg"></div>
                    </div>
                  ))}
                </div>

                <div className="flex-1 space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-20 bg-white rounded-2xl border border-slate-50 flex items-center px-6 gap-6 shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-slate-100"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 bg-slate-200 rounded-full"></div>
                        <div className="h-3 w-48 bg-slate-100 rounded-full"></div>
                      </div>
                      <div className="w-24 h-2 bg-indigo-50 rounded-full overflow-hidden">
                        <div className={`h-full bg-indigo-500 w-${i === 1 ? '11/12' : '9/12'}`}></div>
                      </div>
                      <div className="w-20 h-9 bg-indigo-50 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </main>

      {/* Intelligence Section */}
      <section id="methodology" className="py-32 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent"></div>
        <div className="max-w-[1400px] mx-auto px-10 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <Badge variant="indigo" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 mb-6">Core Methodology</Badge>
              <h2 className="text-5xl md:text-6xl font-black tracking-tight mb-8">
                Semantic Analysis <br />
                <span className="text-slate-500">Built for Research.</span>
              </h2>
              <p className="text-xl text-slate-400 leading-relaxed mb-10">
                Developed as a comprehensive academic study into modern recruitment workflows, this prototype utilizes semantic parsing to move beyond keyword matching, evaluating the underlying contextual relevance of student projects and internships.
              </p>
              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  { icon: Shield, title: 'Algorithm Transparency', desc: 'Clear scoring metrics suitable for academic evaluation.' },
                  { icon: Zap, title: 'Proof of Concept', desc: 'Demonstrating real-time entity extraction from static PDFs.' }
                ].map((item, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <item.icon className="w-8 h-8 text-indigo-400 mb-4" />
                    <h4 className="font-bold text-lg mb-2">{item.title}</h4>
                    <p className="text-sm text-slate-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-indigo-500/20 blur-3xl rounded-full"></div>
              <Card glass className="bg-white/5 border-white/10 p-10 relative">
                <div className="space-y-8">
                  {[
                    { label: 'Frontend Expertise', val: 94 },
                    { label: 'Leadership Impact', val: 82 },
                    { label: 'Contextual Alignment', val: 91 }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex justify-between text-sm font-bold tracking-widest uppercase text-indigo-300">
                        <span>{stat.label}</span>
                        <span>{stat.val}%</span>
                      </div>
                      <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${stat.val}%` }}
                          className="h-full bg-indigo-500 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* System Design Section */}
      <section id="system-design" className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-10 relative z-10 text-center">
          <Badge variant="indigo" className="mb-6">System Architecture</Badge>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-8">
            How It Works Under the Hood
          </h2>
          <p className="text-xl text-slate-500 max-w-3xl mx-auto mb-16">
            A seamless orchestration of natural language processing, vector embeddings, and React-powered interfaces to deliver real-time HR insights.
          </p>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            <Card>
              <h3 className="font-bold text-lg mb-2">1. Resume Ingestion</h3>
              <p className="text-slate-500 text-sm">PDFs are parsed and text is extracted securely in the browser before being sent for semantic analysis.</p>
            </Card>
            <Card>
              <h3 className="font-bold text-lg mb-2">2. NLP & Entity Extraction</h3>
              <p className="text-slate-500 text-sm">Our AI identifies skills, experience levels, and contextual achievements, normalizing them against our core taxonomy.</p>
            </Card>
            <Card>
              <h3 className="font-bold text-lg mb-2">3. Match Scoring Matrix</h3>
              <p className="text-slate-500 text-sm">Candidates are scored based on skill overlap, semantic relevance, and inferred competency using advanced vector search.</p>
            </Card>
          </div>
        </div>
      </section>

      {/* About Project Section */}
      <section id="about-project" className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-10 text-center space-y-8">
          <h2 className="text-4xl font-black text-slate-900">About SmartScreen</h2>
          <p className="text-lg text-slate-500 leading-relaxed">
            SmartScreen was built as an advanced proof-of-concept to demonstrate the power of AI in the recruitment space. By moving away from rigid keyword matching to semantic understanding, we aim to uncover hidden talent that traditional ATS systems might miss.
          </p>
          <div className="pt-8">
            {user ? (
              <Button onClick={() => setView('hr')} size="lg" className="px-10">Open Dashboard</Button>
            ) : (
              <Button onClick={() => setView('login_hr')} size="lg" className="px-10">Try the HR Demo</Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

// --- App Shell (Dashboard Layout) ---

const AppShell = ({ view, setView, children, user, onLogout }) => {
  const links = [
    { icon: LayoutDashboard, label: 'Analytics', id: 'hr' },
    { icon: Plus, label: 'Create Job', id: 'hr_post' },
    { icon: Upload, label: 'Upload Resumes', id: 'hr_upload' },
    { icon: Users, label: 'Talent Pool', id: 'hr_candidates' },
    { icon: Target, label: 'Match Matrix', id: 'hr_matching' },
    { icon: Star, label: 'Shortlisted', id: 'hr_shortlisted' },
    { icon: BarChart, label: 'Reports', id: 'hr_analytics' }
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Premium Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200/60 flex flex-col z-50">
        <div className="h-24 flex items-center px-10 border-b border-slate-100">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('landing')}>
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-premium shadow-indigo-200 group-hover:rotate-12 transition-transform">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900">Smart<span className="text-indigo-600">Screen</span></span>
          </div>
        </div>

        <div className="px-10 pt-10 pb-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
          Recruiter Control
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {links.map((link) => {
            const isActive = view === link.id || (view.startsWith(link.id) && link.id !== 'hr');
            return (
              <button
                key={link.id}
                onClick={() => setView(link.id)}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[13px] font-black transition-all group",
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100'
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <link.icon className={cn("w-5 h-5 transition-colors", isActive ? 'text-white' : 'text-slate-300 group-hover:text-slate-600')} />
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="p-8 border-t border-slate-100">
          <div className="p-6 rounded-[24px] bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/20 blur-2xl -translate-y-1/2 translate-x-1/2 rounded-full group-hover:scale-150 transition-transform"></div>
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1">Session</p>
              <p className="text-sm font-black mb-1">{user?.name || 'Guest'}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase">{user?.role === 'hr' ? 'HR Recruiter' : 'Candidate'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC]">
        <header className="h-24 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-10 z-40 sticky top-0">
          <div className="flex items-center gap-6 flex-1">
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 px-[2px]" />
              <input
                type="text"
                placeholder="Global search talent, jobs, or docs..."
                className="w-full bg-slate-50 border-none rounded-2xl py-3.5 pl-12 pr-6 text-sm font-medium focus:ring-2 focus:ring-indigo-500/10 placeholder:text-slate-400 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => alert('You have no new notifications.')}
              className="relative p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all group"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white group-active:hidden"></span>
            </button>
            <button
              onClick={onLogout || (() => setView('landing'))}
              className="flex items-center gap-4 pl-4 border-l border-slate-100 hover:opacity-70 transition-opacity text-left"
              title="Click to Log Out"
            >
              <Avatar name={user?.name || 'User'} size="md" />
              <div className="hidden sm:block">
                <p className="text-xs font-black text-slate-900">{user?.name || 'Guest'}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{user?.role || 'Demo'}</p>
              </div>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-slate-50/50">
          <div className="max-w-[1400px] mx-auto p-10 h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Component: Tag Input ---
const TagInput = ({ placeholder = "Add a skill..." }) => {
  const [tags, setTags] = useState(['React', 'TypeScript', 'Node.js']);
  const [input, setInput] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      if (!tags.includes(input.trim())) {
        setTags([...tags, input.trim()]);
      }
      setInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl p-2 flex flex-wrap gap-2 min-h-[50px] items-center focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
      {tags.map(tag => (
        <Badge key={tag} variant="indigo" className="flex items-center gap-1 pl-3 pr-1 py-1 text-sm">
          {tag}
          <button onClick={() => removeTag(tag)} className="p-0.5 hover:bg-indigo-100 rounded-md text-indigo-400 hover:text-indigo-700">
            <X className="w-3 h-3" />
          </button>
        </Badge>
      ))}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        className="bg-transparent border-none text-sm text-slate-700 focus:outline-none flex-1 min-w-[120px] px-2 py-1"
        placeholder={tags.length === 0 ? placeholder : "Add more..."}
      />
    </div>
  );
};

// --- View: Candidate Dashboard ---

const CandidateDashboard = ({ setView }) => {
  const stats = [
    { label: 'Profile Completion', val: 92, icon: UserPlus, color: 'indigo' },
    { label: 'Active Applications', val: 12, icon: Briefcase, color: 'emerald' },
    { label: 'Skill Matches', val: 56, icon: Target, color: 'blue' },
    { label: 'AI Profile Strength', val: 'Elite', icon: Sparkles, color: 'amber' }
  ];

  return (
    <PageWrapper>
      <div className="space-y-10">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Welcome back, John 👋</h1>
            <p className="text-slate-500 font-medium">Your AI-optimized profile is performing <span className="text-indigo-600 font-bold">24% better</span> than last week.</p>
          </div>
          <Button icon={Plus} onClick={() => setView('candidate_upload')}>Refresh Analysis</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} hover className="flex flex-col gap-4">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50", `text-${stat.color}-600`)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900">{stat.val}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900">Resume Analysis Status</h3>
              <Badge variant="emerald">Parsing Complete</Badge>
            </div>
            <div className="p-8 rounded-[32px] bg-slate-950 text-white relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-indigo-500/50 animate-scan"></div>
              <div className="flex items-center gap-8 mb-10">
                <div className="w-20 h-20 rounded-3xl bg-white/10 flex items-center justify-center border border-white/20">
                  <FileText className="w-10 h-10 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-xl font-black mb-1">senior_dev_2024.pdf</h4>
                  <p className="text-indigo-300/60 text-xs font-bold uppercase tracking-widest">Last Scanned: 2 hours ago</p>
                </div>
              </div>
              <div className="space-y-6">
                <ProgressBar progress={98} color="indigo" showLabel />
                <div className="flex gap-4">
                  <div className="flex-1 p-5 rounded-2xl bg-white/5 border border-white/10">
                    <p className="text-[9px] font-black text-slate-500 uppercase mb-2">Extracted Experience</p>
                    <p className="text-lg font-black italic">8.5 Years</p>
                  </div>
                  <div className="flex-1 p-5 rounded-2xl bg-white/5 border border-white/10">
                    <p className="text-[9px] font-black text-slate-500 uppercase mb-2">Core Domain</p>
                    <p className="text-lg font-black italic">FinTech / SaaS</p>
                  </div>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full h-12">View Full Analysis Report</Button>
          </Card>

          <Card className="space-y-8">
            <h3 className="text-xl font-black text-slate-900">Detected Skill Spectrum</h3>
            <div className="flex flex-wrap gap-2">
              {['React', 'TypeScript', 'Node.js', 'AWS', 'GraphQL', 'Next.js', 'System Design', 'CI/CD', 'Docker', 'PostgreSQL'].map(skill => (
                <span key={skill} className="px-4 py-2 rounded-xl bg-slate-50 text-slate-900 text-xs font-black border border-slate-100 hover:border-indigo-200 hover:bg-white transition-all cursor-default">
                  {skill}
                </span>
              ))}
            </div>
            <div className="p-6 rounded-3xl bg-indigo-50 border border-indigo-100 mt-4">
              <div className="flex items-center gap-3 text-indigo-700 font-black text-sm mb-2">
                <Zap className="w-4 h-4" /> AI Insights
              </div>
              <p className="text-xs text-indigo-600/80 leading-relaxed font-bold">
                You have strong overlap with "Staff Engineer" roles at Series B+ startups. Consider adding "Kubernetes" to unlock 15% more matching jobs.
              </p>
            </div>
            <Button className="w-full rounded-2xl h-12" variant="secondary" onClick={() => setView('candidate_skills')}>Fine-tune Skills</Button>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};

// --- View: Upload Resume (Candidate) ---

const UploadView = ({ setView }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleUploadClick = async (file) => {
    setUploading(true);

    const formData = new FormData();
    // Use actual file if provided, otherwise mock
    if (file && file instanceof File) {
      formData.append("resume", file);
    } else {
      const mockFile = new Blob(["mock resume content"], { type: "application/pdf" });
      formData.append("resume", mockFile, "mock_resume.pdf");
    }

    try {
      const response = await fetch('http://localhost:5000/api/upload-resume', {
        method: 'POST',
        body: formData, // the browser sets proper multipart/form-data headers automatically
      });
      const data = await response.json();
      console.log("Upload Success:", data);
      setUploadResult(data);
      setUploading(false);
      setComplete(true);
    } catch (error) {
      console.error("Upload Error:", error);
      // fallback for demo purposes
      setUploading(false);
      setComplete(true);
    }
  };



  if (complete) return (
    <PageWrapper>
      <div className="h-[600px] flex items-center justify-center">
        <Card className="max-w-md w-full p-10 text-center space-y-8 border-emerald-100 shadow-xl shadow-emerald-50">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200"
          >
            <CheckCircle className="w-12 h-12 text-white" />
          </motion.div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 mb-2">Analysis Complete!</h2>
            <p className="text-slate-500 font-medium leading-relaxed">
              {uploadResult?.message || "We've successfully decoded the resume and updated the matching profile with 14 new skills."}
            </p>
          </div>
          <div className="space-y-3">
            <Button size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => setView('hr_candidates')}>View Talent Hub</Button>
            <Button variant="secondary" size="lg" className="w-full" onClick={() => setComplete(false)}>Upload Another</Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-12 py-10">
        <div className="text-center space-y-4">
          <Badge variant="indigo" className="px-6 py-2 rounded-full">NLP Analysis Engine v4.0</Badge>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">Upload Candidate Resume</h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto font-medium leading-relaxed">
            Our AI engine will parse the candidate's work history and extract skills to find the perfect job matches in your pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <Card
              className={cn(
                "h-[400px] border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300",
                dragActive ? "border-indigo-500 bg-indigo-50/30 scale-[1.01]" : "border-slate-200 bg-white",
                uploading && "pointer-events-none opacity-80"
              )}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => { e.preventDefault(); setDragActive(false); handleUploadClick(e.dataTransfer?.files?.[0]); }}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-8 w-full max-w-sm px-10">
                  <div className="relative">
                    <BrainCircuit className="w-16 h-16 text-indigo-600 animate-pulse" />
                    <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
                  </div>
                  <div className="w-full">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-sm font-black text-indigo-700 uppercase tracking-widest">AI Decoding...</p>
                      <p className="text-sm font-black text-slate-900">74%</p>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div animate={{ width: '74%' }} className="h-full bg-indigo-600 rounded-full" />
                    </div>
                    <p className="text-[10px] text-slate-400 text-center mt-5 font-bold uppercase tracking-widest">Extracting contextual leadership impact</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center mb-8 shadow-soft">
                    <Upload className="w-10 h-10 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-2">Drop your resume here</h3>
                  <p className="text-slate-400 text-sm font-bold mb-8 uppercase tracking-widest">PDF, DOCX up to 10MB</p>
                  <Button size="lg" onClick={() => fileInputRef.current?.click()} className="px-10">Select File</Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleUploadClick(e.target.files[0]);
                      }
                    }}
                  />
                </>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Pro Tips</h4>
            {[
              { title: 'Quantify Impact', desc: 'The AI looks for numerical results like "Increased CTR by 20%".' },
              { title: 'Action Verbs', desc: 'Use strong verbs like "Architected", "Orchestrated", and "Led".' },
              { title: 'Clear Hierarchy', desc: 'Ensure project dates and company names are easy to scan.' }
            ].map((tip, i) => (
              <div key={i} className="flex gap-4 p-5 rounded-2xl bg-white border border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex-shrink-0 flex items-center justify-center font-black text-indigo-600 text-xs">0{i + 1}</div>
                <div>
                  <p className="text-sm font-bold text-slate-900 mb-1">{tip.title}</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{tip.desc}</p>
                </div>
              </div>
            ))}
            <Card className="bg-slate-900 text-white p-6 border-none mt-4">
              <Shield className="w-6 h-6 text-indigo-400 mb-4" />
              <h4 className="text-sm font-black mb-2">GDPR Compliant</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase tracking-tight">Your data is encrypted and used only for job matching. We never sell profile data.</p>
            </Card>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

// --- View: HR Dashboard ---

const HRDashboard = ({ setView }) => {
  const metrics = [
    { label: 'Total Candidates', val: '14,204', trend: '+12%', icon: Users, color: 'indigo' },
    { label: 'Active Jobs', val: '24', trend: '+2', icon: Briefcase, color: 'blue' },
    { label: 'Shortlisted', val: '182', trend: '+14%', icon: Star, color: 'amber' },
    { label: 'Avg Match Score', val: '78%', trend: '+4%', icon: Target, color: 'emerald' }
  ];

  return (
    <PageWrapper>
      <div className="space-y-10">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Recruitment Pulse</h1>
            <p className="text-slate-500 font-medium">Your AI-driven hiring pipeline is performing <span className="text-emerald-600 font-bold">18% more efficiently</span> than last month.</p>
          </div>
          <Button icon={Plus} onClick={() => setView('hr_post')}>Post New Job</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((m, i) => (
            <Card key={i} hover className="flex flex-col gap-4">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50", `text-${m.color}-600`)}>
                <m.icon className="w-6 h-6" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{m.label}</p>
                  <p className="text-2xl font-black text-slate-900">{m.val}</p>
                </div>
                <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{m.trend}</span>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 space-y-8">
            <h3 className="text-xl font-black text-slate-900">Matching Distribution</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                  { name: 'Jan', value: 400 },
                  { name: 'Feb', value: 300 },
                  { name: 'Mar', value: 200 },
                  { name: 'Apr', value: 278 },
                  { name: 'May', value: 189 },
                  { name: 'Jun', value: 239 },
                  { name: 'Jul', value: 349 },
                ]}>
                  <defs>
                    <linearGradient id="colorMatch" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis hide />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorMatch)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="space-y-6">
            <h3 className="text-xl font-black text-slate-900">Pipeline Health</h3>
            <div className="space-y-6">
              {[
                { label: 'Screening', val: 45, color: 'indigo' },
                { label: 'Interview', val: 28, color: 'blue' },
                { label: 'Technical Challenge', val: 12, color: 'amber' },
                { label: 'Final Round', val: 8, color: 'emerald' }
              ].map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest">
                    <span>{item.label}</span>
                    <span>{item.val} Candidates</span>
                  </div>
                  <ProgressBar progress={(item.val / 45) * 100} color={item.color} size="sm" />
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-slate-50">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">AI Accuracy Insight</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">System match logic improved by 4%</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};

// --- View: Matching Engine (HR) ---

const MatchingEngine = ({ setView }) => {
  const [candidates, setCandidates] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  const handleAction = async (id, action) => {
    try {
      const res = await fetch(`http://localhost:5000/api/candidates/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      setToastMessage(data.message);
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetch('http://localhost:5000/api/candidates')
      .then(res => res.json())
      .then(data => {
        // Sort by match by default
        const sorted = data.sort((a, b) => b.match - a.match);
        setCandidates(sorted);
      })
      .catch(err => console.error("Error fetching candidates:", err));
  }, []);

  return (
    <PageWrapper>
      <div className="space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <Badge variant="indigo" className="mb-4">AI Ranking Engine v2.4</Badge>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Match Matrix</h1>
            <p className="text-slate-500 font-medium">Candidates ranked by specialized skill overlap and experience relevance.</p>
            {toastMessage && (
              <Badge variant="emerald" className="mt-2 block w-fit py-1.5 px-3">
                <CheckCircle className="w-3 h-3 inline mr-2" />
                {toastMessage}
              </Badge>
            )}
          </div>
          <div className="flex gap-3 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-soft">
            {['Highest Match', 'Recent', 'Exp Level'].map((sort, i) => (
              <button key={sort} className={cn("px-5 py-2.5 text-xs font-black rounded-xl transition-all", i === 0 ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "text-slate-400 hover:text-slate-900")}>
                {sort}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {candidates.map((cand, i) => (
            <Card key={i} hover className="flex flex-col h-full relative overflow-hidden group border-slate-100">
              <div className={cn("absolute top-0 left-0 w-full h-1.5", cand.match > 90 ? "bg-emerald-500" : cand.match > 80 ? "bg-indigo-500" : "bg-blue-400")}></div>

              <div className="p-8 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-8">
                  <Avatar name={cand.name} size="lg" />
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fit Score</p>
                    <p className={cn("text-3xl font-black italic", cand.match > 90 ? "text-emerald-600" : "text-indigo-600")}>{cand.match}%</p>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{cand.name}</h3>
                  <p className="text-[13px] font-bold text-slate-400 uppercase tracking-tight">{cand.role} • {cand.exp}</p>
                </div>

                <div className="space-y-4 mb-10 flex-1">
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span>Core Matches</span>
                    <span className="text-indigo-500">{cand.skills.length} Critical Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cand.skills.map(skill => (
                      <span key={skill} className="px-3 py-1.5 rounded-lg bg-slate-50 text-slate-900 text-[10px] font-black border border-slate-100">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button variant="secondary" className="font-black" onClick={() => handleAction(cand.id, 'previewed')}>Preview</Button>
                  <Button className="font-black" icon={Star} onClick={() => handleAction(cand.id, 'shortlist')}>Shortlist</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
};
const CreateJob = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [requirements, setRequirements] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleSuggest = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('http://localhost:5000/api/generate-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, department })
      });
      const data = await response.json();
      setRequirements(data.requirements);
    } catch (err) {
      console.error("AI Suggestion Failed", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!title) return;

    try {
      const response = await fetch('http://localhost:5000/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, department, requirements })
      });
      const data = await response.json();
      setToastMessage(data.message);

      // Clear form after delay
      setTimeout(() => {
        setToastMessage('');
        setTitle('');
        setDepartment('');
        setRequirements('');
      }, 3000);
    } catch (err) {
      console.error("Failed to publish job model:", err);
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto space-y-12 py-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">AI Job Modeler</h1>
            <p className="text-slate-500 font-medium">Create a high-fidelity matching model for your next hire.</p>
            {toastMessage && (
              <Badge variant="emerald" className="mt-2 block w-fit py-1.5 px-3">
                <CheckCircle className="w-3 h-3 inline mr-2" />
                {toastMessage}
              </Badge>
            )}
          </div>
          <div className="flex gap-4">
            <Button variant="ghost">Cancel</Button>
            <Button onClick={handlePublish} className="px-10 shadow-xl shadow-indigo-100">Publish Model</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Form Area */}
          <Card className="lg:col-span-2 p-10 space-y-10">
            <div className="space-y-10">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Role Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Product Architect"
                    className="w-full h-14 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-[20px] px-6 text-sm font-bold transition-all outline-none"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Core Systems"
                    className="w-full h-14 bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-[20px] px-6 text-sm font-bold transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Job Requirements Matrix</label>
                  <button
                    onClick={handleSuggest}
                    disabled={isGenerating}
                    className="text-xs font-black text-indigo-600 flex items-center gap-2 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Sparkles className={cn("w-3.5 h-3.5", isGenerating && "animate-spin")} />
                    {isGenerating ? "Generating..." : "AI Suggest Requirements"}
                  </button>
                </div>
                <textarea
                  rows={10}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe the mission, impact, and technical ecosystem..."
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-[24px] p-8 text-sm font-medium leading-relaxed transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-6">
                {['Hybrid', 'Remote', 'On-site'].map(pref => (
                  <button key={pref} className="h-16 rounded-2xl bg-white border-2 border-slate-100 text-sm font-black text-slate-400 hover:border-indigo-500 hover:text-indigo-600 transition-all">
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* AI Modeling Preview */}
          <div className="space-y-8">
            <Card className="bg-slate-900 text-white p-8 border-none relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-3xl -translate-y-1/2 translate-x-1/2 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center">
                    <Target className="w-6 h-6" />
                  </div>
                  <h4 className="font-black text-lg">AI Modeling</h4>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                      <span>NLP Model Fidelity</span>
                      <span className="text-indigo-400">94%</span>
                    </div>
                    <ProgressBar progress={94} color="indigo" size="sm" />
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Active Inference</p>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">System will prioritize candidates with high overlap in <span className="text-indigo-300 font-bold italic">System Design</span> and <span className="text-indigo-300 font-bold italic">Leadership Impact</span>.</p>
                  </div>
                </div>
                <div className="pt-4 flex items-center gap-2 text-[10px] font-black italic text-slate-500">
                  <CheckCircle className="w-3 h-3" /> MODEL UPDATED REAL-TIME
                </div>
              </div>
            </Card>

            <Card className="p-8 border-slate-100 h-64 flex flex-col items-center justify-center text-center space-y-6 opacity-60">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900 mb-1">Preview Candidates</p>
                <p className="text-xs text-slate-400 font-medium">Finish modeling to see potential matches in the talent pool.</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

// --- View: Talent Hub / Candidates (HR) ---

const HRCandidates = ({ setView }) => {
  const [candidates, setCandidates] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleAction = async (id, action) => {
    try {
      const res = await fetch(`http://localhost:5000/api/candidates/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      setToastMessage(data.message);
      setTimeout(() => setToastMessage(''), 3000);

      // Remove or update the candidate locally to show action
      if (action === 'reject') {
        setCandidates(c => c.filter(cand => cand.id !== id));
      } else {
        setCandidates(c => c.map(cand => cand.id === id ? { ...cand, status: 'Shortlisted' } : cand));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = () => {
    window.open('http://localhost:5000/api/export', '_blank');
  };

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const url = searchQuery
          ? `http://localhost:5000/api/candidates?q=${searchQuery}`
          : 'http://localhost:5000/api/candidates';
        const res = await fetch(url);
        const data = await res.json();
        setCandidates(data);
      } catch (err) {
        console.error("Failed to fetch candidates:", err);
      }
    };
    // Debounce basic implementation
    const timer = setTimeout(() => {
      fetchCandidates();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <PageWrapper>
      <div className="space-y-10">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Talent Hub</h1>
            <p className="text-slate-500 font-medium">Your global pipeline of AI-ranked candidates.</p>
            {toastMessage && (
              <Badge variant="emerald" className="mt-2 py-1 px-3">
                <CheckCircle className="w-3 h-3 inline mr-2" />
                {toastMessage}
              </Badge>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" icon={Filter}>Filters</Button>
            <Button onClick={handleExport}>Export Data</Button>
          </div>
        </div>

        <Card noPadding className="overflow-hidden border-slate-100">
          <div className="p-8 border-b border-slate-50 bg-white flex justify-between items-center">
            <div className="relative w-96">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
              <input
                type="text"
                placeholder="Search talent pool... (e.g. 'React' or 'London')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 bg-slate-50 border-none rounded-xl pl-12 pr-6 text-sm font-bold outline-none"
              />
            </div>
            <div className="flex gap-2">
              {['Engineering', 'Design', 'Marketing'].map(cat => (
                <span key={cat} className="px-4 py-2 rounded-lg bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-100">{cat}</span>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Candidate</th>
                  <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">AI Match</th>
                  <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Exp / Loc</th>
                  <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-10 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {candidates.map((cand, i) => (
                  <tr key={i} className="group hover:bg-slate-50/30 transition-all">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <Avatar name={cand.name} size="md" />
                        <div>
                          <p className="text-sm font-black text-slate-900 mb-1">{cand.name}</p>
                          <p className="text-xs font-bold text-slate-400">{cand.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-24">
                          <ProgressBar progress={cand.match} color={cand.match > 90 ? 'indigo' : 'blue'} size="sm" />
                        </div>
                        <span className="text-sm font-black text-slate-900 italic">{cand.match}%</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <p className="text-sm font-black text-slate-900 mb-1">{cand.exp}</p>
                      <p className="text-xs font-bold text-slate-400">{cand.location}</p>
                    </td>
                    <td className="px-10 py-6">
                      <Badge variant={['Offer', 'Shortlisted', 'Shortlist'].includes(cand.status) ? 'emerald' : cand.status === 'Rejected' ? 'rose' : cand.status === 'Interview' ? 'indigo' : 'slate'} className="px-4 py-1.5 rounded-xl font-black">
                        {cand.status || 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="sm" onClick={() => handleAction(cand.id, 'viewed profile')} className="h-10 w-10 p-0 text-slate-400 hover:text-indigo-600"><FileText className="w-5 h-5" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleAction(cand.id, 'shortlist')} className="h-10 w-10 p-0 text-slate-400 hover:text-indigo-600"><Star className="w-5 h-5" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleAction(cand.id, 'reject')} className="h-10 w-10 p-0 text-slate-400 hover:text-rose-500"><X className="w-5 h-5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
};

// --- View: Shortlisted Candidates (HR) ---

const HRShortlisted = ({ setView }) => {
  const [shortlist, setShortlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/shortlisted`)
      .then(r => r.json())
      .then(data => { setShortlist(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <PageWrapper>
      <div className="space-y-10">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Expert Shortlist</h1>
            <p className="text-slate-500 font-medium">Candidates prioritized by the AI matching engine — saved to database.</p>
          </div>
          <Button icon={Download} onClick={() => window.open(`${API}/api/export`, '_blank')}>Export CSV</Button>
        </div>

        {loading ? (
          <div className="h-40 flex items-center justify-center text-slate-400 font-bold">Loading from database...</div>
        ) : shortlist.length === 0 ? (
          <Card className="p-16 text-center">
            <Star className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-black text-slate-900 mb-2">No Shortlisted Candidates Yet</h3>
            <p className="text-slate-500 text-sm font-medium mb-6">Go to Talent Pool and click the ⭐ star icon on any candidate to shortlist them.</p>
            <Button onClick={() => setView && setView('hr_candidates')}>Go to Talent Pool</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {shortlist.map((cand, i) => (
              <Card key={cand.id || i} className="p-8 space-y-6 relative group overflow-hidden">
                <div className="absolute top-0 right-0 p-4">
                  <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                </div>
                <div className="flex flex-col items-center text-center space-y-4">
                  <Avatar name={cand.name} size="lg" />
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{cand.name}</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{cand.role}</p>
                    <p className="text-[10px] font-bold text-slate-300 mt-1">{cand.location}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {(cand.skills || []).slice(0, 3).map(s => <Badge key={s} variant="indigo">{s}</Badge>)}
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase">
                    <span>AI Match Score</span>
                    <span className="text-indigo-600">{cand.match}%</span>
                  </div>
                  <ProgressBar progress={cand.match} color="indigo" />
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1">Profile</Button>
                  <Button className="flex-1">Message</Button>
                </div>
              </Card>
            ))}
            <button onClick={() => setView && setView('hr_upload')} className="h-full min-h-[300px] border-2 border-dashed border-slate-200 rounded-[40px] flex flex-col items-center justify-center gap-4 text-slate-400 hover:border-indigo-600 hover:text-indigo-600 transition-all group">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                <Plus className="w-8 h-8" />
              </div>
              <span className="text-sm font-black uppercase tracking-widest">Add Candidate</span>
            </button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};


const AnalyticsDashboard = () => {
  const matchData = [
    { name: '<50%', count: 120 },
    { name: '50-60%', count: 300 },
    { name: '60-70%', count: 450 },
    { name: '70-80%', count: 800 },
    { name: '80-90%', count: 600 },
    { name: '>90%', count: 350 },
  ];

  const skillData = [
    { name: 'React', value: 45 },
    { name: 'TypeScript', value: 30 },
    { name: 'Node.js', value: 20 },
    { name: 'AWS', value: 15 },
    { name: 'Figma', value: 10 },
  ];

  const applicationData = [
    { date: 'Mon', apps: 45, hires: 12 },
    { date: 'Tue', apps: 52, hires: 18 },
    { date: 'Wed', apps: 48, hires: 15 },
    { date: 'Thu', apps: 70, hires: 25 },
    { date: 'Fri', apps: 65, hires: 22 },
    { date: 'Sat', apps: 30, hires: 8 },
    { date: 'Sun', apps: 25, hires: 5 },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-900 mb-2">Talent Analytics</h1>
            <p className="text-slate-500 text-sm">Real-time recruitment data and matching accuracy.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" icon={Download} onClick={() => window.open('http://localhost:5000/api/export', '_blank')}>Export CSV</Button>
            <Button variant="secondary" size="sm" icon={Calendar}>Last 30 Days <ChevronDown className="w-3.5 h-3.5 ml-1" /></Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart 1: Match Distribution */}
          <Card className="h-[400px] flex flex-col">
            <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center justify-between">
              Match Distribution
              <Badge variant="indigo">Global Avg: 74%</Badge>
            </h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={matchData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl text-xs font-bold border-none">
                            {payload[0].value} Candidates
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" fill="#4f46e5" radius={[10, 10, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 2: Applications Over Time */}
          <Card className="h-[400px] flex flex-col">
            <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center justify-between">
              Application Velocity
              <div className="flex gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div> Total Applications
                </div>
              </div>
            </h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={applicationData}>
                  <defs>
                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-premium">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-2">{payload[0].payload.date}</p>
                            <div className="flex items-center gap-2 text-indigo-600 font-black text-sm">
                              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                              {payload[0].value} Applications
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="apps" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 3: Skills Pie Chart */}
          <Card className="p-8 lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={skillData}
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {skillData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#4f46e5', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'][index % 5]} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900 text-white p-3 rounded-2xl text-[10px] font-bold">
                              {payload[0].name}: {payload[0].value}%
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-6">
                <h3 className="text-xl font-black text-slate-900">Most Demanded Skills</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  React Ecosystem remains the most sought-after skill in your candidate pool, making up 45% of total candidate matches this cycle.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {skillData.map((item, i) => (
                    <div key={i} className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{item.name}</span>
                      <span className="text-lg font-black text-slate-900">{item.value}%</span>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" className="text-indigo-600 font-black p-0">View Detailed Reports &rarr;</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};


// --- View: Candidate Jobs ---
const CandidateJobs = ({ user }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch job recommendations. If user has an id, use it; otherwise fetch all jobs
    const url = user?.id
      ? `${API}/api/job-recommendations?candidate_id=${user.id}`
      : `${API}/api/jobs`;

    fetch(url)
      .then(r => r.json())
      .then(data => { setJobs(data); setLoading(false); })
      .catch(() => {
        // Fallback to all jobs
        fetch(`${API}/api/jobs`)
          .then(r => r.json())
          .then(data => { setJobs(data); setLoading(false); })
          .catch(() => setLoading(false));
      });
  }, [user]);

  const fallbackJobs = [
    { id: 1, title: "Senior React Developer", company: "SmartScreen Corp", matchScore: 94, department: "Engineering", required_skills: "React,TypeScript,Node.js" },
    { id: 2, title: "DevOps Engineer", company: "SmartScreen Corp", matchScore: 78, department: "Infrastructure", required_skills: "Kubernetes,Terraform,AWS" }
  ];

  const displayJobs = jobs.length > 0 ? jobs : (loading ? [] : fallbackJobs);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Recommended Jobs</h1>
          <p className="text-slate-500">AI-curated opportunities based on your parsed skills from the database.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" icon={Filter}>Filter</Button>
          <Button variant="outline" icon={Search}>Search</Button>
        </div>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center text-slate-400 font-bold">Loading job recommendations...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayJobs.map((job, i) => {
            const tags = job.required_skills ? job.required_skills.split(',').map(s => s.trim()) : [];
            const match = job.matchScore ?? 80;
            return (
              <Card key={job.id || i} hover className="p-6 flex flex-col group">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    {(job.company || 'S')[0]}
                  </div>
                  <div className="flex flex-col items-end">
                    <Badge variant={match > 90 ? 'emerald' : match > 70 ? 'indigo' : 'slate'}>{match}% Match</Badge>
                    <span className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tight">AI Confidence</span>
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                <p className="text-sm text-slate-500 mb-4">{job.company || 'SmartScreen Corp'} • {job.department}</p>
                <div className="flex flex-wrap gap-2 mb-6 flex-1">
                  {tags.slice(0, 4).map(t => <Badge key={t} variant="slate" className="bg-slate-50 border-none text-[10px] px-2 py-0.5">{t}</Badge>)}
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">{job.experience_required || 'Open'}</span>
                  <Button size="sm" variant="ghost" className="text-indigo-600 font-bold">Apply &rarr;</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- View: Candidate Skills ---
const CandidateSkills = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
    <div className="text-center mb-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">My Skill Spectrum</h1>
      <p className="text-slate-500">AI-identified expertise levels based on your project descriptions.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Card className="p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" /> Technical Mastery
        </h3>
        <div className="space-y-6">
          {[
            { name: "React Ecosystem", level: 95, color: "indigo" },
            { name: "TypeScript / JS", level: 90, color: "blue" },
            { name: "Node.js Backend", level: 75, color: "emerald" },
            { name: "UI/UX Design", level: 65, color: "amber" },
          ].map((skill, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm font-bold mb-2 text-slate-700">
                <span>{skill.name}</span>
                <span>{skill.level}%</span>
              </div>
              <ProgressBar progress={skill.level} color={skill.color} />
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" /> AI Insights
        </h3>
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
            <p className="text-sm font-bold text-indigo-900 mb-1">Strong Communicator</p>
            <p className="text-xs text-indigo-700 leading-relaxed">Your project descriptions emphasize leadership and stakeholder management in high-growth teams.</p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-sm font-bold text-emerald-900 mb-1">Modern Stack Bias</p>
            <p className="text-xs text-emerald-700 leading-relaxed">Analysis shows significant depth in Next.js 14 and Serverless architectures compared to peers.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-sm font-bold text-slate-900 mb-1">Missing Competencies</p>
            <p className="text-xs text-slate-700 leading-relaxed">Consider detailing your testing strategies (Vitest/Jest) to improve match scores for Senior Roles.</p>
          </div>
        </div>
      </Card>

      <Card className="md:col-span-2 p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Experience Timeline Detail</h3>
        <div className="space-y-8 relative before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
          {[
            { role: 'Senior Developer', co: 'TechFlow', date: '2021 - Present', desc: 'Led the migration to micro-frontends using React and Module Federation.' },
            { role: 'Software Engineer', co: 'BuildBetter', date: '2019 - 2021', desc: 'Developed core UI components using Tailwind CSS and Headless UI.' },
            { role: 'Junior Dev', co: 'StartUp Inc', date: '2018 - 2019', desc: 'Maintained legacy PHP applications while learning modern JS frameworks.' }
          ].map((item, i) => (
            <div key={i} className="pl-10 relative">
              <div className="absolute left-0 top-1.5 w-5 h-5 rounded-full bg-white border-4 border-indigo-500 shadow-sm"></div>
              <div className="text-sm font-bold text-slate-900">{item.role}</div>
              <div className="text-xs text-slate-500 mb-2 font-semibold">{item.co} • {item.date}</div>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

// ========================
// LOGIN PAGE
// ========================

const AuthPage = ({ setView, setUser }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      if (username === 'HrAdmin' && password === 'HrAdmin01') {
        setUser({ name: 'HR Admin', role: 'hr', email: 'hradmin@smartscreen.com' });
        setView('landing');
      } else {
        setError('Invalid username or password. Please try again.');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-[24px] bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-600/40 mx-auto mb-6 border border-indigo-500/30">
            <Layers className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Smart<span className="text-indigo-400">Screen</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium mt-2">HR Recruiter Portal — Secure Login</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Username</label>
              <input
                type="text"
                required
                autoComplete="username"
                placeholder="Enter your username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-sm font-medium text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition-all"
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-sm font-medium text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs font-bold uppercase tracking-wide transition-colors"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold flex items-center gap-2"
              >
                <Shield className="w-4 h-4 shrink-0" /> {error}
              </motion.div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-13 text-base bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-600/30 mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" /> Login to Dashboard
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Admin Credentials</p>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Username: <span className="text-indigo-400 font-bold">HrAdmin</span></span>
              <span className="text-slate-400">Password: <span className="text-indigo-400 font-bold">HrAdmin01</span></span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          <button onClick={() => setView('landing')} className="hover:text-slate-300 transition-colors">
            ← Back to Home
          </button>
        </p>
      </motion.div>
    </div>
  );
};

// --- Main App Root ---

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [user, setUser] = useState(null);

  const handleSetView = (view) => setCurrentView(view);
  const handleLogout = () => { setUser(null); setCurrentView('login_hr'); };

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage setView={handleSetView} user={user} />;

      case 'login_hr':
        return user ? <LandingPage setView={handleSetView} user={user} /> : <AuthPage setView={handleSetView} setUser={setUser} />;

      case 'hr':
      case 'hr_post':
      case 'hr_upload':
      case 'hr_candidates':
      case 'hr_matching':
      case 'hr_shortlisted':
      case 'hr_analytics':
        return (
          <AppShell view={currentView} setView={handleSetView} user={user} onLogout={handleLogout}>
            {currentView === 'hr' && <HRDashboard setView={handleSetView} />}
            {currentView === 'hr_upload' && <UploadView setView={handleSetView} />}
            {currentView === 'hr_post' && <CreateJob />}
            {currentView === 'hr_candidates' && <HRCandidates setView={handleSetView} />}
            {currentView === 'hr_matching' && <MatchingEngine setView={handleSetView} />}
            {currentView === 'hr_shortlisted' && <HRShortlisted setView={handleSetView} />}
            {currentView === 'hr_analytics' && <AnalyticsDashboard />}
          </AppShell>
        );

      default:
        return <LandingPage setView={handleSetView} user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      <AnimatePresence mode="wait">
        {renderView()}
      </AnimatePresence>
    </div>
  );
}
