import type { Account, AccountDetail } from "@/lib/types";

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

export const mockAccounts: Account[] = [
  {
    id: "walmart-corp",
    name: "Acme Co",
    type: "corporate",
    crmAccountType: "distributor",
    taskCount: 0,
    riskCount: 1,
    address: "702 SW 8th St",
    city: "Bentonville",
    state: "AR",
    distanceMiles: 56.7,
    lastVisited: daysAgo(3),
    childCount: 14,
    crmId: "SF-001",
    healthScore: 82,
  },
  {
    id: "profleet-corp",
    name: "ProFleet Maintenance",
    type: "corporate",
    crmAccountType: "distributor",
    taskCount: 0,
    city: "Phoenix",
    state: "AZ",
    distanceMiles: 146,
    lastVisited: daysAgo(6),
    childCount: 14,
    crmId: "SF-004",
    healthScore: 74,
  },
  {
    id: "walmart-cedar-city",
    name: "Branch of Acme Co",
    type: "branch",
    crmAccountType: "shipped-to",
    taskCount: 5,
    address: "1300 S Main St",
    city: "Cedar City",
    state: "UT",
    distanceMiles: 56.7,
    lastVisited: daysAgo(3),
    childCount: 7,
    parentId: "walmart-corp",
    crmId: "SF-002",
    healthScore: 78,
  },
  {
    id: "jacks-tire-elko",
    name: "Jack's Tire & Oil",
    type: "standalone",
    crmAccountType: "sold-to",
    taskCount: 2,
    riskCount: 1,
    address: "742 Idaho St",
    city: "Elko",
    state: "NV",
    distanceMiles: 13.5,
    lastVisited: daysAgo(14),
    contactName: "Marcus Webb",
    contactTitle: "General Manager",
    crmId: "SF-003",
    healthScore: 65,
  },
  {
    id: "desert-star-auto",
    name: "Desert Star Automotive",
    type: "branch",
    crmAccountType: "sold-to",
    taskCount: 2,
    city: "Glendale",
    state: "AZ",
    distanceMiles: 0.75,
    lastVisited: daysAgo(90),
    crmId: "SF-005",
    healthScore: 55,
  },
  {
    id: "mountain-west-fleet",
    name: "Mountain West Fleet Supply",
    type: "branch",
    crmAccountType: "shipped-to",
    taskCount: 0,
    city: "Flagstaff",
    state: "AZ",
    distanceMiles: 845,
    lastVisited: daysAgo(21),
    crmId: "SF-006",
    healthScore: 70,
  },
  {
    id: "glendale-truck-trailer",
    name: "Glendale Truck & Trailer",
    type: "branch",
    crmAccountType: "sold-to",
    taskCount: 1,
    address: "5850 W Bell Rd",
    city: "Glendale",
    state: "AZ",
    distanceMiles: 3.5,
    lastVisited: new Date(),
    crmId: "SF-007",
    healthScore: 88,
  },
  {
    id: "sunbelt-fleet-solutions",
    name: "Sunbelt Fleet Solutions",
    type: "standalone",
    halosightType: "prospect",
    taskCount: 0,
    city: "Tucson",
    state: "AZ",
    distanceMiles: 56.7,
    lastVisited: daysAgo(14),
    healthScore: 72,
  },
  {
    id: "innovative-tech-tucson",
    name: "Innovative Tech",
    type: "standalone",
    halosightType: "prospect",
    taskCount: 7,
    address: "4820 E Grant Rd",
    city: "Tucson",
    state: "AZ",
    distanceMiles: 1.4,
    lastVisited: daysAgo(30),
    contactName: "Sandra Perez",
    contactTitle: "Operations Director",
    healthScore: 60,
  },
  {
    id: "saddleback-fleet",
    name: "Saddleback Fleet Services",
    type: "standalone",
    halosightType: "prospect",
    taskCount: 0,
    address: "2140 S Power Rd",
    city: "Mesa",
    state: "AZ",
    distanceMiles: 4.2,
    lastVisited: daysAgo(2),
    contactName: "Derek Carlisle",
    contactTitle: "Facilities Manager",
  },
  {
    id: "riverbend-collision",
    name: "Riverbend Collision",
    type: "standalone",
    halosightType: "prospect",
    taskCount: 0,
    city: "St George",
    state: "UT",
    distanceMiles: 241,
    lastVisited: daysAgo(365),
    contactName: "Tom Hadley",
    contactTitle: "Owner",
    healthScore: 30,
  },
  {
    id: "southwestern-consolidated",
    name: "Southwestern Consolidated Fleet Management & Distribution Services, LLC",
    type: "corporate",
    crmAccountType: "distributor",
    taskCount: 2,
    riskCount: 2,
    address: "4801 N Central Ave",
    city: "Phoenix",
    state: "AZ",
    distanceMiles: 8.3,
    lastVisited: daysAgo(14),
    contactName: "Patricia Delgado",
    contactTitle: "VP of Fleet Operations",
    crmId: "SF-099",
    healthScore: 71,
  },
];

const daysFromNow = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

const at = (daysBack: number, h: number, m: number) => {
  const d = daysAgo(daysBack);
  d.setHours(h, m, 0, 0);
  return d;
};

export const mockAccountDetails: Record<string, AccountDetail> = {
  "jacks-tire-elko": {
    ...mockAccounts[3],
    relatedAccountCount: 3,
    lastVisitSummary:
      "Visited 2 weeks ago. Marcus walked me through a few recurring issues with their current supplier — lead times and inconsistent part quality. They're open to switching if we can demonstrate reliability.",
    coachingPoints: [
      {
        kind: "concern", title: "Bring Marcus a lead-time commitment", detail: "Late parts are why he'd switch",
        body: "Marcus's current supplier keeps missing lead times, and two bays sat idle waiting on parts last month. He's ready to move if we can prove we're more reliable. A committed lead time in writing is what gets him to sign.",
        related: [{ type: "risk", label: "Switch stalls without a lead-time guarantee", meta: "$64K" }, { type: "contact", name: "Marcus Webb", role: "General Manager" }, { type: "activity", activityId: "ja-1" }],
      },
      {
        kind: "promise", title: "Send the Q2 pricing update", detail: "You promised it after the proposal",
        body: "You told Marcus you'd send updated Q2 pricing after walking him through the proposal. It's three days overdue, and he's ready to move to contract.",
        related: [{ type: "action-item", actionItemId: "ja-t1" }, { type: "activity", activityId: "ja-4" }, { type: "contact", name: "Marcus Webb", role: "General Manager" }],
      },
      {
        kind: "people", title: "Ask how the September QBR landed", detail: "He was prepping for it two weeks ago",
        body: "Marcus spent two weeks getting ready for his own September QBR and mentioned it on the last call. Asking how it went shows you were listening before you get to business.",
        related: [{ type: "contact", name: "Marcus Webb", role: "General Manager" }, { type: "activity", activityId: "ja-2" }],
      },
    ],
    actionItems: [
      { id: "ja-t1", title: "Send Q2 pricing update",        dueDate: daysFromNow(-3), status: "open", originActivity: "Follow-Up Call",      originActivityId: "ja-6", originType: "meeting" },
      { id: "ja-t2", title: "On-site training for new team", dueDate: null,            status: "open", originActivity: "Client Presentation",  originActivityId: "ja-4" },
      { id: "ja-t3", title: "Provide weekly updates",        dueDate: daysFromNow(3),  status: "open", originActivity: "Client Presentation",  originActivityId: "ja-4", originType: "spoken-note" },
      { id: "ja-t4", title: "Investigate account",           dueDate: daysFromNow(8),  status: "open", originActivity: "Market Research",      originActivityId: "ja-3", originType: "meeting" },
      { id: "ja-t5", title: "Send intro deck",               dueDate: daysAgo(3),    status: "done", originActivity: "Discovery Call",       originActivityId: "ja-1" },
      { id: "ja-t6", title: "Confirm meeting with Marcus",   dueDate: daysAgo(7),    status: "done", originActivity: "Discovery Call",       originActivityId: "ja-1" },
    ],
    recentActivity: [
      {
        id: "ja-1", accountId: "jacks-tire-elko", date: at(9, 15, 46), type: "call", title: "Marcus outlined supplier pain points and confirmed openness to switching",
        summary: "Initial discovery with Jack's Tire and Oil to understand their platform upgrade needs and timeline.",
        durationMinutes: 35, hasTranscript: true, repName: "Jordan Mills",
        aiSummary: {
          title: "Marcus outlined supplier pain points and confirmed openness to switching vendors",
          tldr: "Marcus walked through recurring issues with their current supplier — late deliveries and inconsistent part quality are causing real floor-level slowdowns. He confirmed they're open to switching if reliability can be demonstrated before Q3.",
          keyPoints: [
            "**Late deliveries** from the current supplier are creating floor slowdowns — Marcus flagged this as the **primary pain point**.",
            "Part quality has been **inconsistent**, leading to returns and rework that erode margin.",
            "Marcus confirmed they have **budget available** and a decision timeline tied to Q3 peak season.",
            "He wants to see a **concrete delivery SLA** before moving forward — proximity of our distribution hub was well received.",
          ],
        },
      },
      { id: "ja-2", accountId: "jacks-tire-elko", date: at(4, 16, 20), type: "email", source: "salesforce", title: "Re: September QBR logistics", summary: "Hi team — confirming we have the Houston room booked for the 14th, 9am to noon. Let me know if Sam should loop in anyone from their side before then.", hasTranscript: false, repName: "Dana Ruiz" },
      {
        id: "ja-3", accountId: "jacks-tire-elko", date: at(4, 11, 0), type: "visit", title: "Competitive pricing review — our turnaround time flagged as a key differentiator",
        summary: "Reviewed competitor platforms to identify feature gaps and opportunities for differentiation.",
        durationMinutes: 80, hasTranscript: false, repName: "Jordan Mills",
        aiSummary: {
          title: "Competitive landscape review revealed clear differentiation opportunities for Q3 pitch",
          tldr: "Reviewed three competitor offerings side-by-side with the Jack's team. Our turnaround time and regional coverage stood out as clear differentiators — their current vendor scores poorly on both.",
          keyPoints: [
            "Competitors were evaluated on **turnaround time**, **part quality**, and **regional availability** — we lead on all three.",
            "The team noted that their current vendor has a **5–7 day average lead time** vs. our 2-day SLA.",
            "Marcus specifically called out **regional coverage** as a deciding factor — our Cedar City hub is a meaningful advantage.",
            "The team is now **actively building an internal case** to switch — procurement involvement expected next week.",
          ],
        },
      },
      { id: "ja-4", accountId: "jacks-tire-elko", date: at(4, 11, 0),  type: "visit", title: "Walked Marcus through the proposal — strong interest, a few questions on SLA terms", summary: "Presented initial project proposal and received feedback from Jack's Tire and Oil stakeholders.", durationMinutes: 45,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "ja-5", accountId: "jacks-tire-elko", date: at(2, 14, 0),  type: "visit", title: "Internal prep session on tech requirements and Jack's onboarding timeline", summary: "Collaborated with design and engineering teams to outline technical requirements and wireframes.", durationMinutes: 90,  hasTranscript: false, repName: "Jordan Mills" },
      { id: "ja-6", accountId: "jacks-tire-elko", date: at(1, 9, 30),  type: "call",  title: "Marcus confirmed budget approved — ready to move to contract stage", summary: "Checked in on proposal status. Marcus confirmed internal budget approval. Ready to proceed.", durationMinutes: 18,  hasTranscript: true,  repName: "Jordan Mills" },
    ],
  },
  "walmart-cedar-city": {
    ...mockAccounts[2],
    relatedAccountCount: 7,
    lastVisitSummary:
      "Visited 3 days ago. Spoke with the store ops lead about ongoing friction with their current parts supplier — late deliveries are causing floor slowdowns. They're motivated to find a better solution before Q3 peak season hits.",
    coachingPoints: [
      {
        kind: "orders", title: "Put the delivery SLA in writing", detail: "Late deliveries are slowing the floor",
        body: "The ops lead said late deliveries are causing floor slowdowns every week. A written delivery SLA is the one thing that separates us from the incumbent before Q3 peak.",
        related: [{ type: "action-item", actionItemId: "wc-t3" }, { type: "activity", activityId: "wc-1" }],
      },
      {
        kind: "growth", title: "Size their Q3 peak volume", detail: "They want a fix before peak season",
        body: "They want a new supplier in place before Q3 peak. Knowing their peak volume lets you price the order and show the Cedar City hub can keep up.",
        related: [{ type: "action-item", actionItemId: "wc-t4" }, { type: "activity", activityId: "wc-4" }],
      },
      {
        kind: "promise", title: "Follow up with procurement", detail: "Due tomorrow · Sign-off sits with them",
        body: "You said you'd loop procurement in after pricing was clarified on the last call. Sign-off sits with them, so this keeps the deal moving.",
        related: [{ type: "action-item", actionItemId: "wc-t2" }, { type: "activity", activityId: "wc-2" }],
      },
    ],
    actionItems: [
      { id: "wc-t1", title: "Send pricing recap",              dueDate: null,            status: "open", originActivity: "Discovery Call",      originActivityId: "wc-2", originType: "meeting" },
      { id: "wc-t2", title: "Follow up with procurement",      dueDate: daysFromNow(1),  status: "open", originActivity: "Discovery Call",      originActivityId: "wc-2" },
      { id: "wc-t3", title: "Confirm delivery SLA in writing", dueDate: daysFromNow(6),  status: "open", originActivity: "Ops Check-In",        originActivityId: "wc-1" },
      { id: "wc-t4", title: "Schedule Q3 planning call",       dueDate: null,            status: "open", originActivity: "Ops Check-In",        originActivityId: "wc-1" },
      { id: "wc-t5", title: "Send updated contract draft",     dueDate: daysFromNow(9),  status: "open", originActivity: "Contract Discussion", originActivityId: "wc-6" },
    ],
    recentActivity: [
      {
        id: "wc-1", accountId: "walmart-cedar-city", date: at(3, 14, 30), type: "visit", title: "Ops lead flagged late deliveries causing floor slowdowns — strong motivation to switch before Q3",
        summary: "Spoke with ops lead about supplier friction. Late deliveries causing floor slowdowns ahead of Q3. Strong motivation to switch.",
        durationMinutes: 40, hasTranscript: true, repName: "Jordan Mills",
        aiSummary: {
          title: "Ops lead confirmed supplier frustration and signaled strong motivation to switch before Q3",
          tldr: "The ops lead walked through the impact of their current supplier's delays on floor productivity. With Q3 peak season approaching, they're actively looking for a replacement and want to move fast.",
          keyPoints: [
            "**Late deliveries** are the core issue — the ops lead described floor slowdowns happening **2–3 times per week**.",
            "The team has already started **documenting failures** from their current supplier as part of an internal case to switch.",
            "They need a solution in place **before July** — Q3 peak season is the hard deadline driving urgency.",
            "The ops lead confirmed he has **sign-off authority** up to a certain spend threshold — procurement only needed above that.",
          ],
        },
      },
      {
        id: "wc-2", accountId: "walmart-cedar-city", date: at(3, 15, 46), type: "call", title: "Pricing structure clarified — procurement contact being looped in for sign-off",
        summary: "Followed up same day to clarify pricing structure and confirm next steps. Manager looping in their procurement contact.",
        durationMinutes: 18, hasTranscript: true, repName: "Jordan Mills",
        aiSummary: {
          title: "Pricing structure clarified — procurement contact being looped in for final sign-off",
          tldr: "Quick follow-up call to walk through the pricing tiers after the earlier ops meeting. The manager confirmed interest and said she's looping in their procurement contact to review the SLA terms.",
          keyPoints: [
            "Manager confirmed the **standard tier pricing** aligns with their budget — no major concerns raised.",
            "**Procurement contact** (name TBD) will be looped in — manager expects to make intro by end of week.",
            "She asked for a **one-pager** summarizing delivery SLA and pricing for the internal review.",
            "Next step is a **three-way call** with ops lead, manager, and procurement — aiming for early next week.",
          ],
        },
      },
      { id: "wc-3", accountId: "walmart-cedar-city", date: at(10, 11, 0),  type: "visit", title: "Reviewed competitor service levels — our proximity advantage resonated with the team", summary: "Reviewed competitor service levels with the store manager. Our proximity advantage resonated strongly.", durationMinutes: 80, hasTranscript: false, repName: "Jordan Mills" },
      { id: "wc-4", accountId: "walmart-cedar-city", date: at(10, 13, 30), type: "visit", title: "Walked through service tiers and delivery SLAs — procurement contact now looped in", summary: "Presented service tier options and delivery SLA guarantees. Positive reception — procurement contact now involved.", durationMinutes: 55, hasTranscript: true,  repName: "Jordan Mills" },
      { id: "wc-5", accountId: "walmart-cedar-city", date: at(18, 9, 0),   type: "visit", title: "Walked ops and floor leads through implementation logistics and onboarding timeline", summary: "Walked through implementation logistics with ops and floor leads. Outlined onboarding timeline and support contacts.", durationMinutes: 90, hasTranscript: false, repName: "Jordan Mills" },
      { id: "wc-6", accountId: "walmart-cedar-city", date: at(25, 10, 15), type: "call",  title: "Reviewed contract terms by phone — a few line items flagged for revision", summary: "Reviewed initial contract terms over the phone. A few line items flagged for revision — following up with updated draft.", durationMinutes: 28, hasTranscript: false, repName: "Jordan Mills" },
      { id: "wc-7", accountId: "walmart-cedar-city", date: at(33, 14, 0),  type: "visit", title: "Store manager and two department heads aligned — moving forward pending budget approval", summary: "Met with store manager and two department heads. All aligned on moving forward pending final budget approval.", durationMinutes: 60, hasTranscript: true,  repName: "Jordan Mills" },
      { id: "wc-8", accountId: "walmart-cedar-city", date: at(47, 11, 30), type: "call",  title: "Cold outreach intro — manager flagged frustration with current supplier right away", summary: "Cold outreach call — introduced ourselves and gauged interest. Manager expressed frustration with current supplier.", durationMinutes: 14, hasTranscript: false, repName: "Jordan Mills" },
    ],
  },
  "walmart-corp": {
    ...mockAccounts[0],
    relatedAccountCount: 24,
    lastVisitSummary:
      "Visited 3 days ago. Conversation focused on Q2 supply chain concerns. Tom mentioned potential for an expanded order next quarter and flagged some dissatisfaction with current turnaround times.",
    coachingPoints: [
      {
        kind: "concern", title: "Get Tom a turnaround fix date", detail: "He flagged slow turnaround last visit",
        body: "Tom flagged turnaround times again on the last visit, after the delayed shipment last month. A firm fix date protects the account; another vague answer adds to the dissatisfaction.",
        related: [{ type: "risk", label: "Turnaround complaints on two visits" }, { type: "action-item", actionItemId: "wm-t3" }, { type: "activity", activityId: "wm-1" }],
      },
      {
        kind: "growth", title: "Have expanded-order pricing ready", detail: "Tom hinted at a bigger order next quarter",
        body: "Brake pad demand is outrunning their supply and Tom hinted at an expanded order for Q3. Having pricing ready lets you quote in the room instead of following up.",
        related: [{ type: "activity", activityId: "wm-1" }, { type: "action-item", actionItemId: "wm-t1" }],
      },
      {
        kind: "promise", title: "Send the Q2 pricing update", detail: "Two days overdue",
        body: "You told Tom you'd send Q2 pricing after the last visit. It hasn't gone out yet, and it's the number he needs to plan the bigger order.",
        related: [{ type: "action-item", actionItemId: "wm-t1" }, { type: "activity", activityId: "wm-1" }],
      },
    ],
    actionItems: [
      { id: "wm-t1", title: "Send Q2 pricing update", dueDate: daysFromNow(-2), status: "open", originActivity: "Quarterly Review", originActivityId: "wm-1", originType: "meeting", description: "Dave asked for a revised pricing sheet reflecting the higher brake pad volumes they're now projecting. He wants to compare our Q2 rates against what their current supplier quoted before the back-order issues started." },
      { id: "wm-t2", title: "Schedule executive review", dueDate: daysFromNow(7), status: "open", originActivity: "Quarterly Review", originActivityId: "wm-1", description: "Dave flagged that the ops director wants to be looped in before any vendor change is formalized. Setting up a 30-minute intro to walk through our reliability track record and distribution coverage." },
      { id: "wm-t3", title: "Share turnaround SLA doc", dueDate: daysFromNow(5), status: "open", originActivity: "Quarterly Review", originActivityId: "wm-1", originType: "spoken-note", description: "Acme Co's biggest concern is lead time consistency. Dave specifically asked for a written SLA they can bring to procurement — needs to include restocking timelines and back-order escalation commitments." },
      { id: "wm-t4", title: "Send Q1 recap report",       dueDate: daysAgo(5),    status: "done", originActivity: "Routine Check-In", originActivityId: "wm-2" },
      { id: "wm-t5", title: "Confirm Q2 site visit",      dueDate: daysAgo(10),   status: "done", originActivity: "Routine Check-In", originActivityId: "wm-2" },
    ],
    recentActivity: [
      {
        id: "wm-1", accountId: "walmart-corp", date: at(3, 14, 20), type: "visit", title: "Brake pad supply gaps discussed — Dave flagged expanded order potential for Q3",
        summary: "Discussed Q2 supply chain concerns. Tom mentioned potential for expanded order next quarter.",
        durationMinutes: 55, hasTranscript: true, repName: "Jordan Mills",
        aiSummary: {
          title: "Brake pad demand surge creating supply pressure — Dave signaled expanded order potential for Q3",
          tldr: "Sat down with Dave Mercer and the Acme Co fleet ops team to review Q2 performance and walk through an emerging brake pad shortage across their service locations. Acme has seen faster-than-expected wear rates on their mixed fleet this cycle, and their current supplier has been slow to respond. The conversation shifted toward what a deeper, more reliable supply partnership could look like heading into Q3.",
          keyPoints: [
            "**Brake pad wear rates** across the fleet are running **15–20% higher** than projected — ops team is feeling the pressure at multiple locations.",
            "Current supplier has had **two back-order incidents** in the past 60 days, causing unplanned downtime on the floor.",
            "Dave flagged Q3 as a **high-stakes window** — seasonal volume uptick means the fleet can't afford parts slowdowns.",
            "He mentioned a **potential volume expansion** if we can demonstrate consistent availability and fast restocking turnaround.",
            "Team is open to exploring a **vendor-managed inventory model** to reduce their own stock overhead.",
          ],
        },
      },
      { id: "wm-2", accountId: "walmart-corp", date: at(17, 10, 0),  type: "visit", title: "Checked in on service satisfaction — relationship in good standing, nothing new flagged", summary: "Reviewed current service satisfaction. No new opportunities surfaced — relationship in good standing.", durationMinutes: 30,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "wm-3", accountId: "walmart-corp", date: at(31, 9, 15),  type: "call",  title: "Followed up on the delayed shipment — issue resolved, Dave satisfied with the outcome", summary: "Follow-up call on delayed shipment. Issue resolved. Customer satisfied with resolution.", durationMinutes: 12,  hasTranscript: false, repName: "Jordan Mills" },
      { id: "wm-4", accountId: "walmart-corp", date: at(45, 13, 30), type: "visit", title: "Walked through premium service tier options — strong interest, needs procurement sign-off", summary: "Walked through new service tier options. Strong interest in the premium package — needs sign-off from procurement.", durationMinutes: 70, hasTranscript: true,  repName: "Sarah Kim" },
      { id: "wm-5", accountId: "walmart-corp", date: at(60, 11, 0),  type: "email", title: "Sent annual contract renewal terms — waiting on their legal team to review", summary: "Sent over renewal terms for annual contract. Awaiting internal review from their legal team.", durationMinutes: 8,   hasTranscript: false, repName: "Jordan Mills" },
    ],
  },
  "profleet-corp": {
    ...mockAccounts[1],
    relatedAccountCount: 14,
    lastVisitSummary:
      "Visited 6 days ago. Good conversation with ops leadership about upcoming Q3 fleet expansion. Budget has been earmarked — they want a formal proposal by end of month.",
    coachingPoints: [
      {
        kind: "promise", title: "Deliver the Q3 expansion proposal", detail: "They asked for it by end of month",
        body: "Ops leadership confirmed the Q3 fleet expansion budget and asked for a formal proposal by end of month. It's due in two days.",
        related: [{ type: "action-item", actionItemId: "pf-t1" }, { type: "activity", activityId: "pf-1" }],
      },
      {
        kind: "growth", title: "Have volume discount tiers open", detail: "Budget is already earmarked",
        body: "The budget is earmarked, so the question is price per vehicle. Volume tiers on screen let you answer pricing questions in the room.",
        related: [{ type: "action-item", actionItemId: "pf-t2" }, { type: "activity", activityId: "pf-2" }],
      },
      {
        kind: "orders", title: "Check in on the Glendale 1 branch", detail: "Delivery complaint earlier this year",
        body: "Glendale 1 had a parts delivery complaint that was resolved the same day, and it was one of two underperforming branches at the year in review. Make sure it's still on track before the expansion talk.",
        related: [{ type: "action-item", actionItemId: "pf-t3" }, { type: "activity", activityId: "pf-4" }, { type: "activity", activityId: "pf-3" }],
      },
    ],
    actionItems: [
      { id: "pf-t1", title: "Submit Q3 fleet proposal",      dueDate: daysFromNow(2), status: "open", originActivity: "Leadership Check-In", originActivityId: "pf-1" },
      { id: "pf-t2", title: "Prepare volume discount sheet",  dueDate: null,           status: "open", originActivity: "Leadership Check-In", originActivityId: "pf-1" },
      { id: "pf-t3", title: "Check in on Glendale 1 branch",  dueDate: daysFromNow(7), status: "open", originActivity: "Annual Strategy",      originActivityId: "pf-3" },
      { id: "pf-t4", title: "Send annual contract renewal",   dueDate: daysAgo(4),    status: "done", originActivity: "Annual Strategy",      originActivityId: "pf-3" },
    ],
    recentActivity: [
      { id: "pf-1", accountId: "profleet-corp", date: at(6, 10, 30),  type: "visit", title: "Ops leadership confirmed Q3 fleet expansion budget — formal proposal requested by end of month", summary: "Met with ops leadership re: Q3 fleet expansion. Budget confirmed. Formal proposal requested.", durationMinutes: 60,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "pf-2", accountId: "profleet-corp", date: at(20, 14, 0),  type: "call",  title: "Scoped the Q3 proposal and landed on pricing structure — key decision-makers identified", summary: "Aligned on scope and pricing structure for the Q3 proposal. Key decision-makers identified.", durationMinutes: 40,  hasTranscript: false, repName: "Sarah Kim" },
      { id: "pf-3", accountId: "profleet-corp", date: at(34, 9, 0),   type: "visit", title: "Year-in-review with leadership — two underperforming branches flagged for follow-up", summary: "Year-in-review meeting. Reviewed account health, flagged two underperforming branches for follow-up.", durationMinutes: 90, hasTranscript: true,  repName: "Sarah Kim" },
      { id: "pf-4", accountId: "profleet-corp", date: at(50, 11, 45), type: "call",  title: "Handled Glendale 1 parts delivery complaint — resolved same day", summary: "Handled complaint about delayed parts delivery at Glendale 1 location. Resolved same day.", durationMinutes: 22,  hasTranscript: false, repName: "Sarah Kim" },
    ],
  },
  "glendale-truck-trailer": {
    ...mockAccounts[6],
    relatedAccountCount: 14,
    lastVisitSummary:
      "Visited today. Discussed new fleet acquisition coming in Q3. Manager hinted at budget availability for an expanded service contract — strong opportunity to upsell.",
    coachingPoints: [
      {
        kind: "concern", title: "Close out last month's invoice", detail: "Overdue · Clear it before upselling",
        body: "There's an invoice from last month still open. Clear it before pitching a bigger contract so the conversation starts clean.",
        related: [{ type: "action-item", actionItemId: "pg-t2" }, { type: "activity", activityId: "pg-2" }],
      },
      {
        kind: "growth", title: "Bring premium service tier options", detail: "The manager hinted at budget for more",
        body: "The manager hinted at budget for an expanded service contract to cover the Q3 fleet. Premium tier options give him something concrete to take upstairs.",
        related: [{ type: "action-item", actionItemId: "pg-t1" }, { type: "activity", activityId: "pg-1" }],
      },
      {
        kind: "orders", title: "Confirm the Q3 fleet arrival date", detail: "Service contract timing hangs on it",
        body: "The new trucks arrive sometime in Q3. Pin down the date so the expanded contract starts when they do, not after.",
        related: [{ type: "activity", activityId: "pg-1" }],
      },
    ],
    actionItems: [
      { id: "pg-t1", title: "Send expanded contract proposal", dueDate: daysFromNow(3),  status: "open", originActivity: "Fleet Expansion",   originActivityId: "pg-1" },
      { id: "pg-t2", title: "Resolve pending invoice",         dueDate: daysFromNow(-1), status: "open", originActivity: "Invoice Follow-Up", originActivityId: "pg-2" },
    ],
    recentActivity: [
      { id: "pg-1", accountId: "glendale-truck-trailer", date: at(0, 9, 15),  type: "visit", title: "Q3 fleet expansion budget confirmed — strong opportunity for an expanded contract", summary: "Q3 fleet expansion discussed. Budget confirmed. Strong opportunity for expanded contract.",         durationMinutes: 45,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "pg-2", accountId: "glendale-truck-trailer", date: at(14, 11, 0), type: "call",  title: "Checked on the outstanding invoice — payment confirmed for this Friday", summary: "Checked on outstanding invoice from last month. Confirmed payment scheduled for this Friday.",       durationMinutes: 10,  hasTranscript: false, repName: "Sarah Kim" },
      { id: "pg-3", accountId: "glendale-truck-trailer", date: at(28, 14, 30), type: "visit", title: "Quarterly check-in — team satisfied with current service levels, no open issues", summary: "Standard quarterly check-in. No major issues. Team satisfied with current service levels.",          durationMinutes: 30,  hasTranscript: true,  repName: "Sarah Kim" },
    ],
  },
  "desert-star-auto": {
    ...mockAccounts[4],
    relatedAccountCount: 0,
    lastVisitSummary:
      "Visited 3 months ago. Spoke briefly with the service manager, Ray Navarro. They've been working through a transition in their parts supply chain and are open to exploring options. No urgency yet, but the door is open.",
    coachingPoints: [
      {
        kind: "people", title: "Reconnect with Ray first", detail: "Three months since the last visit",
        body: "It's been three months since you saw Ray, and the last check-in was a short call. Ask how things are going before talking supply.",
        related: [{ type: "contact", name: "Ray Navarro", role: "Service Manager" }, { type: "activity", activityId: "ds-2" }],
      },
      {
        kind: "orders", title: "Ask how the supply transition went", detail: "They were mid-change last time",
        body: "They were changing parts suppliers when you last visited. If the change went badly, that's your opening.",
        related: [{ type: "activity", activityId: "ds-1" }, { type: "contact", name: "Ray Navarro", role: "Service Manager" }],
      },
      {
        kind: "promise", title: "Confirm the Q4 review date", detail: "You said you'd call · Overdue",
        body: "You told Ray you'd call to lock in a Q4 review. It's three days late; doing it in person fixes that.",
        related: [{ type: "action-item", actionItemId: "ds-t3" }, { type: "action-item", actionItemId: "ds-t2" }],
      },
    ],
    actionItems: [
      { id: "ds-t1", title: "Send follow-up intro deck",     dueDate: daysFromNow(3),  status: "open", originActivity: "Discovery Visit", originActivityId: "ds-1" },
      { id: "ds-t2", title: "Loop in Ray on Q4 pricing",    dueDate: null,            status: "open", originActivity: "Discovery Visit", originActivityId: "ds-1" },
      { id: "ds-t3", title: "Call to confirm Q4 review date", dueDate: daysFromNow(-3), status: "open", originActivity: "Discovery Visit", originActivityId: "ds-1" },
    ],
    recentActivity: [
      {
        id: "ds-1", accountId: "desert-star-auto", date: at(90, 10, 15), type: "visit", interactionType: "inperson" as const,
        title: "Intro visit — supply chain friction and a Q4 window",
        summary: "Initial drop-in at Desert Star Automotive. Met with service manager Ray Navarro. He shared frustration with their current parts vendor — inconsistent lead times on specialty items. Not ready to switch yet but open to learning more.",
        durationMinutes: 35, hasTranscript: false, repName: "Alex Chen",
        aiSummary: {
          title: "Ray flagged supply chain inconsistencies — a warm lead worth revisiting in Q4",
          tldr: "Ray Navarro walked through ongoing friction with their current parts vendor — late deliveries and inconsistent fill rates on specialty components. Terry Mills jumped in to confirm the floor-level impact, saying techs are regularly waiting on parts mid-job. Ray isn't actively shopping yet, but flagged a Q4 planning review as the likely trigger.",
          keyPoints: [
            "Ray Navarro said **lead time unpredictability** is their biggest pain — specialty orders routinely run 3–5 days late.",
            "Terry Mills confirmed the floor impact: **technicians are losing billable time** waiting on parts mid-repair.",
            "Ray Navarro noted their vendor is **month-to-month** — no contract locking them in.",
            "Terry Mills mentioned they've had **two parts shortages this quarter** that forced them to turn away jobs.",
            "Ray Navarro flagged a **Q4 planning review** as the natural re-engagement window — circle back in September.",
          ],
        },
      },
      { id: "ds-2", accountId: "desert-star-auto", date: at(75, 14, 0), type: "call", title: "Quick check-in call — Ray confirmed still evaluating options, no decision yet", summary: "Brief follow-up call. Ray confirmed they're still evaluating but nothing imminent. Suggested looping back in Q4.", durationMinutes: 12, hasTranscript: false, repName: "Alex Chen" },
    ],
  },
  "innovative-tech-tucson": {
    ...mockAccounts[8],
    relatedAccountCount: 2,
    lastVisitSummary:
      "Visited 30 days ago. Sandra mentioned the team has been evaluating three vendors — we're the frontrunner. Budget is approved. Main concern is implementation timeline.",
    coachingPoints: [
      {
        kind: "concern", title: "Walk Sandra through the timeline", detail: "Implementation is her one concern",
        body: "Sandra's team picked us as frontrunner, and the budget is approved. The implementation timeline is the only thing still holding up a decision.",
        related: [{ type: "risk", label: "Decision stalls on implementation timeline", meta: "$95K" }, { type: "action-item", actionItemId: "it-t1" }, { type: "activity", activityId: "it-1" }],
      },
      {
        kind: "growth", title: "Have a phased rollout option ready", detail: "Lowers the risk of switching vendors",
        body: "A phased rollout lets Sandra start with one department and expand. It answers the timeline concern and opens the door to the full rollout.",
        related: [{ type: "action-item", actionItemId: "it-t4" }, { type: "activity", activityId: "it-2" }],
      },
      {
        kind: "people", title: "Intro Sandra to customer success", detail: "We're the frontrunner · Make it personal",
        body: "Putting a face on post-sale support makes switching feel safer. Sandra's two department leads were positive at the first meeting; invite them too.",
        related: [{ type: "action-item", actionItemId: "it-t2" }, { type: "contact", name: "Sandra Perez", role: "Operations Director" }, { type: "activity", activityId: "it-3" }],
      },
    ],
    actionItems: [
      { id: "it-t1", title: "Share implementation timeline",    dueDate: null,           status: "open", originActivity: "Vendor Review", originActivityId: "it-1" },
      { id: "it-t2", title: "Intro call with CS lead",          dueDate: daysFromNow(4), status: "open", originActivity: "Vendor Review", originActivityId: "it-1" },
      { id: "it-t3", title: "On-site training for new team",    dueDate: null,           status: "open", originActivity: "Vendor Review", originActivityId: "it-1" },
      { id: "it-t4", title: "Send phased rollout options doc",  dueDate: daysFromNow(2), status: "open", originActivity: "Vendor Review", originActivityId: "it-1" },
    ],
    recentActivity: [
      { id: "it-1", accountId: "innovative-tech-tucson", date: at(30, 10, 0),  type: "visit", title: "Sandra confirmed we're the frontrunner in their vendor eval — timeline is the sticking point", summary: "Sandra shared that we're the frontrunner in their vendor evaluation. Budget approved, timeline is key concern.", durationMinutes: 50,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "it-2", accountId: "innovative-tech-tucson", date: at(45, 15, 30), type: "call",  title: "Mapped out current workflows and pain points with their existing parts solution", summary: "Initial discovery to understand current workflows and pain points with existing solution.", durationMinutes: 35,  hasTranscript: true,  repName: "Jordan Mills" },
      { id: "it-3", accountId: "innovative-tech-tucson", date: at(60, 9, 0),   type: "visit", title: "First in-person with Sandra and two department leads — very positive reception", summary: "First in-person visit. Met with Sandra and two department leads. Very positive reception.", durationMinutes: 60,  hasTranscript: false, repName: "Jordan Mills" },
    ],
  },
  "mountain-west-fleet": {
    ...mockAccounts[5],
    relatedAccountCount: 14,
    lastVisitSummary:
      "Visited 3 weeks ago. Toured the facility and met the new ops manager. Team is settling in well — discussed Q3 service needs and flagged some potential volume growth.",
    coachingPoints: [
      {
        kind: "growth", title: "Get the Q3 volume estimate", detail: "They flagged growth on the facility tour",
        body: "On the facility tour, the team flagged more service volume coming in Q3. An estimate lets you send the volume discount sheet with real numbers.",
        related: [{ type: "action-item", actionItemId: "pf-flag-t1" }, { type: "action-item", actionItemId: "pf-flag-t3" }, { type: "activity", activityId: "pf-flagstaff-1" }],
      },
      {
        kind: "people", title: "Check in on the new ops manager", detail: "Three weeks into the role",
        body: "The new ops manager is three weeks in. Asking how they're settling in builds the relationship you'll rely on next year.",
        related: [{ type: "action-item", actionItemId: "pf-flag-t2" }, { type: "activity", activityId: "pf-flagstaff-2" }],
      },
      {
        kind: "orders", title: "Clear open support tickets first", detail: "Clean slate before a volume ask",
        body: "Make sure there are no open support tickets before asking for more volume. A clean service record makes the ask easy.",
        related: [{ type: "activity", activityId: "pf-flagstaff-1" }],
      },
    ],
    actionItems: [
      { id: "pf-flag-t1", title: "Send Q3 service estimate",    dueDate: daysFromNow(5), status: "open", originActivity: "On-site Visit", originActivityId: "pf-flagstaff-1" },
      { id: "pf-flag-t2", title: "Follow up with ops manager",  dueDate: daysFromNow(6), status: "open", originActivity: "On-site Visit", originActivityId: "pf-flagstaff-1" },
      { id: "pf-flag-t3", title: "Submit volume discount sheet", dueDate: daysFromNow(9), status: "open", originActivity: "On-site Visit", originActivityId: "pf-flagstaff-1" },
    ],
    recentActivity: [
      { id: "pf-flagstaff-1", accountId: "mountain-west-fleet", date: at(4, 10, 45), type: "visit", title: "Toured the Flagstaff facility and met the new ops manager — Q3 service needs discussed", summary: "Toured the Flagstaff facility and met the new ops manager. Discussed Q3 service needs and potential volume growth.", durationMinutes: 64, hasTranscript: true, repName: "Alex Chen" },
      { id: "pf-flagstaff-2", accountId: "mountain-west-fleet", date: at(25, 14, 0), type: "call",  title: "First call with incoming ops manager ahead of the site visit — aligned on open items", summary: "First call with the incoming ops manager ahead of the on-site visit. Aligned on expectations and open items.", durationMinutes: 20, hasTranscript: false, repName: "Alex Chen" },
    ],
  },
  "riverbend-collision": {
    ...mockAccounts[9],
    relatedAccountCount: 1,
    lastVisitSummary:
      "Last visited over a year ago. Tom was friendly but noncommittal — mentioned they'd been getting by with their current setup. Re-engagement should focus on what's changed in their business.",
    coachingPoints: [
      {
        kind: "people", title: "Reconnect with Tom before pitching", detail: "Last visit was over a year ago",
        body: "It's been more than a year. Tom was friendly but noncommittal last time, so start with the relationship, not the product.",
        related: [{ type: "contact", name: "Tom Hadley", role: "Owner" }, { type: "activity", activityId: "rb-1" }],
      },
      {
        kind: "growth", title: "Ask about the new service bays", detail: "He mentioned expanding them",
        body: "Tom said they'd expanded their service bays. More bays means more parts, and that's the opening for a demo.",
        related: [{ type: "activity", activityId: "rb-2" }, { type: "action-item", actionItemId: "rb-t2" }],
      },
      {
        kind: "promise", title: "Send the re-engagement email", detail: "Set up the demo before you leave",
        body: "You planned a re-engagement email after the last visit and it never went out. Send it today, with a demo date in it.",
        related: [{ type: "action-item", actionItemId: "rb-t1" }, { type: "action-item", actionItemId: "rb-t2" }],
      },
    ],
    actionItems: [
      { id: "rb-t1", title: "Send re-engagement email", dueDate: null,            status: "open", originActivity: "Re-engagement Visit", originActivityId: "rb-1" },
      { id: "rb-t2", title: "Schedule demo call",       dueDate: daysFromNow(11), status: "open", originActivity: "Re-engagement Visit", originActivityId: "rb-1" },
    ],
    recentActivity: [
      { id: "rb-1", accountId: "riverbend-collision", date: at(365, 14, 0), type: "visit", title: "Reconnected with Tom after a long gap — not ready to move but open to staying in touch", summary: "Reconnected with Tom after a long gap. Friendly conversation — not ready to move, but open to staying in touch.", durationMinutes: 25, hasTranscript: false, repName: "Jordan Mills" },
      { id: "rb-2", accountId: "riverbend-collision", date: at(400, 10, 30), type: "call", title: "Tom mentioned they expanded their service bays — flagged as a potential upsell opportunity", summary: "Brief check-in. Tom mentioned they recently expanded their service bays — potential upsell opportunity.", durationMinutes: 12, hasTranscript: false, repName: "Jordan Mills" },
    ],
  },
  "sys-happily-ever-after": {
    id: "sys-happily-ever-after",
    name: "Happily Ever After LLC",
    type: "standalone",
    crmAccountType: "prospect",
    distanceMiles: 3.2,
    lastVisited: daysAgo(18),
    taskCount: 2,
    city: "St. George",
    state: "UT",
    contactName: "Dana Whitfield",
    contactTitle: "Owner",
    crmId: "SF-113",
    relatedAccountCount: 0,
    lastVisitSummary:
      "Stopped in unannounced while in the area. Dana was between events but gave me 20 minutes. They manage a large fleet of catering vans and party vehicles — currently buying supplies through a local distributor with inconsistent pricing. She seemed genuinely interested but wants to see numbers before committing to any conversation.",
    coachingPoints: [
      {
        kind: "promise", title: "Bring Dana the pricing comparison", detail: "She wants numbers before any next step",
        body: "Dana said she'd keep talking once she saw numbers. A side-by-side against her local distributor is the thing that earns the next meeting.",
        related: [{ type: "action-item", actionItemId: "hea-t1" }, { type: "activity", activityId: "hea-1" }, { type: "contact", name: "Dana Whitfield", role: "Owner" }],
      },
      {
        kind: "growth", title: "Count their vans and intervals", detail: "Sizes the fleet tier discount",
        body: "Catering vans and party vehicles run hard on event weekends. The vehicle count and service intervals decide whether the fleet tier discount applies.",
        related: [{ type: "action-item", actionItemId: "hea-t3" }, { type: "action-item", actionItemId: "hea-t2" }],
      },
      {
        kind: "people", title: "Ask if she has a business partner", detail: "She may not be the only decision maker",
        body: "Dana runs the business day to day, but she mentioned “we” when talking about suppliers. Find out who else signs off before you send a proposal.",
        related: [{ type: "contact", name: "Dana Whitfield", role: "Owner" }, { type: "activity", activityId: "hea-2" }],
      },
    ],
    actionItems: [
      { id: "hea-t1", title: "Send fleet pricing comparison",       dueDate: null,            status: "open", originActivity: "Drop-In Visit", originActivityId: "hea-1" },
      { id: "hea-t2", title: "Follow up with Dana on Q3 volume",    dueDate: daysFromNow(9),  status: "open", originActivity: "Drop-In Visit", originActivityId: "hea-1" },
      { id: "hea-t3", title: "Confirm number of vehicles in fleet", dueDate: null,          status: "open", originActivity: "Drop-In Visit", originActivityId: "hea-1" },
    ],
    recentActivity: [
      {
        id: "hea-1", accountId: "sys-happily-ever-after", date: at(18, 14, 30), type: "visit",
        title: "Drop-In Visit",
        summary: "Unannounced drop-in while passing through. Met Dana, the owner. Fleet of catering and event vehicles — real opportunity if pricing holds up. Not a current customer.",
        durationMinutes: 22, hasTranscript: false, repName: "Jordan Mills",
      },
      {
        id: "hea-2", accountId: "sys-happily-ever-after", date: at(22, 10, 0), type: "call",
        title: "Intro Call",
        summary: "Cold outreach. Dana picked up — was friendly but noncommittal. Agreed to an in-person visit when a rep was in the area.",
        durationMinutes: 8, hasTranscript: false, repName: "Jordan Mills",
      },
    ],
  },
  "southwestern-consolidated": {
    ...mockAccounts.find(a => a.id === "southwestern-consolidated")!,
    relatedAccountCount: 6,
    lastVisitSummary:
      "Visited 2 weeks ago. Patricia walked me through their regional fleet footprint — 400+ vehicles across 3 states. They're actively evaluating new parts suppliers after a rough Q1 with their current vendor.",
    coachingPoints: [
      {
        kind: "concern", title: "Confirm the decision timeline", detail: "They want a new vendor this quarter",
        body: "After a rough Q1 with their current vendor, they're evaluating replacements now. Pin down when they'll decide so the proposal lands in time.",
        related: [{ type: "risk", label: "Incumbent may win back the account if we're slow" }, { type: "activity", activityId: "swc-1" }],
      },
      {
        kind: "growth", title: "Bring the managed-inventory pitch", detail: "400+ vehicles across three states",
        body: "With more than 400 vehicles across three states, vendor-managed inventory takes stocking off their plate. It's also the biggest deal on this account.",
        related: [{ type: "action-item", actionItemId: "swc-t2" }, { type: "action-item", actionItemId: "swc-t1" }],
      },
      {
        kind: "people", title: "Ask for an intro to procurement", detail: "Patricia isn't the final signer",
        body: "Patricia owns the fleet, but procurement signs. An intro now saves a week when the proposal goes out.",
        related: [{ type: "contact", name: "Patricia Delgado", role: "VP of Fleet Operations" }, { type: "activity", activityId: "swc-1" }],
      },
    ],
    actionItems: [
      { id: "swc-t1", title: "Send regional coverage map", dueDate: daysFromNow(7),  status: "open", originActivity: "Site Visit", originActivityId: "swc-1" },
      { id: "swc-t2", title: "Draft VMI proposal",         dueDate: daysFromNow(14), status: "open", originActivity: "Site Visit", originActivityId: "swc-1" },
    ],
    recentActivity: [
      {
        id: "swc-1", accountId: "southwestern-consolidated", date: at(14, 10, 30), type: "visit",
        title: "Patricia outlined fleet footprint and flagged Q1 supplier failures as a breaking point",
        summary: "On-site with Patricia Delgado. 400+ vehicles across AZ, NV, and NM. Q1 parts delays caused 3 fleet groundings. They're now actively shopping for a new primary parts supplier.",
        durationMinutes: 65, hasTranscript: true, repName: "Jordan Mills",
        aiSummary: {
          title: "400-vehicle fleet actively switching suppliers after Q1 parts failures — strong opportunity",
          tldr: "Sat down with Patricia and two members of her fleet ops team at their Phoenix HQ. Three fleet groundings in Q1 due to delayed parts have made switching suppliers a board-level priority. Patricia has budget authority and a tight decision window — they want a new vendor locked in before Q3 peak.",
          keyPoints: [
            "**400+ vehicles** across Arizona, Nevada, and New Mexico — one of the largest regional fleets we've engaged.",
            "**3 fleet groundings in Q1** caused by parts delays — Patricia described this as a 'breaking point' with their current vendor.",
            "Board has **approved a vendor switch** and Patricia has budget authority up to $2M annually.",
            "Decision needs to be made **before July 31** to align with Q3 fleet maintenance cycle.",
            "Strong interest in **vendor-managed inventory** — they want to stop holding large safety stock in-house.",
          ],
        },
      },
    ],
  },
};
