const Paradox=(()=>{
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const end=96
    const names=['Beacon','Harbor']
    const sites=list(48,i=>{
        const lot=i%24,x=lot%6,z=Math.floor(lot/6)
        const bank=i<24?0:1
        const base=bank?22:14
        return {id:i,bank,x,z,sill:base+z*13+((lot*7+bank)%11)}
    })
    function weather(seed){
        const random=()=>{
            seed=(Math.imul(seed,1664525)+1013904223)>>>0
            return seed>>>30
        }
        return list(end+1,t=>{
            const wave=(peak,r)=>Math.max(0,r-Math.abs(t-peak))
            return t?2+random()+wave(23,12)+wave(43,15)+wave(65,10):0
        })
    }
    function initial(){
        return {hour:0,volume:[3,3],outage:0,blackout:0,gate:0,
            inflow:0,removed:0,damage:sites.map(()=>0)}
    }
    function tick(now,rain,choice){
        const hour=now.hour+1
        const split=choice?Math.floor(rain*.28):Math.ceil(rain*.62)
        const volume=now.volume.slice()
        volume[0]+=split
        volume[1]+=rain-split
        const gate=choice?1:0
        let removed=now.removed
        for(let i=0;i<2;i++){
            const capacity=now.outage?2:7
            const pumped=Math.min(volume[i],capacity)
            volume[i]-=pumped
            removed+=pumped
        }
        const outage=volume[0]>=44?5:Math.max(0,now.outage-1)
        const damage=sites.map(({id,sill,bank})=>{
            const wet=volume[bank]>=sill
            return now.damage[id]+Number(wet)
        })
        return {hour,volume,outage,gate,damage,removed,
            inflow:now.inflow+rain,blackout:now.blackout+Number(outage>0)}
    }
    function report(s){
        const total=s.damage.reduce((a,b)=>a+b,0)
        const hit=s.damage.filter(v=>v>0).length
        const wet=sites.filter(p=>s.volume[p.bank]>=p.sill).length
        return {total,hit,wet,blackout:s.blackout}
    }
    function delta(a,b){
        const changes=[]
        for(const k in a){
            if(Array.isArray(a[k])){
                a[k].forEach((v,i)=>{
                    if(v!==b[k][i])changes.push([k,i,v,b[k][i]])
                })
            }else if(a[k]!==b[k])changes.push([k,-1,a[k],b[k]])
        }
        return changes
    }
    function apply(s,changes,forward){
        for(const [k,i,a,b] of changes){
            const value=forward?b:a
            if(i<0)s[k]=value
            else s[k][i]=value
        }
    }
    function story(seed=17,history=[],tape=[]){
        const sky=weather(seed),s=initial()
        for(const edits of tape)apply(s,edits,true)
        for(let t=tape.length+1;t<=end;t++){
            const next=tick(s,sky[t],history.includes(t))
            const edits=delta(s,next)
            tape.push(edits)
            apply(s,edits,true)
        }
        function cursor(){
            const state=initial()
            function seek(value){
                const t=Math.max(0,Math.min(end,Math.round(value)))
                while(state.hour>t)apply(state,tape[state.hour-1],false)
                while(state.hour<t)apply(state,tape[state.hour],true)
                return state
            }
            return {state,seek}
        }
        function fork(t){
            if(!Number.isInteger(t)||t<1||t>end)throw Error('Hour out of range')
            const past=history.filter(h=>h!==t)
            if(!history.includes(t))past.push(t)
            return story(seed,past.sort((a,b)=>a-b),tape.slice(0,t-1))
        }
        return {sky,tape,cursor,fork,history}
    }
    return {sites,end,names,weather,initial,tick,report,delta,apply,story}
})()
if(typeof module!=='undefined')module.exports=Paradox
