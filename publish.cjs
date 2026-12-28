// node publish.cjs previous.json next.json YYYYMMDD
const fs=require('node:fs'),delta=require('./delta.js')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
async function main(){
 const [input,output,date]=process.argv.slice(2)
 if(!/^20\d{6}$/.test(date))throw Error('Expected YYYYMMDD')
 const a=read(input),b=read(output)
 const meta=read('updates/latest.json')
 const from=await delta.digest(a),to=await delta.digest(b)
 if(from!==meta.hash||date<meta.date)throw Error('Stale source or date')
 if(from===to)return console.log('No changes')
 const tables=delta.diff(a,b)
 if(await delta.digest(delta.apply(a,tables))!==to)throw Error('Round trip failed')
 const file=to+'.json',patch={from,to,date,tables}
 fs.writeFileSync('updates/'+file,JSON.stringify(patch))
 fs.writeFileSync('updates/latest.json',JSON.stringify({...meta,date,hash:to,chain:[...meta.chain,{date,hash:to}]}))
 console.log(file,Buffer.byteLength(JSON.stringify(patch)),Object.keys(tables))
}
main().catch(e=>{console.error(e);process.exitCode=1})
