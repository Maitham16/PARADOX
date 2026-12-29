const E=Paradox
const $=id=>document.getElementById(id)
const text=(k,v)=>$(k).textContent=v
const on=(k,v)=>$(k).classList.toggle('on',v)
const harbor=Harbor($('bay'))
let seed,book,active,ref,solo,time,playing=0,speed=1,last=0
function save(run,parent,at){
    const reader=run.cursor()
    const levels=run.sky.map((_,t)=>reader.seek(t).volume[0])
    const final=E.report(reader.state)
    const id=book.length
    book.push({id,run,parent,at,levels,final,clock:run.cursor()})
    return id
}
function title(i){
    const b=book[i]
    return i?'B'+i+' · Hour '+b.at:'Original'
}
function menus(){
    for(const k of ['branch','ref']){
        $(k).replaceChildren()
        for(const b of book)
            $(k).add(new Option(title(b.id),b.id))
        $(k).value=k==='branch'?active:ref
    }
}
function graph(){
    const c=$('graph'),g=c.getContext('2d')
    const w=c.width=2*c.clientWidth,h=c.height=2*c.clientHeight
    const a=book[ref],b=book[active]
    const max=Math.max(55,...b.levels,...(solo?[]:a.levels))
    const y=n=>h-22-n*(h-33)/max
    const x=t=>14+(w-28)*t/E.end
    g.beginPath()
    g.strokeStyle='#c13e2d'
    g.lineWidth=2
    g.setLineDash([9,7])
    g.moveTo(0,y(44))
    g.lineTo(w,y(44))
    g.stroke()
    g.setLineDash([])
    function trace(branch,color){
        g.strokeStyle=color
        g.lineWidth=5
        g.beginPath()
        branch.levels.forEach((v,t)=>g.lineTo(x(t),y(v)))
        g.stroke()
    }
    if(!solo)trace(a,'#14847b')
    trace(b,solo?'#14847b':'#f6692e')
    g.fillStyle='#182e36'
    g.fillRect(x(time)-2,0,4,h)
}
function panel(k,i,s){
    const r=E.report(s)
    text(k+'name',title(i))
    text(k+'power',s.outage?'Power off':'Power on')
    $(k+'power').classList.toggle('down',!!s.outage)
    text(k+'gate',s.gate?'Gate → Harbor':'Gate → Beacon')
    text(k+'water',s.volume[0])
    text(k+'other',s.volume[1])
    text(k+'wet',r.wet+' / 48')
    text(k+'out',r.blackout)
    text(k+'sum',r.total.toLocaleString('en-US'))
    return r.total
}
function show(){
    const b=book[active],a=book[ref]
    const v=b.clock.seek(time),u=a.clock.seek(time)
    const count=panel('left',solo?active:ref,solo?v:u)
    const diff=panel('right',active,v)-count
    text('over','Storm '+seed+'   /   Rain +'+b.run.sky[time])
    text('hour','Hour '+String(time).padStart(2,'0')+' / '+E.end)
    const msg=solo?'Gate flips at '+(b.run.history.join(', ')||'no hours'):
        (diff?Math.abs(diff)+' '+(diff>0?'more':'fewer')+' house hours on the right':'Equal house hours')
    text('status',msg)
    $('time').value=time
    $('fork').disabled=!time
    $('parent').disabled=!active
    $('solo').disabled=book.length===1
    $('right').hidden=solo
    $('ref').disabled=solo
    document.querySelector('article').classList.toggle('one',solo)
    text('solo',solo?'Compare':'Solo')
    text('event',time?'Hour '+time+' to '+E.names[1-v.gate]:'Choose hour 1 to 96')
    text('play',playing===1?'Pause':'Play')
    text('rev',playing===-1?'Pause':'Rewind')
    graph()
}
function go(t,d=0){
    time=Math.max(0,Math.min(E.end,t))
    playing=time===0||time===E.end?0:d
    show()
}
$('time').oninput=e=>go(+e.target.value)
$('prev').onclick=()=>go(time-1)
$('step').onclick=()=>go(time+1)
$('zero').onclick=()=>go(0)
$('end').onclick=()=>go(E.end)
function play(d){
    if(playing===d)playing=0
    else{
        if(time===(d>0?E.end:0))time=E.end-time
        playing=d
    }
    last=performance.now()
    show()
}
$('rev').onclick=()=>play(-1)
$('play').onclick=()=>play(1)
$('speed').onclick=()=>{
    speed=speed===4?1:speed*2
    text('speed',speed+'×')
}
$('fork').onclick=()=>{
    ref=active
    active=save(book[ref].run.fork(time),ref,time)
    solo=false
    menus()
    go(time)
}
$('solo').onclick=()=>{
    solo=!solo
    go(time)
}
$('ref').onchange=e=>{
    ref=+e.target.value
    go(time)
}
function select(i){
    ref=i?book[i].parent:active||1
    active=i
    solo=book.length===1
    if(solo)ref=0
    menus()
    go(time)
}
$('branch').onchange=e=>select(+e.target.value)
$('parent').onclick=()=>select(book[active].parent)
function load(n){
    seed=Math.max(1,Math.min(99999,Math.round(n)||1))
    $('seed').value=seed
    book=[]
    save(E.story(seed),0,0)
    time=0
    active=0
    select(0)
}
$('apply').onclick=()=>load(+$('seed').value)
$('next').onclick=()=>load(seed%99999+1)
$('seed').onkeydown=e=>{if(e.key==='Enter')$('apply').click()}
for(const k of ['river','switch','bridge'])$(k).onclick=()=>{
    harbor.view(k)
    for(const j of ['river','switch','bridge'])on(j,j===k)
}
function popup(subject,body){
    go(time)
    text('subject',subject)
    $('guide').hidden=!!body
    $('report').innerHTML=body||''
    $('modal').showModal()
}
$('help').onclick=()=>popup('Using the clock')
$('review').onclick=()=>{
    let table='<table><tr><th>Timeline</th><th>Flips</th><th>Wet now</th><th>Hit</th><th>Outage h</th><th>House h</th></tr>'
    for(const b of book){
        const {wet,hit,blackout,total}=b.final
        const data=[title(b.id),b.run.history.join(', ')||'—',wet,hit,blackout,total]
        table+='<tr>'+data.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
    }
    popup('Hour 96 · Storm '+seed,table+'</table>')
}
$('audit').onclick=()=>{
    let n=0
    for(const b of book){
        const c=b.run.cursor()
        const end=JSON.stringify(c.seek(E.end))
        if(JSON.stringify(c.seek(0))===JSON.stringify(E.initial())&&
            JSON.stringify(c.seek(E.end))===end)n++
    }
    popup('Round trip',n+' of '+book.length+' timelines returned exactly to hour 0 and hour 96.')
}
$('csv').onclick=()=>{
    const rows=['storm,id,parent,changed,hour,rain,gate,beacon,harbor,off,wet,hit,outageHours,houseHours']
    for(const b of book){
        const c=b.run.cursor()
        b.run.sky.forEach((rain,t)=>{
            const s=c.seek(t),r=E.report(s)
            rows.push([seed,b.id,b.parent,b.at,t,rain,s.gate,...s.volume,
                +!!s.outage,r.wet,r.hit,r.blackout,r.total].join())
        })
    }
    const a=document.createElement('a')
    a.download='paradox-'+seed+'.csv'
    a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
window.onkeydown=e=>{
    if($('modal').open||e.target.matches('input,select,button'))return
    if(e.key==='ArrowLeft')go(time-1)
    if(e.key==='ArrowRight')go(time+1)
    if(e.code==='Space'){
        e.preventDefault()
        play(1)
    }
}
window.onresize=graph
function frame(t){
    if(playing&&t-last>=500/speed){
        last=t
        go(time+playing,playing)
    }
    const state=i=>book[i].clock.state
    harbor.draw(solo?[state(active)]:[state(ref),state(active)],time)
    requestAnimationFrame(frame)
}
load(17)
$('river').click()
requestAnimationFrame(frame)
