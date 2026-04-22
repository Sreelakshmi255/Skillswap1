import * as React from 'react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, getDocs, where, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Sparkles, Users, ArrowRight, Zap, Target } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Link } from 'react-router-dom';

interface Match {
  user: any;
  score: number;
  matchingSkills: string[];
  matchType: 'giving' | 'learning' | 'both';
}

export const useMatchingEngine = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const findMatches = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // Fetch users (in a large app we'd use Algolia or more complex queries)
        const q = query(collection(db, 'users'), limit(50));
        const snap = await getDocs(q);
        const users = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter((u: any) => u.id !== user.uid);

        // Fetch current user details from matching collection if needed
        const currentUserDoc = snap.docs.find(d => d.id === user.uid)?.data() as any || {};
        const myOffers = currentUserDoc.skillsOffered || [];
        const myWants = currentUserDoc.skillsWanted || [];

        const potentialMatches: Match[] = users.map((otherUser: any) => {
          const otherOffers = otherUser.skillsOffered || [];
          const otherWants = otherUser.skillsWanted || [];

          const skillsIGive = myOffers.filter((s: string) => 
            otherWants.some((w: string) => w.toLowerCase().includes(s.toLowerCase()))
          );
          const skillsILearn = otherOffers.filter((s: string) => 
            myWants.some((w: string) => w.toLowerCase().includes(s.toLowerCase()))
          );

          const matchingSkills = Array.from(new Set([...skillsIGive, ...skillsILearn]));
          let score = matchingSkills.length;
          let matchType: 'giving' | 'learning' | 'both' = 'both';
          
          if (skillsIGive.length > 0 && skillsILearn.length > 0) matchType = 'both';
          else if (skillsIGive.length > 0) matchType = 'giving';
          else matchType = 'learning';

          return { user: otherUser, score, matchingSkills, matchType };
        }).filter(m => m.score > 0).sort((a, b) => b.score - a.score);

        setMatches(potentialMatches.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    findMatches();
  }, [user]);

  return { matches, loading };
};

export const MatchCard = ({ match, ...props }: { match: Match, [key: string]: any }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="relative group"
      {...props}
    >
      <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-rose-500 rounded-[2.5rem] opacity-20 group-hover:opacity-40 blur transition-opacity duration-500" />
      <Card className="vibrant-card h-full flex flex-col border-none shadow-2xl relative bg-white overflow-hidden">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <Avatar className="w-14 h-14 border-4 border-white shadow-xl ring-2 ring-indigo-50">
                <AvatarImage src={match.user.photoURL} referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-indigo-600 text-white font-black">{match.user.displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">{match.user.displayName}</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Perfect Match</p>
              </div>
            </div>
            <div className="bg-rose-50 text-rose-600 p-2 rounded-2xl shadow-lg shadow-rose-100 flex flex-col items-center justify-center">
               <Zap size={16} fill="currentColor" />
               <span className="text-[9px] font-black mt-0.5">{Math.min(match.score * 20 + 70, 99)}%</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {match.matchingSkills.map(skill => (
                <Badge key={skill} className="bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
                  {skill}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
              {match.matchType === 'both' && "A perfect swap! You can learn and teach with each other."}
              {match.matchType === 'giving' && `They are looking for exactly what you offer: ${match.matchingSkills[0]}.`}
              {match.matchType === 'learning' && `They can teach you exactly what you want: ${match.matchingSkills[0]}.`}
            </p>
          </div>
        </div>
        <CardFooter className="bg-slate-50/50 p-6 border-t border-slate-100">
           <Button className="w-full h-12 bg-slate-900 hover:bg-black rounded-2xl font-black text-xs uppercase tracking-widest gap-2 shadow-xl shadow-slate-200 transition-all group/btn">
              Connect <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
           </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export const RecommendedSection = () => {
  const { matches, loading } = useMatchingEngine();

  if (loading) return (
    <div className="grid md:grid-cols-2 gap-8 animate-pulse">
       {[1, 2].map(i => <div key={i} className="h-64 bg-slate-100 rounded-[2.5rem]" />)}
    </div>
  );

  if (matches.length === 0) return null;

  return (
    <section className="py-20">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-indigo-600 flex items-center justify-center rounded-2xl shadow-xl shadow-indigo-200 text-white">
              <Target size={24} />
           </div>
           <div>
              <h2 className="text-4xl font-black tracking-tighter">Your Spark Matches</h2>
              <p className="text-slate-500 font-medium italic">Hand-picked neighbours based on your unique skill profile.</p>
           </div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {matches.map(match => (
            <MatchCard key={match.user.id} match={match} />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
};
