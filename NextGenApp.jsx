import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

const STRIPE_PUBLISHABLE = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_PLACEHOLDER';
const stripePromise = loadStripe(STRIPE_PUBLISHABLE);

const programs = [
  { id: 'trial', title: 'Trial Session', priceLabel: '$25' },
  { id: 'private', title: '1-on-1 Private', priceLabel: '$60' },
  { id: 'group', title: 'Small Group', priceLabel: '$20' },
  { id: 'gk_pack', title: 'Goalkeeper Pack (6-wk)', priceLabel: '$360' },
];

export default function NextGenApp() {
  const [isOpen, setOpen] = useState(false);
  const [form, setForm] = useState({ playerName:'', parentName:'', email:'', phone:'', programId:'trial', date:'', notes:'' });
  const [loading, setLoading] = useState(false);

  const openBooking = (pref) => {
    setForm(f => ({...f, programId: pref || f.programId}));
    setOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({...f, [name]: value}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:5000') + '/api/bookings', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...form})
      });
      const data = await res.json();
      if (data.url) {
        window.location = data.url;
      } else {
        alert('Booking created. Complete payment from the link returned by server.');
      }
    } catch (err) {
      console.error(err);
      alert('Error creating booking');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-red-500 flex items-center justify-center text-white font-bold">NG</div>
            <div>
              <h1 className="text-xl font-extrabold">NextGen Soccer Academy</h1>
              <p className="text-sm text-gray-600">Loveless Built. Next Generation Made.</p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <button onClick={() => document.getElementById('programs')?.scrollIntoView({behavior:'smooth'})} className="text-sm">Programs</button>
            <button onClick={() => document.getElementById('coaches')?.scrollIntoView({behavior:'smooth'})} className="text-sm">Coaches</button>
            <button onClick={() => openBooking()} className="ml-2 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Book a Trial</button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-10">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight">Build confidence. Master the ball. Own the game.</h2>
            <p className="mt-4 text-gray-700">NextGen Soccer Academy offers focused training for players of all ages — private coaching, small groups, goalkeeper specialization, and seasonal camps designed to accelerate skills and soccer intelligence.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={()=>openBooking('trial')} className="px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold">Book a Trial — $25</button>
              <a href="#programs" className="px-5 py-3 border rounded-lg text-sm">See Programs</a>
            </div>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-white to-gray-100 p-6 shadow-lg">
            <img src="/hero-soccer.jpg" alt="kids training" className="w-full h-64 object-cover rounded-lg shadow-md" />
            <div className="mt-4">
              <div className="text-sm text-gray-500">Upcoming</div>
              <div className="mt-2 font-semibold">Weekend Small Group — Sat, 10:00 AM</div>
              <div className="mt-2 flex gap-2">
                <button onClick={()=>openBooking('group')} className="px-3 py-2 bg-blue-600 text-white rounded">Book Spot</button>
                <button onClick={()=>document.getElementById('programs')?.scrollIntoView({behavior:'smooth'})} className="px-3 py-2 border rounded">View All</button>
              </div>
            </div>
          </div>
        </section>

        <section id="programs" className="py-10">
          <h3 className="text-2xl font-bold">Programs</h3>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs.map(p=>(
              <div key={p.id} className="bg-white rounded-lg shadow p-4 flex flex-col">
                <div className="flex-1">
                  <div className="text-lg font-semibold">{p.title}</div>
                  <div className="text-sm text-gray-500 mt-2">Description for {p.title}.</div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xl font-bold">{p.priceLabel}</div>
                  <div className="flex gap-2">
                    <button onClick={()=>openBooking(p.id)} className="px-3 py-2 bg-blue-600 text-white rounded">Book</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-start justify-between">
              <h4 className="text-xl font-bold">Book a Session</h4>
              <button onClick={()=>setOpen(false)} className="text-gray-500">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required name="playerName" value={form.playerName} onChange={handleChange} placeholder="Player name" className="p-3 border rounded" />
                <input name="parentName" value={form.parentName} onChange={handleChange} placeholder="Parent name" className="p-3 border rounded" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required name="email" value={form.email} onChange={handleChange} placeholder="Email" type="email" className="p-3 border rounded" />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" className="p-3 border rounded" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select required name="programId" value={form.programId} onChange={handleChange} className="p-3 border rounded">
                  {programs.map(p=> <option key={p.id} value={p.id}>{p.title} — {p.priceLabel}</option>)}
                </select>
                <input name="date" value={form.date} onChange={handleChange} placeholder="Preferred date (YYYY-MM-DD HH:MM)" className="p-3 border rounded" />
              </div>
              <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Notes" className="p-3 border rounded" rows={3}></textarea>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">We will redirect you to complete payment.</div>
                <div className="flex gap-3">
                  <button type="button" onClick={()=>setOpen(false)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">{loading ? 'Processing...' : 'Continue to Payment'}</button>
                </div>
              </div>
            </form>
            <div className="mt-4 text-xs text-gray-500">By booking you agree to our terms and must complete a waiver before the first session.</div>
          </div>
        </div>
      )}
    </div>
  );
}
