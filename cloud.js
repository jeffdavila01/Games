// Supabase REST client. Only a public project key and a user JWT are used.
export class CloudConflict extends Error { constructor(){super('Cloud save changed on another device. Sync stopped. Export your local save, then reconnect to load the latest cloud save.');this.name='CloudConflict'} }
export class CloudClient {
 constructor(config,fetcher=globalThis.fetch){
  const u=new URL(config.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co')||u.pathname!=='/'||u.search||u.hash||u.username||u.password)throw Error('Use your HTTPS Supabase project URL.');
  if(typeof config.key!=='string'||!config.key.startsWith('sb_publishable_'))throw Error('Use only the Supabase publishable key (sb_publishable_…). Never use a secret or service-role key.');
  this.url=u.origin;this.key=config.key;this.fetcher=fetcher;this.session=null;this.revision=null;
 }
 async request(path,{method='GET',body,token,representation=false}={}){
  const headers={apikey:this.key};if(token)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';if(representation)headers.Prefer='return=representation';
  const r=await this.fetcher(this.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)});
  let data=null;try{data=await r.json()}catch{}if(!r.ok){const e=Error(data?.msg||data?.message||data?.error_description||`Cloud request failed (${r.status}).`);e.status=r.status;throw e}return data;
 }
 async signup(email,password){return this.request('/auth/v1/signup',{method:'POST',body:{email,password}})}
 async login(email,password){const a=await this.request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});this.setSession(a);return a.user;}
 setSession(a){if(!a?.access_token||!a.refresh_token||!a.user?.id)throw Error('Account session unavailable. Sign in again.');this.session={access:a.access_token,refresh:a.refresh_token,user:a.user,expires:Date.now()+Math.max(1,(a.expires_in||3600)-60)*1000};}
 async token(){if(!this.session)throw Error('Sign in first.');if(Date.now()>=this.session.expires){const a=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:this.session.refresh}});this.setSession(a)}return this.session.access;}
 async load(){const token=await this.token();const data=await this.request('/rest/v1/life_empire_saves?select=revision,state&user_id=eq.'+encodeURIComponent(this.session.user.id),{token});if(!Array.isArray(data)||data.length>1)throw Error('Invalid cloud response.');const row=data[0]||null;if(row&&(!Number.isSafeInteger(row.revision)||row.revision<1))throw Error('Invalid cloud revision.');this.revision=row?.revision??null;return row;}
 async write(state){const token=await this.token();const id=this.session.user.id;let data;
  if(this.revision===null){try{data=await this.request('/rest/v1/life_empire_saves',{method:'POST',token,representation:true,body:{user_id:id,revision:1,state}})}catch(e){if(e.status===409)throw new CloudConflict();throw e}}
  else{data=await this.request('/rest/v1/life_empire_saves?user_id=eq.'+encodeURIComponent(id)+'&revision=eq.'+this.revision,{method:'PATCH',token,representation:true,body:{revision:this.revision+1,state}})}
  if(!Array.isArray(data)||data.length!==1)throw new CloudConflict();const next=data[0].revision;if(next!==(this.revision??0)+1)throw Error('Unexpected cloud revision. Reconnect to check your save.');this.revision=next;return next;
 }
 async logout(){if(this.session){try{await this.request('/auth/v1/logout?scope=local',{method:'POST',token:await this.token()})}finally{this.session=null;this.revision=null}}}
}
