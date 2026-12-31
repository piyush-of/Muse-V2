'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getClientAuth } from '@/lib/firebase-client';

type Hour = { at: Date; temp: number; rain: number };
const label = (d: Date) => d.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });

export default function LiveSky({ onPlan }: { onPlan: (plan: string) => void }) {
  const [pos, setPos] = useState({ lat: 26.9124, lon: 75.7873 });
  const [event, setEvent] = useState<{ title: string; at: Date } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = navigator.geolocation?.watchPosition(
      ({ coords }) => setPos({ lat: +coords.latitude.toFixed(2), lon: +coords.longitude.toFixed(2) }),
      () => {}
    );
    return () => { if (id !== undefined) navigator.geolocation.clearWatch(id); };
  }, []);

  const { data, isError } = useQuery({
    queryKey: ['sky', pos],
    refetchInterval: 600_000,
    queryFn: async () => {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.lat}&longitude=${pos.lon}&current=temperature_2m&hourly=temperature_2m,precipitation_probability&forecast_days=2&timeformat=unixtime`);
      if (!r.ok) throw new Error('weather');
      const j = await r.json();
      const hours: Hour[] = j.hourly.time.map((t: number, i: number) => ({
        at: new Date(t * 1000), temp: j.hourly.temperature_2m[i], rain: j.hourly.precipitation_probability[i],
      }));
      return { now: Math.round(j.current.temperature_2m), hours };
    },
  });

  const upcoming = data?.hours.filter((h) => h.at.getTime() > Date.now()) ?? [];
  const score = (h: Hour) => Math.abs(h.temp - 24) + h.rain / 10;
  const best = upcoming.slice(0, 24).filter((h) => h.at.getHours() >= 7 && h.at.getHours() <= 21).sort((a, b) => score(a) - score(b))[0];
  const atEvent = event && upcoming.find((h) => h.at.getTime() + 3_600_000 > event.at.getTime());

  const sync = async () => {
    setError('');
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/calendar.events.readonly');
      const res = await signInWithPopup(getClientAuth(), provider);
      const token = GoogleAuthProvider.credentialFromResult(res)?.accessToken;
      if (!token) return setError('Calendar access denied. You can still type your plan below.');
      const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=10&timeMin=${new Date().toISOString()}`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.status === 401) return setError('Calendar session expired. Click Sync to reconnect.');
      if (r.status === 403) return setError('Calendar access denied. You can still type your plan below.');
      if (!r.ok) throw new Error(String(r.status));
      const next = (await r.json()).items?.find((e: { start?: { dateTime?: string } }) => e.start?.dateTime);
      if (!next) return setError('No upcoming timed events.');
      const at = new Date(next.start.dateTime);
      const title = next.summary || 'Event';
      const forecast = upcoming.find((h) => h.at.getTime() + 3_600_000 > at.getTime());
      setEvent({ title, at });
      onPlan(forecast ? `${title}, ${label(at)} (${Math.round(forecast.temp)}°C, ${forecast.rain}% rain)` : `${title}, ${label(at)}`);
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/popup-blocked') {
        setError('Calendar access denied or popup blocked.');
      } else {
        setError('Calendar sync failed.');
      }
    }
  };

  return (
    <div data-tour="sky" className="doodle-box-sm w-full max-w-md p-3 text-xs font-bold space-y-1">
      <p>{isError ? 'Weather unavailable' : data ? `Now ${data.now}°C` : 'Loading weather…'}{best && ` · Best time out: ${label(best.at)}, ${Math.round(best.temp)}°C`}</p>
      {event && <p>{event.title} at {label(event.at)}{atEvent ? `: ${Math.round(atEvent.temp)}°C, ${atEvent.rain}% rain` : ''}</p>}
      <button onClick={sync} className="underline cursor-pointer">Sync Google Calendar</button>
      {error && <p className="text-raspberry">{error}</p>}
    </div>
  );
}
