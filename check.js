const P=require('./time.js')
const t=Number(process.argv[2])
const original=P.story(17)
const run=t?original.fork(t):original
const clock=run.cursor()
const r=P.report(clock.seek(96))
console.log('Outage',r.blackout,'House hours',r.total)
const zero=JSON.stringify(clock.seek(0))
console.log('Rewound',zero===JSON.stringify(P.initial()))
