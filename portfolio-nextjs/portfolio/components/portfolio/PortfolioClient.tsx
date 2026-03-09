'use client'
import { useEffect, useRef } from 'react'
import { Profile, Skill, Experience, Project } from '@/lib/supabase'

interface Props {
  profile: Profile | null
  skills: Skill[]
  experience: Experience[]
  projects: Project[]
}

const colorMap: Record<string, string> = {
  cyan: '#00f5d4', purple: '#9d4edd', orange: '#ff6b35', green: '#06ffa5'
}

export default function PortfolioClient({ profile, skills, experience, projects }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const curRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<HTMLDivElement>(null)
  const typedRef = useRef<HTMLSpanElement>(null)
  const loaderRef = useRef<HTMLDivElement>(null)
  const loaderNumRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // LOADER
    let pct = 0
    const ldrIv = setInterval(() => {
      pct += Math.random() * 12
      if (pct >= 100) { pct = 100; clearInterval(ldrIv) }
      if (loaderNumRef.current) loaderNumRef.current.innerHTML = `${Math.floor(pct)}<em style="color:#00f5d4;font-style:normal">%</em>`
    }, 80)
    setTimeout(() => {
      loaderRef.current?.classList.add('hide')
      startCounters()
      startTyped()
      doScramble()
    }, 1600)

    // PARTICLES
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let W = window.innerWidth, H = window.innerHeight
    canvas.width = W; canvas.height = H
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight }
    window.addEventListener('resize', resize)
    const COLS = ['rgba(0,245,212,', 'rgba(157,78,221,', 'rgba(255,107,53,', 'rgba(6,255,165,']
    class P {
      x=Math.random()*W; y=Math.random()*H
      r=Math.random()*1.4+.2
      vx=(Math.random()-.5)*.35; vy=(Math.random()-.5)*.35
      col=COLS[Math.floor(Math.random()*COLS.length)]
      a=Math.random()*.45+.08
      life=0; max=Math.random()*500+200
      init(){this.x=Math.random()*W;this.y=Math.random()*H;this.life=0;this.max=Math.random()*500+200}
      update(){this.x+=this.vx;this.y+=this.vy;this.life++;if(this.life>this.max||this.x<0||this.x>W||this.y<0||this.y>H)this.init()}
      draw(){ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fillStyle=this.col+this.a+')';ctx.fill()}
    }
    const pts = Array.from({length:130},()=>new P())
    let mx2=-999, my2=-999
    const mmove = (e: MouseEvent) => { mx2=e.clientX; my2=e.clientY }
    window.addEventListener('mousemove', mmove)
    let animId: number
    const loop = () => {
      ctx.clearRect(0,0,W,H)
      pts.forEach(p => {
        const dx=p.x-mx2,dy=p.y-my2,d=Math.sqrt(dx*dx+dy*dy)
        if(d<80){p.vx+=dx/d*.15;p.vy+=dy/d*.15}
        p.vx*=.99;p.vy*=.99;p.update();p.draw()
      })
      for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=Math.sqrt(dx*dx+dy*dy)
        if(d<95){ctx.beginPath();ctx.strokeStyle=`rgba(0,245,212,${.05*(1-d/95)})`;ctx.lineWidth=.4;ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.stroke()}
      }
      animId = requestAnimationFrame(loop)
    }
    loop()

    // CURSOR
    let cx=0,cy=0,tx=0,ty=0
    const cmove = (e: MouseEvent) => {
      tx=e.clientX;ty=e.clientY
      if(curRef.current){curRef.current.style.left=tx+'px';curRef.current.style.top=ty+'px'}
    }
    window.addEventListener('mousemove', cmove)
    const animCur = () => {
      cx+=(tx-cx)*.1;cy+=(ty-cy)*.1
      if(trailRef.current){trailRef.current.style.left=cx+'px';trailRef.current.style.top=cy+'px'}
      requestAnimationFrame(animCur)
    }
    animCur()

    // HOVER EFFECTS
    const hoverEls = document.querySelectorAll('a,button,[data-hover]')
    const onEnter = () => {
      if(curRef.current){curRef.current.style.width='20px';curRef.current.style.height='20px';curRef.current.style.background='#9d4edd'}
      if(trailRef.current){trailRef.current.style.width='60px';trailRef.current.style.height='60px';trailRef.current.style.borderColor='rgba(157,78,221,.4)'}
    }
    const onLeave = () => {
      if(curRef.current){curRef.current.style.width='10px';curRef.current.style.height='10px';curRef.current.style.background='#00f5d4'}
      if(trailRef.current){trailRef.current.style.width='40px';trailRef.current.style.height='40px';trailRef.current.style.borderColor='rgba(0,245,212,.35)'}
    }
    hoverEls.forEach(el=>{el.addEventListener('mouseenter',onEnter);el.addEventListener('mouseleave',onLeave)})

    // MAGNETIC BUTTONS
    document.querySelectorAll('.mag').forEach(btn => {
      const el = btn as HTMLElement
      el.addEventListener('mousemove', (e: Event) => {
        const me = e as MouseEvent
        const r = el.getBoundingClientRect()
        el.style.transform = `translate(${(me.clientX-r.left-r.width/2)*.18}px,${(me.clientY-r.top-r.height/2)*.18}px)`
      })
      el.addEventListener('mouseleave', () => el.style.transform='')
    })

    // PARALLAX ORBS
    const pmove = (e: MouseEvent) => {
      const mx=(e.clientX/window.innerWidth-.5)*25, my=(e.clientY/window.innerHeight-.5)*25
      document.querySelectorAll('.orb').forEach((o,i)=>{
        const d=(i+1)*.45;(o as HTMLElement).style.transform=`translate(${mx*d}px,${my*d}px)`
      })
    }
    window.addEventListener('mousemove', pmove)

    // SCROLL REVEAL
    const revObs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on')})
    },{threshold:.08})
    document.querySelectorAll('.reveal,.reveal-l').forEach(el=>revObs.observe(el))

    // SKILL BARS
    const barObs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          const f=e.target.querySelector('.skill-fill') as HTMLElement
          if(f)setTimeout(()=>f.style.width=f.dataset.w+'%',350)
        }
      })
    },{threshold:.3})
    document.querySelectorAll('.sk-card').forEach(el=>barObs.observe(el))

    // PROJECT GLOW
    document.querySelectorAll('.proj-card').forEach(card=>{
      const el=card as HTMLElement
      el.addEventListener('mousemove',(e: Event)=>{
        const me=e as MouseEvent, r=el.getBoundingClientRect()
        el.style.background=`radial-gradient(280px at ${me.clientX-r.left}px ${me.clientY-r.top}px,rgba(0,245,212,.05),#0c1018 80%)`
      })
      el.addEventListener('mouseleave',()=>el.style.background='')
    })

    // 3D TILT
    document.querySelectorAll('.tilt-card').forEach(card=>{
      const el=card as HTMLElement
      el.addEventListener('mousemove',(e: Event)=>{
        const me=e as MouseEvent, r=el.getBoundingClientRect()
        const x=(me.clientX-r.left)/r.width-.5, y=(me.clientY-r.top)/r.height-.5
        el.style.transform=`rotateX(${-y*6}deg) rotateY(${x*6}deg)`
      })
      el.addEventListener('mouseleave',()=>el.style.transform='')
    })

    // NAV SCROLL
    const navEl = document.getElementById('nav')
    const onScroll = () => {
      if(navEl) navEl.style.background = window.scrollY>60?'rgba(4,6,10,.97)':'rgba(4,6,10,.8)'
      const secs = document.querySelectorAll('section[id]')
      const navAs = document.querySelectorAll('.nav-link')
      let ac=''
      secs.forEach(s=>{if(window.scrollY>=s.getBoundingClientRect().top+window.scrollY-250)ac=s.id})
      navAs.forEach(a=>{(a as HTMLElement).style.color=a.getAttribute('href')==='#'+ac?'#00f5d4':''})
    }
    window.addEventListener('scroll', onScroll)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', mmove)
      window.removeEventListener('mousemove', cmove)
      window.removeEventListener('mousemove', pmove)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(animId)
      revObs.disconnect()
      barObs.disconnect()
    }
  }, [])

  function startCounters() {
    document.querySelectorAll('.cnum').forEach(el => {
      const to = +(el as HTMLElement).dataset.to!
      let n=0; const step=to/40
      const iv = setInterval(()=>{n+=step;if(n>=to){n=to;clearInterval(iv)}; el.textContent=String(Math.floor(n))},30)
    })
  }

  function doScramble() {
    const chars = '!<>-_\\/[]{}—=+*^?#█▓▒░│'
    const el = document.getElementById('scr1')
    if(!el) return
    const txt = el.textContent||''
    let iter=0
    const iv = setInterval(()=>{
      el.textContent=txt.split('').map((c,i)=>{
        if(i<iter)return txt[i]; if(c===' ')return ' '
        return chars[Math.floor(Math.random()*chars.length)]
      }).join('')
      iter+=.5; if(iter>=txt.length)clearInterval(iv)
    },30)
    setInterval(()=>{
      let iter2=0
      const iv2=setInterval(()=>{
        if(!el)return
        el.textContent=txt.split('').map((c,i)=>{
          if(i<iter2)return txt[i]; if(c===' ')return ' '
          return chars[Math.floor(Math.random()*chars.length)]
        }).join('')
        iter2+=.5; if(iter2>=txt.length)clearInterval(iv2)
      },30)
    },7000)
  }

  function startTyped() {
    const lines=['for Manufacturing & Healthcare','with SuiteScript 2.x','via REST & SOAP APIs','that scales with you']
    let si=0,ci=0,del=false
    const el=typedRef.current; if(!el)return
    function tick(){
      const cur=lines[si]
      if(!del){el.textContent=cur.slice(0,++ci);if(ci===cur.length){del=true;setTimeout(tick,2000);return}}
      else{el.textContent=cur.slice(0,--ci);if(ci===0){del=false;si=(si+1)%lines.length}}
      setTimeout(tick,del?45:75)
    }
    tick()
  }

  const p = profile
  const typedLines = ['for Manufacturing & Healthcare','with SuiteScript 2.x','via REST & SOAP APIs']

  return (
    <>
      {/* LOADER */}
      <div id="loader" ref={loaderRef} style={{fontFamily:'Space Mono,monospace'}}>
        <div ref={loaderNumRef} style={{fontFamily:'Syne,sans-serif',fontSize:'3rem',fontWeight:800,color:'#fff'}}>0<em style={{color:'#00f5d4',fontStyle:'normal'}}>%</em></div>
        <div style={{width:180,height:1,background:'rgba(255,255,255,.08)',overflow:'hidden'}}>
          <div className="loader-bar" style={{height:'100%'}}></div>
        </div>
        <div style={{fontSize:'.72rem',color:'#00f5d4',letterSpacing:'.3em',textTransform:'uppercase'}}>Loading Portfolio</div>
      </div>

      <div id="cur" ref={curRef}></div>
      <div id="cur-trail" ref={trailRef}></div>
      <div className="noise"></div>
      <canvas id="particles" ref={canvasRef}></canvas>

      {/* NAV */}
      <nav id="nav" style={{position:'fixed',top:0,left:0,right:0,zIndex:200,padding:'1.1rem 2.5rem',display:'flex',alignItems:'center',justifyContent:'space-between',background:'rgba(4,6,10,.8)',backdropFilter:'blur(24px)',borderBottom:'1px solid rgba(255,255,255,.06)',transition:'background .3s'}}>
        <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1rem',color:'#fff'}}>S<span style={{color:'#00f5d4'}}>.</span>Pavan</div>
        <div style={{display:'flex',gap:'1.8rem'}}>
          {['about','skills','experience','projects','contact'].map(s=>(
            <a key={s} href={`#${s}`} className="nav-link" style={{color:'#556070',textDecoration:'none',fontFamily:'Space Mono,monospace',fontSize:'.68rem',letterSpacing:'.12em',textTransform:'uppercase',transition:'color .2s'}}>{s}</a>
          ))}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'.45rem',background:'rgba(6,255,165,.07)',border:'1px solid rgba(6,255,165,.2)',padding:'.3rem .9rem',borderRadius:100,fontFamily:'Space Mono,monospace',fontSize:'.62rem',color:'#06ffa5'}}>
          <span style={{width:6,height:6,background:'#06ffa5',borderRadius:'50%',display:'inline-block',animation:'bpulse 1.6s infinite'}}></span>
          Available Now
        </div>
      </nav>

      {/* HERO */}
      <section id="home" style={{minHeight:'100vh',display:'flex',flexDirection:'column',justifyContent:'center',padding:'8rem 2.5rem 4rem',position:'relative',overflow:'hidden',zIndex:1}}>
        <div className="orb orb1" style={{top:'15%',left:'5%'}}></div>
        <div className="orb orb2" style={{top:'25%',right:'5%'}}></div>
        <div className="orb orb3" style={{bottom:'15%',left:'35%'}}></div>

        <div style={{display:'inline-flex',alignItems:'center',gap:'.6rem',fontFamily:'Space Mono,monospace',fontSize:'.68rem',color:'#00f5d4',letterSpacing:'.18em',textTransform:'uppercase',marginBottom:'1.75rem',animation:'slideUp .8s cubic-bezier(.16,1,.3,1) forwards .3s',opacity:0}}>
          <span id="scr1">NetSuite Technical Consultant</span>
        </div>

        <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(3.5rem,9vw,8rem)',fontWeight:800,lineHeight:.88,letterSpacing:'-.05em',color:'#fff',maxWidth:980,animation:'slideUp .9s cubic-bezier(.16,1,.3,1) forwards .5s',opacity:0}}>
          Building<br/>
          <span style={{background:'linear-gradient(135deg,#00f5d4,#9d4edd)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>Enterprise</span><br/>
          <span className="t-stroke">ERP Solutions</span>
          <span ref={typedRef} style={{color:'#556070',fontWeight:400,fontSize:'.5em',letterSpacing:'-.01em',display:'block',marginTop:'.4rem',minHeight:'1em'}}></span>
        </h1>

        <p style={{marginTop:'2rem',maxWidth:460,color:'#556070',fontSize:'.95rem',lineHeight:1.8,animation:'slideUp 1s cubic-bezier(.16,1,.3,1) forwards .7s',opacity:0}}>
          {p?.description}
        </p>

        <div style={{display:'flex',gap:'1rem',marginTop:'2.5rem',flexWrap:'wrap',animation:'slideUp 1s cubic-bezier(.16,1,.3,1) forwards .9s',opacity:0}}>
          <a href="#experience" className="mag" style={{display:'inline-flex',alignItems:'center',gap:'.5rem',background:'#00f5d4',color:'#040609',padding:'.8rem 1.8rem',borderRadius:3,fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.82rem',textDecoration:'none',letterSpacing:'.04em',transition:'all .25s'}}>
            View Experience →
          </a>
          <a href="#contact" className="mag" style={{display:'inline-flex',alignItems:'center',gap:'.5rem',border:'1px solid rgba(255,255,255,.1)',color:'#dde4ef',padding:'.8rem 1.8rem',borderRadius:3,fontFamily:'Syne,sans-serif',fontWeight:600,fontSize:'.82rem',textDecoration:'none',transition:'all .25s'}}>
            Get In Touch
          </a>
        </div>

        <div style={{display:'flex',gap:'3rem',marginTop:'4rem',paddingTop:'2rem',borderTop:'1px solid rgba(255,255,255,.06)',animation:'slideUp 1s cubic-bezier(.16,1,.3,1) forwards 1.1s',opacity:0,flexWrap:'wrap'}}>
          {[
            {val: p?.years_exp||2, label:'Years Exp'},
            {val: p?.clients||2, label:'Clients'},
            {val: p?.technologies||10, label:'Technologies'},
            {val: p?.integrations||5, label:'Integrations'},
          ].map(({val,label})=>(
            <div key={label}>
              <div style={{fontFamily:'Syne,sans-serif',fontSize:'2.4rem',fontWeight:800,color:'#fff',lineHeight:1}}>
                <span className="cnum" data-to={val}>0</span><em style={{color:'#00f5d4',fontStyle:'normal'}}>+</em>
              </div>
              <div style={{fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#556070',letterSpacing:'.12em',textTransform:'uppercase',marginTop:'.3rem'}}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MARQUEE */}
      <div style={{padding:'1.4rem 0',borderTop:'1px solid rgba(255,255,255,.06)',borderBottom:'1px solid rgba(255,255,255,.06)',overflow:'hidden',background:'rgba(0,245,212,.02)',position:'relative',zIndex:1}}>
        <div className="marquee-track">
          {[...skills.flatMap(s=>s.items),...skills.flatMap(s=>s.items)].map((item,i)=>(
            <span key={i} style={{fontFamily:'Space Mono,monospace',fontSize:'.68rem',letterSpacing:'.15em',textTransform:'uppercase',color:'#556070',whiteSpace:'nowrap',display:'inline-flex',alignItems:'center',gap:'.75rem'}}>
              <span style={{color:'#00f5d4',fontSize:'.5rem'}}>◆</span>{item}
            </span>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <section id="about" style={{padding:'7rem 2.5rem',background:'#080c12',position:'relative',zIndex:1}}>
        <SLabel num="01" text="About" />
        <h2 className="reveal" style={sTitle}>Who I Am</h2>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1.2fr',gap:'4rem',alignItems:'start'}}>
          <div className="reveal-l" style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(.95rem,1.8vw,1.15rem)',color:'#dde4ef',lineHeight:1.8}}>
            I'm a <span style={{color:'#00f5d4',fontWeight:700}}>B.Tech CSE graduate</span> turned NetSuite specialist — bridging the gap between <span style={{color:'#00f5d4',fontWeight:700}}>business logic</span> and <span style={{color:'#00f5d4',fontWeight:700}}>technical execution</span>.<br/><br/>
            Based at <span style={{color:'#00f5d4',fontWeight:700}}>Incalus, Mumbai</span>, delivering end-to-end solutions for enterprise clients in <span style={{color:'#00f5d4',fontWeight:700}}>Manufacturing</span> and <span style={{color:'#00f5d4',fontWeight:700}}>Healthcare</span>.
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'1.2rem'}}>
            {[
              {icon:'🎓',title:'Education',text:'B.Tech in Computer Science & Engineering — ICFAI University, Hyderabad (2019–2023).',color:'rgba(0,245,212,.1)'},
              {icon:'🏗️',title:'Approach',text:"I don't just code — I understand the business. Tailoring solutions that solve real operational problems.",color:'rgba(157,78,221,.1)'},
              {icon:'🚀',title:'Ambition',text:'Growing into a Senior Consultant role. Deep-diving SuiteScript 2.x and leading full-cycle implementations.',color:'rgba(255,107,53,.1)'},
              {icon:'✅',title:'Availability',text:'Available to join immediately. Open to relocation. Flexible across shifts.',color:'rgba(6,255,165,.1)'},
            ].map(({icon,title,text,color},i)=>(
              <div key={title} className={`reveal tilt-card d${i+1}`} data-hover style={{background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',borderRadius:10,padding:'1.4rem 1.6rem',transition:'all .35s cubic-bezier(.16,1,.3,1)',transformStyle:'preserve-3d'}}>
                <div style={{display:'flex',alignItems:'center',gap:'.7rem',marginBottom:'.5rem'}}>
                  <div style={{width:30,height:30,borderRadius:6,background:color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.85rem'}}>{icon}</div>
                  <h4 style={{fontFamily:'Syne,sans-serif',fontWeight:700,color:'#fff',fontSize:'.88rem'}}>{title}</h4>
                </div>
                <p style={{color:'#556070',fontSize:'.8rem',lineHeight:1.65}}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" style={{padding:'7rem 2.5rem',position:'relative',zIndex:1}}>
        <SLabel num="02" text="Skills" />
        <h2 className="reveal" style={sTitle}>Technical Stack</h2>
        <p className="reveal" style={sSub}>Full-spectrum ERP expertise from scripting and automation to integrations and modern web development.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:'1.2rem'}}>
          {skills.map((sk,i)=>(
            <div key={sk.id} className={`sk-card reveal d${i+1}`} data-hover style={{background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',borderRadius:12,padding:'1.6rem',transition:'all .4s cubic-bezier(.16,1,.3,1)',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',bottom:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${colorMap[sk.color]||'#00f5d4'},#9d4edd)`,transform:'scaleX(0)',transformOrigin:'left',transition:'transform .4s cubic-bezier(.16,1,.3,1)'}} className="sk-line"></div>
              <div style={{width:36,height:36,borderRadius:8,background:`rgba(${sk.color==='cyan'?'0,245,212':sk.color==='purple'?'157,78,221':sk.color==='orange'?'255,107,53':'6,255,165'},.1)`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:'.9rem',fontSize:'1rem'}}>{sk.icon}</div>
              <h4 style={{fontFamily:'Syne,sans-serif',fontWeight:700,color:'#fff',fontSize:'.85rem',marginBottom:'.85rem'}}>{sk.category}</h4>
              <div style={{display:'flex',flexWrap:'wrap',gap:'.38rem'}}>
                {sk.items.map((item,j)=>(
                  <span key={j} style={{padding:'.2rem .62rem',background:'rgba(255,255,255,.04)',border:'1px solid rgba(255,255,255,.06)',borderRadius:100,fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#556070'}}>{item}</span>
                ))}
              </div>
              <div style={{height:2,background:'rgba(255,255,255,.06)',borderRadius:2,marginTop:'.85rem',overflow:'hidden'}}>
                <div className="skill-fill" data-w={sk.level} style={{background:`linear-gradient(90deg,${colorMap[sk.color]||'#00f5d4'},#9d4edd)`}}></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" style={{padding:'7rem 2.5rem',background:'#080c12',position:'relative',zIndex:1}}>
        <SLabel num="03" text="Experience" />
        <h2 className="reveal" style={sTitle}>Work History</h2>
        <p className="reveal" style={sSub}>Enterprise-grade solutions for real industries, real clients, real impact.</p>
        {experience.map(exp=>(
          <div key={exp.id} className="reveal" style={{maxWidth:800,background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',borderRadius:16,padding:'2.5rem',position:'relative',overflow:'hidden',marginBottom:'2rem'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:'linear-gradient(90deg,#00f5d4,#9d4edd,#ff6b35)'}}></div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'1rem',marginBottom:'1.5rem'}}>
              <div>
                <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.8rem',fontWeight:800,color:'#fff'}}>{exp.company}</div>
                <div style={{fontFamily:'Space Mono,monospace',fontSize:'.68rem',color:'#556070',marginTop:'.25rem'}}>{exp.role} · {exp.location}</div>
              </div>
              <span style={{display:'inline-flex',alignItems:'center',background:'rgba(0,245,212,.07)',border:'1px solid rgba(0,245,212,.2)',padding:'.35rem .85rem',borderRadius:100,fontFamily:'Space Mono,monospace',fontSize:'.65rem',color:'#00f5d4'}}>{exp.period}</span>
            </div>
            <div style={{display:'flex',gap:'.75rem',flexWrap:'wrap',marginBottom:'1.75rem'}}>
              {(exp.clients as any[]).map((c:any,i:number)=>(
                <span key={i} style={{padding:'.3rem .9rem',borderRadius:5,fontFamily:'Space Mono,monospace',fontSize:'.65rem',fontWeight:700,background:c.color==='orange'?'rgba(255,107,53,.1)':'rgba(6,255,165,.1)',border:`1px solid ${c.color==='orange'?'rgba(255,107,53,.25)':'rgba(6,255,165,.25)'}`,color:c.color==='orange'?'#ff6b35':'#06ffa5'}}>
                  {c.color==='orange'?'🏭':'🏥'} {c.name} — {c.industry}
                </span>
              ))}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.7rem'}}>
              {exp.responsibilities.map((r,i)=>(
                <div key={i} data-hover style={{background:'rgba(255,255,255,.025)',border:'1px solid rgba(255,255,255,.06)',borderRadius:8,padding:'.9rem 1rem',transition:'all .25s'}}>
                  <p style={{fontSize:'.78rem',color:'#556070',lineHeight:1.55,paddingLeft:'1rem',position:'relative'}}>
                    <span style={{position:'absolute',left:0,color:'#00f5d4'}}>›</span>{r}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* PROJECTS */}
      <section id="projects" style={{padding:'7rem 2.5rem',position:'relative',zIndex:1}}>
        <SLabel num="04" text="Capabilities" />
        <h2 className="reveal" style={sTitle}>What I Build</h2>
        <p className="reveal" style={sSub}>Core specializations across NetSuite implementation and enterprise customization.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'1.2rem'}}>
          {projects.map((proj,i)=>(
            <div key={proj.id} className={`proj-card reveal d${i+1}`} data-hover style={{background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',borderRadius:12,padding:'1.75rem',position:'relative',overflow:'hidden',transition:'all .4s cubic-bezier(.16,1,.3,1)',cursor:'default'}}>
              <div style={{position:'absolute',width:200,height:200,borderRadius:'50%',filter:'blur(60px)',opacity:0,pointerEvents:'none',top:-50,right:-50,background:colorMap[proj.color]||'#00f5d4',transition:'opacity .4s'}} className="proj-glow"></div>
              <div style={{fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#00f5d4',opacity:.5,marginBottom:'.85rem'}}>0{i+1}</div>
              <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,color:'#fff',fontSize:'1rem',marginBottom:'.6rem'}}>{proj.title}</h3>
              <p style={{color:'#556070',fontSize:'.8rem',lineHeight:1.65,marginBottom:'1.1rem'}}>{proj.description}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:'.35rem'}}>
                {proj.tech_stack.map((t,j)=>(
                  <span key={j} style={{padding:'.18rem .55rem',background:'rgba(255,255,255,.03)',border:'1px solid rgba(255,255,255,.06)',borderRadius:3,fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#556070'}}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{padding:'7rem 2.5rem',background:'#080c12',textAlign:'center',position:'relative',zIndex:1}}>
        <div style={{maxWidth:600,margin:'0 auto'}}>
          <SLabel num="05" text="Contact" center />
          <h2 className="reveal" style={{...sTitle,textAlign:'center'}}>Let's Build Together</h2>
          <div className="reveal" style={{display:'inline-flex',alignItems:'center',gap:'.6rem',background:'rgba(6,255,165,.06)',border:'1px solid rgba(6,255,165,.2)',padding:'.5rem 1.2rem',borderRadius:100,fontFamily:'Space Mono,monospace',fontSize:'.65rem',color:'#06ffa5',marginBottom:'1.5rem'}}>
            <span style={{width:7,height:7,background:'#06ffa5',borderRadius:'50%',display:'inline-block',animation:'bpulse 1.6s infinite'}}></span>
            Available to join immediately
          </div>
          <p className="reveal" style={{...sSub,margin:'0 auto',textAlign:'center'}}>{p?.description}</p>
          <div className="reveal" style={{display:'flex',justifyContent:'center',gap:'1rem',flexWrap:'wrap',marginTop:'2.5rem'}}>
            {[
              {href:`tel:${p?.phone}`, label:p?.phone||'+91 9550418349'},
              {href:`mailto:${p?.email}`, label:'Email Me'},
              {href:p?.linkedin, label:'LinkedIn', target:'_blank'},
            ].map(({href,label,target})=>(
              <a key={label} href={href||'#'} target={target} className="mag" style={{display:'flex',alignItems:'center',gap:'.65rem',background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',padding:'.9rem 1.5rem',borderRadius:8,textDecoration:'none',color:'#dde4ef',fontFamily:'Space Mono,monospace',fontSize:'.72rem',transition:'all .3s'}}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer style={{padding:'1.75rem 2.5rem',borderTop:'1px solid rgba(255,255,255,.06)',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'1rem',position:'relative',zIndex:1}}>
        <p style={{fontFamily:'Space Mono,monospace',fontSize:'.63rem',color:'#556070'}}>© 2025 <span style={{color:'#00f5d4'}}>{p?.name}</span> — {p?.title}</p>
        <p style={{fontFamily:'Space Mono,monospace',fontSize:'.63rem',color:'#556070'}}>Hyderabad / Mumbai <span style={{color:'#00f5d4'}}>·</span> India</p>
      </footer>

      <style>{`
        @keyframes slideUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes bpulse{0%,100%{box-shadow:0 0 0 0 rgba(6,255,165,.5)}50%{box-shadow:0 0 0 5px rgba(6,255,165,0)}}
        .sk-card:hover .sk-line{transform:scaleX(1)!important}
        .proj-card:hover .proj-glow{opacity:.12!important}
        .sk-card:hover,.proj-card:hover{transform:translateY(-8px);border-color:rgba(0,245,212,.2)!important;box-shadow:0 30px 60px rgba(0,0,0,.5)}
        a:hover{color:#00f5d4!important;border-color:rgba(0,245,212,.4)!important}
        section{overflow:hidden}
      `}</style>
    </>
  )
}

function SLabel({num, text, center}: {num:string, text:string, center?:boolean}) {
  return (
    <div style={{fontFamily:'Space Mono,monospace',fontSize:'.63rem',color:'#00f5d4',letterSpacing:'.2em',textTransform:'uppercase',display:'flex',alignItems:'center',gap:'.75rem',marginBottom:'.75rem',justifyContent:center?'center':'flex-start'}}>
      {num} / {text}
      <span style={{width:48,height:1,background:'linear-gradient(to right,#00f5d4,transparent)',display:'inline-block'}}></span>
    </div>
  )
}

const sTitle: React.CSSProperties = {
  fontFamily:'Syne,sans-serif',fontSize:'clamp(2.2rem,5vw,4rem)',fontWeight:800,color:'#fff',letterSpacing:'-.04em',lineHeight:1,marginBottom:'.75rem'
}
const sSub: React.CSSProperties = {
  color:'#556070',fontSize:'.92rem',maxWidth:480,lineHeight:1.8,marginBottom:'3.5rem'
}
