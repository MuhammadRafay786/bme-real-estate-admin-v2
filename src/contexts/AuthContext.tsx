import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import { bmeApi, Session, User } from "@/lib/backend";

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, fullName: string, mobile: string) => Promise<boolean>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | null>(null);
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated,setIsAuthenticated]=useState(false);
  const [user,setUser]=useState<User|null>(null);
  const [session,setSession]=useState<Session|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    bmeApi.auth.getSession().then(({data,error}:any)=>{
      if(!active)return;
      const current=data?.session||null;
      setSession(current);setUser(current?.user||null);setIsAuthenticated(!!current);
      if(error)console.error("Session check failed",error);
      setLoading(false);
    }).catch((error:any)=>{
      if(active){console.error("Session check failed",error);setLoading(false);}
    });
    return ()=>{active=false;};
  },[]);
  const login=async(email:string,password:string)=>{
    const {data,error}:any=await bmeApi.auth.signInWithPassword({email,password});
    if(error){toast.error(error.message||"Login failed");return false;}
    const current={user:data.user} as Session;
    setSession(current);setUser(data.user);setIsAuthenticated(true);toast.success("Login successful");return true;
  };
  const signup=async(email:string,password:string,fullName:string,mobile:string)=>{
    const {data,error}:any=await bmeApi.auth.signUp({email,password,options:{data:{full_name:fullName,mobile}}});
    if(error){toast.error(error.message||"Signup failed");return false;}
    setSession({user:data.user} as Session);setUser(data.user);setIsAuthenticated(true);
    toast.success("Staff account created");return true;
  };
  const logout=async()=>{
    const {error}:any=await bmeApi.auth.signOut();
    if(error){toast.error(error.message||"Logout failed");return;}
    setSession(null);setUser(null);setIsAuthenticated(false);toast.success("Logged out successfully");
  };
  return <AuthContext.Provider value={{isAuthenticated,user,session,login,logout,signup}}>{!loading&&children}</AuthContext.Provider>;
};
