'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { AuthError, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, UserCredential, User } from 'firebase/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('demo@visionary.canvas');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const handleAuthError = (error: AuthError) => {
    let title = 'Authentication Error';
    let description = 'An unknown error occurred.';

    switch (error.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        title = 'Invalid Credentials';
        description = 'The email or password you entered is incorrect.';
        break;
      case 'auth/invalid-email':
        title = 'Invalid Email';
        description = 'Please enter a valid email address.';
        break;
      case 'auth/email-already-in-use':
        title = 'Email Already in Use';
        description = 'An account with this email already exists. Please sign in.';
        break;
      case 'auth/weak-password':
        title = 'Weak Password';
        description = 'Password should be at least 6 characters.';
        break;
      default:
        description = error.message;
        break;
    }

    toast({
      variant: 'destructive',
      title: title,
      description: description,
    });
  }

  const ensureProfileIsSet = async (user: User) => {
    // This function now ensures profile info is always set.
    const username = user.email?.split('@')[0];
    const photo = `https://i.pravatar.cc/150?u=${user.uid}`;
    
    // Check if an update is needed to avoid unnecessary writes.
    if (user.displayName !== username || user.photoURL !== photo) {
      try {
        await updateProfile(user, {
          displayName: username,
          photoURL: photo
        });
        // The onAuthStateChanged listener in the provider will pick up the changes.
      } catch (error) {
        console.error("Error updating profile: ", error);
        toast({
          variant: 'destructive',
          title: 'Profile Update Failed',
          description: 'Could not set default user information.'
        });
      }
    }
  }

  const handleLogin = async () => {
    if (!auth) return;
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await ensureProfileIsSet(userCredential.user);
    } catch (error) {
       handleAuthError(error as AuthError);
    }
  };
  
  const handleSignUp = async () => {
    if (!auth) return;
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await ensureProfileIsSet(userCredential.user);
    } catch (error) {
        handleAuthError(error as AuthError);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Authentication service is not available. Please try again later.'
      });
      return;
    }
    setIsLoggingIn(true);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // The onAuthStateChanged listener will handle the user object update.
      // The profile update is now handled inside the main application logic after login.
    } catch (error) {
      const authError = error as AuthError;
      if (authError.code === 'auth/user-not-found') {
        // If user doesn't exist, automatically create an account.
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (signupError) {
          handleAuthError(signupError as AuthError);
        }
      } else {
        handleAuthError(authError);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent px-4">
      <Card className="w-full max-w-md border-border bg-card/50 backdrop-blur-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Image src="https://pinchechucho.com/pinchev2/hospital_5841799.png" width={32} height={32} alt="CURACIONES V3 Logo" />
          </div>
          <CardTitle className="font-headline text-3xl text-foreground">CURACIONES V3</CardTitle>
          <CardDescription>App creada con ❤️ por Richie</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background/50 border-input text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-muted-foreground">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-background/50 border-input text-foreground pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold" disabled={isLoggingIn}>
              {isLoggingIn ? 'Iniciando sesión...' : 'Entra Ahora!'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
