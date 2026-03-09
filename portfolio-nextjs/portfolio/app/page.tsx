import { supabase } from '@/lib/supabase'
import PortfolioClient from '@/components/portfolio/PortfolioClient'

export const revalidate = 60 // revalidate every 60 seconds

export default async function Home() {
  const [
    { data: profile },
    { data: skills },
    { data: experience },
    { data: projects }
  ] = await Promise.all([
    supabase.from('profile').select('*').single(),
    supabase.from('skills').select('*').order('order_index'),
    supabase.from('experience').select('*').order('order_index'),
    supabase.from('projects').select('*').order('order_index'),
  ])

  return (
    <PortfolioClient
      profile={profile}
      skills={skills || []}
      experience={experience || []}
      projects={projects || []}
    />
  )
}
