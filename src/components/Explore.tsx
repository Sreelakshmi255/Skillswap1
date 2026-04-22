import * as React from "react"
import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Search, MapPin, Clock, ArrowRight } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Link, useNavigate } from 'react-router-dom';
import { RecommendedSection } from './DiscoveryEngine';

export const SkillCard = ({ skill, ...props }: { skill: any, [key: string]: any }) => {
  const navigate = useNavigate();
  const categoryColors: Record<string, string> = {
    'Cooking': 'bg-teal-50 text-teal-600 border-teal-100',
    'Music': 'bg-amber-50 text-amber-600 border-amber-100',
    'Technology': 'bg-indigo-50 text-indigo-600 border-indigo-100',
    'Gardening': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Art & Craft': 'bg-rose-50 text-rose-600 border-rose-100',
    'Default': 'bg-slate-50 text-slate-600 border-slate-100'
  };

  const tagColor = categoryColors[skill.category] || categoryColors['Default'];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -8, rotate: -1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...props}
    >
      <Card className="vibrant-card h-full flex flex-col group bg-white border-slate-100 overflow-hidden cursor-pointer" onClick={() => navigate(`/profile/${skill.userId}`)}>
        <div className="p-6 flex-1">
          <div className="flex justify-between items-start mb-6">
            <Badge className={`brutal-tag ${skill.type === 'offer' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-900 text-white'} border-none rounded-2xl py-1 px-4 text-[9px]`}>
              {skill.type === 'offer' ? 'TEACHING' : 'LEARNING'}
            </Badge>
            <span className={`brutal-tag ${tagColor} border py-1 px-3 text-[9px] rounded-2xl`}>
              {skill.category}
            </span>
          </div>
          <h3 className="text-2xl font-black mb-3 text-slate-900 group-hover:text-brand-indigo transition-colors line-clamp-2 leading-tight">
            {skill.title}
          </h3>
          <p className="text-slate-500 font-medium text-sm line-clamp-2 mb-8 leading-relaxed">
            {skill.description}
          </p>
          
          <div className="flex items-center gap-3 mt-auto">
            <Avatar className="w-10 h-10 border-2 border-white shadow-sm ring-2 ring-slate-50">
              <AvatarImage src={skill.userPhoto} referrerPolicy="no-referrer" />
              <AvatarFallback className="bg-brand-indigo text-white font-bold">{skill.userName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="text-xs">
              <p className="font-black text-slate-900">{skill.userName}</p>
              <p className="flex items-center gap-1 text-slate-400 font-medium">
                 <Clock className="w-3 h-3" /> {new Date(skill.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
        <CardFooter className="bg-slate-50/50 p-4 border-t border-slate-100 flex justify-between items-center group-hover:bg-slate-100/50 transition-colors">
          <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            Downtown Sq.
          </div>
          <Button variant="ghost" size="sm" className="font-black text-slate-900 gap-2 hover:bg-white hover:text-brand-indigo rounded-xl py-0 h-8 text-[11px] uppercase tracking-wider border border-transparent hover:border-slate-200">
            Details <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export const Explore = () => {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const q = query(collection(db, 'skills'), orderBy('createdAt', 'desc'), limit(12));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSkills(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  const filteredSkills = skills.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="mb-20 text-center max-w-3xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-black mb-6 tracking-tighter"
        >
          Discover <span className="text-brand-indigo italic">Local</span> Talent
        </motion.h1>
        <p className="text-lg text-slate-500 font-medium max-w-xl mx-auto leading-relaxed">
          Search for skills or neighbors sharing expertise in your neighborhood.
        </p>
        
        <div className="mt-12 relative max-w-2xl mx-auto group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6 group-focus-within:text-brand-indigo transition-colors" />
          <Input 
            placeholder="Search skills or neighbours..." 
            className="pl-16 h-16 rounded-[2rem] border-none bg-white shadow-2xl shadow-slate-200/60 text-lg font-medium placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-brand-indigo"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <RecommendedSection />

      <h2 className="text-4xl font-black mb-12 tracking-tighter mt-20">Recent <span className="text-brand-indigo italic">Exchange</span> Hub</h2>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-8 animate-pulse">
           {[1,2,3,4,5,6].map(i => <div key={i} className="h-[22rem] bg-slate-100 rounded-[2rem]" />)}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.div 
            layout
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredSkills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {!loading && filteredSkills.length === 0 && (
         <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="py-32 text-center"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100">
              <Search className="w-10 h-10 text-slate-200" />
            </div>
            <p className="text-3xl font-black mb-4 tracking-tight">No results found Matching your search</p>
            <p className="text-slate-500 font-medium">Try different keywords or be the first to share this talent!</p>
         </motion.div>
      )}
    </div>
  );
};
