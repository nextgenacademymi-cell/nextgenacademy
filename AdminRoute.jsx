import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { auth, subscribeAuth } from './firebaseConfig';

export default function AdminRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  useEffect(()=> {
    const unsub = subscribeAuth((u) => { setUser(u); setLoading(false); });
    return ()=> unsub();
  },[]);
  if (loading) return <div className="p-6">Checking authentication...</div>;
  if (!user) return <Navigate to="/" replace />;
  return children;
}
