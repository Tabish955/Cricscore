/** Query aliases only. Never maps provider IDs or silently changes competition. */
export function matchesCompetition(name:string,query:string):boolean{
 const normalize=(v:string)=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 let q=normalize(query),n=normalize(name)
 const aliases:Record<string,string>={ipl:'indian premier league',psl:'pakistan super league',bbl:'big bash league',wbbl:'womens big bash league',cpl:'caribbean premier league',bpl:'bangladesh premier league',ilt20:'international league t20'}
 q=q.replace(/\b(ipl|psl|bbl|wbbl|cpl|bpl|ilt20)\b/g,a=>aliases[a]!)
 const men=/\b(men|mens|male)\b/.test(q)
 q=q.replace(/\b(men|mens|male)\b/g,'').replace(/\s+/g,' ').trim()
 return (!men||!n.includes('women'))&&q.split(' ').every(t=>n.includes(t))
}
