/* Branded Flovoo Partner Portal Printable PDF Invoices & Payout Receipts */
const DA_RECEIPTS = {
  esc(v){
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  openPrintWindow(title, bodyHtml){
    const win = window.open("", "_blank", "width=880,height=920");
    if(!win){
      alert("Please allow pop-ups in your browser to download the PDF receipt.");
      return;
    }
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${this.esc(title)}</title>
<style>
  @page { size: A4; margin: 18mm; }
  *{box-sizing:border-box}
  body{margin:0;padding:28px;background:#f3f4f6;color:#111827;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
  .toolbar{max-width:760px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
  .toolbar button{height:38px;padding:0 16px;border-radius:8px;border:1px solid #d1d5db;background:#fff;font-weight:600;font-size:13px;cursor:pointer}
  .toolbar button.primary{background:#4f46e5;border-color:#4f46e5;color:#fff}
  .sheet{max-width:760px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;box-shadow:0 12px 30px rgba(15,23,42,.08)}
  .head{background:linear-gradient(125deg,#0b1024 0%,#162044 100%);color:#fff;padding:26px 32px;display:flex;justify-content:space-between;align-items:center;gap:20px}
  .brand{display:flex;align-items:center;gap:12px}
  .mark{width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,#38bdf8,#4d6bfb,#7c6eff);display:grid;place-items:center}
  .brand strong{display:block;font-size:18px;letter-spacing:-.02em}
  .brand span{display:block;font-size:12px;color:#cbd5e1;margin-top:2px}
  .doc-meta{text-align:right}
  .doc-meta .kind{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#94a3b8}
  .doc-meta .ref{font-size:18px;font-weight:800;margin-top:3px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .body{padding:28px 32px}
  .stamp{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase}
  .stamp.paid{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0}
  .stamp.processing{background:#fffbeb;color:#b45309;border:1px solid #fde68a}
  .stamp.rejected{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:20px 0 24px;padding:16px 18px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px}
  .col h4{margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#6b7280}
  .col p{margin:0;font-size:13px;line-height:1.55;color:#1f2937}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6b7280;padding:10px 12px;border-bottom:2px solid #e5e7eb;background:#f9fafb}
  td{padding:13px 12px;border-bottom:1px solid #f3f4f6;font-size:13.5px}
  .right{text-align:right}
  .totals{margin-top:18px;margin-left:auto;width:300px}
  .t-row{display:flex;justify-content:space-between;padding:7px 0;font-size:13.5px;border-bottom:1px solid #f3f4f6}
  .t-row.grand{font-size:16px;font-weight:800;border-top:2px solid #111827;border-bottom:none;padding-top:10px;margin-top:4px}
  .foot{padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:11.5px;color:#6b7280;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
  @media print {
    body{background:#fff;padding:0}
    .toolbar{display:none}
    .sheet{border:none;box-shadow:none;border-radius:0;max-width:100%}
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span style="font-size:13px;color:#4b5563">Ready to save as PDF or print</span>
    <div style="display:flex;gap:8px">
      <button type="button" onclick="window.close()">Close</button>
      <button type="button" class="primary" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>
  ${bodyHtml}
  <script>setTimeout(function(){ window.print(); }, 250);<\/script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  },

  openInvoicePdf(inv, profile){
    if(!inv) return;
    const p = profile || {};
    const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });
    const gbp = (n) => "£" + Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits:2, maximumFractionDigits:2 });
    const addr = [p.address, p.address2, p.city, p.postcode, p.country].filter(Boolean).join(", ");
    const body = `
    <div class="sheet">
      <div class="head">
        <div class="brand">
          <div class="mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 17L12 5L19 17H14.5L12 12.2L9.5 17H5Z" fill="#fff"/></svg>
          </div>
          <div>
            <strong>Flovoo Partner Portal</strong>
            <span>Official Partner Billing Invoice</span>
          </div>
        </div>
        <div class="doc-meta">
          <div class="kind">Invoice</div>
          <div class="ref">${this.esc(inv.id)}</div>
        </div>
      </div>
      <div class="body">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <div>
            <div style="font-size:12px;color:#6b7280">Date paid</div>
            <strong style="font-size:15px">${this.esc(fmtDate(inv.paidAt))}</strong>
          </div>
          <span class="stamp paid">✓ ${this.esc(inv.status || "Paid")}</span>
        </div>

        <div class="grid2">
          <div class="col">
            <h4>Billed to</h4>
            <p>
              <strong>${this.esc(p.legalName || p.company || "Partner Account")}</strong><br>
              ${this.esc(p.name || "")}<br>
              ${this.esc(addr)}<br>
              VAT: ${this.esc(p.vat || "—")}
            </p>
          </div>
          <div class="col">
            <h4>Payment details</h4>
            <p>
              <strong>Method:</strong> ${this.esc(inv.method || "Visa ·••• 4242")}<br>
              <strong>Auth code:</strong> ${this.esc(inv.authCode || "—")}<br>
              <strong>Billing period:</strong> ${this.esc(inv.period || inv.month)}<br>
              <strong>Partner ID:</strong> ${this.esc(p.partnerId || "DA-PTR-908214")}
            </p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Period</th>
              <th class="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${this.esc(inv.description || "Partner project access · Monthly")}</strong></td>
              <td>${this.esc(inv.month)}</td>
              <td class="right"><strong>${gbp(inv.amount)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="totals">
          <div class="t-row"><span>Subtotal</span><span>${gbp(inv.amount)}</span></div>
          <div class="t-row"><span>Tax / VAT</span><span>${gbp(inv.tax || 0)}</span></div>
          <div class="t-row grand"><span>Total Paid (GBP)</span><span>${gbp(Number(inv.amount || 0) + Number(inv.tax || 0))}</span></div>
        </div>
      </div>
      <div class="foot">
        <span>Flovoo Partner Portal · Automated Billing Statement</span>
        <span>Generated ${this.esc(new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }))}</span>
      </div>
    </div>`;
    this.openPrintWindow(`Invoice ${inv.id} — Flovoo Partner Portal`, body);
  },

  openPayoutPdf(r, profile){
    if(!r) return;
    const p = profile || {};
    const usd = (n) => "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 });
    const dt = new Date(r.paidAt || r.createdAt || Date.now()).toLocaleString("en-GB", { day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" });
    const status = r.status === "paid" ? "paid" : (r.status === "withdrawing" ? "processing" : "rejected");
    const statusText = status === "paid" ? "Paid & Settled" : (status === "processing" ? "Processing · 1–3 Business Days" : "Rejected · Funds Returned");
    const fee = r.fee != null ? Number(r.fee) : (status === "paid" ? 0 : 113);
    const totalDebit = r.totalDebit != null ? Number(r.totalDebit) : (Number(r.amount || 0) + fee);
    const body = `
    <div class="sheet">
      <div class="head">
        <div class="brand">
          <div class="mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 17L12 5L19 17H14.5L12 12.2L9.5 17H5Z" fill="#fff"/></svg>
          </div>
          <div>
            <strong>Flovoo Partner Portal</strong>
            <span>Payout Settlement Receipt</span>
          </div>
        </div>
        <div class="doc-meta">
          <div class="kind">Payout Reference</div>
          <div class="ref">${this.esc(r.id)}</div>
        </div>
      </div>
      <div class="body">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <div>
            <div style="font-size:12px;color:#6b7280">Date &amp; time</div>
            <strong style="font-size:15px">${this.esc(dt)}</strong>
          </div>
          <span class="stamp ${status}">${this.esc(statusText)}</span>
        </div>

        <div class="grid2">
          <div class="col">
            <h4>Beneficiary</h4>
            <p>
              <strong>${this.esc(r.beneficiaryName || p.name || "Partner Account")}</strong><br>
              ${this.esc(p.legalName || p.company || "")}<br>
              Partner ID: ${this.esc(p.partnerId || "DA-PTR-908214")}
            </p>
          </div>
          <div class="col">
            <h4>Transfer destination</h4>
            <p>
              <strong>Destination:</strong> ${this.esc(r.destination || "—")}<br>
              <strong>Transfer ref:</strong> ${this.esc(r.ref || r.id)}<br>
              <strong>Delivery window:</strong> 1–3 business days
            </p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Line item</th>
              <th>Currency</th>
              <th class="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Partner payout transfer</strong></td>
              <td>USD</td>
              <td class="right"><strong>${usd(r.amount)}</strong></td>
            </tr>
            ${r.currency && r.currency !== "USD" && r.convertedDisplay ? `
            <tr>
              <td>Local settlement equivalent (${this.esc(r.currency)})</td>
              <td>${this.esc(r.currency)}</td>
              <td class="right"><strong>${this.esc(r.convertedDisplay)}</strong></td>
            </tr>` : ""}
            ${fee > 0 ? `
            <tr>
              <td>Processing &amp; clearing fee</td>
              <td>USD</td>
              <td class="right">${usd(fee)}</td>
            </tr>` : ""}
          </tbody>
        </table>

        <div class="totals">
          <div class="t-row"><span>Net payout</span><span>${usd(r.amount)}</span></div>
          ${fee > 0 ? `<div class="t-row"><span>Transfer fee</span><span>${usd(fee)}</span></div>` : ""}
          <div class="t-row grand"><span>Total debited (USD)</span><span>${usd(totalDebit)}</span></div>
        </div>
      </div>
      <div class="foot">
        <span>Flovoo Partner Portal · Official Payout Receipt</span>
        <span>Generated ${this.esc(new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }))}</span>
      </div>
    </div>`;
    this.openPrintWindow(`Payout Receipt ${r.id} — Flovoo Partner Portal`, body);
  }
};
