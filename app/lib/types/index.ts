/**
 * FLUTTER HANDOFF: Domain Types
 * These interfaces map directly to Flutter Entity classes in the domain layer.
 * Flutter equivalent: lib/entity/
 */

export type AccountType = "corporate" | "branch" | "standalone";

export type CrmAccountType = "sold-to" | "shipped-to" | "distributor" | "prospect";

/**
 * Halosight-native account classification.
 * Set once at creation time — cannot be changed in-app.
 * "prospect"  = a new relationship being developed (not yet a customer)
 * "account"   = an established customer / CRM account
 * undefined   = came from CRM sync (treated as "account" for display)
 */
export type HalosightAccountType = "prospect" | "account";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  halosightType?: HalosightAccountType; // Set at creation — prospect vs established account
  crmAccountType?: CrmAccountType;      // CRM classification shown on card badge
  taskCount?: number;              // open to-dos for this account
  riskCount?: number;              // open AI-flagged risks for this account (hidden when 0/undefined)
  city?: string;
  state?: string;
  distanceMiles: number;
  lastVisited: Date;
  childCount?: number;         // corporate accounts only
  parentId?: string;           // branch accounts only
  contactName?: string;
  contactTitle?: string;
  phone?: string;
  address?: string;
  crmId?: string;
  healthScore?: number;        // 0–100
  annualRevenue?: number;
}

export type ActionItemStatus = "open" | "done" | "canceled";

export interface ActionItem {
  id: string;
  title: string;
  dueDate: Date | null;   // null = TBD
  status: ActionItemStatus;
  note?: string;          // optional completion note
  description?: string;   // why this action item was created
  originActivity?: string; // name of the visit/call this item was generated from
  originActivityId?: string; // links to /relationships/[accountId]/activity/[originActivityId]
  originType?: ActionItemOriginType; // kind of interaction it came from; shown on the drawer's interaction card
}

/** Where an action item came from. Items with no origin type show no icon. */
export type ActionItemOriginType = "meeting" | "spoken-note";

/**
 * One AI coaching point for the next visit. `kind` is its category and picks the icon and color:
 * concern = a problem putting the account at risk (flag, coral) · growth = an expansion opening (briefcase, teal) ·
 * people = a relationship moment worth naming (heart, pink) · orders = an order, delivery or service question (truck, indigo) ·
 * promise = something the rep said they would do (send, neutral).
 */
export type CoachingPointKind = "concern" | "growth" | "people" | "orders" | "promise";

/**
 * A record a coaching point is based on, listed under "Related" in the coaching drawer.
 * Action items and activities point at records on the same account by id; risks and contacts carry their own text.
 */
export type CoachingRelated =
  | { type: "risk"; label: string; meta?: string }
  | { type: "action-item"; actionItemId: string }
  | { type: "contact"; name: string; role?: string }
  | { type: "activity"; activityId: string };

export interface CoachingPoint {
  kind: CoachingPointKind;
  /** Imperative, one line: about 35 characters at most: "Give Dana the sync fix date". */
  title: string;
  /** The reason, one short line, shown on the Overview card: "Renewal is Nov 30 · She asked last visit". */
  detail?: string;
  /** Two to four sentences shown in the coaching drawer: what happened, and why it matters on this visit. */
  body?: string;
  /** The records behind the point, in the drawer's "Related" list. */
  related?: CoachingRelated[];
}

export interface AccountDetail extends Account {
  lastVisitSummary: string;
  /** Three is the target; the card shows at most five. */
  coachingPoints: CoachingPoint[];
  recentActivity: ActivityItem[];
  actionItems: ActionItem[];
  relatedAccountCount: number;
}

export interface ActivityAISummary {
  title: string;        // AI-generated headline for the activity
  tldr: string;         // short paragraph summary
  keyPoints: string[];  // bullet points — wrap **text** in bold
}

export interface ActivityItem {
  id: string;
  accountId: string;
  date: Date;
  type: "visit" | "call" | "email" | "task";
  title: string;
  summary: string;
  durationMinutes?: number;
  hasTranscript: boolean;
  repName: string;
  aiSummary?: ActivityAISummary;
  interactionType?: "inperson" | "phone";
  /** Where the activity came from. Undefined = logged in Halosight. */
  source?: "salesforce";
}

export interface Interaction {
  id: string;
  accountId: string;
  startedAt: Date;
  endedAt?: Date;
  status: "recording" | "processing" | "complete" | "draft";
  durationSeconds?: number;
  transcript?: TranscriptSegment[];
  aiSummary?: AISummary;
}

export interface TranscriptSegment {
  id: string;
  speaker: "rep" | "customer" | "unknown";
  text: string;
  startMs: number;
  endMs: number;
  confidence: number;          // 0–1
}

export interface AISummary {
  summary: string;
  keyPoints: string[];
  commitments: Commitment[];
  risks: Risk[];
  opportunities: Opportunity[];
  followUps: FollowUp[];
  suggestedCrmUpdates: CrmUpdate[];
  confidence: number;          // 0–1
}

export interface Commitment {
  id: string;
  text: string;
  owner: "rep" | "customer";
  dueDate?: Date;
  status: "pending" | "accepted" | "rejected";
}

export interface Risk {
  id: string;
  text: string;
  severity: "low" | "medium" | "high";
  status: "pending" | "accepted" | "rejected";
}

export interface Opportunity {
  id: string;
  text: string;
  estimatedValue?: number;
  status: "pending" | "accepted" | "rejected";
}

// ── Account opportunities and risks (Grow / Protect) ───────────────────────────
// Live, account-level records (Salesforce Opportunity, and a Halosight risk record). Not the same as the
// capture-review `Risk` / `Opportunity` above, which are pending AI extractions from a single visit.

/** A line from a visit or call that backs up an opportunity or risk. Drawn as a dot on the record's timeline. */
export interface RecordEvidence {
  /** ActivityItem.id on the same account. */
  activityId: string;
  quote: string;
  speaker: string;
}

/** Salesforce's default opportunity stages, in order. */
export type OpportunityStage = "prospecting" | "qualification" | "needs-analysis" | "proposal" | "negotiation" | "closed-won";

export interface AccountOpportunity {
  id: string;
  accountId: string;
  title: string;
  description: string;
  /** Whole dollars. */
  amount: number;
  stage: OpportunityStage;
  openedDate: Date;
  closeDate: Date;
  evidence: RecordEvidence[];
  /** ActionItem ids on the same account. */
  actionItemIds: string[];
}

export type RiskSeverity = "high" | "medium" | "low";
export type RiskUrgency = "immediate" | "soon" | "monitor";

export interface AccountRisk {
  id: string;
  accountId: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  urgency: RiskUrgency;
  /** Whole dollars. Unset until the rep adds it ("Add $ at risk"). */
  amountAtRisk?: number;
  identifiedDate: Date;
  evidence: RecordEvidence[];
  actionItemIds: string[];
}

export interface FollowUp {
  id: string;
  text: string;
  dueDate?: Date;
  status: "pending" | "accepted" | "rejected";
}

export interface CrmUpdate {
  id: string;
  fieldName: string;
  currentValue?: string;
  suggestedValue: string;
  confidence: number;
  status: "pending" | "accepted" | "rejected";
}

export type SortOption = "alphabetical" | "distance" | "lastVisited" | "company";

// ─── Account chat ──────────────────────────────────────────────────────────

export type ChatRole = "user" | "assistant";

/** One message in an account chat. `draft` is a quoted block (e.g. an email the assistant wrote) shown under the text. */
export interface ChatTurn {
  id: string;
  role: ChatRole;
  text: string;
  draft?: string;
}

/** A saved chat shown in the history menu. */
export interface ChatThread {
  id: string;
  title: string;
  /** "Today", "Yesterday", "Tuesday" */
  whenLabel: string;
  messageCount: number;
  pinned: boolean;
}

// ─── Engagements (recent activity feed) ────────────────────────────────────

/** One row in the Engagements side drawer: a recent interaction across all accounts. */
export interface RecentActivity {
  id: string;
  /** Account the interaction belongs to. Missing = not linkable in the prototype (the row still renders). */
  accountId?: string;
  accountName: string;
  /** Opens /relationships/[accountId]/activity/[activityId] when both are set, otherwise the account. */
  activityId?: string;
  type: "visit" | "call";
  title: string;
  date: Date;
  /** Not opened yet. Unread rows show a dot and, when there is one, what changed. */
  unread?: boolean;
  /** What changed since you last looked, e.g. "Modified 1 action item". */
  changeNote?: string;
}
