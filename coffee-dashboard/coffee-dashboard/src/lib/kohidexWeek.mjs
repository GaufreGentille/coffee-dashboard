export function weekInfo(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const day=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));
 day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));
 return {key:day.toISOString().slice(0,10)};
}
