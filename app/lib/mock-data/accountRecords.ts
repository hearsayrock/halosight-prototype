/**
 * Mock adapter: account opportunities (Grow) and risks (Protect).
 * Flutter: OpportunityRepository / RiskRepository. Evidence and action items reference ids in accounts.ts.
 */

import type { AccountOpportunity, AccountRisk } from "@/lib/types";

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const daysFromNow = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

export const mockOpportunities: AccountOpportunity[] = [
  // ── Jack's Tire (Elko) ──
  {
    id: "ja-o1", accountId: "jacks-tire-elko", title: "Switch all tire supply to us", amount: 60000, stage: "negotiation",
    openedDate: daysAgo(12), closeDate: daysFromNow(13),
    description: "Marcus is moving Jack's full tire supply off their current distributor. Budget is approved; the last open point is whether our turnaround guarantee covers weekend deliveries.",
    evidence: [
      { activityId: "ja-1", quote: "I'm done chasing back-ordered tires every Friday. If you can fix that, I'll move.", speaker: "Marcus Webb" },
      { activityId: "ja-4", quote: "The proposal works. I just need the weekend delivery piece in writing.", speaker: "Marcus Webb" },
      { activityId: "ja-6", quote: "Budget's approved. Send the contract and we'll get it signed.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t1", "ja-t3", "ja-t2"],
  },
  {
    id: "ja-o2", accountId: "jacks-tire-elko", title: "Brake and rotor program for service bays", amount: 24000, stage: "proposal",
    openedDate: daysAgo(9), closeDate: daysFromNow(85),
    description: "Their two service bays buy brakes and rotors ad hoc. A stocking program would cut their emergency runs, and Marcus asked for a quote once tires are settled.",
    evidence: [
      { activityId: "ja-3", quote: "We run to the parts store for rotors twice a week. That's a tech off the floor every time.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t4"],
  },
  {
    id: "ja-o3", accountId: "jacks-tire-elko", title: "On-site training for the new techs", amount: 12000, stage: "qualification",
    openedDate: daysAgo(4), closeDate: daysFromNow(2),
    description: "Jack's is hiring three techs this quarter. Paid on-site training on mounting and TPMS service came up during the proposal walkthrough.",
    evidence: [
      { activityId: "ja-4", quote: "If you can train the new guys on TPMS, that saves me a week of babysitting.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t2"],
  },

  // ── Walmart (Cedar City) ──
  {
    id: "wc-o1", accountId: "walmart-cedar-city", title: "Auto Care Center parts supply", amount: 85000, stage: "proposal",
    openedDate: daysAgo(47), closeDate: daysFromNow(21),
    description: "Late deliveries from their current supplier are slowing the Auto Care floor. Procurement is reviewing our service tiers and wants the delivery SLA in writing.",
    evidence: [
      { activityId: "wc-8", quote: "We've had three late trucks this month. My floor stops when parts don't show.", speaker: "Lena Ortiz" },
      { activityId: "wc-4", quote: "Procurement likes the tiers. They'll want the SLA spelled out.", speaker: "Lena Ortiz" },
      { activityId: "wc-1", quote: "If you can hit two-hour delivery, we switch before Q3.", speaker: "Lena Ortiz" },
    ],
    actionItemIds: ["wc-t3", "wc-t1", "wc-t2"],
  },
  {
    id: "wc-o2", accountId: "walmart-cedar-city", title: "Q3 battery and wiper display", amount: 18000, stage: "needs-analysis",
    openedDate: daysAgo(10), closeDate: daysFromNow(60),
    description: "The store manager asked about a seasonal end-cap program for batteries and wipers ahead of the fall rush.",
    evidence: [
      { activityId: "wc-3", quote: "Fall is when batteries walk out the door. Show me what an end cap would look like.", speaker: "Lena Ortiz" },
    ],
    actionItemIds: ["wc-t4"],
  },

  // ── Walmart (Corporate) ──
  {
    id: "wm-o1", accountId: "walmart-corp", title: "Expanded brake pad orders for Q3", amount: 140000, stage: "needs-analysis",
    openedDate: daysAgo(45), closeDate: daysFromNow(40),
    description: "Dave flagged supply gaps on brake pads across the region and wants a quote for expanded Q3 volume, with a premium service tier on top.",
    evidence: [
      { activityId: "wm-4", quote: "The premium tier is interesting. I need to see it priced against volume.", speaker: "Dave Kessler" },
      { activityId: "wm-1", quote: "We're short on pads at half our stores. Q3 could be a lot bigger if you can cover it.", speaker: "Dave Kessler" },
    ],
    actionItemIds: ["wm-t2", "wm-t3"],
  },

  // ── ProFleet (Corporate) ──
  {
    id: "pf-o1", accountId: "profleet-corp", title: "Q3 fleet expansion parts program", amount: 120000, stage: "proposal",
    openedDate: daysAgo(20), closeDate: daysFromNow(16),
    description: "Ops leadership confirmed budget for 40 new service vans. They want a formal proposal with volume pricing before the end of the month.",
    evidence: [
      { activityId: "pf-2", quote: "Get us a structure that scales as the vans come online.", speaker: "Greg Halvorsen" },
      { activityId: "pf-1", quote: "The budget's there. Put the proposal in front of me by the 30th.", speaker: "Greg Halvorsen" },
    ],
    actionItemIds: ["pf-t1", "pf-t2"],
  },
  {
    id: "pf-o2", accountId: "profleet-corp", title: "Recover the two underperforming branches", amount: 30000, stage: "qualification",
    openedDate: daysAgo(34), closeDate: daysFromNow(70),
    description: "Two branches buy less than half of what similar branches do. Leadership is open to a branch-level review if we bring the numbers.",
    evidence: [
      { activityId: "pf-3", quote: "Glendale 1 and Mesa are underbuying. Show me why and I'll push them.", speaker: "Greg Halvorsen" },
    ],
    actionItemIds: ["pf-t3"],
  },

  // ── Glendale Truck & Trailer ──
  {
    id: "pg-o1", accountId: "glendale-truck-trailer", title: "Expanded contract for the trailer fleet", amount: 72000, stage: "proposal",
    openedDate: daysAgo(28), closeDate: daysFromNow(10),
    description: "Q3 budget is confirmed for the trailer fleet. They want the expanded contract to include brake and lighting parts.",
    evidence: [
      { activityId: "pg-3", quote: "We're happy with service. If the trailers come on, we'd want the same terms.", speaker: "Kim Tran" },
      { activityId: "pg-1", quote: "Budget's confirmed. Send the expanded contract and add lighting.", speaker: "Kim Tran" },
    ],
    actionItemIds: ["pg-t1"],
  },

  // ── Desert Star Auto ──
  {
    id: "ds-o1", accountId: "desert-star-auto", title: "Q4 parts supply trial", amount: 15000, stage: "prospecting",
    openedDate: daysAgo(90), closeDate: daysFromNow(30),
    description: "Ray is still evaluating options. A small Q4 trial on filters and fluids is the easiest way in.",
    evidence: [
      { activityId: "ds-1", quote: "I'm not switching everything. Maybe a trial on the fast movers.", speaker: "Ray Navarro" },
    ],
    actionItemIds: ["ds-t2", "ds-t1"],
  },

  // ── Innovative Tech (Tucson) ──
  {
    id: "it-o1", accountId: "innovative-tech-tucson", title: "Phased rollout across three departments", amount: 95000, stage: "proposal",
    openedDate: daysAgo(60), closeDate: daysFromNow(25),
    description: "Sandra confirmed we're the frontrunner. She wants a phased rollout so the service department goes first and the other two follow in Q1.",
    evidence: [
      { activityId: "it-3", quote: "Service is where it hurts most. Start there.", speaker: "Sandra Perez" },
      { activityId: "it-1", quote: "You're our frontrunner. Show me how this rolls out without stalling the floor.", speaker: "Sandra Perez" },
    ],
    actionItemIds: ["it-t4", "it-t1", "it-t2", "it-t3"],
  },

  // ── Mountain West Fleet ──
  {
    id: "mw-o1", accountId: "mountain-west-fleet", title: "Flagstaff facility parts supply", amount: 40000, stage: "qualification",
    openedDate: daysAgo(25), closeDate: daysFromNow(50),
    description: "The new ops manager in Flagstaff is reviewing every vendor. The facility tour went well and he asked for our delivery radius.",
    evidence: [
      { activityId: "pf-flagstaff-2", quote: "I'm looking at every vendor fresh. Nobody's grandfathered in.", speaker: "Luis Romero" },
      { activityId: "pf-flagstaff-1", quote: "If you can get here in under three hours, you're in the running.", speaker: "Luis Romero" },
    ],
    actionItemIds: [],
  },

  // ── Riverbend Collision ──
  {
    id: "rb-o1", accountId: "riverbend-collision", title: "Supplies for the new service bays", amount: 20000, stage: "prospecting",
    openedDate: daysAgo(400), closeDate: daysFromNow(45),
    description: "Tom added service bays last year. He's not ready to move yet, but the new bays are buying from three different suppliers.",
    evidence: [
      { activityId: "rb-2", quote: "We just added four bays. It's been a mess keeping them stocked.", speaker: "Tom Hadley" },
      { activityId: "rb-1", quote: "Not ready to switch, but call me after the holidays.", speaker: "Tom Hadley" },
    ],
    actionItemIds: ["rb-t2", "rb-t1"],
  },

  // ── Happily Ever After ──
  {
    id: "hea-o1", accountId: "sys-happily-ever-after", title: "Fleet supplies for catering vans", amount: 36000, stage: "needs-analysis",
    openedDate: daysAgo(22), closeDate: daysFromNow(35),
    description: "Dana runs a fleet of catering vans and party vehicles, buying through a local distributor with inconsistent pricing. She wants a side-by-side before committing.",
    evidence: [
      { activityId: "hea-2", quote: "Come by when you're in the area. I'll give you twenty minutes.", speaker: "Dana Whitfield" },
      { activityId: "hea-1", quote: "Show me the numbers next to what I pay now and we can talk.", speaker: "Dana Whitfield" },
    ],
    actionItemIds: ["hea-t1", "hea-t3", "hea-t2"],
  },

  // ── Southwestern Consolidated ──
  {
    id: "swc-o1", accountId: "southwestern-consolidated", title: "Vendor-managed inventory pilot", amount: 110000, stage: "needs-analysis",
    openedDate: daysAgo(14), closeDate: daysFromNow(55),
    description: "Patricia wants to stop managing reorders across six locations. A VMI pilot at two sites would prove it out.",
    evidence: [
      { activityId: "swc-1", quote: "If you managed the reorders, I'd get a full day back every week.", speaker: "Patricia Delgado" },
    ],
    actionItemIds: ["swc-t2", "swc-t1"],
  },
];

export const mockRisks: AccountRisk[] = [
  // ── Jack's Tire (Elko) ──
  {
    id: "ja-r1", accountId: "jacks-tire-elko", title: "Weekend delivery not covered in writing", severity: "high", urgency: "immediate",
    identifiedDate: daysAgo(9),
    description: "Marcus won't sign until weekend delivery is in the contract. Our standard SLA only covers weekdays, and the current distributor is offering to match on price.",
    evidence: [
      { activityId: "ja-1", quote: "Friday back-orders are the whole reason we're talking.", speaker: "Marcus Webb" },
      { activityId: "ja-4", quote: "No weekend coverage, no deal. I'll stay where I am.", speaker: "Marcus Webb" },
      { activityId: "ja-6", quote: "Legal will want the weekend language before I sign.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t1"],
  },
  {
    id: "ja-r2", accountId: "jacks-tire-elko", title: "Incumbent offering to match price", severity: "medium", urgency: "soon",
    identifiedDate: daysAgo(4),
    description: "Their current distributor heard Jack's is shopping and offered to match our pricing. Turnaround time is still our edge.",
    evidence: [
      { activityId: "ja-3", quote: "They called me yesterday offering to match. Price alone won't do it.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t3"],
  },
  {
    id: "ja-r3", accountId: "jacks-tire-elko", title: "New techs may slow the rollout", severity: "low", urgency: "monitor",
    identifiedDate: daysAgo(2),
    description: "Three new techs start the same month as the switch. Training could slip if onboarding isn't scheduled early.",
    evidence: [
      { activityId: "ja-5", quote: "Half my floor will be brand new in March.", speaker: "Marcus Webb" },
    ],
    actionItemIds: ["ja-t2"],
  },

  // ── Walmart (Cedar City) ──
  {
    id: "wc-r1", accountId: "walmart-cedar-city", title: "Procurement may push the decision past Q3", severity: "high", urgency: "soon", amountAtRisk: 85000,
    identifiedDate: daysAgo(25),
    description: "A few contract line items were flagged for review, and procurement hasn't committed to a date. If it slips past Q3, the store renews with the incumbent by default.",
    evidence: [
      { activityId: "wc-6", quote: "Legal flagged the liability clause. That could take a while.", speaker: "Lena Ortiz" },
      { activityId: "wc-2", quote: "Procurement moves at its own pace. I can't promise Q3.", speaker: "Lena Ortiz" },
    ],
    actionItemIds: ["wc-t2", "wc-t5"],
  },

  // ── Walmart (Corporate) ──
  {
    id: "wm-r1", accountId: "walmart-corp", title: "Q2 pricing update is overdue", severity: "medium", urgency: "immediate",
    identifiedDate: daysAgo(3),
    description: "Dave asked for the Q2 pricing update at the quarterly review. It's past due, and the expanded order quote depends on it.",
    evidence: [
      { activityId: "wm-1", quote: "I can't take the Q3 number upstairs without your Q2 pricing.", speaker: "Dave Kessler" },
    ],
    actionItemIds: ["wm-t1"],
  },

  // ── ProFleet (Corporate) ──
  {
    id: "pf-r1", accountId: "profleet-corp", title: "Glendale 1 delivery complaints", severity: "medium", urgency: "monitor",
    identifiedDate: daysAgo(50),
    description: "Glendale 1 had a parts delivery complaint earlier in the year. It was fixed same day, but leadership brought it up again at the strategy review.",
    evidence: [
      { activityId: "pf-4", quote: "Glendale 1 waited all morning on that order. It got noticed.", speaker: "Greg Halvorsen" },
      { activityId: "pf-3", quote: "Nobody's forgotten the Glendale delivery thing.", speaker: "Greg Halvorsen" },
    ],
    actionItemIds: ["pf-t3"],
  },

  // ── Glendale Truck & Trailer ──
  {
    id: "pg-r1", accountId: "glendale-truck-trailer", title: "Unpaid invoice could hold up the contract", severity: "high", urgency: "immediate", amountAtRisk: 72000,
    identifiedDate: daysAgo(14),
    description: "An outstanding invoice is past due. Finance won't approve the expanded contract until it clears.",
    evidence: [
      { activityId: "pg-2", quote: "Accounting says it's paid this week. I'll believe it when I see it.", speaker: "Kim Tran" },
    ],
    actionItemIds: ["pg-t2"],
  },

  // ── Desert Star Auto ──
  {
    id: "ds-r1", accountId: "desert-star-auto", title: "No contact in two months", severity: "medium", urgency: "soon",
    identifiedDate: daysAgo(75),
    description: "Ray said he's still evaluating, and nobody has reached him since. The Q4 review date was never confirmed.",
    evidence: [
      { activityId: "ds-2", quote: "Still looking. I'll call you when we decide.", speaker: "Ray Navarro" },
    ],
    actionItemIds: ["ds-t3"],
  },

  // ── Innovative Tech (Tucson) ──
  {
    id: "it-r1", accountId: "innovative-tech-tucson", title: "Rollout timeline not shared yet", severity: "low", urgency: "soon",
    identifiedDate: daysAgo(30),
    description: "Sandra asked for an implementation timeline at the vendor review. Without it, the second vendor gets another look.",
    evidence: [
      { activityId: "it-1", quote: "Send me a timeline I can show my director.", speaker: "Sandra Perez" },
    ],
    actionItemIds: ["it-t1"],
  },

  // ── Mountain West Fleet ──
  {
    id: "mw-r1", accountId: "mountain-west-fleet", title: "New ops manager reviewing every vendor", severity: "high", urgency: "soon",
    identifiedDate: daysAgo(25),
    description: "The incoming ops manager is re-bidding all suppliers. Our relationship was with his predecessor.",
    evidence: [
      { activityId: "pf-flagstaff-2", quote: "I don't know your team yet. That's not a knock, just where we are.", speaker: "Luis Romero" },
    ],
    actionItemIds: [],
  },

  // ── Happily Ever After ──
  {
    id: "hea-r1", accountId: "sys-happily-ever-after", title: "Another decision maker may be involved", severity: "low", urgency: "monitor",
    identifiedDate: daysAgo(18),
    description: "Dana said “we” when talking about suppliers. If a partner signs off, the pricing comparison needs to reach them too.",
    evidence: [
      { activityId: "hea-1", quote: "We'd have to talk it over before switching anything.", speaker: "Dana Whitfield" },
    ],
    actionItemIds: ["hea-t1"],
  },

  // ── Southwestern Consolidated ──
  {
    id: "swc-r1", accountId: "southwestern-consolidated", title: "Six locations, one buyer", severity: "medium", urgency: "monitor",
    identifiedDate: daysAgo(14),
    description: "Patricia approves purchasing for all six sites alone. If she's out, nothing moves.",
    evidence: [
      { activityId: "swc-1", quote: "Everything comes across my desk. That's the problem.", speaker: "Patricia Delgado" },
    ],
    actionItemIds: ["swc-t1"],
  },
];

export function getAccountOpportunities(accountId: string) {
  return mockOpportunities.filter((o) => o.accountId === accountId);
}

export function getAccountRisks(accountId: string) {
  return mockRisks.filter((r) => r.accountId === accountId);
}
