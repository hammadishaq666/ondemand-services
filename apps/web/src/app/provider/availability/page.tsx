'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { providerEndpoints, type AvailabilitySlot } from '@/lib/providerApi';
import { Button, Card, CardHeader, CardTitle, Alert } from '@/components/ui';

const DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

const TIME_OPTIONS = Array.from({ length: 24 * 2 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = (i % 2) * 30;
  const v = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return { value: v, label: v };
});

export default function ProviderAvailabilityPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);

  const { data: availabilityRes, isLoading } = useQuery({
    queryKey: ['provider', 'availability'],
    queryFn: () => providerEndpoints.availability.get(),
  });
  const setMutation = useMutation({
    mutationFn: (s: AvailabilitySlot[]) => providerEndpoints.availability.set(s),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', 'availability'] });
      setMessage({ type: 'success', text: 'Availability saved.' });
    },
    onError: (err: { message?: string }) => setMessage({ type: 'error', text: err.message ?? 'Failed to save' }),
  });

  useEffect(() => {
    const data = availabilityRes?.data ?? [];
    setSlots(
      data.length
        ? data.map((s) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime?.slice(0, 5) ?? '09:00',
            endTime: s.endTime?.slice(0, 5) ?? '17:00',
            isAvailable: s.isAvailable ?? true,
          }))
        : DAYS.map((d) => ({
            dayOfWeek: d.value,
            startTime: '09:00',
            endTime: '17:00',
            isAvailable: false,
          }))
    );
  }, [availabilityRes?.data]);

  function updateSlot(dayIndex: number, field: keyof AvailabilitySlot, value: string | number | boolean) {
    setSlots((prev) => {
      const next = [...prev];
      const i = next.findIndex((s) => s.dayOfWeek === dayIndex);
      if (i >= 0) {
        next[i] = { ...next[i], [field]: value };
      } else {
        next.push({
          dayOfWeek: dayIndex,
          startTime: '09:00',
          endTime: '17:00',
          isAvailable: true,
          [field]: value,
        } as AvailabilitySlot);
      }
      return next.sort((a, b) => a.dayOfWeek - b.dayOfWeek);
    });
  }

  function getSlot(dayIndex: number): AvailabilitySlot | undefined {
    return slots.find((s) => s.dayOfWeek === dayIndex);
  }

  function save() {
    const toSend = slots
      .filter((s) => s.isAvailable)
      .map((s) => ({
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        isAvailable: true,
      }));
    setMutation.mutate(toSend);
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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Availability</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Set your weekly schedule. Bookings are only allowed within these hours.
        </p>
      </div>

      {message && (
        <Alert variant={message.type === 'error' ? 'error' : 'success'} onAnimationEnd={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Weekly schedule</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          {DAYS.map((d) => {
            const slot = getSlot(d.value);
            const available = slot?.isAvailable ?? false;
            return (
              <div
                key={d.value}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-600"
              >
                <label className="flex w-32 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => updateSlot(d.value, 'isAvailable', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="font-medium text-slate-900 dark:text-white">{d.label}</span>
                </label>
                {available && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-500 dark:text-slate-400">From</span>
                      <select
                        value={slot?.startTime ?? '09:00'}
                        onChange={(e) => updateSlot(d.value, 'startTime', e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
                      >
                        {TIME_OPTIONS.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-500 dark:text-slate-400">To</span>
                      <select
                        value={slot?.endTime ?? '17:00'}
                        onChange={(e) => updateSlot(d.value, 'endTime', e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
                      >
                        {TIME_OPTIONS.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-6">
          <Button onClick={() => save()} loading={setMutation.isPending}>
            Save availability
          </Button>
        </div>
      </Card>
    </div>
  );
}
