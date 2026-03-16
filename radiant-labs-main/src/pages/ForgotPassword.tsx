import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ArrowLeft, Mail, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import ncrlLogo from '@/assets/ncrl-logo.png';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setIsLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success('Password reset email sent!');
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password | NCRL</title>
      </Helmet>
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f4c81]/10 via-background to-[#e67e22]/10" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />

        {/* Back button */}
        <Link to="/login" className="absolute top-6 left-6 z-10">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Button>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10"
        >
          <Card className="border-border/50 shadow-2xl shadow-primary/5 backdrop-blur-sm bg-card/95">
            <CardHeader className="text-center pb-2">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="mx-auto mb-4"
              >
                <img src={ncrlLogo} alt="NCRL" className="h-12 mx-auto" />
              </motion.div>

              {sent ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="mx-auto mb-3 w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center"
                >
                  <Mail className="w-8 h-8 text-green-500" />
                </motion.div>
              ) : (
                <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0f4c81] to-[#e67e22] flex items-center justify-center shadow-lg shadow-primary/20">
                  <KeyRound className="w-7 h-7 text-white" />
                </div>
              )}

              <CardTitle className="text-2xl font-serif">
                {sent ? 'Check Your Email' : 'Forgot Password?'}
              </CardTitle>
              <CardDescription className="text-sm mt-1">
                {sent
                  ? `We've sent a password reset link to ${email}`
                  : "No worries — enter your email and we'll send you a secure reset link"}
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-2">
              {sent ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-4 text-center"
                >
                  <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground">
                    <p>Didn't receive the email? Check your spam folder or try again.</p>
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                    Try Again
                  </Button>
                  <div className="flex flex-col gap-2">
                    <Link to="/login" className="text-sm text-primary hover:underline font-medium">
                      Back to Login
                    </Link>
                    <Link to="/" className="text-sm text-muted-foreground hover:text-foreground hover:underline">
                      Back to Home
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-gradient-to-r from-[#0f4c81] to-[#0f4c81]/80 hover:from-[#0f4c81]/90 hover:to-[#0f4c81]/70 shadow-lg shadow-[#0f4c81]/20" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Send Reset Link
                  </Button>
                  <div className="flex flex-col gap-2 text-center">
                    <Link to="/login" className="text-sm text-primary hover:underline font-medium">
                      <ArrowLeft className="w-3.5 h-3.5 inline mr-1" />
                      Back to Login
                    </Link>
                    <Link to="/" className="text-sm text-muted-foreground hover:text-foreground hover:underline">
                      Back to Home
                    </Link>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-6">
            © {new Date().getFullYear()} NCRL. All rights reserved.
          </p>
        </motion.div>
      </div>
    </>
  );
};

export default ForgotPassword;
