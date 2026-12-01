import { addDays, format, startOfWeek, subDays } from 'date-fns'

export const DEMO_USER_ID = 'demo-user-001'

export interface MockProfile {
  id: string
  created_at: string
  updated_at: string
  email: string
  full_name: string | null
  avatar_url: string | null
}

export interface MockProject {
  id: string
  created_at: string
  updated_at: string
  name: string
  description: string
  status: 'todo' | 'in_progress' | 'completed'
  theme: string
  user_id: string
  owner_id: string
  due_date: string
}

export interface MockTask {
  id: string
  created_at: string
  updated_at: string
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'done'
  due_date: string
  project_id: string
  user_id: string
  urgency: 'high' | 'medium' | 'low' | 'none'
  progress: number
}

export interface MockPromptCategory {
  id: string
  name: string
  icon: string
  description: string
}

export interface MockPrompt {
  id: string
  title: string
  content: string
  tags: string[]
  icon: string | null
  category_id: string
  is_public: boolean
  created_at: string
}

export interface MockCanvas {
  id: string
  project_id: string
  user_id: string
  key_partners: string
  key_activities: string
  key_resources: string
  value_propositions: string
  customer_relationships: string
  channels: string
  customer_segments: string
  cost_structure: string
  revenue_streams: string
  created_at: string
  updated_at: string
}

export interface MockStoreData {
  profile: MockProfile
  projects: MockProject[]
  tasks: MockTask[]
  prompt_categories: MockPromptCategory[]
  prompts: MockPrompt[]
  business_model_canvas: MockCanvas[]
  avatars: Record<string, string>
}

function noonIso(date: Date): string {
  return `${format(date, 'yyyy-MM-dd')}T12:00:00.000Z`
}

export function createInitialMockData(referenceDate = new Date()): MockStoreData {
  const weekStart = startOfWeek(referenceDate, { weekStartsOn: 1 })
  const nowIso = referenceDate.toISOString()

  const projects: MockProject[] = [
    {
      id: 'proj-enterprise-crm',
      created_at: subDays(referenceDate, 14).toISOString(),
      updated_at: subDays(referenceDate, 1).toISOString(),
      name: 'Enterprise CRM Redesign',
      description: 'Revamp deal pipelines, account health scoring, and executive reporting widgets for B2B revenue teams.',
      status: 'in_progress',
      theme: 'amethyst',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(addDays(weekStart, 4)),
    },
    {
      id: 'proj-q4-growth',
      created_at: subDays(referenceDate, 12).toISOString(),
      updated_at: subDays(referenceDate, 2).toISOString(),
      name: 'Q4 Outbound Pipeline Engine',
      description: 'Multi-touch SDR cadence builder, lead enrichment webhooks, and automated conversion attribution.',
      status: 'in_progress',
      theme: 'sapphire',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(addDays(weekStart, 9)),
    },
    {
      id: 'proj-mobile-companion',
      created_at: subDays(referenceDate, 10).toISOString(),
      updated_at: subDays(referenceDate, 3).toISOString(),
      name: 'Field Sales Mobile App v2',
      description: 'Offline-first mobile companion for account executives with voice memo transcription and CRM sync.',
      status: 'todo',
      theme: 'emerald',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(addDays(weekStart, 16)),
    },
    {
      id: 'proj-ai-playbooks',
      created_at: subDays(referenceDate, 25).toISOString(),
      updated_at: subDays(referenceDate, 4).toISOString(),
      name: 'AI Prompt & Playbook Hub',
      description: 'Curated library of battle-tested prompts for discovery calls, objection handling, and renewal proposals.',
      status: 'completed',
      theme: 'ruby',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(subDays(weekStart, 3)),
    },
    {
      id: 'proj-onboarding-portal',
      created_at: subDays(referenceDate, 20).toISOString(),
      updated_at: subDays(referenceDate, 2).toISOString(),
      name: 'Customer Onboarding Portal',
      description: 'Guided implementation milestones, workspace provisioning checklist, and SLA health tracking.',
      status: 'completed',
      theme: 'citrine',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(addDays(weekStart, 2)),
    },
    {
      id: 'proj-enterprise-sso',
      created_at: subDays(referenceDate, 6).toISOString(),
      updated_at: nowIso,
      name: 'SOC 2 & Enterprise SSO',
      description: 'SAML 2.0 single sign-on, granular RBAC permissions, and immutable compliance audit trails.',
      status: 'todo',
      theme: 'onyx',
      user_id: DEMO_USER_ID,
      owner_id: DEMO_USER_ID,
      due_date: noonIso(addDays(weekStart, 21)),
    },
  ]

  const tasks: MockTask[] = [
    {
      id: 'task-1',
      created_at: subDays(referenceDate, 1).toISOString(),
      updated_at: nowIso,
      title: 'Finalize Enterprise Deal Stage UI',
      description: 'Align pipeline stage cards, deal value badges, and forecast confidence pills with the new design tokens.',
      status: 'in_progress',
      due_date: noonIso(addDays(weekStart, 0)),
      project_id: 'proj-enterprise-crm',
      user_id: DEMO_USER_ID,
      urgency: 'high',
      progress: 75,
    },
    {
      id: 'task-2',
      created_at: subDays(referenceDate, 2).toISOString(),
      updated_at: nowIso,
      title: 'Connect Revenue Forecast Charts',
      description: 'Wire quarterly ARR projection and win-rate velocity metrics into the executive overview.',
      status: 'todo',
      due_date: noonIso(addDays(weekStart, 1)),
      project_id: 'proj-enterprise-crm',
      user_id: DEMO_USER_ID,
      urgency: 'high',
      progress: 30,
    },
    {
      id: 'task-3',
      created_at: subDays(referenceDate, 3).toISOString(),
      updated_at: nowIso,
      title: 'Build Lead Scoring Rubric Matrix',
      description: 'Weight firmographic fit, product-qualified signals, and recent intent events for SDR prioritization.',
      status: 'in_progress',
      due_date: noonIso(addDays(weekStart, 2)),
      project_id: 'proj-q4-growth',
      user_id: DEMO_USER_ID,
      urgency: 'medium',
      progress: 60,
    },
    {
      id: 'task-4',
      created_at: subDays(referenceDate, 4).toISOString(),
      updated_at: subDays(referenceDate, 1).toISOString(),
      title: 'Publish Onboarding Milestone Templates',
      description: 'Ship 30-60-90 day customer kickoff templates with automated owner assignment.',
      status: 'done',
      due_date: noonIso(addDays(weekStart, 2)),
      project_id: 'proj-onboarding-portal',
      user_id: DEMO_USER_ID,
      urgency: 'low',
      progress: 100,
    },
    {
      id: 'task-5',
      created_at: subDays(referenceDate, 5).toISOString(),
      updated_at: nowIso,
      title: 'Audit Renewal Risk Alert Triggers',
      description: 'Verify Slack & email escalation thresholds when NPS drops or seat utilization dips below 60%.',
      status: 'todo',
      due_date: noonIso(addDays(weekStart, 3)),
      project_id: 'proj-q4-growth',
      user_id: DEMO_USER_ID,
      urgency: 'high',
      progress: 15,
    },
    {
      id: 'task-6',
      created_at: subDays(referenceDate, 6).toISOString(),
      updated_at: subDays(referenceDate, 1).toISOString(),
      title: 'QA Offline Sync Conflict Resolver',
      description: 'Test optimistic task updates when field reps reconnect after subway or flight sessions.',
      status: 'in_progress',
      due_date: noonIso(addDays(weekStart, 4)),
      project_id: 'proj-mobile-companion',
      user_id: DEMO_USER_ID,
      urgency: 'medium',
      progress: 50,
    },
    {
      id: 'task-7',
      created_at: subDays(referenceDate, 7).toISOString(),
      updated_at: subDays(referenceDate, 2).toISOString(),
      title: 'Ship Discovery Call AI Prompt Pack',
      description: 'Approve MEDDPICC qualification prompt variants and publish to the shared workspace library.',
      status: 'done',
      due_date: noonIso(addDays(weekStart, 4)),
      project_id: 'proj-ai-playbooks',
      user_id: DEMO_USER_ID,
      urgency: 'low',
      progress: 100,
    },
    {
      id: 'task-8',
      created_at: subDays(referenceDate, 8).toISOString(),
      updated_at: subDays(referenceDate, 1).toISOString(),
      title: 'Review SAML Metadata Exchange Flow',
      description: 'Validate Okta and Azure AD identity provider configuration steps with security engineering.',
      status: 'todo',
      due_date: noonIso(addDays(weekStart, 5)),
      project_id: 'proj-enterprise-sso',
      user_id: DEMO_USER_ID,
      urgency: 'medium',
      progress: 20,
    },
    {
      id: 'task-9',
      created_at: subDays(referenceDate, 9).toISOString(),
      updated_at: subDays(referenceDate, 3).toISOString(),
      title: 'Migrate Legacy Contact Custom Fields',
      description: 'Map HubSpot custom properties into unified ElevateUp account records without data loss.',
      status: 'done',
      due_date: noonIso(addDays(weekStart, 0)),
      project_id: 'proj-enterprise-crm',
      user_id: DEMO_USER_ID,
      urgency: 'medium',
      progress: 100,
    },
    {
      id: 'task-10',
      created_at: subDays(referenceDate, 10).toISOString(),
      updated_at: subDays(referenceDate, 2).toISOString(),
      title: 'Design Executive Weekly Digest Email',
      description: 'Summarize closed-won ARR, top stalled deals, and team velocity in a clean Monday brief.',
      status: 'done',
      due_date: noonIso(addDays(weekStart, 6)),
      project_id: 'proj-onboarding-portal',
      user_id: DEMO_USER_ID,
      urgency: 'low',
      progress: 100,
    },
  ]

  const prompt_categories: MockPromptCategory[] = [
    {
      id: 'cat-sales',
      name: 'Sales Outreach',
      icon: 'send',
      description: 'High-converting cold outreach and follow-up templates',
    },
    {
      id: 'cat-discovery',
      name: 'Discovery & MEDDPICC',
      icon: 'search',
      description: 'Qualification questions and call summary frameworks',
    },
    {
      id: 'cat-strategy',
      name: 'Product Strategy',
      icon: 'sparkles',
      description: 'Roadmapping, positioning, and Business Model Canvas ideation',
    },
    {
      id: 'cat-cs',
      name: 'Customer Success',
      icon: 'heart',
      description: 'QBR decks, renewal playbooks, and expansion triggers',
    },
    {
      id: 'cat-exec',
      name: 'Executive Briefs',
      icon: 'bar-chart',
      description: 'Weekly pipeline summaries and board-ready updates',
    },
  ]

  const prompts: MockPrompt[] = [
    {
      id: 'prompt-1',
      title: 'Executive Cold Outreach Sequence',
      content: 'Draft a 3-step outbound email sequence for a VP of Revenue Ops at a 200-person SaaS company struggling with fragmented pipeline visibility and manual forecasting.',
      tags: ['Outbound', 'B2B SaaS', 'VP RevOps'],
      icon: 'send',
      category_id: 'cat-sales',
      is_public: true,
      created_at: subDays(referenceDate, 1).toISOString(),
    },
    {
      id: 'prompt-2',
      title: 'MEDDPICC Deal Qualification Audit',
      content: 'Analyze these discovery call notes and identify missing MEDDPICC elements (Metrics, Economic Buyer, Decision Criteria, Paper Process, Identify Pain, Champion).',
      tags: ['MEDDPICC', 'Enterprise', 'Discovery'],
      icon: 'search',
      category_id: 'cat-discovery',
      is_public: true,
      created_at: subDays(referenceDate, 2).toISOString(),
    },
    {
      id: 'prompt-3',
      title: 'Business Model Canvas Stress Test',
      content: 'Act as a Series A SaaS advisor. Critique our Value Propositions, Channels, and Revenue Streams for mid-market adoption risks and suggest 3 pricing experiments.',
      tags: ['Strategy', 'Canvas', 'Pricing'],
      icon: 'sparkles',
      category_id: 'cat-strategy',
      is_public: true,
      created_at: subDays(referenceDate, 3).toISOString(),
    },
    {
      id: 'prompt-4',
      title: 'QBR Executive Value Summary',
      content: 'Turn our account usage metrics, completed onboarding milestones, and support resolution times into a crisp 5-slide Quarterly Business Review narrative.',
      tags: ['QBR', 'Retention', 'Customer Success'],
      icon: 'heart',
      category_id: 'cat-cs',
      is_public: true,
      created_at: subDays(referenceDate, 4).toISOString(),
    },
    {
      id: 'prompt-5',
      title: 'Stalled Deal Revival Follow-Up',
      content: 'Write a concise, value-first check-in email for an enterprise opportunity stuck in Legal Review for 14 days without sounding pushy.',
      tags: ['Follow-up', 'Pipeline', 'Closing'],
      icon: 'send',
      category_id: 'cat-sales',
      is_public: true,
      created_at: subDays(referenceDate, 5).toISOString(),
    },
    {
      id: 'prompt-6',
      title: 'Weekly Board Pipeline Snapshot',
      content: 'Synthesize current quarter ARR coverage, stage-to-stage conversion rates, and top 5 commit deals into a 150-word Monday morning leadership update.',
      tags: ['Forecast', 'Leadership', 'Reporting'],
      icon: 'bar-chart',
      category_id: 'cat-exec',
      is_public: true,
      created_at: subDays(referenceDate, 6).toISOString(),
    },
    {
      id: 'prompt-7',
      title: 'Competitor Battlecard Extractor',
      content: 'Compare our automated workflow CRM against legacy point solutions across setup speed, total cost of ownership, and rep adoption.',
      tags: ['Competitive', 'Enablement'],
      icon: 'sparkles',
      category_id: 'cat-strategy',
      is_public: true,
      created_at: subDays(referenceDate, 7).toISOString(),
    },
    {
      id: 'prompt-8',
      title: 'Renewal Expansion Opportunity Finder',
      content: 'Review active workspace telemetry and suggest 3 tailored upsell angles for accounts exceeding 90% seat utilization ahead of renewal.',
      tags: ['Expansion', 'NRR', 'Account Plan'],
      icon: 'heart',
      category_id: 'cat-cs',
      is_public: true,
      created_at: subDays(referenceDate, 8).toISOString(),
    },
    {
      id: 'prompt-9',
      title: 'Discovery Call Opening Script',
      content: 'Generate a 3-minute agenda-setting opener that establishes credibility, aligns on buyer priorities, and uncovers quantifiable cost of inaction.',
      tags: ['Call Script', 'Discovery'],
      icon: 'search',
      category_id: 'cat-discovery',
      is_public: true,
      created_at: subDays(referenceDate, 9).toISOString(),
    },
  ]

  const business_model_canvas: MockCanvas[] = [
    {
      id: 'canvas-1',
      project_id: 'proj-enterprise-crm',
      user_id: DEMO_USER_ID,
      key_partners: '• Cloud infrastructure & auth providers\n• RevOps implementation agencies\n• Integration partners (Slack, HubSpot, Stripe)',
      key_activities: '• Pipeline & analytics product engineering\n• Enterprise onboarding & data migration\n• AI playbook curation & model tuning',
      key_resources: '• Proprietary CRM workflow engine\n• Design system & multi-theme UI kit\n• Customer telemetry & benchmark dataset',
      value_propositions: '• Unified projects, tasks, calendar, and AI prompts in one workspace\n• 3x faster deal visibility for RevOps & founders\n• Zero-friction Business Model Canvas planning',
      customer_relationships: '• Dedicated onboarding specialist for Pro teams\n• Self-serve playbooks & in-app guidance\n• Weekly executive health digests',
      channels: '• Product-led growth (free workspace trial)\n• Founder & RevOps outbound sequences\n• Partner agency referral network',
      customer_segments: '• Seed to Series B B2B SaaS teams (10–250 seats)\n• Revenue Operations & GTM leaders\n• Product & Delivery agencies managing client retainers',
      cost_structure: '• Cloud hosting, database & AI inference\n• Core product & engineering payroll\n• Customer acquisition & partner commissions',
      revenue_streams: '• Per-seat SaaS subscriptions ($29–$79/seat/mo)\n• Enterprise SSO & compliance add-on\n• Annual committed workspace plans',
      created_at: subDays(referenceDate, 10).toISOString(),
      updated_at: subDays(referenceDate, 1).toISOString(),
    },
    {
      id: 'canvas-2',
      project_id: 'proj-q4-growth',
      user_id: DEMO_USER_ID,
      key_partners: '• Data enrichment APIs (Clearbit, Apollo)\n• Email deliverability infrastructure',
      key_activities: '• Outbound sequence automation\n• Lead scoring calibration & attribution modeling',
      key_resources: '• Verified B2B buyer intent signals\n• High-converting SDR prompt templates',
      value_propositions: '• Automated multi-channel pipeline generation with predictable SQL conversion',
      customer_relationships: '• Live campaign reviews\n• Automated deliverability alerts',
      channels: '• Direct B2B outbound\n• LinkedIn thought leadership & webinars',
      customer_segments: '• Growth-stage sales teams\n• Outbound SDR/BDR organizations',
      cost_structure: '• Enrichment API credits\n• Sending infrastructure & analytics compute',
      revenue_streams: '• Usage-based enrichment tiers\n• Team seat licensing',
      created_at: subDays(referenceDate, 8).toISOString(),
      updated_at: subDays(referenceDate, 2).toISOString(),
    },
  ]

  return {
    profile: {
      id: DEMO_USER_ID,
      created_at: subDays(referenceDate, 60).toISOString(),
      updated_at: nowIso,
      email: 'alex.rivera@elevateup.io',
      full_name: 'Alex Rivera',
      avatar_url: null,
    },
    projects,
    tasks,
    prompt_categories,
    prompts,
    business_model_canvas,
    avatars: {},
  }
}
