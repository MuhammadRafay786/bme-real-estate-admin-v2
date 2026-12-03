import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const COOKIE = "bme_session";
const TABLES = new Set(["properties", "customer_requests", "receipts", "finance_records", "daily_expenses"]);
const COLUMNS: Record<string, Set<string>> = {
  properties: new Set(["id","title","type","rooms","price","location","area","details","status","is_available","owner_name","owner_contact","images","created_at","updated_at"]),
  customer_requests: new Set(["id","name","mobile","email","type","bedrooms","rooms","budget","location","area","details","source","status","created_at","updated_at","family_members","preferred_location","purpose","notes","available_properties"]),
  receipts: new Set(["id","receipt_number","client_name","client_contact","father_name","nic_number","address","area","plot_no","total_amount","received_amount","balance","details","is_rental","monthly_rent","request_id","user_id","created_at"]),
  finance_records: new Set(["id","amount","description","category","date","type","created_at"]),
  daily_expenses: new Set(["id","amount","description","category","date","payment_method","created_at"])
};
const sql = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
};
const secret = () => {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(process.env.SESSION_SECRET);
};
const json = (res: VercelResponse, status: number, body: unknown) => res.status(status).json(body);
const cookieOptions = (maxAge: number) => `${COOKIE}=${maxAge ? "" : ""}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAge}`;
async function currentUser(req: VercelRequest) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: String(payload.sub), email: String(payload.email), fullName: String(payload.name || "") };
  } catch { return null; }
}
function setCookie(res: VercelResponse, token: string, maxAge: number) {
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAge}`);
}
async function issueSession(res: VercelResponse, user: {id:string;email:string;full_name:string|null}) {
  const token = await new SignJWT({ email: user.email, name: user.full_name || "" })
    .setProtectedHeader({ alg: "HS256" }).setSubject(user.id).setIssuedAt().setExpirationTime("7d").sign(secret());
  setCookie(res, token, 60 * 60 * 24 * 7);
}
function safeFields(table: string, input: Record<string, unknown>) {
  const allowed = COLUMNS[table];
  const entries = Object.entries(input).filter(([key]) => allowed.has(key) && !["id","created_at","updated_at"].includes(key));
  return entries;
}
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  const path = (req.url || "").split("?")[0].replace(/^\/api\/?/, "");
  try {
    const db = sql();
    if (path === "auth/login" && req.method === "POST") {
      const { email, password } = req.body || {};
      if (typeof email !== "string" || typeof password !== "string") return json(res,400,{error:"Email and password are required"});
      const rows = await db`SELECT id, email, full_name, password_hash FROM app_users WHERE lower(email)=lower(${email.trim()}) AND is_active=true LIMIT 1`;
      const user = rows[0] as any;
      if (!user || !(await bcrypt.compare(password, user.password_hash))) return json(res,401,{error:"Invalid email or password"});
      await issueSession(res,user);
      return json(res,200,{user:{id:user.id,email:user.email,full_name:user.full_name}});
    }
    if (path === "auth/signup" && req.method === "POST") {
      if (process.env.ALLOW_STAFF_SIGNUP !== "true") return json(res,403,{error:"Staff signup is disabled. Ask an administrator to create an account."});
      const {email,password,fullName,mobile}=req.body||{};
      if(typeof email!=="string"||typeof password!=="string"||password.length<12) return json(res,400,{error:"Use a valid email and a password of at least 12 characters"});
      const hash=await bcrypt.hash(password,12);
      const rows=await db`INSERT INTO app_users(email,password_hash,full_name,mobile) VALUES(${email.trim().toLowerCase()},${hash},${String(fullName||"").slice(0,120)},${String(mobile||"").slice(0,40)}) RETURNING id,email,full_name`;
      await issueSession(res,rows[0] as any);
      return json(res,201,{user:rows[0]});
    }
    if (path === "auth/logout" && req.method === "POST") {
      res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`);
      return json(res,200,{ok:true});
    }
    if (path === "auth/me" && req.method === "GET") {
      const user=await currentUser(req);
      if(!user) return json(res,200,{user:null});
      return json(res,200,{user});
    }
    const user=await currentUser(req);
    if(!user) return json(res,401,{error:"Please log in again"});
    if(path==="data" && req.method==="POST") {
      const {table,action="select",filters=[],orders=[],limit,values}=req.body||{};
      if(typeof table!=="string"||!TABLES.has(table)) return json(res,400,{error:"Unsupported data table"});
      const allowed=COLUMNS[table];
      const whereParts:string[]=[]; const params:unknown[]=[];
      for(const f of filters) {
        if(!f||f.op!=="eq"||!allowed.has(f.column)) return json(res,400,{error:"Unsupported filter"});
        params.push(f.value); whereParts.push(`"${f.column}" = $${params.length}`);
      }
      const where=whereParts.length ? " WHERE "+whereParts.join(" AND ") : "";
      if(action==="select") {
        const orderSql=(orders||[]).filter((o:any)=>allowed.has(o.column)).map((o:any)=>`"${o.column}" ${o.ascending===false?"DESC":"ASC"}`).join(", ");
        const max=Math.min(Math.max(Number(limit)||500,1),1000);
        const rows=await db.query(`SELECT * FROM "${table}"${where}${orderSql?" ORDER BY "+orderSql:""} LIMIT ${max}`,params);
        return json(res,200,{data:rows});
      }
      if(action==="insert") {
        const list=Array.isArray(values)?values:[values];
        if(!list.length||list.length>100) return json(res,400,{error:"Invalid insert payload"});
        const inserted=[];
        for(const item of list) {
          const entries=safeFields(table,item||{});
          if(!entries.length) return json(res,400,{error:"No valid fields supplied"});
          const cols=entries.map(([k])=>`"${k}"`).join(",");
          const vals=entries.map(([,v])=>v);
          const marks=vals.map((_,i)=>`$${i+1}`).join(",");
          const rows=await db.query(`INSERT INTO "${table}" (${cols}) VALUES (${marks}) RETURNING *`,vals);
          inserted.push(rows[0]);
        }
        return json(res,200,{data:inserted});
      }
      if(action==="update"||action==="delete") {
        if(!filters.length) return json(res,400,{error:"A filter is required for update/delete"});
        if(action==="delete") {
          const rows=await db.query(`DELETE FROM "${table}"${where} RETURNING id`,params);
          return json(res,200,{data:rows});
        }
        const entries=safeFields(table,values||{});
        if(!entries.length) return json(res,400,{error:"No valid update fields supplied"});
        const sets=entries.map(([k],i)=>`"${k}" = $${params.length+i+1}`).join(",");
        const all=[...params,...entries.map(([,v])=>v)];
        const timestampUpdate=["properties","customer_requests"].includes(table)?", updated_at=now()":"";
        const rows=await db.query(`UPDATE "${table}" SET ${sets}${timestampUpdate}${where} RETURNING *`,all);
        return json(res,200,{data:rows});
      }
      return json(res,400,{error:"Unsupported data action"});
    }
    if(path==="ai/gemini" && req.method==="POST") {
      if(!process.env.GEMINI_API_KEY) return json(res,503,{error:"GEMINI_API_KEY is not configured in Vercel"});
      const {prompt}=req.body||{};
      if(typeof prompt!=="string"||!prompt.trim()||prompt.length>12000) return json(res,400,{error:"A valid prompt is required"});
      const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key="+process.env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.7,maxOutputTokens:1024}})});
      const data:any=await response.json();
      if(!response.ok) return json(res,502,{error:data.error?.message||"Gemini request failed"});
      const generatedContent=data.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||"").join("")||"";
      if(!generatedContent) return json(res,502,{error:"Gemini returned no content"});
      return json(res,200,{generatedContent});
    }
    if(path==="ai/flyer-image" && req.method==="POST") {
      if(!process.env.HUGGINGFACE_API_KEY) return json(res,503,{error:"HUGGINGFACE_API_KEY is not configured in Vercel"});
      const {prompt,width=768,height=1024}=req.body||{};
      if(typeof prompt!=="string"||!prompt.trim()||prompt.length>4000) return json(res,400,{error:"A valid prompt is required"});
      const w=Math.min(Math.max(Number(width)||768,256),1024),h=Math.min(Math.max(Number(height)||1024,256),1024);
      const response=await fetch("https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",{method:"POST",headers:{"Authorization":`Bearer ${process.env.HUGGINGFACE_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({inputs:prompt,parameters:{width:w,height:h,negative_prompt:"blurry, lowres, text, watermark, logo, signature, low quality",guidance_scale:7.5,num_inference_steps:30}})});
      if(!response.ok) return json(res,502,{error:`Image provider returned ${response.status}`});
      const buffer=Buffer.from(await response.arrayBuffer());
      return json(res,200,{success:true,image:`data:image/png;base64,${buffer.toString("base64")}`});
    }
    return json(res,404,{error:"API route not found"});
  } catch(error) {
    console.error("BME API error",error);
    return json(res,500,{error:error instanceof Error?error.message:"Internal server error"});
  }
}
