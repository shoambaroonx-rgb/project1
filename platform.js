/* Shared marketplace / earnings / team data */
const DA_PLATFORM = {
  NOTIF_KEY: "da_notifications",
  TEAM_KEY: "da_team",
  ACTIVITY_KEY: "da_activity",

  moneyUSD(n){
    return "$" + Number(n).toLocaleString("en-US",{maximumFractionDigits:0});
  },
  moneyGBP(n){
    return "£" + Number(n).toLocaleString("en-GB",{maximumFractionDigits:0});
  },
  money(amount, currency){
    if(currency === "GBP") return this.moneyGBP(amount);
    return this.moneyUSD(amount);
  },
  formatDate(iso){
    return new Date(iso).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
  },

  /* Monthly access — £200 required before any bid */
  PLAN: {
    name: "Partner Project Access",
    price: 200,
    currency: "GBP",
    period: "month",
    credits: 5,
    note: "Pay £200 every month before you can bid on any project offer"
  },

  /* Realistic partner B2B company contracts — Negotiable, capped at max $20,000 / £20,000 */
  projects(){
    return [
      /* Enterprise Company Contracts (up to max 20,000 · Negotiable) */
      { id:"atlasbank", title:"Atlas NeoBank Onboarding & KYC Module", client:"Atlas Digital Bank", tier:"Enterprise", price:19500, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"10–12 weeks", desc:"KYC onboarding flow, ledger APIs, card hooks and fraud rules for neo-bank pilot.", tags:["Go","PostgreSQL","Kafka"], seats:1, badge:"Negotiable", match:96, offerEnds:"24 hours", deposit:1950 },
      { id:"greengrid", title:"GreenGrid Partner Billing Portal", client:"GreenGrid Energy", tier:"Enterprise", price:16800, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"10 weeks", desc:"B2B partner portal, meter data views, invoice estimates for UK SME suppliers.", tags:["Angular","PostgreSQL","APIs"], seats:1, badge:"Negotiable", match:94, offerEnds:"3 days", deposit:1680 },
      { id:"orbitlog", title:"Orbit Freight Ops Dashboard", client:"Orbit Freight", tier:"Enterprise", price:18500, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"10 weeks", desc:"Shipment tracking, carrier webhooks, SLA alerts for regional freight desk.", tags:["React","Python","Maps"], seats:1, badge:"Negotiable", match:91, offerEnds:"4 days", deposit:1850 },
      { id:"novaerp", title:"NovaERP Plant Module Pack", client:"NovaSteel UK", tier:"Enterprise", price:15500, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"9 weeks", desc:"Inventory, work orders and procurement modules for a single plant rollout.", tags:["Java","Spring","MySQL"], seats:1, badge:"Negotiable", match:93, offerEnds:"72 hours", deposit:1550 },
      { id:"vaultpay", title:"VaultPay Reconciliation Console", client:"VaultPay", tier:"Enterprise", price:19800, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"10 weeks", desc:"PSP reconciliation, dispute queue and merchant settlement reports.", tags:["TypeScript","Stripe","Webhooks"], seats:2, badge:"Negotiable", match:90, offerEnds:"5 days", deposit:1980 },
      { id:"dockside", title:"Dockside Yard Gate Pass System", client:"Dockside Terminals", tier:"Enterprise", price:16200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"9 weeks", desc:"Gate passes, truck check-in and yard slot booking for terminal ops.", tags:["React","QR","PostgreSQL"], seats:1, badge:"Negotiable", match:94, offerEnds:"48 hours", deposit:1620 },
      { id:"tradeboard", title:"TradeBoard B2B RFQ Board", client:"TradeBoard ME", tier:"Enterprise", price:17900, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"9 weeks", desc:"RFQ posting, quote compare and supplier shortlist for B2B importers.", tags:["Next.js","PostgreSQL"], seats:1, badge:"Negotiable", match:92, offerEnds:"3 days", deposit:1790 },

      /* Scale Company Contracts */
      { id:"cityride", title:"CityRide Dispatch & Driver App", client:"CityRide Mobility", tier:"Scale", price:14500, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Driver app, basic dispatch board and surge toggles for 2 cities.", tags:["React Native","Node.js","Redis"], seats:1, badge:"Negotiable", match:89, offerEnds:"36 hours", deposit:1450 },
      { id:"lumenai", title:"LumenAI Contract Review Assistant", client:"Lumen Legal", tier:"Scale", price:14800, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"PDF OCR, clause highlighting and lawyer review workflow for mid-size firm.", tags:["Python","OpenAI","FastAPI"], seats:2, badge:"Negotiable", match:93, offerEnds:"2 days", deposit:1480 },
      { id:"pulsehr", title:"PulseHR Leave & Payroll Export", client:"Pulse Group", tier:"Scale", price:15200, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Leave requests, approvals and payroll CSV exports for 500-staff company.", tags:["React","NestJS","MySQL"], seats:2, badge:"Negotiable", match:87, offerEnds:"6 days", deposit:1520 },
      { id:"retailos", title:"RetailOS Multi-Store POS Sync", client:"Harbour Retail", tier:"Scale", price:13200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Cloud POS sync, stock levels and end-of-day reports for 12 stores.", tags:["Flutter","Firebase","POS"], seats:2, badge:"Negotiable", match:88, offerEnds:"4 days", deposit:1320 },
      { id:"fleetly", title:"Fleetly Vehicle Tracking Portal", client:"Fleetly Logistics", tier:"Scale", price:13800, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"7 weeks", desc:"Live vehicle map, route history and driver check-ins for SME fleet.", tags:["React","Maps API","Socket.io"], seats:2, badge:"Negotiable", match:86, offerEnds:"5 days", deposit:1380 },
      { id:"learnkit", title:"LearnKit Corporate LMS Slice", client:"LearnKit Corp", tier:"Scale", price:14400, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Courses, quizzes and completion certificates for internal training.", tags:["React","Node.js","S3"], seats:2, badge:"Negotiable", match:85, offerEnds:"6 days", deposit:1440 },
      { id:"insurehub", title:"InsureHub Claims Intake Portal", client:"InsureHub Europe", tier:"Scale", price:13900, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Claims intake, document upload and status tracker for brokers.", tags:["React","NestJS","S3"], seats:2, badge:"Negotiable", match:89, offerEnds:"2 days", deposit:1390 },
      { id:"adscope", title:"AdScope Campaign Analytics", client:"AdScope Media", tier:"Scale", price:16400, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Ad spend dashboards, UTM reports and client-facing PDF exports.", tags:["Next.js","BigQuery","Charts"], seats:2, badge:"Negotiable", match:90, offerEnds:"3 days", deposit:1640 },
      { id:"rentify", title:"Rentify Short-Stay Channel Manager", client:"Rentify Stays", tier:"Scale", price:14900, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Airbnb/Booking sync, calendar blocking and cleaning schedules.", tags:["Node.js","APIs","React"], seats:1, badge:"Negotiable", match:91, offerEnds:"4 days", deposit:1490 },
      { id:"cliniclab", title:"ClinicLab Results Portal", client:"ClinicLab Diagnostics", tier:"Scale", price:15600, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Patient lab results portal with secure download links for clinics.", tags:["React","Auth","PDF"], seats:2, badge:"Negotiable", match:88, offerEnds:"5 days", deposit:1560 },

      /* Growth Company Contracts */
      { id:"medsync", title:"MedSync Clinic Patient Portal", client:"Northbridge Clinics", tier:"Growth", price:11500, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"7 weeks", desc:"Appointments, records view and doctor schedules for a clinic group.", tags:["React","Node.js","MongoDB"], seats:2, badge:"Negotiable", match:92, offerEnds:"48 hours", deposit:1150 },
      { id:"shopverse", title:"ShopVerse Seller Dashboard MVP", client:"RetailForge Ltd", tier:"Growth", price:12400, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"7 weeks", desc:"Seller onboarding, catalogue and order status for marketplace pilot.", tags:["Next.js","Stripe","Supabase"], seats:3, badge:"Negotiable", match:88, offerEnds:"5 days", deposit:1240 },
      { id:"propmanage", title:"PropManage Tenant Portal", client:"Harbour Estates", tier:"Growth", price:10800, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Listings, rent reminders and maintenance tickets for agency ops.", tags:["Vue","Laravel","MySQL"], seats:2, badge:"Negotiable", match:90, offerEnds:"3 days", deposit:1080 },
      { id:"edupulse", title:"EduPulse School Parent App", client:"BrightPath Schools", tier:"Growth", price:10200, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Attendance alerts, homework notes and parent messaging.", tags:["Flutter","Firebase"], seats:3, badge:"Negotiable", match:85, offerEnds:"7 days", deposit:1020 },
      { id:"hireflow", title:"HireFlow ATS Lite", client:"StaffRight Partners", tier:"Growth", price:9600, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Job posts, candidate pipeline and interview notes for staffing desk.", tags:["Vue","Node.js","PostgreSQL"], seats:3, badge:"Negotiable", match:84, offerEnds:"6 days", deposit:960 },
      { id:"carelink", title:"CareLink Appointment Reminders", client:"CareLink Dental", tier:"Growth", price:8900, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"Patient reminders, no-show tracking and WhatsApp/SMS templates.", tags:["Node.js","Twilio","React"], seats:3, badge:"Negotiable", match:86, offerEnds:"3 days", deposit:890 },
      { id:"stockly", title:"Stockly Warehouse Mini-WMS", client:"Stockly Goods", tier:"Growth", price:11200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"SKU receiving, pick lists and low-stock alerts for one warehouse.", tags:["Vue","PostgreSQL"], seats:2, badge:"Negotiable", match:87, offerEnds:"4 days", deposit:1120 },
      { id:"evently", title:"Evently Ticketing Portal", client:"Evently UK", tier:"Growth", price:11800, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"7 weeks", desc:"Event pages, ticket checkout and check-in scanner for promoters.", tags:["Next.js","Stripe","QR"], seats:2, badge:"Negotiable", match:88, offerEnds:"5 days", deposit:1180 },
      { id:"buildpro", title:"BuildPro Site Diary App", client:"BuildPro Contractors", tier:"Growth", price:10400, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Daily site diary, photo logs and weather notes for construction PMs.", tags:["Flutter","Firebase"], seats:3, badge:"Negotiable", match:83, offerEnds:"1 week", deposit:1040 },
      { id:"foodloop", title:"FoodLoop Dark-Kitchen Orders", client:"FoodLoop Kitchen", tier:"Growth", price:11900, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Multi-brand kitchen order board and rider handoff statuses.", tags:["React","WebSockets"], seats:3, badge:"Negotiable", match:84, offerEnds:"5 days", deposit:1190 },
      { id:"payrollx", title:"PayrollX UK CIS Toolkit", client:"PayrollX Accountants", tier:"Growth", price:8800, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"CIS subcontractor statements and export packs for accountants.", tags:["React","Excel","PDF"], seats:3, badge:"Negotiable", match:82, offerEnds:"8 days", deposit:880 },
      { id:"supportly", title:"Supportly Helpdesk Bot", client:"Supportly SaaS", tier:"Growth", price:9500, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"FAQ bot, ticket create/update and agent handoff for SaaS support.", tags:["Python","OpenAI","Zendesk"], seats:3, badge:"Negotiable", match:86, offerEnds:"2 days", deposit:950 },

      /* Starter Company Contracts */
      { id:"booksy", title:"Booksy Salon Booking System", client:"Booksy Studios", tier:"Starter", price:5800, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"Online bookings, staff calendar and SMS reminders for salon chain.", tags:["React","Twilio","Stripe"], seats:4, badge:"Negotiable", match:82, offerEnds:"8 days", deposit:580 },
      { id:"payly", title:"Payly Invoice & Reminders", client:"Payly Soft", tier:"Starter", price:5200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"4 weeks", desc:"Invoices, payment links and overdue reminders for freelancers/SMEs.", tags:["Next.js","Stripe","Email"], seats:4, badge:"Negotiable", match:80, offerEnds:"1 week", deposit:520 },
      { id:"taskora", title:"Taskora Internal Work Board", client:"Taskora Labs", tier:"Starter", price:4800, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"4 weeks", desc:"Kanban board, assignments and simple time logging for 40-person team.", tags:["React","Firebase"], seats:4, badge:"Negotiable", match:81, offerEnds:"10 days", deposit:480 },
      { id:"menuqr", title:"MenuQR Digital Restaurant Menus", client:"MenuQR Co", tier:"Starter", price:4200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"4 weeks", desc:"QR menus, item updates and table ordering for 6 restaurants.", tags:["Next.js","CMS"], seats:5, badge:"Negotiable", match:79, offerEnds:"9 days", deposit:420 },
      { id:"campusgo", title:"CampusGo Student Services App", client:"CampusGo Uni", tier:"Starter", price:6400, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"Campus map, society events and push notices for one university.", tags:["Flutter","Firebase"], seats:4, badge:"Negotiable", match:80, offerEnds:"9 days", deposit:640 },
      { id:"clearbooks", title:"ClearBooks Expense Capture", client:"ClearBooks Ops", tier:"Starter", price:4900, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"4 weeks", desc:"Receipt photo capture, categories and CSV export for finance ops.", tags:["React Native","OCR"], seats:4, badge:"Negotiable", match:78, offerEnds:"10 days", deposit:490 },

      /* +10 New Negotiable Company Contracts */
      { id:"nexafleet", title:"NexaFleet Fuel & Maintenance Tracker", client:"Nexa Logistics Ltd", tier:"Scale", price:17200, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Fleet fuel cards, preventive service alerts, and driver expense approvals for 80 commercial vans.", tags:["React","Node.js","PostgreSQL"], seats:2, badge:"Negotiable", match:91, offerEnds:"4 days", deposit:1720 },
      { id:"finbridge", title:"FinBridge B2B Vendor Payout Desk", client:"FinBridge UK", tier:"Enterprise", price:19200, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"9 weeks", desc:"Supplier onboarding, multi-approval invoice batches, and bank CSV export for finance controllers.", tags:["TypeScript","Next.js","PostgreSQL"], seats:1, badge:"Negotiable", match:95, offerEnds:"3 days", deposit:1920 },
      { id:"solarpulse", title:"SolarPulse Commercial Install CRM", client:"SolarPulse Energy", tier:"Growth", price:12900, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Site survey checklists, quote PDF generator, and installer dispatch calendar for commercial solar jobs.", tags:["React","Node.js","PDF"], seats:2, badge:"Negotiable", match:88, offerEnds:"5 days", deposit:1290 },
      { id:"veritaslaw", title:"Veritas Client Matter Portal", client:"Veritas Legal LLP", tier:"Scale", price:15800, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Encrypted client document room, case status updates, and retainer billing tracker for corporate law firm.", tags:["Next.js","Auth","S3"], seats:2, badge:"Negotiable", match:90, offerEnds:"6 days", deposit:1580 },
      { id:"meridianmed", title:"Meridian Telehealth Booking Suite", client:"Meridian Health Group", tier:"Enterprise", price:18900, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"9 weeks", desc:"Video consultation booking, clinician shift calendar, and automated post-visit summaries.", tags:["React","WebRTC","PostgreSQL"], seats:1, badge:"Negotiable", match:93, offerEnds:"2 days", deposit:1890 },
      { id:"craftsupply", title:"CraftSupply Wholesale Order Portal", client:"CraftSupply Distribution", tier:"Growth", price:11400, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"6 weeks", desc:"Tiered B2B wholesale pricing, reorder lists, and net-30 invoice tracking for trade buyers.", tags:["Next.js","Stripe","PostgreSQL"], seats:3, badge:"Negotiable", match:87, offerEnds:"7 days", deposit:1140 },
      { id:"harbourhr", title:"HarbourHR Contractor Onboarding Hub", client:"Harbour Talent UK", tier:"Growth", price:9200, currency:"GBP", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"Right-to-work document checks, e-signed NDAs, and timesheet sign-off for agency contractors.", tags:["Vue","Node.js","PostgreSQL"], seats:3, badge:"Negotiable", match:86, offerEnds:"5 days", deposit:920 },
      { id:"skylineprop", title:"Skyline Commercial Lease Tracker", client:"Skyline Properties ME", tier:"Scale", price:16500, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"8 weeks", desc:"Multi-building lease renewals, rent schedule alerts, and tenant maintenance SLA reporting.", tags:["React","NestJS","PostgreSQL"], seats:2, badge:"Negotiable", match:89, offerEnds:"4 days", deposit:1650 },
      { id:"freshroute", title:"FreshRoute Cold-Chain Delivery App", client:"FreshRoute Foods", tier:"Scale", price:14600, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"7 weeks", desc:"Driver proof-of-delivery signatures, temperature log photos, and warehouse dispatch sync.", tags:["React Native","Node.js","Maps"], seats:2, badge:"Negotiable", match:88, offerEnds:"6 days", deposit:1460 },
      { id:"vantageqa", title:"VantageQA Factory Audit Mobile App", client:"Vantage Manufacturing", tier:"Starter", price:7600, currency:"USD", negotiable:true, contractType:"Company Contract", duration:"5 weeks", desc:"Offline-ready quality inspection forms, defect photo tagging, and shift supervisor PDF reports.", tags:["Flutter","SQLite","APIs"], seats:3, badge:"Negotiable", match:84, offerEnds:"8 days", deposit:760 }
    ];
  },

  /* Special dashboard spotlight offers */
  featuredOffers(){
    return this.projects()
      .filter(p => ["Featured","Exclusive","Hot"].includes(p.badge) || p.tier === "Enterprise")
      .sort((a,b)=> b.price - a.price)
      .slice(0, 6);
  },

  /* Earnings ledger (partner income sources) */
  earningsLedger(){
    return [
      { id:"ER-TF-0929", source:"TireFaster", type:"Commission", amount:9200, currency:"USD", status:"Available", at:"2026-09-29T16:30:00.000Z", note:"Partner commission payout · Ref TF-PAY-20260929" },
      { id:"ER-TF-0718", source:"TireFaster", type:"Commission", amount:300, currency:"USD", status:"Paid out", at:"2026-07-18T11:05:00.000Z", note:"July cycle · withdrawn to Visa ·••• 4242" },
      { id:"ER-TF-0612", source:"TireFaster", type:"Commission", amount:2700, currency:"USD", status:"Paid out", at:"2026-06-12T14:22:00.000Z", note:"June cycle · withdrawn to HSBC ·••• 9012" },
      { id:"ER-CL-0520", source:"ClinicCare", type:"Project delivery", amount:4200, currency:"USD", status:"Settled", at:"2026-05-20T10:00:00.000Z", note:"Patient portal final milestone" },
      { id:"ER-RP-0412", source:"RetailPOS", type:"Project delivery", amount:3100, currency:"USD", status:"Settled", at:"2026-04-12T09:30:00.000Z", note:"Inventory suite delivery" },
      { id:"ER-LN-0315", source:"LearnNest", type:"Project delivery", amount:2800, currency:"USD", status:"Settled", at:"2026-03-15T15:10:00.000Z", note:"LMS go-live bonus" }
    ];
  },

  defaultTeam(){
    return [
      { id:"U-01", name:"Hammad Saleem", email:"hammad@devarion.solution", role:"Owner", access:"Full", status:"Active", lastActive:"2026-10-05T09:12:00.000Z" },
      { id:"U-02", name:"Sara Khan", email:"sara.khan@devarion.solution", role:"Delivery lead", access:"Projects + Earnings", status:"Active", lastActive:"2026-10-04T18:40:00.000Z" },
      { id:"U-03", name:"Omar Farooq", email:"omar@devarion.solution", role:"Engineer", access:"Projects", status:"Active", lastActive:"2026-10-03T14:05:00.000Z" },
      { id:"U-04", name:"Emily Chen", email:"emily.chen@devarion.solution", role:"Finance", access:"Billing + Payouts", status:"Active", lastActive:"2026-10-02T11:22:00.000Z" },
      { id:"U-05", name:"Guest Auditor", email:"audit@external.co", role:"Auditor", access:"Read-only", status:"Invited", lastActive:null }
    ];
  },

  getTeam(){
    try{
      const raw = localStorage.getItem(this.TEAM_KEY);
      if(raw){ const list = JSON.parse(raw); if(Array.isArray(list)&&list.length) return list; }
    }catch(_){}
    const t = this.defaultTeam();
    try{ localStorage.setItem(this.TEAM_KEY, JSON.stringify(t)); }catch(_){}
    return t;
  },

  saveTeam(list){
    try{ localStorage.setItem(this.TEAM_KEY, JSON.stringify(list)); }catch(_){}
  },

  defaultActivity(){
    return [
      { id:"A14", type:"billing", title:"December subscription paid · £200", detail:"Invoice INV-2026-1214 · Access unlocked", at:"2026-12-14T09:26:00.000Z" },
      { id:"A13", type:"billing", title:"November subscription paid · £200", detail:"Invoice INV-2026-1130", at:"2026-11-16T14:20:00.000Z" },
      { id:"A12", type:"billing", title:"October subscription paid · £200", detail:"Invoice INV-2026-1031", at:"2026-10-10T11:30:00.000Z" },
      { id:"A11", type:"billing", title:"September subscription paid · £200", detail:"Invoice INV-2026-0930", at:"2026-09-12T10:15:00.000Z" },
      { id:"A1", type:"earning", title:"TireFaster credited $9,200.00", detail:"Available to withdraw", at:"2026-09-29T16:30:00.000Z" },
      { id:"A2", type:"billing", title:"August subscription paid · £200", detail:"Invoice INV-2026-0831", at:"2026-09-29T09:18:00.000Z" },
      { id:"A3", type:"billing", title:"July subscription paid · £200", detail:"Invoice INV-2026-0722", at:"2026-09-29T09:14:00.000Z" },
      { id:"A4", type:"billing", title:"June subscription paid · £200", detail:"Invoice INV-2026-0618 · joining month", at:"2026-09-29T09:10:00.000Z" },
      { id:"A5", type:"payout", title:"July payout $300.00 paid", detail:"Visa ·••• 4242", at:"2026-07-18T11:05:00.000Z" },
      { id:"A6", type:"payout", title:"June payout $2,700.00 paid", detail:"HSBC ·••• 9012", at:"2026-06-12T14:22:00.000Z" },
      { id:"A7", type:"project", title:"InsightAI Support Bot delivered", detail:"Sep 2026 milestone closed", at:"2026-09-20T12:00:00.000Z" },
      { id:"A8", type:"project", title:"HireFlow ATS delivered", detail:"Aug 2026 milestone closed", at:"2026-08-18T12:00:00.000Z" },
      { id:"A9", type:"team", title:"Emily Chen joined as Finance", detail:"Billing + Payouts access", at:"2026-08-01T08:00:00.000Z" },
      { id:"A10", type:"project", title:"Enterprise offer published: Atlas NeoBank", detail:"$42,000 · 1 seat", at:"2026-09-28T10:00:00.000Z" }
    ];
  },

  getActivity(){
    if(localStorage.getItem(this.ACTIVITY_KEY) !== null){
      try{
        const list = JSON.parse(localStorage.getItem(this.ACTIVITY_KEY));
        if(Array.isArray(list)) return list;
      }catch(_){}
    }
    const a = this.defaultActivity();
    try{ localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(a)); }catch(_){}
    return a;
  },

  getActivityTimeline(){
    const audit = typeof DA_WALLET !== "undefined" ? DA_WALLET.getActionHistory() : [];
    const feed = this.getActivity();
    const seen = new Set();
    const rows = [];
    [...audit, ...feed].forEach(row=>{
      const key = (row.id || "") + "|" + row.at + "|" + row.title;
      if(seen.has(key)) return;
      seen.add(key);
      rows.push(row);
    });
    rows.sort((a,b)=> new Date(b.at) - new Date(a.at));
    return rows;
  },

  pushActivity(item){
    const list = this.getActivity();
    list.unshift({ id:"A"+Date.now(), at:new Date().toISOString(), ...item });
    try{ localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(list.slice(0,80))); }catch(_){}
    if(typeof DA_WALLET !== "undefined" && DA_WALLET.logAction){
      DA_WALLET.logAction(item.type, item.title, item.detail);
    }
  },

  defaultNotifs(){
    return [
      { id:"N1", title:"Monthly access active", body:"December 2026 subscription paid (£200) · Project offers and payouts unlocked.", unread:false, at:"2026-12-14T09:26:00.000Z" },
      { id:"N2", title:"New enterprise projects", body:"NovaERP and Atlas NeoBank are live on the marketplace.", unread:true, at:"2026-09-28T10:05:00.000Z" },
      { id:"N3", title:"TireFaster funds available", body:"$9,200.00 ready to withdraw.", unread:false, at:"2026-09-29T16:35:00.000Z" },
      { id:"N4", title:"Team invite pending", body:"Guest Auditor has not accepted yet.", unread:false, at:"2026-09-15T09:00:00.000Z" }
    ];
  },

  getNotifs(){
    try{
      const raw = localStorage.getItem(this.NOTIF_KEY);
      if(raw){ const list = JSON.parse(raw); if(Array.isArray(list)&&list.length) return list; }
    }catch(_){}
    const n = this.defaultNotifs();
    try{ localStorage.setItem(this.NOTIF_KEY, JSON.stringify(n)); }catch(_){}
    return n;
  },

  markNotifsRead(){
    const list = this.getNotifs().map(n=>({...n, unread:false}));
    try{ localStorage.setItem(this.NOTIF_KEY, JSON.stringify(list)); }catch(_){}
    return list;
  },

  earningsSummary(){
    const rows = this.earningsLedger();
    const available = rows.filter(r=>r.status==="Available").reduce((s,r)=>s+r.amount,0);
    const paid = rows.filter(r=>r.status==="Paid out").reduce((s,r)=>s+r.amount,0);
    const settled = rows.filter(r=>r.status==="Settled").reduce((s,r)=>s+r.amount,0);
    return { available, paid, settled, total: available+paid+settled, count: rows.length };
  }
};
