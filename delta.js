// Shared by the publisher and the browser. Each table is an ordered list of
// new rows or [offset,count] spans of the previous verified table.
const Delta=(()=>{
 const digest=async obj=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(obj)))),b=>b.toString(16).padStart(2,'0')).join('')
 function diff(a,b){
  const tables={}
  for(const k of Object.keys(a)){
   if(JSON.stringify(a[k])===JSON.stringify(b[k]))continue
   const positions=new Map(a[k].map((row,i)=>[JSON.stringify(row),i])),out=[]
   for(const row of b[k]){
    const n=positions.get(JSON.stringify(row)),last=out.at(-1)
    if(n===undefined)out.push(row)
    else if(Array.isArray(last)&&last[0]+last[1]===n)last[1]++
    else out.push([n,1])
   }
   tables[k]=out
  }
  return tables
 }
 function apply(old,tables){
  const next={...old}
  for(const [k,ops] of Object.entries(tables)){
   if(!Object.hasOwn(old,k)||!Array.isArray(ops))throw Error('Unknown table')
   const rows=[]
   for(const op of ops){
    if(Array.isArray(op)){
     const [n,count]=op
     if(!Number.isInteger(n)||!Number.isInteger(count)||n<0||count<1||n+count>old[k].length)throw Error('Bad range')
     for(let i=n;i<n+count;i++)rows.push(old[k][i])
    }else{
     if(!op||typeof op!=='object'||Object.values(op).some(v=>v!==null&&typeof v==='object'))throw Error('Invalid row')
     rows.push(op)
    }
    if(rows.length>200000)throw Error('Table limit')
   }
   next[k]=rows
  }
  for(const [k,pattern,name] of [['Quest',/^Q\d+$/,'퀘스트'],['Dungeon',/^MD\d+$/,'던전명']]){
   const ids=new Set(next[k].map(x=>x.ID))
   if(ids.size!==next[k].length||old[k].some(x=>!ids.has(x.ID))||next[k].some(x=>!pattern.test(x.ID)||!x[name]))throw Error(k+' ID')
   const steps=k==='Quest'?'Research':'DungeonStep'
   for(const row of next[steps])if(!ids.has(row.quest_id||row.dungeon_id)||!row.action)throw Error(steps+' reference')
  }
  return next
 }
 return {digest,diff,apply}
})()
if(typeof module!=='undefined')module.exports=Delta
