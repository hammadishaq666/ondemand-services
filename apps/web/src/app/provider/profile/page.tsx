'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { providerEndpoints } from '@/lib/providerApi';
import { Button, Input, Card, CardHeader, CardTitle, Alert } from '@/components/ui';

export default function ProviderProfilePage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [profileImage, setProfileImage] = useState('');

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ['provider', 'profile'],
    queryFn: () => providerEndpoints.profile.get(),
  });
  const updateMutation = useMutation({
    mutationFn: (data: object) => providerEndpoints.profile.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'profile'] });
      setMessage({ type: 'success', text: 'Profile updated.' });
    },
    onError: (err: { message?: string }) => setMessage({ type: 'error', text: err.message ?? 'Failed' }),
  });

  const profile = profileRes?.data;

  useEffect(() => {
    if (profile) {
      setBio(profile.bio ?? '');
      setExperienceYears(profile.experienceYears != null ? String(profile.experienceYears) : '');
      setProfileImage(profile.profileImage ?? '');
    }
  }, [profile]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    updateMutation.mutate({
      bio: bio.trim() || undefined,
      experienceYears: experienceYears ? parseInt(experienceYears, 10) : undefined,
      profileImage: profileImage.trim() || undefined,
    });
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Your provider profile and stats</p>
      </div>

      {message && (
        <Alert variant={message.type === 'error' ? 'error' : 'success'}>{message.text}</Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stats</CardTitle>
          </CardHeader>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Rating</dt>
              <dd className="font-medium text-slate-900 dark:text-white">
                {profile ? Number(profile.rating).toFixed(1) : '—'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Total reviews</dt>
              <dd className="font-medium text-slate-900 dark:text-white">{profile?.totalReviews ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Verified</dt>
              <dd className="font-medium text-slate-900 dark:text-white">{profile?.isVerified ? 'Yes' : 'No'}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Edit profile</CardTitle>
          </CardHeader>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800"
                placeholder="Tell customers about yourself and your experience..."
              />
            </div>
            <Input
              label="Years of experience"
              type="number"
              min="0"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              placeholder="e.g. 5"
            />
            <Input
              label="Profile image URL"
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://..."
            />
            <Button type="submit" loading={updateMutation.isPending}>
              Save changes
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
