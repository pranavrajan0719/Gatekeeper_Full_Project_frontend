import React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({children}) {
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('gatekeeper_user'))}catch{return null}});
 const [loading,setLoading]=useState(Boolean(localStorage.getItem('gatekeeper_token')));
 useEffect(()=>{if(!localStorage.getItem('gatekeeper_token')){setLoading(false);return;} api.get('/auth/me').then(r=>{setUser(r.data.user);localStorage.setItem('gatekeeper_user',JSON.stringify(r.data.user));}).catch(()=>{setUser(null);}).finally(()=>setLoading(false));},[]);
 const login=async values=>{const {data}=await api.post('/auth/login',values);localStorage.setItem('gatekeeper_token',data.token);localStorage.setItem('gatekeeper_user',JSON.stringify(data.user));setUser(data.user);return data.user;};
 const register=async values=>{const {data}=await api.post('/auth/register',values);localStorage.setItem('gatekeeper_token',data.token);localStorage.setItem('gatekeeper_user',JSON.stringify(data.user));setUser(data.user);return data.user;};
 const logout=()=>{localStorage.removeItem('gatekeeper_token');localStorage.removeItem('gatekeeper_user');setUser(null);};
 return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
