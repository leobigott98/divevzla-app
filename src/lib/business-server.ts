import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getAccount } from './account';
import { CARACAS, httpsUrl, type Ad, type Placement, type StoreItem } from './business';
import { getPublicDatabase } from './supabase/business';

export async function requireDiveAdmin() {
  const account = await getAccount();
  if (account.profile?.role !== 'admin') redirect('/cuenta?error=permisos');
  return account;
}

export const getStoreCatalog = cache(async () => {
  const database = getPublicDatabase();
  if (!database) return { items: [], unavailable: true };
  const { data, error } = await database.from('store_items')
    .select('*')
    .order('event_at', { ascending: true, nullsFirst: false }).order('name');
  return { items: (data ?? []) as StoreItem[], unavailable: Boolean(error) };
});

export async function getAds(location: Placement) {
  const database = getPublicDatabase();
  if (!database) return [];
  const { data } = await database.rpc('public_ads', { location });
  return ((data ?? []) as Ad[]).filter(ad => httpsUrl(ad.target_url));
}

export function field(form: FormData, key: string) {
  return String(form.get(key) ?? '').trim();
}

export function decimal(value: string, places: number, max: number) {
  if (!new RegExp(`^\\d+(?:[.,]\\d{1,${places}})?$`).test(value)) return null;
  const number = Number(value.replace(',', '.'));
  return Number.isFinite(number) && number <= max ? number : null;
}

export function integer(value: string, min: number, max: number) {
  const number = Number(value);
  return /^\d+$/.test(value) && Number.isInteger(number) && number >= min && number <= max ? number : null;
}

export function requiredDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(value + ':00-04:00');
  return Number.isFinite(date.getTime()) && caracasInput(date.toISOString()) === value ? date.toISOString() : null;
}

export function caracasInput(value?: string | null) {
  if (!value) return '';
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: CARACAS, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value));
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export function monthRange(value?: string) {
  const month = typeof value === 'string' && /^(?:20\d{2})-(?:0[1-9]|1[0-2])$/.test(value)
    ? value : caracasInput(new Date().toISOString()).slice(0, 7);
  const [year, number] = month.split('-').map(Number);
  const next = new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 10);
  return { month, from_date: month + '-01T00:00:00-04:00', until_date: next + 'T00:00:00-04:00' };
}
