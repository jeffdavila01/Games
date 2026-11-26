export const LOTS=[{id:'A',name:'Maple Street',x:-9,z:3,price:22000,size:64},{id:'B',name:'Corner Avenue',x:4,z:3,price:30000,size:80},{id:'C',name:'Parkside',x:17,z:3,price:26000,size:72}];
export const MATERIALS={stone:{name:'Stone / gravel',price:80},cement:{name:'Cement',price:250},wood:{name:'Wood',price:120},steel:{name:'Steel',price:350},brick:{name:'Bricks',price:55},roof:{name:'Roof sheets',price:450},glass:{name:'Glass panels',price:600},paint:{name:'Paint',price:300}};
export const PHASES=['Foundation','Frame & walls','Roof','Windows & door','Finishing'];
export const DESIGNS=[{id:'brick',name:'Brick corner store',description:'Warm red brick, green awning',color:'#a45c43',roof:'#394441',width:6,depth:5,stages:[{stone:20,cement:10},{brick:100,steel:8,wood:8},{roof:12,steel:4},{glass:4,wood:8},{paint:4,cement:3}]},{id:'wood',name:'Timber market',description:'Natural timber, cream awning',color:'#a98962',roof:'#4b4f42',width:5.4,depth:4.8,stages:[{stone:14,cement:8},{wood:55,steel:4},{roof:10,wood:8},{glass:3,wood:6},{paint:3,cement:2}]},{id:'modern',name:'Modern mini mart',description:'Cream concrete, blue trim',color:'#d3c9b2',roof:'#3a4c57',width:6.8,depth:5.4,stages:[{stone:25,cement:14},{brick:130,steel:12,cement:8},{roof:15,steel:6},{glass:6,wood:5},{paint:5,cement:4}]}];
export const EQUIPMENT={shelf:{name:'Grocery shelves',cost:2500},counter:{name:'Checkout counter',cost:3500},fridge:{name:'Drink refrigerator',cost:5500},sign:{name:'Store sign & awning',cost:1200},plant:{name:'Entrance plants',cost:650}};
export const GOODS={fruit:{name:'Fruit',cost:20,price:35},snacks:{name:'Snacks',cost:15,price:28},drinks:{name:'Drinks',cost:22,price:40}};
export const PHASE_MS=6000;
export const money=n=>'₱'+n.toLocaleString('en-PH');
export function fresh(){return {version:2,business:null,cash:100000,lot:null,design:null,stage:0,job:null,inventory:Object.fromEntries(Object.keys(MATERIALS).map(k=>[k,0])),equipment:[],stock:{fruit:0,snacks:0,drinks:0},prices:Object.fromEntries(Object.entries(GOODS).map(([k,v])=>[k,v.price])),open:false,sales:0,sold:0,expense:0,player:{x:-3,z:10},color:null,log:['Welcome! Find a vacant lot.']}}
export function note(s,t){s.log.unshift(t);s.log=s.log.slice(0,25)}
function spend(s,n){if(!Number.isSafeInteger(n)||n<0||s.cash<n)throw Error('Not enough cash or invalid amount.');s.cash-=n;s.expense+=n}
export function buyLot(s,id){const l=LOTS.find(l=>l.id===id);if(!l||s.lot)throw Error('You can own one lot in this prototype.');spend(s,l.price);s.lot=id;note(s,'Purchased '+l.name)}
export function choose(s,id){if(!s.lot||s.stage||s.job||!DESIGNS.some(d=>d.id===id))throw Error('Design unavailable.');s.design=id;note(s,'Selected '+DESIGNS.find(d=>d.id===id).name)}
export function missing(s,all=false){const d=DESIGNS.find(d=>d.id===s.design);if(!d)return {};const at=s.stage+(s.job?1:0),r={};for(const st of d.stages.slice(at,all?undefined:at+1))for(const [k,n] of Object.entries(st))r[k]=(r[k]||0)+n;return Object.fromEntries(Object.entries(r).map(([k,n])=>[k,Math.max(0,n-s.inventory[k])]).filter(([,n])=>n))}
export function buyMaterials(s,items){let total=0;for(const [k,n] of Object.entries(items)){if(!MATERIALS[k]||!Number.isSafeInteger(n)||n<0||n>1000)throw Error('Invalid materials.');total+=MATERIALS[k].price*n}if(!total)throw Error('No materials selected.');spend(s,total);for(const [k,n] of Object.entries(items))s.inventory[k]+=n;note(s,'Materials purchased: '+money(total))}
export function start(s,now=Date.now()){const d=DESIGNS.find(d=>d.id===s.design);if(!d||s.job||s.stage>=5||Object.keys(missing(s)).length)throw Error('Choose design and buy missing materials first.');for(const [k,n] of Object.entries(d.stages[s.stage]))s.inventory[k]-=n;s.job={start:now,end:now+PHASE_MS};note(s,'Started '+PHASES[s.stage])}
export function tick(s,now=Date.now()){if(s.job&&now>=s.job.end){s.job=null;s.stage++;note(s,PHASES[s.stage-1]+' completed');return true}return false}
export function equip(s,k){if(s.stage!==5||!EQUIPMENT[k]||s.equipment.includes(k))throw Error('Equipment unavailable.');spend(s,EQUIPMENT[k].cost);s.equipment.push(k);note(s,'Installed '+EQUIPMENT[k].name)}
export function stock(s,k,n){if(s.stage!==5||!GOODS[k]||!Number.isSafeInteger(n)||n<1||n>1000)throw Error('Invalid stock purchase.');spend(s,GOODS[k].cost*n);s.stock[k]+=n;note(s,'Purchased '+n+' '+GOODS[k].name)}
export function price(s,k,n){if(!GOODS[k]||!Number.isSafeInteger(n)||n<1||n>500)throw Error('Price must be 1–500.');s.prices[k]=n;note(s,GOODS[k].name+' price updated to '+money(n))}
export function toggle(s){if(s.open){s.open=false;return}if(s.stage!==5||!['shelf','counter'].every(k=>s.equipment.includes(k))||!Object.values(s.stock).some(Boolean))throw Error('Install shelves and counter and buy stock first.');s.open=true;note(s,'Store opened')}
export function sell(s,k){if(!s.open||!GOODS[k]||!s.stock[k]||(k==='drinks'&&!s.equipment.includes('fridge')))return false;s.stock[k]--;s.cash+=s.prices[k];s.sales+=s.prices[k];s.sold++;note(s,'Sold '+GOODS[k].name+' for '+money(s.prices[k]));return true}
export function repaint(s,c){if(s.stage!==5||!/^#[0-9a-f]{6}$/i.test(c))throw Error('Finish construction first.');spend(s,900);s.color=c;note(s,'Exterior repainted')}

export const BUSINESS_TYPES=['Mini Grocery','Fruit Store','Coffee Shop','Restaurant','Hardware Store','Clothing Store','Other Business'];
export const BRAND_COLORS=['#315c43','#a44434','#294e83','#a17b34','#252525','#795b87'];
export function registerBusiness(s,name,type,color){
 if(!s.lot)throw Error('Buy land before registering a business.');
 if(typeof name!=='string')throw Error('Enter a business name.');
 name=name.trim().replace(/\s+/gu,' ');
 if(name.length<2||name.length>32||!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .&'’!_()-]*$/u.test(name))throw Error('Use 2–32 characters, starting with a letter or number.');
 if(!BUSINESS_TYPES.includes(type)||!BRAND_COLORS.includes(color))throw Error('Invalid business type or brand color.');
 s.business={name,type,color};note(s,'Business profile saved: '+name);return s.business;
}
export function migrate(s){if(s?.version!==2)return fresh();return {...s,business:s.business??null};}

// Preserve existing v2 saves; reject malformed or unknown versions instead of resetting them.
export function readSave(raw){
 const s=JSON.parse(raw);const fail=()=>{throw Error('Invalid or unsupported game save. Original progress has not been changed.');};
 const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 if(!s||s.version!==2||!int(s.cash)||!int(s.expense)||!int(s.sales)||!int(s.sold)||!int(s.stage,0,5)||typeof s.open!=='boolean')fail();
 if(s.lot!==null&&!LOTS.some(l=>l.id===s.lot))fail();if(s.design!==null&&!DESIGNS.some(d=>d.id===s.design))fail();
 if((s.design&&!s.lot)||(s.stage&&!s.design)||(s.open&&s.stage!==5))fail();
 if(!s.player||!Number.isFinite(s.player.x)||!Number.isFinite(s.player.z)||Math.abs(s.player.x)>26||s.player.z< -16||s.player.z>25)fail();
 if(!s.inventory||!Object.keys(MATERIALS).every(k=>int(s.inventory[k]))||!s.stock||!Object.keys(GOODS).every(k=>int(s.stock[k]))||!s.prices||!Object.keys(GOODS).every(k=>int(s.prices[k],1,500)))fail();
 if(!Array.isArray(s.equipment)||!s.equipment.every(k=>Object.hasOwn(EQUIPMENT,k))||new Set(s.equipment).size!==s.equipment.length||!Array.isArray(s.log)||!s.log.every(x=>typeof x==='string'))fail();
 if(s.job!==null&&(!s.design||s.stage>=5||!int(s.job?.start)||!int(s.job?.end)||s.job.end<=s.job.start))fail();
 if(s.color!==null&&!/^#[0-9a-f]{6}$/i.test(s.color))fail();
 if(s.business!=null){if(!s.lot||typeof s.business.name!=='string'||s.business.name.length<2||s.business.name.length>32||!BUSINESS_TYPES.includes(s.business.type)||!BRAND_COLORS.includes(s.business.color))fail();}
 return migrate(s);
}

// More visits per minute; demand reacts to selling price. Inventory and cash change only on actual sales.
export const CUSTOMER_INTERVAL=2000;
export function customerVisit(s,random=Math.random){
 if(!s.open)return 0;let count=0;const visits=1+Math.floor(random()*3);
 for(let i=0;i<visits;i++){const available=Object.keys(GOODS).filter(k=>s.stock[k]>0&&(k!=='drinks'||s.equipment.includes('fridge')));if(!available.length)break;const k=available[Math.floor(random()*available.length)];const demand=Math.max(.15,Math.min(.95,1.15-.3*s.prices[k]/GOODS[k].price));if(random()<demand&&sell(s,k))count++;}
 return count;
}
