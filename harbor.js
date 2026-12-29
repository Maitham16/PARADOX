function Harbor(canvas){
    const T=THREE,E=Paradox
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    gl.setScissorTest(true)
    const town=new T.Scene()
    const cam=new T.OrthographicCamera(-1,1,1,-1,.1,140)
    town.background=new T.Color(0x102e3e)
    const sun=new T.DirectionalLight(0xffebce,2.1)
    sun.position.set(-4,10,7)
    town.add(sun,new T.HemisphereLight(0xe5faff,0x806490,1.8))
    const temp=new T.Object3D(),color=new T.Color()
    const batches=[]
    function batch(shape,n,material=new T.MeshStandardMaterial({roughness:.7})){
        const g=new T.InstancedMesh(shape,material,n)
        g.count=0
        g.frustumCulled=false
        town.add(g)
        batches.push(g)
        return g
    }
    const block=new T.BoxGeometry()
    const box=batch(block,1200)
    const lamp=batch(block,600,new T.MeshBasicMaterial())
    const roof=batch(new T.ConeGeometry(1,1,4),60)
    const tree=batch(new T.IcosahedronGeometry(1,0),140)
    const pipe=batch(new T.CylinderGeometry(1,1,1,20),70)
    const lights=[0xfff598,0xffc36e,0xfff8d7]
    function put(g,c,x,y,z,w,h,d,r=0){
        temp.position.set(x,y,z)
        temp.scale.set(w,h,d)
        temp.rotation.set(0,r,0)
        temp.updateMatrix()
        g.setColorAt(g.count,color.set(c))
        g.setMatrixAt(g.count++,temp.matrix)
    }
    const level=v=>Math.min(v,66)*.044+Math.max(0,v-66)*.002
    const side=i=>i?1:-1
    function house(p,s){
        const {id,bank,sill}=p,k=side(bank)
        const x=k*(2.1+p.z*1.74),z=(p.x-2.5)*2
        const y=level(sill),wet=s.volume[bank]>=sill
        put(box,0x926b54,x,(y-.75)/2,z,1.73,y+.71,1.99)
        put(box,bank?0x97be77:0x79b884,x,y-.04,z,1.72,.07,1.98)
        put(box,0xdedbc3,x,y+.015,z,1.27,.04,1.36)
        const h=.71+(id%4)*.085
        put(box,0xf7e4ba,x,y+h/2,z,1.03,h,1.12)
        const paint=wet?0xf02c57:bank?0x3175a5:0xe98737
        put(roof,paint,x,y+h+.28,z,.93,.58,.96,Math.PI/4)
        put(box,0x66505b,x+.29,y+h+.31,z-.25,.16,.51,.16)
        const c=s.outage?0x253047:lights[id%3]
        for(const a of [-1,1])for(const b of [-1,1]){
            put(lamp,c,x+.24*a,y+h*.54,z+.57*b,.21,.31,.035)
            put(lamp,c,x+.52*b,y+h*.54,z+.26*a,.035,.28,.2)
        }
        put(box,0x72453b,x,y+.27,z+.576,.23,.49,.04)
        const a=x+.56*k,b=z+.72
        put(box,0x765049,a,y+.28,b,.075,.56,.075)
        put(tree,id%2?0x26846d:0x5ca548,a,y+.71,b,.31,.48,.31)
        if(wet)put(lamp,0xff4664,x,Math.max(3.54,y+h+.85),z,.27,.25,.27)
    }
    const sea=batch(block,3,new T.MeshStandardMaterial({
        color:0x45dffc,transparent:true,opacity:.65,roughness:.19,depthWrite:false
    }))
    function bay(bank,s){
        const k=side(bank),y=level(s.volume[bank])
        put(box,0x38445a,4.71*k,-.8,0,7.02,.3,12.12)
        put(sea,0x89e2fa,4.71*k,y-.03,0,6.97,.055,12)
        const x=2.19*k,c=s.outage?0xff455d:0x73ffd3
        put(box,0x42566c,x,1.06,6.55,1.77,3.55,1.03)
        put(box,0xefd884,x,2.99,6.55,1.88,.34,1.15)
        put(pipe,0x465269,x,3.38,6.55,.38,.54,.38)
        put(pipe,c,x,3.71,6.55,.3,.14,.3)
        for(let i=0;i<8;i++)
            put(lamp,level(i*10)<y?0x6aeeff:0x24475c,x,1+i*.25,7.08,1.4,.11,.04)
        put(box,0x728396,1.12*k,.24,0,.13,1.95,12)
        put(box,0xefbf77,.98*k,.56,0,.18,2.72,.68)
    }
    function canal(s,t){
        put(box,0x167f9d,0,.25,0,2.11,1.13,13.89)
        put(box,0xf6d391,0,1.96,0,2.69,.22,1.02)
        for(const k of [-1,1])
            put(box,0xb55936,0,2.21,k*.45,2.7,.14,.12)
        for(let i=0;i<42;i++){
            const z=(i*.47+t*.39)%13-6.5
            put(lamp,0x7adce2,Math.sin(i*42)*.84,.83,z,.044,.02,.29)
        }
        const k=side(s.gate)
        put(box,0x374b63,0,1.29,-6.69,3.48,3.48,.76)
        put(lamp,0xffd865,k*.63,3.28,-6.18,2.26,.28,.25,k*.52)
        const c=s.outage?0xff374c:0x62ffbb
        put(box,0x424666,-5,1.2,-6.64,2.42,3.8,1.24)
        put(box,0xf5c158,-5,3.16,-6.64,2.5,.27,1.33)
        put(pipe,0xd9eaff,-5,4.12,-6.64,.15,1.76,.15)
        put(tree,c,-5,5.08,-6.64,.43,.43,.43)
        put(box,0x49616f,-2.5,4.34,-6.64,5,.06,.06)
        put(box,0x42516a,0,3.64,-6.66,.15,1.5,.15)
        for(const k of [-1,1])
            put(lamp,c,k*1.16,2.52,0,.22,.59,.22)
    }
    function city(s,t){
        for(const g of batches)g.count=0
        for(const p of E.sites)house(p,s)
        bay(0,s)
        bay(1,s)
        canal(s,t)
        for(const g of batches)if(g.count){
            g.instanceMatrix.needsUpdate=true
            g.instanceColor.needsUpdate=true
        }
    }
    let pose,drag
    function view(k){
        pose={
            river:[.38,.64,11.65,0,0],
            switch:[-.48,.6,6,-4,-4.85],
            bridge:[.93,.36,9.3,0,1.34]
        }[k].slice()
    }
    view('river')
    function draw(states,t){
        const w=canvas.clientWidth,h=canvas.clientHeight,r=gl.getPixelRatio()
        if(!w||!h)return
        if(Math.abs(w*r-canvas.width)>1||Math.abs(h*r-canvas.height)>1)
            gl.setSize(w,h,false)
        const stack=innerWidth<=797,n=states.length
        const a=stack?w:w/n,b=stack?h/n:h
        const [u,v,size,x,z]=pose,aspect=a/b
        const half=size*Math.max(1,1.04/aspect)
        cam.left=-half*aspect
        cam.right=-cam.left
        cam.top=half
        cam.bottom=-half
        cam.updateProjectionMatrix()
        const d=45*Math.cos(v)
        cam.position.set(x+d*Math.sin(u),1+45*Math.sin(v),z+d*Math.cos(u))
        cam.lookAt(x,1,z)
        states.forEach((s,i)=>{
            city(s,t)
            const x=stack?0:a*i,y=stack?b*(n-1-i):0
            gl.setViewport(x,y,a,b)
            gl.setScissor(x,y,a,b)
            gl.render(town,cam)
        })
    }
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[0],b:pose[1]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        pose[0]=drag.a-(e.clientX-drag.x)*.007
        pose[1]=Math.max(.16,Math.min(1.5,drag.b+(e.clientY-drag.y)*.006))
    }
    canvas.onpointerup=canvas.onpointercancel=()=>drag=null
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[2]=Math.min(29,Math.max(4,pose[2]*Math.exp(e.deltaY*.001)))
    }
    return {draw,view}
}
