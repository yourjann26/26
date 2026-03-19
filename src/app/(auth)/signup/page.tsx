'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp } from 'firebase/firestore';

import { useAuth, useFirestore, setDocumentNonBlocking, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);

    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { user, isUserLoading } = useUser();

    useEffect(() => {
        if (!isUserLoading && user) {
          router.push('/dashboard');
        }
      }, [user, isUserLoading, router]);

    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setIsPending(true);
        setError(null);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const newUser = userCredential.user;
            
            const userProfileData = {
                id: newUser.uid,
                email: newUser.email,
                displayName: newUser.displayName || email.split('@')[0],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };
            
            const userDocRef = doc(firestore, "users", newUser.uid);
            
            setDocumentNonBlocking(userDocRef, userProfileData, { merge: false });
            
            // The useEffect will handle redirection
        } catch (e: any) {
            if (e.code === 'auth/email-already-in-use') {
                setError('This email address is already in use.');
            } else {
                setError(e.message);
            }
            setIsPending(false);
        }
    };

    return (
    <div className="w-full max-w-md">
      <form onSubmit={handleSignup}>
        <Card className="border-border">
          <CardHeader className="text-center">
            <Logo className="mx-auto mb-4" />
            <CardTitle className="font-headline">Create an Account</CardTitle>
            <CardDescription>Start your brutalist note-taking journey.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="user@brutalpad.com" required value={email} onChange={e => setEmail(e.target.value)}/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
             {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
             <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? 'Creating Account...' : 'Create Account'}
            </Button>
             <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
