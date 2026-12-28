// node loot-publish.cjs changes.json YYYYMMDD
const fs=require('node:fs'),{digest}=require('./delta.js'),{merge}=require('./loot-feed.js')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const root='updates/loot/'
async function publish(){
 const [file,date]=process.argv.slice(2)
 const head=read(root+'latest.json'),current=read(root+'current.json'),last=head.chain.at(-1)
 if(!/^20\d{6}$/.test(date)||date<last.date||await digest(current)!==last.hash)throw Error('Stale loot DB')
 const raw=read(file),items=raw.filter(x=>{
  const old=current.find(y=>x.id===y.id)
  return !old||JSON.stringify({...x,date:old.date})!==JSON.stringify(old)
 })
 if(!items.length)return console.log('No changes')
 if(items.some(x=>x.date!==date))throw Error('Wrong date')
 const rows=merge(current,items),hash=await digest(rows)
 if(head.chain.some(x=>x.hash===hash))throw Error('Duplicate revision')
 fs.writeFileSync(root+hash+'.json',JSON.stringify({from:last.hash,items}))
 head.chain.push({date,hash})
 fs.writeFileSync(root+'current.json',JSON.stringify(rows))
 fs.writeFileSync(root+'latest.json',JSON.stringify(head))
 console.log(hash,items.length,'changed',rows.length,'total supplement items')
}
publish().catch(e=>{console.error(e);process.exitCode=1})
