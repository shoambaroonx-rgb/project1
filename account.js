/* Shared account + billing — joining from June 2026 only */
const DA_ACCOUNT = {
  SUB_KEY: "da_subscriptions",
  SUB_VERSION: "billing-v5-dates",
  PROFILE_KEY: "da_profile",
  PROFILE_VERSION: "profile-v2",
  SETTINGS_KEY: "da_settings",
  JOINED: "June 2026",

  defaultProfile(){
    return {
      name: "Ahmed Raza",
      preferredName: "Ahmed",
      email: "ahmed.raza@devarion.solution",
      secondaryEmail: "accounts@devarion.solution",
      phone: "+44 20 7946 0958",
      mobile: "+44 7700 900214",
      role: "Partner account holder",
      jobTitle: "Managing Partner",
      department: "Partnerships",
      timezone: "Europe/London",
      language: "English (UK)",
      linkedin: "https://www.linkedin.com/in/ahmed-raza",
      company: "DevArion Solution",
      legalName: "DevArion Solution Ltd",
      tradingAs: "DevArion",
      companyNumber: "14839201",
      companyType: "Private limited company",
      industry: "Software development & digital delivery",
      website: "https://devarion.solution",
      vat: "GB 384 2910 77",
      taxResidency: "United Kingdom",
      utr: "—",
      address: "14 Bishopsgate",
      address2: "Level 3",
      city: "London",
      county: "Greater London",
      postcode: "EC2N 4AD",
      country: "United Kingdom",
      billingSameAsRegistered: true,
      partnerId: "DA-PTR-908214",
      tier: "Verified Partner",
      kycStatus: "Verified",
      kycRef: "KYC-DA-908214-UK",
      kycVerifiedAt: "2026-06-12T10:22:00.000Z",
      emailVerified: true,
      phoneVerified: true,
      joinedAt: "2026-06-10T09:00:00.000Z",
      lastLoginAt: "2026-10-08T14:36:00.000Z",
      bio: "Delivery partner for SME and mid-market digital builds across UK and EU clients.",
      emergencyName: "Sara Khan",
      emergencyPhone: "+44 20 7946 1102",
      emergencyRelation: "Operations lead"
    };
  },

  defaultSubs(){
    return [
      {
        id: "INV-2026-0618",
        month: "June 2026",
        period: "1 Jun 2026 – 30 Jun 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-09-29T09:10:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH849201"
      },
      {
        id: "INV-2026-0722",
        month: "July 2026",
        period: "1 Jul 2026 – 31 Jul 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-09-29T09:14:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH849377"
      },
      {
        id: "INV-2026-0831",
        month: "August 2026",
        period: "1 Aug 2026 – 31 Aug 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-09-29T09:18:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH849512"
      },
      {
        id: "INV-2026-0930",
        month: "September 2026",
        period: "1 Sep 2026 – 30 Sep 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-09-12T10:15:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH912041"
      },
      {
        id: "INV-2026-1031",
        month: "October 2026",
        period: "1 Oct 2026 – 31 Oct 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-10-10T11:30:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH912188"
      },
      {
        id: "INV-2026-1130",
        month: "November 2026",
        period: "1 Nov 2026 – 30 Nov 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-11-16T14:20:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH912305"
      },
      {
        id: "INV-2026-1214",
        month: "December 2026",
        period: "1 Dec 2026 – 31 Dec 2026",
        description: "Partner project access · Monthly",
        amount: 200,
        tax: 0,
        currency: "GBP",
        paidAt: "2026-12-14T09:26:00.000Z",
        status: "Paid",
        method: "Visa ·••• 4242",
        authCode: "AUTH912469"
      }
    ];
  },

  ensureCleanBilling(){
    try{
      const savedVer = localStorage.getItem(this.SUB_KEY + "_ver");
      const raw = localStorage.getItem(this.SUB_KEY);
      if(raw == null){
        localStorage.setItem(this.SUB_KEY, JSON.stringify(this.defaultSubs()));
      } else if(savedVer !== this.SUB_VERSION){
        const existing = JSON.parse(raw);
        const list = Array.isArray(existing) ? existing : [];
        const defaultsByMonth = new Map(this.defaultSubs().map(d => [d.month, d]));
        const updated = list.map(item => defaultsByMonth.has(item.month) ? defaultsByMonth.get(item.month) : item);
        const existingMonths = new Set(updated.map(x => x.month));
        const missing = this.defaultSubs().filter(d => !existingMonths.has(d.month));
        localStorage.setItem(this.SUB_KEY, JSON.stringify([...updated, ...missing]));
      }
      localStorage.setItem(this.SUB_KEY + "_ver", this.SUB_VERSION);
    }catch(_){}
  },

  getSubscriptions(){
    this.ensureCleanBilling();
    try{
      const raw = localStorage.getItem(this.SUB_KEY);
      const list = raw ? JSON.parse(raw) : null;
      if(Array.isArray(list) && list.length) return list;
    }catch(_){}
    const defaults = this.defaultSubs();
    try{ localStorage.setItem(this.SUB_KEY, JSON.stringify(defaults)); }catch(_){}
    return defaults;
  },

  addSubscription(monthLabel){
    const list = this.getSubscriptions();
    if(list.some(x => x.month === monthLabel)) return list;
    const now = new Date();
    list.unshift({
      id: "INV-" + now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + String(now.getDate()).padStart(2,"0"),
      month: monthLabel,
      period: monthLabel,
      description: "Partner project access · Monthly",
      amount: 200,
      tax: 0,
      currency: "GBP",
      paidAt: now.toISOString(),
      status: "Paid",
      method: "Visa ·••• 4242",
      authCode: "AUTH" + Math.floor(100000 + Math.random()*900000)
    });
    try{ localStorage.setItem(this.SUB_KEY, JSON.stringify(list)); }catch(_){}
    return list;
  },

  totalPaid(){
    return this.getSubscriptions().reduce((s,t)=>s + Number(t.amount||0), 0);
  },

  moneyGBP(n){
    return "£" + Number(n).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2});
  },

  formatDate(iso){
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB",{ day:"numeric", month:"short", year:"numeric" });
  },

  formatDateTime(iso){
    const d = new Date(iso);
    return d.toLocaleString("en-GB",{
      day:"numeric", month:"short", year:"numeric",
      hour:"2-digit", minute:"2-digit"
    });
  },

  getProfile(){
    const defaults = this.defaultProfile();
    try{
      const raw = localStorage.getItem(this.PROFILE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if(saved && typeof saved === "object"){
        return Object.assign({}, defaults, saved);
      }
    }catch(_){}
    return defaults;
  },

  saveProfile(data){
    const merged = Object.assign({}, this.getProfile(), data || {});
    try{
      localStorage.setItem(this.PROFILE_KEY, JSON.stringify(merged));
      localStorage.setItem(this.PROFILE_KEY + "_ver", this.PROFILE_VERSION);
    }catch(_){}
    if(typeof DA_WALLET !== "undefined" && DA_WALLET.logAction){
      DA_WALLET.logAction("profile", "Profile updated", merged.name || "Partner");
    }
    return merged;
  },

  profileCompleteness(p){
    const profile = p || this.getProfile();
    const keys = [
      "name","email","phone","role","jobTitle","company","legalName",
      "vat","address","city","postcode","country","website","timezone","bio"
    ];
    const filled = keys.filter(k => String(profile[k]||"").trim() && String(profile[k]).trim() !== "—").length;
    return Math.round((filled / keys.length) * 100);
  },

  getSettings(){
    try{
      return JSON.parse(localStorage.getItem(this.SETTINGS_KEY)||"null") || {
        emailNotif: true,
        payoutAlerts: true,
        projectOffers: false,
        weeklyDigest: true,
        twoFactor: false,
        loginAlerts: true,
        currency: "GBP",
        timezone: "Europe/London",
        language: "English (UK)"
      };
    }catch(_){
      return {
        emailNotif: true, payoutAlerts: true, projectOffers: false,
        weeklyDigest: true, twoFactor: false, loginAlerts: true,
        currency: "GBP", timezone: "Europe/London", language: "English (UK)"
      };
    }
  },

  saveSettings(data){
    try{ localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data)); }catch(_){}
  }
};
