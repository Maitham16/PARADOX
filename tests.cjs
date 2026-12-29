const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./time.js')
test('48 unique addresses, distributed evenly',()=>{
    assert.equal(new Set(E.sites.map(p=>[p.bank,p.x,p.z].join())).size,48)
    assert.equal(E.sites.filter(p=>p.bank===0).length,24)
})
test('Every unit stays in storage or is removed, with either gate setting',()=>{
    for(let n=1;n<=60;n++){
        const s=E.story(n,[23,27,43,50,59]).cursor()
        for(let t=0;t<=96;t++){
            const a=s.seek(t)
            assert.equal(6+a.inflow,a.removed+a.volume[0]+a.volume[1])
            assert.ok(a.volume.every(v=>Number.isInteger(v)&&v>=0))
        }
    }
})
test('A tripped station requires five consecutive hours below 44',()=>{
    const s=E.initial()
    s.volume[0]=51
    let a=E.tick(s,0,false)
    assert.equal(a.outage,5)
    assert.equal(a.volume[0],44)
    for(let n=4;n>=0;n--){
        a=E.tick(a,0,false)
        assert.equal(a.outage,n)
    }
    assert.equal(E.tick(a,0,false).volume[0],27)
})
test('A patch restores full arrays, the gate, the timer and both stores',()=>{
    const a=E.initial()
    const b=E.tick(a,200,true)
    const changes=E.delta(a,b)
    E.apply(a,changes,true)
    assert.deepEqual(a,b)
    E.apply(a,changes,false)
    assert.deepEqual(a,E.initial())
})
test('Reverse traversal recovers every intermediate state from independent forward steps',()=>{
    for(let n=1;n<=20;n++){
        const a=E.story(n).fork(23).fork(49)
        const direct=[E.initial()]
        for(let t=1;t<=96;t++)direct.push(E.tick(direct.at(-1),a.sky[t],t===23||t===49))
        const v=a.cursor()
        for(let t=96;t>=0;t--)assert.deepEqual(v.seek(t),direct[t])
    }
})
test('Forking preserves parent, weather and the prefix by reference',()=>{
    const a=E.story(),snap=JSON.stringify(a.tape),b=a.fork(49)
    assert.deepEqual(a.sky,b.sky)
    assert.equal(JSON.stringify(a.tape),snap)
    for(let i=0;i<48;i++)assert.equal(a.tape[i],b.tape[i])
    assert.notEqual(a.tape[48],b.tape[48])
    assert.deepEqual(b.fork(49).tape,a.tape)
})
test('A cursor can move backward without moving another reader',()=>{
    const a=E.story(),x=a.cursor(),y=a.cursor()
    x.seek(200)
    y.seek(37)
    assert.equal(x.state.hour,96)
    assert.equal(y.state.hour,37)
    x.seek(-1)
    assert.deepEqual(x.state,E.initial())
    assert.equal(y.state.hour,37)
})
test('The same single intervention an hour later has a different result',()=>{
    const a=E.story(17)
    for(const [h,total,blackout,hit] of [[0,1242,48,26],[49,295,0,14],[50,1267,48,29]]){
        const s=(h?a.fork(h):a).cursor().seek(96)
        assert.deepEqual([E.report(s).total,s.blackout,E.report(s).hit],[total,blackout,hit])
    }
})
test('An earlier fork retains later explicit choices and replays the consequences',()=>{
    const a=E.story(18).fork(43).fork(23).fork(45)
    assert.deepEqual(a.history,[23,43,45])
    assert.deepEqual(a.tape,E.story(18,[23,43,45]).tape)
    assert.equal(E.report(a.cursor().seek(96)).total,238)
})
test('Changing the first or last hour works and invalid hours are rejected',()=>{
    const a=E.story(17)
    assert.deepEqual(a.fork(1).fork(96).history,[1,96])
    for(const t of [-1,0,1.5,97,NaN])assert.throws(()=>a.fork(t))
})
