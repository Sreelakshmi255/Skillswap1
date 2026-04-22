import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut 
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export const Auth = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user exists in Firestore, if not create
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          userId: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          bio: '',
          skillsOffered: [],
          skillsWanted: [],
          createdAt: new Date().toISOString()
        });
      }

      toast.success('Successfully signed in!');
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error('Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg px-6 py-20 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-200/20 blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-rose-100/10 blur-[120px] rounded-full translate-x-1/4 translate-y-1/4" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="vibrant-card p-10 border-none shadow-[0_40px_100px_-20px_rgba(15,23,42,0.15)] bg-white/80 backdrop-blur-xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-brand-indigo rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-200 rotate-6 group hover:rotate-0 transition-transform duration-500">
               <div className="w-10 h-10 border-4 border-white rounded-full" />
            </div>
            <h1 className="text-4xl font-black mb-3 tracking-tighter">Welcome to <span className="text-brand-indigo">SkillUnion</span></h1>
            <p className="text-slate-500 font-medium leading-relaxed">Join the most vibrant community of neighbor-to-neighbor learning.</p>
          </div>

          <div className="space-y-6">
            <Button 
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-16 bg-white hover:bg-slate-50 text-slate-900 border border-slate-100 rounded-2xl flex items-center justify-center gap-4 transition-all shadow-xl shadow-slate-100/50 group active:scale-95"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              <span className="text-sm font-black uppercase tracking-widest">{loading ? 'Connecting...' : 'Sign in with Google'}</span>
            </Button>
            
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest px-8">
              By joining, you agree to our <a href="#" className="text-brand-indigo underline">Community Guidelines</a> and Neighborly Conduct.
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
