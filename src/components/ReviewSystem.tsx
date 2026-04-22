import * as React from 'react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Star, MessageSquareCode, ShieldCheck, Zap, Send } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { toast } from 'sonner';

interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  communication: number;
  knowledgeSharing: number;
  reliability: number;
  comment: string;
  createdAt: string;
}

export const RatingStars = ({ rating, size = 16, label }: { rating: number, size?: number, label?: string }) => {
  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={`${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-50'}`}
          />
        ))}
        {rating > 0 && <span className="ml-2 text-xs font-black text-slate-900">{rating.toFixed(1)}</span>}
      </div>
    </div>
  );
};

import { useAuth } from '../lib/AuthContext';

export const ReviewForm = ({ revieweeId, onComplete }: { revieweeId: string, onComplete: () => void }) => {
  const { user: authUser } = useAuth();
  const [comm, setComm] = useState(5);
  const [knowledge, setKnowledge] = useState(5);
  const [reliability, setReliability] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) {
      toast.error("Please sign in to leave a review.");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        reviewerId: authUser.uid,
        reviewerName: authUser.displayName,
        revieweeId,
        communication: comm,
        knowledgeSharing: knowledge,
        reliability: reliability,
        comment,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Review submitted successfully!');
      onComplete();
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const RatingInput = ({ value, setter, icon: Icon, label }: any) => (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
          <Icon size={14} className="text-brand-indigo" /> {label}
        </label>
        <span className="text-sm font-black text-brand-indigo">{value}/5</span>
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(num => (
          <motion.button
            key={num}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => setter(num)}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              value >= num 
              ? 'bg-brand-indigo border-brand-indigo text-white shadow-lg shadow-indigo-100' 
              : 'bg-slate-50 border-slate-100 text-slate-400'
            }`}
          >
            <Star size={16} fill={value >= num ? 'currentColor' : 'none'} />
          </motion.button>
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-8">
        <RatingInput value={comm} setter={setComm} icon={MessageSquareCode} label="Communication" />
        <RatingInput value={knowledge} setter={setKnowledge} icon={Zap} label="Knowledge Sharing" />
        <RatingInput value={reliability} setter={setReliability} icon={ShieldCheck} label="Reliability" />
      </div>
      
      <div className="space-y-3">
        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Your Feedback</label>
        <Textarea 
          placeholder="Share your experience learning or teaching with them..."
          className="min-h-32 rounded-3xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-brand-indigo transition-all font-medium py-4"
          value={comment}
          onChange={e => setComment(e.target.value)}
        />
      </div>

      <Button 
        type="submit" 
        disabled={submitting}
        className="w-full h-16 bg-brand-indigo hover:bg-indigo-700 rounded-3xl font-black text-lg shadow-2xl shadow-indigo-100 mt-4 group"
      >
        {submitting ? 'Sharing...' : (
          <span className="flex items-center gap-2">
            Send Feedback <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </span>
        )}
      </Button>
    </form>
  );
};

export const ReviewList = ({ userId }: { userId: string }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(
          collection(db, 'reviews'), 
          where('revieweeId', '==', userId),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setReviews(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [userId]);

  if (loading) return <div className="flex gap-4 animate-pulse"><div className="w-full h-32 bg-slate-100 rounded-3xl" /></div>;

  if (reviews.length === 0) return (
    <div className="py-12 text-center text-slate-400 font-medium italic bg-slate-50/50 rounded-3xl border border-dashed border-slate-100">
      No reviews yet. Be the first to share feedback!
    </div>
  );

  return (
    <div className="grid gap-6">
      {reviews.map((review) => (
        <motion.div
          key={review.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="vibrant-card border-none shadow-xl bg-white p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border-2 border-white shadow-sm ring-2 ring-slate-50">
                  <AvatarFallback className="bg-slate-100 text-slate-400 font-bold">{review.reviewerName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-black text-slate-900">{review.reviewerName}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <RatingStars rating={review.communication} label="Comm" size={12} />
                <RatingStars rating={review.knowledgeSharing} label="Know" size={12} />
                <RatingStars rating={review.reliability} label="Rel" size={12} />
              </div>
            </div>
            <p className="text-slate-600 font-medium leading-relaxed italic border-l-4 border-brand-indigo/20 pl-4 py-1">
              "{review.comment}"
            </p>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};
