import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { UserIcon, MapPin, Mail, Calendar, MessageCircle, Star, BadgeCheck } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { RatingStars, ReviewList, ReviewForm } from './ReviewSystem';
import { SkillCard } from './Explore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

export const Profile = () => {
  const { userId } = useParams<{ userId: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'users', userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile({ id: docSnap.id, ...docSnap.data() });
        }

        const q = query(collection(db, 'skills'), where('userId', '==', userId));
        const skillSnap = await getDocs(q);
        setSkills(skillSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  if (loading) return (
    <div className="pt-32 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row gap-12 animate-pulse">
        <div className="w-full md:w-80 h-96 bg-slate-100 rounded-[2.5rem]" />
        <div className="flex-1 h-96 bg-slate-100 rounded-[2.5rem]" />
      </div>
    </div>
  );

  if (!profile) return (
    <div className="pt-32 px-6 text-center py-20">
      <h1 className="text-4xl font-black mb-4">User not found</h1>
      <p className="text-slate-500">The neighbour you're looking for might have moved or changed their profile.</p>
    </div>
  );

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Profile Info */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-80 flex flex-col gap-8 sticky top-32"
        >
          <Card className="vibrant-card border-none shadow-2xl p-8 bg-white relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4">
                <BadgeCheck className="text-indigo-600 w-8 h-8 opacity-20" />
             </div>
             <Avatar className="w-28 h-28 mx-auto border-4 border-white shadow-2xl ring-4 ring-indigo-50 mb-6">
                <AvatarImage src={profile.photoURL} referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-brand-indigo text-white font-black text-3xl">{profile.displayName?.charAt(0)}</AvatarFallback>
             </Avatar>
             <div className="text-center">
                <h1 className="text-3xl font-black text-slate-900 mb-1">{profile.displayName}</h1>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-6">Active Community Member</p>
                
                <div className="flex justify-center mb-8">
                  <RatingStars rating={profile.ratingSummary?.average || 0} size={20} />
                </div>

                <div className="space-y-4 text-left border-y border-slate-100 py-6 mb-8">
                   <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
                      <MapPin size={16} className="text-brand-indigo" /> Downtown Neighborhood
                   </div>
                   <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
                      <Calendar size={16} className="text-brand-indigo" /> Joined {new Date(profile.createdAt).toLocaleDateString()}
                   </div>
                </div>

                <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full h-14 bg-brand-indigo hover:bg-indigo-700 rounded-2xl font-black text-sm uppercase tracking-widest gap-2 shadow-xl shadow-indigo-100 transition-all">
                      <Star size={16} /> Rate Neighbor
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md bg-white border-none rounded-[2.5rem] shadow-2xl p-8 px-10">
                    <DialogHeader>
                      <DialogTitle className="text-3xl font-black tracking-tight mb-4">Leave a Review</DialogTitle>
                    </DialogHeader>
                    <ReviewForm revieweeId={profile.id} onComplete={() => setIsReviewOpen(false)} />
                  </DialogContent>
                </Dialog>
             </div>
          </Card>
        </motion.div>

        {/* Profile Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 w-full"
        >
          <Tabs defaultValue="skills" className="w-full">
            <TabsList className="bg-slate-100/50 p-1 rounded-2xl mb-12 w-fit">
              <TabsTrigger 
                value="skills" 
                className="rounded-xl px-10 py-3 font-black text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-brand-indigo data-[state=active]:shadow-lg shadow-slate-200"
              >
                Offered Skills
              </TabsTrigger>
              <TabsTrigger 
                value="reviews" 
                className="rounded-xl px-10 py-3 font-black text-sm transition-all data-[state=active]:bg-white data-[state=active]:text-brand-indigo data-[state=active]:shadow-lg shadow-slate-200"
              >
                Community Reviews
              </TabsTrigger>
            </TabsList>

            <TabsContent value="skills" className="mt-0">
               <div className="grid md:grid-cols-2 gap-8">
                  {skills.length > 0 ? (
                    skills.map(skill => <SkillCard key={skill.id} skill={skill} />)
                  ) : (
                    <div className="col-span-full py-20 text-center bg-white rounded-[2.5rem] border border-slate-50 italic text-slate-400">
                       This neighbor hasn't listed any skills yet.
                    </div>
                  )}
               </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
               <ReviewList userId={profile.id} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};
