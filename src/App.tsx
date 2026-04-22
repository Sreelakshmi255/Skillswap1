import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { Auth } from './components/Auth';
import { Explore } from './components/Explore';
import { Dashboard } from './components/Dashboard';
import { Profile } from './components/Profile';
import { 
  Search, 
  User as UserIcon, 
  PlusCircle, 
  Menu, 
  X,
  Sparkles,
  BookOpen,
  Users,
  Instagram,
  Twitter,
  Github
} from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-indigo rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
            <div className="w-4 h-4 border-2 border-white rounded-full"></div>
          </div>
          <span className="text-xl font-black tracking-tight text-indigo-950 uppercase">SkillUnion</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/explore" className="text-sm font-semibold text-slate-600 hover:text-brand-indigo transition-colors">Browse Skills</Link>
          <Link to="/community" className="text-sm font-semibold text-slate-600 hover:text-brand-indigo transition-colors">Community</Link>
          <div className="h-4 w-[1px] bg-slate-200"></div>
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" className="gap-2 font-bold text-slate-700">
                  <UserIcon className="w-4 h-4" />
                  My Profile
                </Button>
              </Link>
            </div>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="bg-brand-indigo hover:bg-indigo-700 rounded-full font-bold px-6 shadow-lg shadow-indigo-100 transition-all">Get Started</Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-slate-900">
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden shadow-2xl"
          >
            <div className="p-6 flex flex-col gap-6">
              <Link to="/explore" onClick={() => setIsOpen(false)} className="text-2xl font-black text-slate-900">Explore Skills</Link>
              {user ? (
                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="text-2xl font-black text-slate-900">My Profile</Link>
              ) : (
                <Link to="/auth" onClick={() => setIsOpen(false)}>
                  <Button className="w-full bg-brand-indigo h-14 rounded-2xl font-bold">Get Started</Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-slate-950 text-white py-8 px-8 flex flex-col md:flex-row items-center justify-between border-t border-slate-800">
    <div className="flex items-center gap-12 mb-6 md:mb-0">
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Active Members</span>
        <span className="text-lg font-mono font-medium">12,482</span>
      </div>
      <div className="hidden md:block w-[1px] h-8 bg-slate-800"></div>
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Skills Shared</span>
        <span className="text-lg font-mono font-medium">854</span>
      </div>
      <div className="hidden md:block w-[1px] h-8 bg-slate-800"></div>
      <div className="flex flex-col text-left">
        <span className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Live Now</span>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.6)]"></div>
          <span className="text-lg font-mono font-medium">42 classes</span>
        </div>
      </div>
    </div>
    <div className="flex flex-col md:flex-row items-center gap-4 text-xs font-semibold">
      <span className="text-slate-500 uppercase tracking-widest text-[9px]">Recently joined:</span>
      <div className="flex gap-2">
        <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/10 text-slate-300">Marcus joined "Webflow 101"</span>
        <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/10 text-slate-300">Sasha joined "Yoga Basics"</span>
      </div>
    </div>
  </footer>
);

const Home = () => {
  return (
    <div className="pt-24 pb-20 overflow-hidden">
      <section className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center px-4 py-1.5 bg-rose-50 text-rose-600 rounded-full text-xs font-black uppercase tracking-wider mb-6 border border-rose-100">
            ✨ New Classes Added Daily
          </div>
          <h1 className="text-6xl md:text-8xl font-black leading-[1.05] tracking-tight mb-8">
            Master any skill, <br className="hidden md:block" />
            <span className="text-brand-indigo italic">taught by neighbours.</span>
          </h1>
          <p className="text-xl text-slate-500 mb-10 max-w-lg leading-relaxed">
            Join 12,000+ neighbors sharing expertise in everything from sourdough baking to cloud architecture.
          </p>
          <div className="flex flex-wrap gap-4 mb-12">
            <Link to="/explore">
              <Button size="lg" className="bg-brand-indigo hover:bg-indigo-700 text-lg px-10 rounded-full h-16 font-black shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1">
                Browse Skills
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="outline" size="lg" className="text-lg px-10 rounded-full h-16 font-black border-slate-200 text-slate-900 bg-white hover:bg-slate-50 transition-all">
                Sign Up
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex -space-x-3">
              <div className="w-12 h-12 rounded-full border-4 border-white bg-amber-400 shadow-sm overflow-hidden">
                <img src="https://picsum.photos/seed/a/100" className="w-full h-full object-cover" />
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-white bg-teal-400 shadow-sm overflow-hidden">
                <img src="https://picsum.photos/seed/b/100" className="w-full h-full object-cover" />
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-white bg-indigo-400 shadow-sm overflow-hidden">
                <img src="https://picsum.photos/seed/c/100" className="w-full h-full object-cover" />
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-600">
                +2k
              </div>
            </div>
            <div className="text-sm">
              <span className="block font-black text-slate-900 uppercase tracking-tighter">Top Rated Community</span>
              <span className="block text-slate-500 font-medium">Rated 4.9/5 by global students</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="grid grid-cols-2 gap-6 relative z-10">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: -2 }}
              className="vibrant-card p-6 -rotate-3 mt-12 bg-white"
            >
              <div className="w-12 h-12 rounded-2xl bg-teal-500 flex items-center justify-center text-white text-2xl mb-6 shadow-lg shadow-teal-100">🍳</div>
              <h3 className="text-xl font-black mb-2">The Art of Sourdough</h3>
              <p className="text-sm text-slate-500 mb-6 font-medium leading-relaxed">Learn the secrets of wild yeast fermentation with Chef Elena.</p>
              <div className="flex items-center justify-between">
                <span className="text-lg font-black text-brand-indigo">$25/hr</span>
                <Button variant="link" className="font-bold text-slate-900 p-0 h-auto underline">View Profile</Button>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.05, rotate: 2 }}
              className="vibrant-card p-6 rotate-6 translate-y-20 bg-white"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white text-2xl mb-6 shadow-lg shadow-amber-100">🎨</div>
              <h3 className="text-xl font-black mb-2">Urban Sketching</h3>
              <p className="text-sm text-slate-500 mb-6 font-medium leading-relaxed">Capture the city in your notebook. Weekend workshops in the park.</p>
              <div className="flex items-center justify-between">
                <span className="text-lg font-black text-brand-indigo">Free</span>
                <Button variant="link" className="font-bold text-slate-900 p-0 h-auto underline">View Profile</Button>
              </div>
            </motion.div>
          </div>
          
          {/* Decorative background shape */}
          <div className="absolute -z-0 w-[500px] h-[500px] bg-indigo-200/20 blur-[100px] rounded-full -right-20 -top-20"></div>
        </motion.div>
      </section>

      {/* Features with vibrant grid */}
      <section className="bg-slate-50 py-32 mt-32 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-16">
            <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-8">
                  <Users className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-3xl font-black mb-4">Hyper-Local</h3>
                <p className="text-slate-500 font-medium leading-relaxed">Connect with neighbors within walking distance. Build real-world bonds that last beyond the classroom.</p>
            </div>
            <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-8">
                  <BookOpen className="w-7 h-7 text-teal-600" />
                </div>
                <h3 className="text-3xl font-black mb-4">Infinite Learning</h3>
                <p className="text-slate-500 font-medium leading-relaxed">From sourdough baking to Python scripting, explore a curriculum defined by the community's diverse passions.</p>
            </div>
            <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-8">
                  <Sparkles className="w-7 h-7 text-amber-600" />
                </div>
                <h3 className="text-3xl font-black mb-4">Trust Based</h3>
                <p className="text-slate-500 font-medium leading-relaxed">A zero-fee community built on shared reputation, mutual respect, and the simple joy of giving back.</p>
            </div>
        </div>
      </section>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile/:userId" element={<Profile />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="top-center" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

