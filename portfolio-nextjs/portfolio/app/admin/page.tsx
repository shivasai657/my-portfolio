'use client'
import { useState, useEffect } from 'react'
import { supabase, Profile, Skill, Experience, Project } from '@/lib/supabase'

type Tab = 'profile' | 'skills' | 'experience' | 'projects'

export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [tab, setTab] = useState<Tab>('profile')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [experience, setExperience] = useState<Experience[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) { setAuthed(true); loadData() }
    })
  }, [])

  async function login() {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setLoginError(error.message); return }
    setAuthed(true); loadData()
  }

  async function logout() {
    await supabase.auth.signOut(); setAuthed(false)
  }

  async function loadData() {
    const [p, sk, ex, pr] = await Promise.all([
      supabase.from('profile').select('*').single(),
      supabase.from('skills').select('*').order('order_index'),
      supabase.from('experience').select('*').order('order_index'),
      supabase.from('projects').select('*').order('order_index'),
    ])
    if (p.data) setProfile(p.data)
    if (sk.data) setSkills(sk.data)
    if (ex.data) setExperience(ex.data)
    if (pr.data) setProjects(pr.data)
  }

  function showToast(msg: string) {
    setToast(msg); setTimeout(() => setToast(''), 3000)
  }

  async function saveProfile() {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase.from('profile').update(profile).eq('id', profile.id)
    setSaving(false)
    showToast(error ? '❌ Error saving' : '✅ Profile saved!')
  }

  async function saveSkill(sk: Skill) {
    setSaving(true)
    const { error } = await supabase.from('skills').update(sk).eq('id', sk.id)
    setSaving(false); showToast(error ? '❌ Error' : '✅ Skill saved!')
  }

  async function deleteSkill(id: string) {
    if (!confirm('Delete this skill group?')) return
    await supabase.from('skills').delete().eq('id', id)
    setSkills(skills.filter(s => s.id !== id)); showToast('🗑️ Deleted')
  }

  async function addSkill() {
    const { data } = await supabase.from('skills').insert({
      category: 'New Category', icon: '⚡', items: [], level: 80, color: 'cyan', order_index: skills.length + 1
    }).select().single()
    if (data) setSkills([...skills, data])
  }

  async function saveExperience(exp: Experience) {
    setSaving(true)
    const { error } = await supabase.from('experience').update(exp).eq('id', exp.id)
    setSaving(false); showToast(error ? '❌ Error' : '✅ Experience saved!')
  }

  async function addExperience() {
    const { data } = await supabase.from('experience').insert({
      company: 'Company Name', role: 'Your Role', location: 'City', period: '2024 — Present',
      clients: [], responsibilities: [], order_index: experience.length + 1
    }).select().single()
    if (data) setExperience([...experience, data])
  }

  async function saveProject(proj: Project) {
    setSaving(true)
    const { error } = await supabase.from('projects').update(proj).eq('id', proj.id)
    setSaving(false); showToast(error ? '❌ Error' : '✅ Project saved!')
  }

  async function addProject() {
    const { data } = await supabase.from('projects').insert({
      title: 'New Project', description: 'Description', tech_stack: [], color: 'cyan', order_index: projects.length + 1
    }).select().single()
    if (data) setProjects([...projects, data])
  }

  async function deleteProject(id: string) {
    if (!confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    setProjects(projects.filter(p => p.id !== id)); showToast('🗑️ Deleted')
  }

  // ── LOGIN SCREEN ──
  if (!authed) return (
    <div style={{minHeight:'100vh',background:'#04060a',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'DM Sans,sans-serif'}}>
      <div style={{background:'#0c1018',border:'1px solid rgba(255,255,255,.08)',borderRadius:16,padding:'2.5rem',width:360}}>
        <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.5rem',fontWeight:800,color:'#fff',marginBottom:.5+'rem'}}>Admin Login</div>
        <div style={{fontFamily:'Space Mono,monospace',fontSize:'.65rem',color:'#556070',marginBottom:'2rem'}}>Portfolio Management</div>
        {loginError && <div style={{background:'rgba(255,107,53,.1)',border:'1px solid rgba(255,107,53,.3)',borderRadius:8,padding:'.75rem',color:'#ff6b35',fontSize:'.8rem',marginBottom:'1rem'}}>{loginError}</div>}
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" style={inputStyle} />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" style={{...inputStyle,marginTop:'.75rem'}} onKeyDown={e=>e.key==='Enter'&&login()} />
        <button onClick={login} style={{width:'100%',background:'#00f5d4',color:'#040609',border:'none',borderRadius:6,padding:'.85rem',fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.9rem',cursor:'pointer',marginTop:'1.25rem',transition:'all .2s'}}>
          Sign In
        </button>
        <div style={{marginTop:'1.5rem',fontSize:'.72rem',color:'#556070',textAlign:'center',fontFamily:'Space Mono,monospace'}}>
          Set up your admin user in Supabase Authentication
        </div>
      </div>
    </div>
  )

  // ── ADMIN PANEL ──
  return (
    <div style={{minHeight:'100vh',background:'#04060a',fontFamily:'DM Sans,sans-serif'}}>
      {/* Toast */}
      {toast && <div style={{position:'fixed',top:'1.5rem',right:'1.5rem',background:'#0c1018',border:'1px solid rgba(0,245,212,.3)',borderRadius:8,padding:'.75rem 1.25rem',color:'#dde4ef',fontFamily:'Space Mono,monospace',fontSize:'.75rem',zIndex:9999,boxShadow:'0 10px 40px rgba(0,0,0,.5)'}}>{toast}</div>}

      {/* Header */}
      <div style={{background:'#080c12',borderBottom:'1px solid rgba(255,255,255,.06)',padding:'1rem 2rem',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div>
          <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.1rem',color:'#fff'}}>Portfolio <span style={{color:'#00f5d4'}}>Admin</span></div>
          <div style={{fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#556070',marginTop:2}}>Content Management System</div>
        </div>
        <div style={{display:'flex',gap:'1rem',alignItems:'center'}}>
          <a href="/" target="_blank" style={{fontFamily:'Space Mono,monospace',fontSize:'.7rem',color:'#00f5d4',textDecoration:'none',border:'1px solid rgba(0,245,212,.2)',padding:'.4rem .9rem',borderRadius:6}}>View Site ↗</a>
          <button onClick={logout} style={{fontFamily:'Space Mono,monospace',fontSize:'.7rem',color:'#556070',background:'none',border:'1px solid rgba(255,255,255,.08)',borderRadius:6,padding:'.4rem .9rem',cursor:'pointer'}}>Logout</button>
        </div>
      </div>

      <div style={{display:'flex',height:'calc(100vh - 65px)'}}>
        {/* Sidebar */}
        <div style={{width:200,background:'#080c12',borderRight:'1px solid rgba(255,255,255,.06)',padding:'1.5rem 1rem'}}>
          {(['profile','skills','experience','projects'] as Tab[]).map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{width:'100%',textAlign:'left',background:tab===t?'rgba(0,245,212,.08)':'none',border:tab===t?'1px solid rgba(0,245,212,.2)':'1px solid transparent',borderRadius:8,padding:'.65rem .9rem',color:tab===t?'#00f5d4':'#556070',fontFamily:'Space Mono,monospace',fontSize:'.72rem',textTransform:'capitalize',cursor:'pointer',marginBottom:'.35rem',letterSpacing:'.05em',transition:'all .2s'}}>
              {t==='profile'?'👤':t==='skills'?'⚡':t==='experience'?'🏢':'🚀'} {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{flex:1,overflow:'auto',padding:'2rem'}}>

          {/* PROFILE TAB */}
          {tab === 'profile' && profile && (
            <div>
              <TabHeader title="Profile" subtitle="Edit your personal info and stats" />
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem',maxWidth:700}}>
                {[
                  {label:'Full Name', key:'name'},
                  {label:'Job Title', key:'title'},
                  {label:'Phone', key:'phone'},
                  {label:'Email', key:'email'},
                  {label:'LinkedIn URL', key:'linkedin'},
                ].map(({label,key})=>(
                  <div key={key} style={key==='linkedin'||key==='email'?{gridColumn:'1/-1'}:{}}>
                    <Label>{label}</Label>
                    <input value={(profile as any)[key]||''} onChange={e=>setProfile({...profile,[key]:e.target.value})} style={inputStyle} />
                  </div>
                ))}
                <div style={{gridColumn:'1/-1'}}>
                  <Label>Description</Label>
                  <textarea value={profile.description||''} onChange={e=>setProfile({...profile,description:e.target.value})} style={{...inputStyle,height:100,resize:'vertical'}} />
                </div>
                <div style={{gridColumn:'1/-1'}}>
                  <Label>Stats</Label>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'.75rem'}}>
                    {[
                      {label:'Years Exp', key:'years_exp'},
                      {label:'Clients', key:'clients'},
                      {label:'Technologies', key:'technologies'},
                      {label:'Integrations', key:'integrations'},
                    ].map(({label,key})=>(
                      <div key={key}>
                        <div style={{fontFamily:'Space Mono,monospace',fontSize:'.6rem',color:'#556070',marginBottom:'.3rem'}}>{label}</div>
                        <input type="number" value={(profile as any)[key]||0} onChange={e=>setProfile({...profile,[key]:+e.target.value})} style={inputStyle} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <SaveBtn onClick={saveProfile} saving={saving} />
            </div>
          )}

          {/* SKILLS TAB */}
          {tab === 'skills' && (
            <div>
              <TabHeader title="Skills" subtitle="Manage skill categories and items">
                <AddBtn onClick={addSkill}>+ Add Skill Group</AddBtn>
              </TabHeader>
              {skills.map(sk=>(
                <div key={sk.id} style={cardStyle}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr auto auto',gap:'.75rem',alignItems:'end',marginBottom:'1rem'}}>
                    <div><Label>Category Name</Label><input value={sk.category} onChange={e=>setSkills(skills.map(s=>s.id===sk.id?{...s,category:e.target.value}:s))} style={inputStyle}/></div>
                    <div><Label>Icon (emoji)</Label><input value={sk.icon} onChange={e=>setSkills(skills.map(s=>s.id===sk.id?{...s,icon:e.target.value}:s))} style={inputStyle}/></div>
                    <div><Label>Color</Label>
                      <select value={sk.color} onChange={e=>setSkills(skills.map(s=>s.id===sk.id?{...s,color:e.target.value}:s))} style={{...inputStyle,cursor:'pointer'}}>
                        {['cyan','purple','orange','green'].map(c=><option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div><Label>Level %</Label><input type="number" min={0} max={100} value={sk.level} onChange={e=>setSkills(skills.map(s=>s.id===sk.id?{...s,level:+e.target.value}:s))} style={inputStyle}/></div>
                  </div>
                  <div>
                    <Label>Skills (one per line)</Label>
                    <textarea value={sk.items.join('\n')} onChange={e=>setSkills(skills.map(s=>s.id===sk.id?{...s,items:e.target.value.split('\n').filter(Boolean)}:s))} style={{...inputStyle,height:100,resize:'vertical'}}/>
                  </div>
                  <div style={{display:'flex',gap:'.75rem',marginTop:'1rem'}}>
                    <SaveBtn onClick={()=>saveSkill(sk)} saving={saving} small />
                    <button onClick={()=>deleteSkill(sk.id)} style={{...btnBase,background:'rgba(255,107,53,.1)',border:'1px solid rgba(255,107,53,.2)',color:'#ff6b35',fontSize:'.75rem'}}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* EXPERIENCE TAB */}
          {tab === 'experience' && (
            <div>
              <TabHeader title="Experience" subtitle="Manage your work history">
                <AddBtn onClick={addExperience}>+ Add Experience</AddBtn>
              </TabHeader>
              {experience.map(exp=>(
                <div key={exp.id} style={cardStyle}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'.75rem',marginBottom:'1rem'}}>
                    <div><Label>Company</Label><input value={exp.company} onChange={e=>setExperience(experience.map(x=>x.id===exp.id?{...x,company:e.target.value}:x))} style={inputStyle}/></div>
                    <div><Label>Role</Label><input value={exp.role} onChange={e=>setExperience(experience.map(x=>x.id===exp.id?{...x,role:e.target.value}:x))} style={inputStyle}/></div>
                    <div><Label>Location</Label><input value={exp.location} onChange={e=>setExperience(experience.map(x=>x.id===exp.id?{...x,location:e.target.value}:x))} style={inputStyle}/></div>
                    <div><Label>Period</Label><input value={exp.period} onChange={e=>setExperience(experience.map(x=>x.id===exp.id?{...x,period:e.target.value}:x))} style={inputStyle}/></div>
                  </div>
                  <div>
                    <Label>Responsibilities (one per line)</Label>
                    <textarea value={exp.responsibilities.join('\n')} onChange={e=>setExperience(experience.map(x=>x.id===exp.id?{...x,responsibilities:e.target.value.split('\n').filter(Boolean)}:x))} style={{...inputStyle,height:140,resize:'vertical'}}/>
                  </div>
                  <SaveBtn onClick={()=>saveExperience(exp)} saving={saving} small />
                </div>
              ))}
            </div>
          )}

          {/* PROJECTS TAB */}
          {tab === 'projects' && (
            <div>
              <TabHeader title="Projects / Capabilities" subtitle="Manage what you showcase">
                <AddBtn onClick={addProject}>+ Add Project</AddBtn>
              </TabHeader>
              {projects.map(proj=>(
                <div key={proj.id} style={cardStyle}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.75rem',marginBottom:'1rem'}}>
                    <div><Label>Title</Label><input value={proj.title} onChange={e=>setProjects(projects.map(p=>p.id===proj.id?{...p,title:e.target.value}:p))} style={inputStyle}/></div>
                    <div><Label>Color</Label>
                      <select value={proj.color} onChange={e=>setProjects(projects.map(p=>p.id===proj.id?{...p,color:e.target.value}:p))} style={{...inputStyle,cursor:'pointer'}}>
                        {['cyan','purple','orange','green'].map(c=><option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div style={{gridColumn:'1/-1'}}><Label>Description</Label><textarea value={proj.description} onChange={e=>setProjects(projects.map(p=>p.id===proj.id?{...p,description:e.target.value}:p))} style={{...inputStyle,height:80,resize:'vertical'}}/></div>
                    <div style={{gridColumn:'1/-1'}}><Label>Tech Stack (one per line)</Label><textarea value={proj.tech_stack.join('\n')} onChange={e=>setProjects(projects.map(p=>p.id===proj.id?{...p,tech_stack:e.target.value.split('\n').filter(Boolean)}:p))} style={{...inputStyle,height:80,resize:'vertical'}}/></div>
                  </div>
                  <div style={{display:'flex',gap:'.75rem'}}>
                    <SaveBtn onClick={()=>saveProject(proj)} saving={saving} small />
                    <button onClick={()=>deleteProject(proj.id)} style={{...btnBase,background:'rgba(255,107,53,.1)',border:'1px solid rgba(255,107,53,.2)',color:'#ff6b35',fontSize:'.75rem'}}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

// ── UI HELPERS ──
function TabHeader({title,subtitle,children}:{title:string,subtitle:string,children?:React.ReactNode}) {
  return <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.75rem'}}>
    <div>
      <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.5rem',color:'#fff'}}>{title}</h2>
      <p style={{fontFamily:'Space Mono,monospace',fontSize:'.65rem',color:'#556070',marginTop:4}}>{subtitle}</p>
    </div>
    {children}
  </div>
}
function Label({children}:{children:React.ReactNode}) {
  return <div style={{fontFamily:'Space Mono,monospace',fontSize:'.62rem',color:'#556070',marginBottom:'.3rem',letterSpacing:'.08em',textTransform:'uppercase'}}>{children}</div>
}
function SaveBtn({onClick,saving,small}:{onClick:()=>void,saving:boolean,small?:boolean}) {
  return <button onClick={onClick} disabled={saving} style={{...btnBase,background:'rgba(0,245,212,.1)',border:'1px solid rgba(0,245,212,.25)',color:'#00f5d4',fontSize:small?'.75rem':'.82rem',marginTop:small?0:'1.25rem'}}>{saving?'Saving…':'Save Changes'}</button>
}
function AddBtn({onClick,children}:{onClick:()=>void,children:React.ReactNode}) {
  return <button onClick={onClick} style={{...btnBase,background:'#00f5d4',color:'#040609',border:'none',fontWeight:700,fontSize:'.78rem'}}>{children}</button>
}

const inputStyle: React.CSSProperties = {
  width:'100%',background:'rgba(255,255,255,.04)',border:'1px solid rgba(255,255,255,.08)',borderRadius:8,padding:'.65rem .85rem',color:'#dde4ef',fontFamily:'DM Sans,sans-serif',fontSize:'.85rem',outline:'none',transition:'border .2s'
}
const cardStyle: React.CSSProperties = {
  background:'#0c1018',border:'1px solid rgba(255,255,255,.06)',borderRadius:12,padding:'1.5rem',marginBottom:'1rem'
}
const btnBase: React.CSSProperties = {
  padding:'.6rem 1.2rem',borderRadius:8,fontFamily:'Syne,sans-serif',fontWeight:600,cursor:'pointer',transition:'all .2s'
}
