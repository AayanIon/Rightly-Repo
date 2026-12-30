export type Evidence = Record<string, boolean>

export interface Facts {
  category: string
  purpose: string
  product: string
  seller: string
  seller_address: string
  issue: string
  purchase_date: string
  problem_date: string
  complaint_date: string
  name: string
  city: string
  online: boolean
  complained_to_seller: boolean
  amount_paid: number | null
  claim_amount: number | null
  evidence: Evidence
  story: string
  polish: boolean
}

export interface Source { id: string; title?: string; summary?: string; url?: string; status?: string; missing?: boolean }
export interface Why { rule: string; working: string; source: Source }
export interface RoadItem { date: string; pretty: string; tag: string; title: string; detail: string }
export interface EvItem { key: string; label: string; weight: number; have: boolean; advice: string }

export interface Result {
  today: string
  category_label: string
  mode: 'normal' | 'urgent' | 'expired'
  polished: boolean
  polish_error?: string
  coverage: { status: 'covered' | 'check' | 'not_covered'; headline: string; reasons: string[]; why: Why[] }
  limitation: { status: 'ok' | 'urgent' | 'expired'; cause_date: string; deadline: string; days_left: number; headline: string; why: Why[] }
  forum: { tier: string; name: string; headline: string; territorial: string; why: Why[] }
  fee: { amount: number; headline: string; why: Why[] }
  evidence: { score: number; level: string; items: EvItem[]; why: Why[] }
  compensation: { refund: number; mid: number; high: number; headline: string; assumptions: string[]; why: Why[] }
  roadmap: RoadItem[]
  roadmap_why: Why[]
  ics: string
  ladder: { title: string; when: string; body: string }[]
  documents: { legal_notice: string; complaint: string; annexures: string[] }
  notes: { text: string; source: Source }[]
}

export interface Info {
  jurisdiction: string
  ai_enabled: boolean
  categories: { key: string; label: string }[]
  evidence_items: { key: string; label: string }[]
}

export interface DirItem { name: string; type?: string; areas?: string; city?: string; contact?: string; website?: string; notes?: string }

export interface CaseRecord {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  facts: Facts
  result: Result
  done: Record<string, boolean>
  notes: string
  files: { name: string; size: number }[]
}
