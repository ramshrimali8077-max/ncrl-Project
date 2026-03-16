import { useState, useEffect } from 'react';
import { Star, Send, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';

interface Review {
  id: string;
  user_name: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  approved: boolean;
}

const StarRating = ({ rating, onRate, interactive = false, size = 'md' }: { rating: number; onRate?: (r: number) => void; interactive?: boolean; size?: 'sm' | 'md' }) => {
  const [hover, setHover] = useState(0);
  const sizeClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`${sizeClass} transition-colors ${interactive ? 'cursor-pointer' : ''} ${(hover || rating) >= s ? 'fill-accent text-accent' : 'text-muted-foreground/30'}`}
          onClick={() => interactive && onRate?.(s)}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
        />
      ))}
    </div>
  );
};

const ProductReviews = ({ productId }: { productId: string }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newText, setNewText] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('product_reviews')
      .select('*')
      .eq('product_id', productId)
      .eq('approved', true)
      .order('created_at', { ascending: false });
    if (data) setReviews(data);
    setLoading(false);
  };

  useEffect(() => { fetchReviews(); }, [productId]);

  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  const handleSubmit = async () => {
    if (!user) return toast.error('Please log in to submit a review');
    if (newRating === 0) return toast.error('Please select a rating');
    setSubmitting(true);
    const { error } = await supabase.from('product_reviews').insert([{
      product_id: productId,
      user_id: user.id,
      user_name: user.email?.split('@')[0] || 'User',
      rating: newRating,
      review_text: newText || null,
    }]);
    setSubmitting(false);
    if (error) {
      toast.error('Failed to submit review');
    } else {
      toast.success('Review submitted! It will appear after admin approval.');
      setNewRating(0);
      setNewText('');
      setShowForm(false);
    }
  };

  return (
    <Card className="mt-6">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-foreground text-lg">Customer Reviews</h3>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={Math.round(avgRating)} size="sm" />
              <span className="text-sm text-muted-foreground">
                {avgRating > 0 ? `${avgRating.toFixed(1)} out of 5` : 'No reviews yet'} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          </div>
          {user && !showForm && (
            <Button variant="outline" size="sm" onClick={() => setShowForm(true)}>
              Write a Review
            </Button>
          )}
        </div>

        {showForm && (
          <div className="mb-6 p-4 rounded-xl border border-border bg-muted/30 space-y-3">
            <p className="text-sm font-medium text-foreground">Your Rating *</p>
            <StarRating rating={newRating} onRate={setNewRating} interactive />
            <Textarea
              placeholder="Share your experience with this product (optional)..."
              value={newText}
              onChange={e => setNewText(e.target.value)}
              rows={3}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSubmit} disabled={submitting}>
                {submitting ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Send className="w-3 h-3 mr-1" />}
                Submit Review
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setShowForm(false); setNewRating(0); setNewText(''); }}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No reviews yet. Be the first to review this product!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.id} className="flex gap-3 p-3 rounded-lg border border-border/50 bg-background">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-foreground">{review.user_name}</span>
                    <StarRating rating={review.rating} size="sm" />
                    <span className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  {review.review_text && <p className="text-sm text-muted-foreground">{review.review_text}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {!user && (
          <p className="text-xs text-muted-foreground text-center mt-4 border-t border-border pt-3">
            <a href="/login" className="text-primary hover:underline">Log in</a> to write a review
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductReviews;
