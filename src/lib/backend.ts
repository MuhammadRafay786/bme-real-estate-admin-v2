type Filter={column:string;op:"eq";value:unknown};
type Order={column:string;ascending?:boolean};
type Result<T=any>={data:T|null;error:{message:string}|null};
class QueryBuilder {
  private table:string; private action="select"; private filters:Filter[]=[]; private orders:Order[]=[]; private values:any; private limitValue=500; private one=false;
  constructor(table:string){this.table=table;}
  select(_columns="*"){return this;}
  eq(column:string,value:unknown){this.filters.push({column,op:"eq",value});return this;}
  order(column:string,options:{ascending?:boolean}={}){this.orders.push({column,ascending:options.ascending});return this;}
  limit(value:number){this.limitValue=value;return this;}
  insert(values:any){this.action="insert";this.values=values;return this;}
  update(values:any){this.action="update";this.values=values;return this;}
  delete(){this.action="delete";return this;}
  single(){this.one=true;return this.execute();}
  maybeSingle(){this.one=true;return this.execute();}
  then(resolve:any,reject:any){return this.execute().then(resolve,reject);}
  private async execute():Promise<Result>{
    try{
      const response=await fetch("/api/data",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({table:this.table,action:this.action,filters:this.filters,orders:this.orders,limit:this.limitValue,values:this.values})});
      const payload=await response.json();
      if(!response.ok)return {data:null,error:{message:payload.error||"Request failed"}};
      let data=payload.data??null;
      if(this.one)data=Array.isArray(data)?data[0]??null:data;
      return {data,error:null};
    }catch(error){return {data:null,error:{message:error instanceof Error?error.message:"Network error"}};}
  }
}
async function authRequest(path:string,body?:unknown){
  const response=await fetch(path,{method:body===undefined?"GET":"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json(); if(!response.ok)throw new Error(data.error||"Authentication failed"); return data;
}
export const bmeApi={
  from:(table:string)=>new QueryBuilder(table),
  auth:{
    getSession:async()=>{try{const data=await authRequest("/api/auth/me");return {data:{session:data.user?{user:data.user}:null},error:null};}catch(error){return {data:{session:null},error};}},
    signInWithPassword:async({email,password}:{email:string;password:string})=>{try{const data=await authRequest("/api/auth/login",{email,password});return {data,error:null};}catch(error){return {data:null,error};}},
    signUp:async({email,password,options}:{email:string;password:string;options?:{data?:Record<string,string>}})=>{try{const data=await authRequest("/api/auth/signup",{email,password,fullName:options?.data?.full_name,mobile:options?.data?.mobile});return {data,error:null};}catch(error){return {data:null,error};}},
    signOut:async()=>{try{await authRequest("/api/auth/logout",{});return {error:null};}catch(error){return {error};}}
  },
  functions:{invoke:async(name:string,{body}:{body:unknown})=>{const route=name==="generate-with-gemini"?"/api/ai/gemini":name==="generate-flyer-image"?"/api/ai/flyer-image":"";if(!route)return {data:null,error:new Error("Unknown AI function")};try{const response=await fetch(route,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await response.json();return response.ok?{data,error:null}:{data:null,error:new Error(data.error||"AI request failed")};}catch(error){return {data:null,error};}}}
};
export type Session={user:{id:string;email:string;user_metadata?:Record<string,unknown>}};
export type User={id:string;email:string;user_metadata?:Record<string,unknown>};
