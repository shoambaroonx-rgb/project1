/* Shared Client Messaging & Project Bids Store */
const DA_MESSAGES = {
  THREADS_KEY: "da_client_threads_v2",
  BIDS_KEY: "da_project_bids_v1",

  CONTACT_BY_PROJECT: {
    atlasbank: { name: "Marcus Vance", role: "VP Engineering", company: "Atlas Digital Bank", initials: "MV", color: "#4f46e5", location: "London, UK", online: true },
    greengrid: { name: "Claire Holloway", role: "Head of Digital Products", company: "GreenGrid Energy", initials: "CH", color: "#059669", location: "Manchester, UK", online: true },
    orbitlog: { name: "Henrik Lindqvist", role: "Operations Director", company: "Orbit Freight", initials: "HL", color: "#0284c7", location: "Rotterdam, NL", online: false },
    novaerp: { name: "Gareth Pritchard", role: "Plant IT Lead", company: "NovaSteel UK", initials: "GP", color: "#b45309", location: "Sheffield, UK", online: false },
    vaultpay: { name: "David Chen", role: "Director of Payments", company: "VaultPay", initials: "DC", color: "#7c3aed", location: "New York, US", online: true },
    medsync: { name: "Dr. Hannah Brooks", role: "Clinical Systems Lead", company: "Northbridge Clinics", initials: "HB", color: "#0f766e", location: "Edinburgh, UK", online: true },
    tradeboard: { name: "Tariq Al-Mansoor", role: "Managing Director", company: "TradeBoard ME", initials: "TA", color: "#1d4ed8", location: "Dubai, UAE", online: false },
    lumenai: { name: "Sophia Bennett", role: "Legal Tech Partner", company: "Lumen Legal", initials: "SB", color: "#be185d", location: "London, UK", online: true }
  },

  defaultThreads(){
    const now = Date.now();
    const min = 60 * 1000;
    const hr = 60 * min;
    return [
      {
        id: "atlasbank",
        projectId: "atlasbank",
        projectTitle: "Atlas NeoBank Onboarding & KYC Module",
        budget: "$19,500 USD · Negotiable",
        tier: "Enterprise",
        clientName: "Marcus Vance",
        clientRole: "VP Engineering",
        company: "Atlas Digital Bank",
        initials: "MV",
        color: "#4f46e5",
        location: "London, UK",
        online: true,
        unread: 2,
        status: "Shortlisted",
        messages: [
          {
            id: "m-ab-1",
            sender: "client",
            type: "text",
            text: "Hi Ahmed, we reviewed DevArion's partner profile on Flovoo. Your Go + PostgreSQL + Kafka fintech background fits our Q1 neo-bank pilot closely.",
            at: now - 5 * hr
          },
          {
            id: "m-ab-2",
            sender: "me",
            type: "text",
            text: "Thanks Marcus! We have delivered double-entry ledger APIs and KYC webhook pipelines before. Happy to share a milestone breakdown.",
            at: now - 4.2 * hr
          },
          {
            id: "m-ab-3",
            sender: "client",
            type: "text",
            text: "Great — could you share your formal bid proposal with milestone splits? Also let us know if you can do a quick architecture walkthrough this week.",
            at: now - 26 * min
          },
          {
            id: "m-ab-4",
            sender: "client",
            type: "text",
            text: "We are looking to finalize our delivery partner before Friday.",
            at: now - 14 * min
          }
        ]
      },
      {
        id: "greengrid",
        projectId: "greengrid",
        projectTitle: "GreenGrid Partner Billing Portal",
        budget: "£16,800 GBP · Negotiable",
        tier: "Enterprise",
        clientName: "Claire Holloway",
        clientRole: "Head of Digital Products",
        company: "GreenGrid Energy",
        initials: "CH",
        color: "#059669",
        location: "Manchester, UK",
        online: true,
        unread: 1,
        status: "In discussion",
        messages: [
          {
            id: "m-gg-1",
            sender: "client",
            type: "text",
            text: "Hello Ahmed, thanks for expressing interest in the GreenGrid Partner Billing Portal. Do you have UK SME billing / meter-data portal experience?",
            at: now - 18 * hr
          },
          {
            id: "m-gg-2",
            sender: "me",
            type: "text",
            text: "Hi Claire — yes, we have built multi-tenant UK B2B billing dashboards with automated VAT invoice PDFs and usage analytics.",
            at: now - 16 * hr
          },
          {
            id: "m-gg-3",
            sender: "client",
            type: "text",
            text: "Perfect. Can you schedule a 30-minute scoping call with our product lead tomorrow afternoon (UK time)?",
            at: now - 52 * min
          }
        ]
      },
      {
        id: "vaultpay",
        projectId: "vaultpay",
        projectTitle: "VaultPay Reconciliation Console",
        budget: "$19,800 USD · Negotiable",
        tier: "Enterprise",
        clientName: "David Chen",
        clientRole: "Director of Payments",
        company: "VaultPay",
        initials: "DC",
        color: "#7c3aed",
        location: "New York, US",
        online: true,
        unread: 0,
        status: "Meeting scheduled",
        messages: [
          {
            id: "m-vp-1",
            sender: "client",
            type: "text",
            text: "Hey Ahmed, we're narrowing down partners for the VaultPay PSP reconciliation console. Stripe webhook idempotency and dispute queue UX are top priorities.",
            at: now - 28 * hr
          },
          {
            id: "m-vp-2",
            sender: "me",
            type: "meeting",
            meeting: {
              id: "MTG-8491",
              title: "VaultPay Reconciliation Architecture Call",
              date: "2026-12-19",
              time: "15:00",
              duration: "30 min",
              timezone: "GMT / UK",
              platform: "Google Meet",
              link: "https://meet.google.com/flv-vp84-kqw",
              agenda: "Review Stripe webhook ledger flow, dispute queue states, and 3-milestone timeline.",
              status: "Confirmed"
            },
            at: now - 22 * hr
          },
          {
            id: "m-vp-3",
            sender: "client",
            type: "text",
            text: "Invite accepted! Looking forward to speaking on the call.",
            at: now - 20 * hr
          }
        ]
      },
      {
        id: "medsync",
        projectId: "medsync",
        projectTitle: "MedSync Clinic Patient Portal",
        budget: "£11,500 GBP · Negotiable",
        tier: "Growth",
        clientName: "Dr. Hannah Brooks",
        clientRole: "Clinical Systems Lead",
        company: "Northbridge Clinics",
        initials: "HB",
        color: "#0f766e",
        location: "Edinburgh, UK",
        online: true,
        unread: 0,
        status: "Open",
        messages: [
          {
            id: "m-ms-1",
            sender: "client",
            type: "text",
            text: "Hi there — we're comparing proposals for our 8-week patient portal build. Would love to see your proposed delivery milestones.",
            at: now - 42 * hr
          }
        ]
      },
      {
        id: "tradeboard",
        projectId: "tradeboard",
        projectTitle: "TradeBoard B2B RFQ Board",
        budget: "$17,900 USD · Negotiable",
        tier: "Enterprise",
        clientName: "Tariq Al-Mansoor",
        clientRole: "Managing Director",
        company: "TradeBoard ME",
        initials: "TA",
        color: "#1d4ed8",
        location: "Dubai, UAE",
        online: false,
        unread: 0,
        status: "Open",
        messages: [
          {
            id: "m-tb-1",
            sender: "client",
            type: "text",
            text: "Salam Ahmed, we need an experienced Next.js & PostgreSQL team for our B2B RFQ quote-comparison portal. Are you available to start this month?",
            at: now - 54 * hr
          }
        ]
      }
    ];
  },

  getThreads(){
    try{
      const raw = localStorage.getItem(this.THREADS_KEY);
      if(raw){
        const parsed = JSON.parse(raw);
        if(Array.isArray(parsed) && parsed.length) return parsed;
      }
    }catch(_){}
    const seeded = this.defaultThreads();
    this.saveThreads(seeded);
    return seeded;
  },

  saveThreads(threads){
    try{ localStorage.setItem(this.THREADS_KEY, JSON.stringify(threads)); }catch(_){}
  },

  getBids(){
    try{
      const raw = localStorage.getItem(this.BIDS_KEY);
      if(raw){
        const parsed = JSON.parse(raw);
        if(parsed && typeof parsed === "object") return parsed;
      }
    }catch(_){}
    return {};
  },

  saveBid(projectId, bid){
    const bids = this.getBids();
    bids[projectId] = bid;
    try{ localStorage.setItem(this.BIDS_KEY, JSON.stringify(bids)); }catch(_){}
    return bid;
  },

  getBid(projectId){
    return this.getBids()[projectId] || null;
  },

  contactForProject(project){
    if(this.CONTACT_BY_PROJECT[project.id]) return this.CONTACT_BY_PROJECT[project.id];
    const words = String(project.client || "Client").split(/\s+/).filter(Boolean);
    const initials = ((words[0]?.[0] || "C") + (words[1]?.[0] || words[0]?.[1] || "L")).toUpperCase();
    const palette = ["#4f46e5","#059669","#0284c7","#7c3aed","#0f766e","#be185d","#b45309"];
    let hash = 0;
    for(let i = 0; i < project.id.length; i++) hash = (hash * 31 + project.id.charCodeAt(i)) % palette.length;
    return {
      name: project.client + " Hiring Lead",
      role: "Project Sponsor",
      company: project.client,
      initials,
      color: palette[Math.abs(hash) % palette.length],
      location: project.currency === "GBP" ? "London, UK" : "New York, US",
      online: true
    };
  },

  ensureThreadForProject(project){
    const threads = this.getThreads();
    let existing = threads.find(t => t.projectId === project.id || t.id === project.id);
    if(existing) return existing;
    const contact = this.contactForProject(project);
    const cur = project.currency || "USD";
    const budgetStr = (cur === "GBP" ? "£" : "$") + Number(project.price).toLocaleString("en-US") + " " + cur;
    existing = {
      id: project.id,
      projectId: project.id,
      projectTitle: project.title,
      budget: budgetStr,
      tier: project.tier || "Growth",
      clientName: contact.name,
      clientRole: contact.role,
      company: contact.company,
      initials: contact.initials,
      color: contact.color,
      location: contact.location,
      online: contact.online,
      unread: 0,
      status: "Open",
      messages: [
        {
          id: "m-init-" + Date.now(),
          sender: "client",
          type: "text",
          text: `Hi Ahmed, thanks for viewing ${project.title}. Feel free to send your proposal, voice note, or schedule a discovery call right here.`,
          at: Date.now() - 5 * 60 * 1000
        }
      ]
    };
    threads.unshift(existing);
    this.saveThreads(threads);
    return existing;
  },

  createBidThread(project, bid){
    this.saveBid(project.id, bid);
    const threads = this.getThreads();
    let thread = threads.find(t => t.projectId === project.id || t.id === project.id);
    if(!thread){
      thread = this.ensureThreadForProject(project);
      threads.splice(0, threads.length, ...this.getThreads());
      thread = threads.find(t => t.id === project.id);
    }
    thread.status = "Bid submitted";
    thread.messages.push({
      id: "m-bid-" + Date.now(),
      sender: "me",
      type: "proposal",
      proposal: bid,
      at: Date.now()
    });
    // Move to top
    const idx = threads.findIndex(t => t.id === thread.id);
    if(idx > 0){
      threads.splice(idx, 1);
      threads.unshift(thread);
    }
    this.saveThreads(threads);
    return thread;
  },

  addMessage(threadId, msg){
    const threads = this.getThreads();
    const thread = threads.find(t => t.id === threadId);
    if(!thread) return null;
    const full = {
      id: "m-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      at: Date.now(),
      ...msg
    };
    thread.messages.push(full);
    if(msg.type === "meeting") thread.status = "Meeting scheduled";
    const idx = threads.findIndex(t => t.id === threadId);
    if(idx > 0){
      threads.splice(idx, 1);
      threads.unshift(thread);
    }
    this.saveThreads(threads);
    return full;
  },

  markRead(threadId){
    const threads = this.getThreads();
    const thread = threads.find(t => t.id === threadId);
    if(thread && thread.unread){
      thread.unread = 0;
      this.saveThreads(threads);
    }
  },

  archiveThread(threadId, archived){
    const threads = this.getThreads();
    const thread = threads.find(t => t.id === threadId);
    if(!thread) return false;
    thread.archived = archived !== false;
    this.saveThreads(threads);
    return true;
  },

  deleteThread(threadId){
    const threads = this.getThreads().filter(t => t.id !== threadId);
    this.saveThreads(threads);
    return threads;
  },

  deleteMessage(threadId, messageId){
    const threads = this.getThreads();
    const thread = threads.find(t => t.id === threadId);
    if(!thread) return false;
    thread.messages = thread.messages.filter(m => m.id !== messageId);
    this.saveThreads(threads);
    return true;
  },

  generateClientReply(thread, userMsg){
    const first = (thread.clientName || "there").split(" ")[0];
    if(userMsg.type === "meeting"){
      const m = userMsg.meeting;
      return `Calendar invite received! "${m.title}" on ${m.date} at ${m.time} (${m.timezone}) via ${m.platform} works well for our team. We'll see you then.`;
    }
    if(userMsg.type === "voice"){
      return `Thanks for the voice note, Ahmed — crystal clear. I've shared your points with our technical lead and we'll follow up shortly on next steps for ${thread.projectTitle}.`;
    }
    if(userMsg.type === "file"){
      return `Got the file (${userMsg.file?.name || "attachment"}), thank you! Reviewing it with our team now and will come back with feedback today.`;
    }
    const lower = String(userMsg.text || "").toLowerCase();
    if(/call|meet|zoom|schedule|calendar|time|tomorrow|today/.test(lower)){
      return `A quick call sounds great. Feel free to use the Schedule Meeting button above to lock in a 30-minute slot that suits you — we're flexible between 10:00 and 17:00 UK time.`;
    }
    if(/price|budget|cost|milestone|bid|proposal|quote|rate/.test(lower)){
      return `Thanks for clarifying the pricing and milestones for ${thread.projectTitle} (${thread.budget}). The phased split looks very reasonable — let's confirm deliverables on our scoping call.`;
    }
    if(/start|timeline|week|month|available|ready/.test(lower)){
      return `That timeline works well with our Q1 roadmap. Once we sign off on Milestone 1 deliverables, we can fund the Flovoo escrow deposit and kick off immediately.`;
    }
    return `Thanks Ahmed — appreciate the quick update on ${thread.projectTitle}. Let me loop in our stakeholders and get back to you shortly. Feel free to send a voice note or schedule a call if easier. — ${first}`;
  }
};
