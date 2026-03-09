import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Profile = {
  id: string
  name: string
  title: string
  description: string
  phone: string
  email: string
  linkedin: string
  years_exp: number
  clients: number
  technologies: number
  integrations: number
}

export type Skill = {
  id: string
  category: string
  icon: string
  items: string[]
  level: number
  color: string
  order_index: number
}

export type Experience = {
  id: string
  company: string
  role: string
  location: string
  period: string
  clients: string[]
  responsibilities: string[]
  order_index: number
}

export type Project = {
  id: string
  title: string
  description: string
  tech_stack: string[]
  color: string
  order_index: number
}
