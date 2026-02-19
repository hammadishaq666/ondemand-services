'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userEndpoints, type PublicService } from '@/lib/userApi';
import { Button, Card, CardHeader, CardTitle, CardDescription, Badge } from '@/components/ui';
import UserHeader from '@/components/UserHeader';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function imageUrl(url: string) {
  if (!url) return null;
  return url.startsWith('http') ? url : `${API_BASE.replace(/\/$/, '')}${url}`;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMonthDays(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = first.getDay();
  const daysInMonth = last.getDate();
  const result: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) result.push(null);
  for (let d = 1; d <= daysInMonth; d++) result.push(d);
  return result;
}

function toDateStr(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function isPastDate(year: number, month: number, day: number): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(year, month, day);
  return d < today;
}

export default function ServiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const [notes, setNotes] = useState('');
  const [bookError, setBookError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const t = new Date();
    return { year: t.getFullYear(), month: t.getMonth() };
  });

  const queryClient = useQueryClient();
  const { data: res, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: () => userEndpoints.services.get(id),
    enabled: !isNaN(id) && id > 0,
  });

  const { data: availabilityRes } = useQuery({
    queryKey: ['service', id, 'availability'],
    queryFn: () => userEndpoints.services.getAvailability(id),
    enabled: !isNaN(id) && id > 0,
  });

  const availableDays = useMemo(() => {
    const schedule = availabilityRes?.data?.weeklySchedule ?? [];
    return new Set(schedule.map((s) => s.dayOfWeek));
  }, [availabilityRes?.data?.weeklySchedule]);

  const { data: slotsRes, isLoading: slotsLoading } = useQuery({
    queryKey: ['service', id, 'slots', selectedDate],
    queryFn: () => userEndpoints.services.getSlots(id, selectedDate),
    enabled: !isNaN(id) && id > 0 && selectedDate.length === 10,
  });

  const slots = slotsRes?.data?.slots ?? [];

  const createBooking = useMutation({
    mutationFn: (data: { serviceId: number; bookingDate: string; bookingTime: string; notes?: string }) =>
      userEndpoints.bookings.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      router.push(`/bookings/${data.data?.id ?? ''}`);
    },
    onError: (err: { message?: string }) => {
      setBookError(err.message ?? 'Failed to create booking');
    },
  });

  const service = res?.data;
  const monthDays = useMemo(
    () => getMonthDays(calendarMonth.year, calendarMonth.month),
    [calendarMonth.year, calendarMonth.month]
  );

  const canSelectDate = (day: number) => {
    const dayOfWeek = new Date(calendarMonth.year, calendarMonth.month, day).getDay();
    return availableDays.has(dayOfWeek) && !isPastDate(calendarMonth.year, calendarMonth.month, day);
  };

  const prevMonth = () => {
    setCalendarMonth((m) => (m.month === 0 ? { year: m.year - 1, month: 11 } : { year: m.year, month: m.month - 1 }));
  };
  const nextMonth = () => {
    setCalendarMonth((m) => (m.month === 11 ? { year: m.year + 1, month: 0 } : { year: m.year, month: m.month + 1 }));
  };
  const monthLabel = `${new Date(calendarMonth.year, calendarMonth.month).toLocaleString('default', { month: 'long' })} ${calendarMonth.year}`;

  if (isNaN(id) || id < 1) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <UserHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-slate-600 dark:text-slate-400">Invalid service.</p>
          <Link href="/services"><Button variant="outline" className="mt-4">Back to services</Button></Link>
        </main>
      </div>
    );
  }

  if (isLoading || !service) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <UserHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            </div>
          ) : (
            <>
              <p className="text-slate-600 dark:text-slate-400">Service not found.</p>
              <Link href="/services"><Button variant="outline" className="mt-4">Back to services</Button></Link>
            </>
          )}
        </main>
      </div>
    );
  }

  function handleBook() {
    setBookError(null);
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(`/services/${id}`)}`);
      return;
    }
    if (!selectedDate || !selectedSlot) {
      setBookError('Please select a date and time slot');
      return;
    }
    createBooking.mutate({
      serviceId: id,
      bookingDate: selectedDate,
      bookingTime: selectedSlot,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <UserHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <Link href="/services" className="text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4 inline-block">
          ← Back to services
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="aspect-video rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 mb-4">
              {service.ServiceImages?.[0] ? (
                <img
                  src={imageUrl(service.ServiceImages[0].imageUrl) ?? ''}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">No image</div>
              )}
            </div>
            {service.ServiceImages && service.ServiceImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {service.ServiceImages.slice(1, 5).map((img) => (
                  <img
                    key={img.id}
                    src={imageUrl(img.imageUrl) ?? ''}
                    alt=""
                    className="w-20 h-20 rounded object-cover flex-shrink-0"
                  />
                ))}
              </div>
            )}
            <Card className="mt-4">
              <CardHeader>
                {service.Category && <Badge className="w-fit">{service.Category.name}</Badge>}
                <CardTitle className="text-2xl">{service.title}</CardTitle>
                <CardDescription className="whitespace-pre-wrap">{service.description}</CardDescription>
                <p className="text-lg font-medium text-slate-900 dark:text-white">
                  ₹{Number(service.price).toFixed(2)} · {service.durationMinutes} min
                </p>
                {service.ProviderProfile?.User && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Provider: {service.ProviderProfile.User.name}
                    {service.ProviderProfile.rating != null && ` · ${Number(service.ProviderProfile.rating).toFixed(1)} ★ (${service.ProviderProfile.totalReviews ?? 0} reviews)`}
                  </p>
                )}
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Book this service</CardTitle>
              <CardDescription>Choose a date when the provider is available, then pick a time slot. Total: ₹{Number(service.price).toFixed(2)}</CardDescription>
            </CardHeader>
            <div className="p-6 pt-0 space-y-6">
              {/* Calendar */}
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">Select date</label>
                <div className="rounded-lg border border-slate-200 dark:border-slate-600 overflow-hidden bg-white dark:bg-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-600 px-3 py-2">
                    <button type="button" onClick={prevMonth} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400">
                      ←
                    </button>
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{monthLabel}</span>
                    <button type="button" onClick={nextMonth} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400">
                      →
                    </button>
                  </div>
                  <div className="grid grid-cols-7 text-center text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-600">
                    {DAY_NAMES.map((d) => (
                      <div key={d} className="py-1.5">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-0.5 p-2">
                    {monthDays.map((day, idx) => {
                      if (day === null) return <div key={`e-${idx}`} />;
                      const dateStr = toDateStr(calendarMonth.year, calendarMonth.month, day);
                      const enabled = canSelectDate(day);
                      const selected = selectedDate === dateStr;
                      return (
                        <button
                          key={dateStr}
                          type="button"
                          disabled={!enabled}
                          onClick={() => {
                            if (enabled) {
                              setSelectedDate(dateStr);
                              setSelectedSlot('');
                            }
                          }}
                          className={`h-9 rounded text-sm font-medium transition-colors ${
                            !enabled
                              ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                              : selected
                                ? 'bg-primary-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Only dates when the provider is available are selectable.</p>
              </div>

              {/* Time slots */}
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">Select time</label>
                {!selectedDate ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Select a date first.</p>
                ) : slotsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
                    Loading slots…
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No slots available on this date.</p>
                ) : (
                  <>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                      Each slot is {service.durationMinutes} min (this service&apos;s duration).
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => slot.available && setSelectedSlot(slot.time)}
                          className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                            !slot.available
                              ? 'border-slate-200 dark:border-slate-600 text-slate-400 dark:text-slate-500 cursor-not-allowed line-through'
                              : selectedSlot === slot.time
                                ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300'
                                : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {slot.time}
                          {!slot.available && ' (booked)'}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm min-h-[80px]"
                  placeholder="Any special requests..."
                />
              </div>
              {bookError && (
                <p className="text-sm text-red-600 dark:text-red-400">{bookError}</p>
              )}
              <Button
                onClick={handleBook}
                disabled={createBooking.isPending || !selectedDate || !selectedSlot}
                className="w-full"
              >
                {createBooking.isPending ? 'Booking...' : 'Confirm booking'}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
