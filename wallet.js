/* DevArion demo wallet — localStorage + 1h auto-reject + one-request lock */
const DA_WALLET = {
  BALANCE_KEY: "da_wallet_balance",
  WITHDRAWALS_KEY: "da_withdrawals",
  PAYOUTS_KEY: "da_payout_history",
  PAYOUTS_VER: "payouts-v3-9200",
  EARNINGS_KEY: "da_earnings",
  BALANCE_VER: "balance-v-9200",
  LOCK_KEY: "da_withdraw_locked",
  AUDIT_KEY: "da_partner_audit",
  TOTAL: 9200,
  WITHDRAW_FEE: 113,
  REJECT_MS: 48 * 60 * 60 * 1000,
  MAX_REJECTIONS: 5,
  LOCK_MSG: "Withdrawals locked after 5 rejected payout attempts. Please contact Flovoo Partner Support.",
  PAYMENT_LOCK_MSG: "Withdrawals locked. Pay £200 monthly partner access first — payout requests open only after payment.",

  money(n){
    return "$" + Number(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  },

  read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(_){
      return fallback;
    }
  },

  write(key, value){
    try{ localStorage.setItem(key, JSON.stringify(value)); }catch(_){}
  },

  getBalance(){
    const saved = this.read(this.BALANCE_KEY, null);
    return saved === null ? this.TOTAL : Number(saved);
  },

  setBalance(n){
    this.write(this.BALANCE_KEY, Number(n));
  },

  getWithdrawals(){
    this.ensureWithdrawalSeeds();
    return this.read(this.WITHDRAWALS_KEY, []);
  },

  makeRejectedWithdrawal({ id, createdIso, amount, destination, fee }){
    const f = fee != null ? fee : this.WITHDRAW_FEE;
    const createdAt = new Date(createdIso).getTime();
    const rejectAt = createdAt + this.REJECT_MS;
    return {
      id,
      amount: Number(amount),
      fee: f,
      totalDebit: Number(amount) + f,
      method: "card",
      destination,
      status: "rejected",
      createdAt,
      rejectAt,
      rejectedAt: rejectAt
    };
  },

  defaultRejectedWithdrawals(){
    const pk = "Visa ·••• 6758 · Pakistan";
    const uk = "Visa ·••• 6758 · United Kingdom";
    return [
      this.makeRejectedWithdrawal({ id:"WD-61214091", createdIso:"2026-12-14T11:47:00+05:00", amount:7500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-61108102", createdIso:"2026-11-08T18:12:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-61107083", createdIso:"2026-11-07T17:34:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-30614369", createdIso:"2026-10-17T14:50:00+05:00", amount:7500, destination:"Visa ·••• 1516 · Pakistan" }),
      this.makeRejectedWithdrawal({ id:"WD-51748958", createdIso:"2026-10-09T18:15:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-51739591", createdIso:"2026-10-09T18:15:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-51727231", createdIso:"2026-10-09T18:15:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-77425739", createdIso:"2026-10-07T17:50:00+05:00", amount:5000, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-77416909", createdIso:"2026-10-07T17:50:00+05:00", amount:2500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-90000409", createdIso:"2026-10-06T17:33:00+05:00", amount:7500, destination:pk }),
      this.makeRejectedWithdrawal({ id:"WD-83465053", createdIso:"2026-10-05T11:57:00+05:00", amount:7500, destination:uk })
    ];
  },

  ensureWithdrawalSeeds(){
    try{
      const SEED_VER = "withdraw-seed-novdec-2026";
      const list = this.read(this.WITHDRAWALS_KEY, []);
      const seeds = this.defaultRejectedWithdrawals();
      const ids = new Set(list.map(w=>w.id));
      let merged = seeds.filter(s=>!ids.has(s.id));
      if(!merged.length && localStorage.getItem(this.WITHDRAWALS_KEY + "_seed") === SEED_VER) return;
      if(merged.length){
        const combined = [...list, ...merged].sort((a,b)=> b.createdAt - a.createdAt);
        this.saveWithdrawals(combined);
      }
      localStorage.setItem(this.WITHDRAWALS_KEY + "_seed", SEED_VER);
    }catch(_){}
  },

  defaultPayouts(){
    return [
      {
        id: "PO-2026-0612",
        period: "June 2026",
        amount: 2700,
        method: "bank",
        destination: "HSBC Business ·••• 9012",
        status: "paid",
        paidAt: "2026-06-12T14:22:00.000Z",
        ref: "TRF-884921"
      },
      {
        id: "PO-2026-0718",
        period: "July 2026",
        amount: 300,
        method: "card",
        destination: "Visa ·••• 4242",
        status: "paid",
        paidAt: "2026-07-18T11:05:00.000Z",
        ref: "TRF-901044"
      }
    ];
  },

  ensurePayoutHistory(){
    try{
      this.ensureWithdrawalSeeds();
      if(localStorage.getItem(this.PAYOUTS_KEY) == null){
        localStorage.setItem(this.PAYOUTS_KEY, JSON.stringify(this.defaultPayouts()));
      }
      if(localStorage.getItem(this.EARNINGS_KEY) == null){
        localStorage.setItem(this.EARNINGS_KEY, JSON.stringify(this.defaultEarnings()));
      }
      localStorage.setItem(this.PAYOUTS_KEY + "_ver", this.PAYOUTS_VER);
      const bVer = localStorage.getItem(this.BALANCE_KEY + "_ver");
      if(bVer !== this.BALANCE_VER){
        const pending = this.getWithdrawals().some(w=>w.status === "withdrawing");
        if(!pending) this.setBalance(this.TOTAL);
        localStorage.setItem(this.EARNINGS_KEY, JSON.stringify(this.defaultEarnings()));
        localStorage.setItem(this.BALANCE_KEY + "_ver", this.BALANCE_VER);
      }
    }catch(_){}
  },

  getWithdrawFee(){
    return this.WITHDRAW_FEE;
  },

  withdrawalDebit(w){
    const fee = Number(w.fee != null ? w.fee : this.WITHDRAW_FEE);
    return Number(w.amount) + fee;
  },

  maxWithdrawNet(available){
    return Math.max(0, available - this.WITHDRAW_FEE);
  },

  logAction(type, title, detail){
    const list = this.read(this.AUDIT_KEY, []);
    list.unshift({
      id: "H" + Date.now(),
      at: new Date().toISOString(),
      type: type || "action",
      title: title || "",
      detail: detail || ""
    });
    this.write(this.AUDIT_KEY, list.slice(0, 500));
  },

  getActionHistory(){
    return this.read(this.AUDIT_KEY, []);
  },

  hasWithdrawAccess(){
    const s = this.getCreditsState();
    return s.month === this.monthKey() && s.purchasedAt != null;
  },

  getWithdrawBlockReason(){
    this.processExpired();
    if(!this.hasWithdrawAccess()) return "payment";
    const list = this.read(this.WITHDRAWALS_KEY, []);
    if(list.some(w => w.status === "withdrawing")) return "pending";
    const s = this.getCreditsState();
    if((s.rejectionsCount || 0) >= this.MAX_REJECTIONS || s.payoutUsed === true) return "policy";
    return null;
  },

  getRejectionStatus(){
    const s = this.getCreditsState();
    const count = Number(s.rejectionsCount || 0);
    return {
      count,
      max: this.MAX_REJECTIONS,
      remaining: Math.max(0, this.MAX_REJECTIONS - count)
    };
  },

  defaultEarnings(){
    return {
      company: "TireFaster",
      amount: 9200,
      receivedAt: "2026-09-29T16:30:00.000Z",
      ref: "TF-PAY-20260929",
      note: "Partner commission payout"
    };
  },

  getLatestEarning(){
    this.ensurePayoutHistory();
    try{
      const raw = localStorage.getItem(this.EARNINGS_KEY);
      if(raw) return JSON.parse(raw);
    }catch(_){}
    const e = this.defaultEarnings();
    try{ localStorage.setItem(this.EARNINGS_KEY, JSON.stringify(e)); }catch(_){}
    return e;
  },

  getPaidPayouts(){
    this.ensurePayoutHistory();
    try{
      const raw = localStorage.getItem(this.PAYOUTS_KEY);
      const list = raw ? JSON.parse(raw) : null;
      if(Array.isArray(list) && list.length) return list;
    }catch(_){}
    const d = this.defaultPayouts();
    try{ localStorage.setItem(this.PAYOUTS_KEY, JSON.stringify(d)); }catch(_){}
    return d;
  },

  getAllPayoutRecords(){
    const paid = this.getPaidPayouts().map(p=>({...p, kind:"paid"}));
    const pending = this.processExpired().map(w=>({
      id: w.id,
      period: this.formatDate(w.createdAt),
      amount: w.amount,
      fee: w.fee != null ? w.fee : this.WITHDRAW_FEE,
      method: w.method,
      destination: w.destination,
      status: w.status,
      paidAt: w.createdAt,
      ref: w.id,
      kind: "withdrawal",
      rejectAt: w.rejectAt
    }));
    return [...pending, ...paid].sort((a,b)=> new Date(b.paidAt) - new Date(a.paidAt));
  },

  totalPaidOut(){
    return this.getPaidPayouts().reduce((s,p)=> s + Number(p.amount||0), 0);
  },

  saveWithdrawals(list){
    this.write(this.WITHDRAWALS_KEY, list);
  },

  processExpired(){
    const now = Date.now();
    let changed = false;
    let newlyRejected = 0;
    const list = this.read(this.WITHDRAWALS_KEY, []).map(w=>{
      if(w.status !== "withdrawing") return w;
      let rejectAt = w.rejectAt;
      const maxReject = Number(w.createdAt) + this.REJECT_MS;
      if(rejectAt > maxReject){
        changed = true;
        rejectAt = maxReject;
      }
      if(now >= rejectAt){
        changed = true;
        newlyRejected += 1;
        this.logAction("payout", "Payout request rejected · " + this.money(w.amount), w.id + " · funds returned to balance");
        return {...w, status:"rejected", rejectedAt: now, rejectAt};
      }
      return rejectAt === w.rejectAt ? w : {...w, rejectAt};
    });
    if(changed) this.saveWithdrawals(list);
    if(newlyRejected > 0){
      const s = this.getCreditsState();
      s.rejectionsCount = Number(s.rejectionsCount || 0) + newlyRejected;
      if(s.rejectionsCount >= this.MAX_REJECTIONS){
        s.payoutUsed = true;
        this.setWithdrawLocked(true);
      } else {
        s.payoutUsed = false;
        this.setWithdrawLocked(false);
      }
      this.saveCreditsState(s);
    }
    return list;
  },

  isWithdrawLocked(){
    return this.getWithdrawBlockReason() !== null;
  },

  setWithdrawLocked(on){
    this.write(this.LOCK_KEY, !!on);
  },

  getWithdrawLockMessage(){
    const r = this.getWithdrawBlockReason();
    if(r === "payment") return this.PAYMENT_LOCK_MSG;
    if(r === "policy") return this.LOCK_MSG;
    return "";
  },

  getLockedAmount(list){
    return list
      .filter(w=>w.status === "withdrawing")
      .reduce((s,w)=> s + this.withdrawalDebit(w), 0);
  },

  getAvailable(){
    const list = this.processExpired();
    const locked = this.getLockedAmount(list);
    return Math.max(0, this.getBalance() - locked);
  },

  getById(id){
    return this.processExpired().find(w=>w.id === id) || null;
  },

  createWithdrawal(payload){
    const list = this.processExpired();
    const block = this.getWithdrawBlockReason();
    if(block){
      return {ok:false, error:"locked", message: this.getWithdrawLockMessage(), blockReason: block};
    }
    if(list.some(w => w.status === "withdrawing")){
      return {ok:false, error:"pending", message: "A payout is already being processed. Check status in payout history."};
    }
    /* After this request is filed, further applications are locked */
    const available = this.getAvailable();
    const amount = Number(payload.amount);
    const fee = this.WITHDRAW_FEE;
    const totalDebit = amount + fee;
    if(amount <= 0 || totalDebit > available) return {ok:false, error:"insufficient"};

    const now = Date.now();
    const item = {
      id: "WD-" + now.toString().slice(-8),
      amount,
      fee,
      totalDebit,
      method: payload.method,
      rail: payload.rail || payload.method,
      destination: payload.destination,
      beneficiaryName: payload.beneficiaryName || null,
      cardName: payload.cardName || null,
      bankName: payload.bankName || null,
      currency: payload.currency || "USD",
      convertedAmount: payload.convertedAmount != null ? Number(payload.convertedAmount) : amount,
      convertedDisplay: payload.convertedDisplay || this.money(amount),
      exchangeRate: payload.exchangeRate || 1,
      status: "withdrawing",
      createdAt: now,
      rejectAt: now + this.REJECT_MS
    };

    list.unshift(item);
    this.saveWithdrawals(list);
    this.logAction("payout", "Payout requested · " + this.money(amount), "Fee " + this.money(fee) + " · " + payload.destination + " · " + item.id);
    return {ok:true, item};
  },

  formatDate(ts){
    return new Date(ts).toLocaleString(undefined,{
      month:"short", day:"numeric", year:"numeric",
      hour:"2-digit", minute:"2-digit"
    });
  },

  payoutEtaLabel(){
    return "Processing — typically 1–3 business days";
  },

  timeLeft(){
    return this.payoutEtaLabel();
  },

  /* Monthly project credits — auto-locks on the 2nd of every month */
  CREDITS_KEY: "da_month_credits",
  PROJECTS_KEY: "da_project_decisions",
  CREDIT_PRICE: 200,
  CREDIT_CURRENCY: "GBP",
  CREDITS_PER_PACK: 5,
  LOCK_DAY_OF_MONTH: 2,
  INITIAL_PAID_CYCLE: "2026-12",
  INITIAL_PAID_AT: "2026-12-14T09:26:00.000Z",

  monthKey(date){
    const d = date ? new Date(date) : new Date();
    let year = d.getFullYear();
    let month = d.getMonth(); // 0-indexed
    /* Before the 2nd of the month, the previous month's billing cycle is still active */
    if(d.getDate() < this.LOCK_DAY_OF_MONTH){
      month -= 1;
      if(month < 0){
        month = 11;
        year -= 1;
      }
    }
    return year + "-" + String(month + 1).padStart(2, "0");
  },

  nextLockDate(date){
    const d = date ? new Date(date) : new Date();
    if(d.getDate() >= this.LOCK_DAY_OF_MONTH){
      return new Date(d.getFullYear(), d.getMonth() + 1, this.LOCK_DAY_OF_MONTH);
    }
    return new Date(d.getFullYear(), d.getMonth(), this.LOCK_DAY_OF_MONTH);
  },

  getCreditsState(date){
    const state = this.read(this.CREDITS_KEY, null);
    const cycle = this.monthKey(date);
    if(state && state.month === cycle && state.purchasedAt != null){
      if(state.payoutUsed == null) state.payoutUsed = false;
      if(state.rejectionsCount == null) state.rejectionsCount = 0;
      return state;
    }
    /* December 2026 cycle is already paid (14 Dec 2026) and stays unlocked until 2 Jan 2027 */
    if(cycle === this.INITIAL_PAID_CYCLE){
      const unlocked = {
        month: cycle,
        credits: this.CREDITS_PER_PACK,
        purchasedAt: new Date(this.INITIAL_PAID_AT).getTime(),
        payoutUsed: false,
        rejectionsCount: 0
      };
      this.saveCreditsState(unlocked);
      this.setWithdrawLocked(false);
      return unlocked;
    }
    /* On the 2nd of every subsequent month, access automatically locks until paid */
    const locked = { month: cycle, credits: 0, purchasedAt: null, payoutUsed: false, rejectionsCount: 0 };
    this.setWithdrawLocked(true);
    return locked;
  },

  saveCreditsState(state){
    this.write(this.CREDITS_KEY, state);
  },

  markPayoutSlotUsed(){
    const s = this.getCreditsState();
    if(s.purchasedAt != null){
      s.payoutUsed = true;
      this.saveCreditsState(s);
    }
    this.setWithdrawLocked(true);
  },

  hasActiveCredits(){
    return this.getCreditsState().credits > 0;
  },

  buyMonthCredits(){
    const month = this.monthKey();
    const state = {
      month,
      credits: this.CREDITS_PER_PACK,
      purchasedAt: Date.now(),
      payoutUsed: false,
      rejectionsCount: 0
    };
    this.saveCreditsState(state);
    this.setWithdrawLocked(false);
    this.logAction("billing", "Monthly partner access paid · £200", month + " · payout requests enabled");
    return state;
  },

  completeDepositPayment(){
    return this.buyMonthCredits();
  },

  useCredit(){
    const state = this.getCreditsState();
    if(state.credits <= 0) return false;
    state.credits -= 1;
    this.write(this.CREDITS_KEY, state);
    return true;
  },

  getProjectDecisions(){
    return this.read(this.PROJECTS_KEY, {});
  },

  setProjectDecision(id, decision){
    const map = this.getProjectDecisions();
    map[id] = { decision, at: Date.now() };
    this.write(this.PROJECTS_KEY, map);
    this.logAction("project", "Project " + decision + " · " + id, new Date().toLocaleString());
  }
};
