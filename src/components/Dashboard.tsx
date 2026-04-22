import * as React from "react"
import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { toast } from 'sonner';
import { Plus, Settings, MessageCircle } from 'lucide-react';
import { SkillCard } from './Explore';
import { RatingStars, ReviewList } from './ReviewSystem';
import { RecommendedSection } from './DiscoveryEngine';

export const Dashboard = () => {
  const { user } = useAuth();
  const [userSkills, setUserSkills] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  const [newSkill, setNewSkill] = useState({
    title: '',
    description: '',
    category: 'General',
    type: 'offer'
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const uSnap = await getDocs(query(collection(db, 'users'), where('userId', '==', user.uid)));
        if (!uSnap.empty) {
          setUserProfile(uSnap.docs[0].data());
        }

        const q = query(collection(db, 'skills'), where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUserSkills(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      await addDoc(collection(db, 'skills'), {
        ...newSkill,
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
        createdAt: new Date().toISOString()
      });
      toast.success('Skill added to the community!');
      setIsAdding(false);
      setNewSkill({ title: '', description: '', category: 'General', type: 'offer' });
      
      // Refresh skills
      const q = query(collection(db, 'skills'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      setUserSkills(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error(err);
      toast.error('Failed to add skill.');
    }
  };

  if (!user) return null;

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Profile Sidebar */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-80 flex flex-col gap-8"
        >
          <Card className="vibrant-card overflow-hidden border-none shadow-2xl">
            <div className="h-28 bg-brand-indigo relative">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/50 to-purple-600/50" />
            </div>
            <div className="px-8 pb-8 text-center -mt-12 relative z-10">
              <Avatar className="w-24 h-24 mx-auto border-4 border-white mb-4 shadow-xl">
                <AvatarImage src={user.photoURL || ''} referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-brand-indigo text-white font-black text-2xl">{user.displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-black text-slate-900 leading-tight">{user.displayName}</h2>
              <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1 mb-4">Expert Neighbour</p>
              
              <div className="flex justify-center mb-6">
                <RatingStars rating={userProfile?.ratingSummary?.average || 0} size={14} />
              </div>

              <div className="flex justify-center gap-3">
                <Button variant="outline" size="icon" className="rounded-2xl border-slate-200 hover:bg-slate-50 transition-all"><Settings className="w-4 h-4 text-slate-600" /></Button>
                <Button variant="outline" size="icon" className="rounded-2xl border-slate-200 hover:bg-slate-50 transition-all"><MessageCircle className="w-4 h-4 text-slate-600" /></Button>
              </div>
            </div>
          </Card>

          <Card className="vibrant-card p-8 border-none shadow-2xl">
             <h3 className="text-xl font-black mb-6 tracking-tight">Your Impact</h3>
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-5 rounded-[2rem] text-center border border-slate-100">
                   <p className="text-3xl font-black text-indigo-600 leading-none mb-2">{userSkills.filter(s => s.type === 'offer').length}</p>
                   <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Total Skills</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-[2rem] text-center border border-slate-100">
                   <p className="text-3xl font-black text-emerald-600 leading-none mb-2">{userProfile?.ratingSummary?.count || 0}</p>
                   <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Reviews</p>
                </div>
             </div>
          </Card>
        </motion.div>

        {/* Main Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 w-full"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter">My Dashboard</h1>
            <Dialog open={isAdding} onOpenChange={setIsAdding}>
              <DialogTrigger asChild>
                <Button className="bg-brand-indigo hover:bg-indigo-700 h-14 px-8 rounded-full font-black text-base gap-3 shadow-xl shadow-indigo-100 transition-all active:scale-95">
                  <Plus className="w-5 h-5" /> Share Talent
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-white border-none rounded-[2.5rem] shadow-2xl p-8">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black tracking-tight mb-2">Share a Talent</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddSkill} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Title</label>
                    <Input 
                      required 
                      placeholder="e.g. Sourdough Baking, Beginner Python..." 
                      className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-medium"
                      value={newSkill.title}
                      onChange={e => setNewSkill({...newSkill, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Description</label>
                    <Textarea 
                      required 
                      placeholder="What exactly can you teach or what are you looking for?" 
                      className="min-h-32 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-medium py-4"
                      value={newSkill.description}
                      onChange={e => setNewSkill({...newSkill, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Category</label>
                      <select 
                        className="w-full h-14 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-indigo transition-all"
                        value={newSkill.category}
                        onChange={e => setNewSkill({...newSkill, category: e.target.value})}
                      >
                         <option>Cooking</option>
                         <option>Technology</option>
                         <option>Art & Craft</option>
                         <option>Music</option>
                         <option>Health & Fitness</option>
                         <option>Gardening</option>
                         <option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Type</label>
                      <select 
                        className="w-full h-14 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-indigo transition-all"
                        value={newSkill.type}
                        onChange={e => setNewSkill({...newSkill, type: e.target.value})}
                      >
                         <option value="offer">I can teach this</option>
                         <option value="request">I want to learn this</option>
                      </select>
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-16 bg-brand-indigo hover:bg-indigo-700 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 mt-4">Publish Now</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Tabs defaultValue="my-skills" className="w-full">
            <TabsList className="bg-slate-100/50 p-1 rounded-2xl mb-12 w-fit">
              <TabsTrigger 
                value="my-skills" 
                className="rounded-xl px-10 py-3 font-black text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-brand-indigo data-[state=active]:shadow-lg shadow-slate-200"
              >
                My Talents
              </TabsTrigger>
              <TabsTrigger 
                value="matches" 
                className="rounded-xl px-10 py-3 font-black text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-brand-indigo data-[state=active]:shadow-lg shadow-slate-200"
              >
                Spark Matches
              </TabsTrigger>
              <TabsTrigger 
                value="reviews" 
                className="rounded-xl px-10 py-3 font-black text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-brand-indigo data-[state=active]:shadow-lg shadow-slate-200"
              >
                Member Feedback
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="my-skills" className="mt-0">
              {loading ? (
                <div className="grid md:grid-cols-2 gap-8 animate-pulse">
                  <div className="h-64 bg-slate-50 rounded-[2rem]" />
                  <div className="h-64 bg-slate-50 rounded-[2rem]" />
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-12">
                  {userSkills.map(skill => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                  {userSkills.length === 0 && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="col-span-full py-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100"
                    >
                      <p className="text-slate-400 font-bold mb-4 uppercase tracking-[0.2em] text-[10px]">Your shelf is empty</p>
                      <p className="text-2xl font-black text-slate-900 mb-6">Ready to share your first talent?</p>
                      <Button variant="outline" className="rounded-full border-slate-200 font-black h-12 px-8" onClick={() => setIsAdding(true)}>Get Started</Button>
                    </motion.div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="matches" className="mt-0">
               <RecommendedSection />
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
               <ReviewList userId={user.uid} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};
