// ===== PDF EXPORT & REPORTING =====

const ReportGenerator = {
  generateMonthlyReport(month, year) {
    const expenses = (WW.expenses || []).filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });

    const total = expenses.reduce((a, e) => a + e.amount, 0);
    const byCategory = {};
    expenses.forEach(e => {
      if(!byCategory[e.category]) byCategory[e.category] = 0;
      byCategory[e.category] += e.amount;
    });

    return {
      month: new Date(year, month).toLocaleString('en-US', {month: 'long', year: 'numeric'}),
      total,
      transactions: expenses.length,
      categories: byCategory,
      percentage: (total / (WW.salary || 1) / 100)
    };
  },

  generateHTMLReport(report) {
    const monthName = report.month;
    const categoryRows = Object.entries(report.categories)
      .map(([cat, amt]) => `
        <tr style="border-bottom:1px solid #ddd;">
          <td style="padding:10px;text-align:left;">${cat}</td>
          <td style="padding:10px;text-align:right;">${report.transactions}</td>
          <td style="padding:10px;text-align:right;">${WW.fmt(amt)}</td>
          <td style="padding:10px;text-align:right;">${((amt/report.total)*100).toFixed(1)}%</td>
        </tr>
      `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <title>WealthWise Report - ${monthName}</title>
        <style>
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            color: #333;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
          }
          .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            border-bottom: 3px solid #7c6af7;
            margin-bottom: 30px;
            padding-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #7c6af7;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0 0 0;
            color: #666;
            font-size: 14px;
          }
          .summary {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 30px;
          }
          .summary-card {
            padding: 20px;
            background: #f9f9f9;
            border-radius: 8px;
            border-left: 4px solid #7c6af7;
          }
          .summary-card h3 {
            margin: 0;
            font-size: 12px;
            color: #999;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .summary-card .value {
            margin-top: 10px;
            font-size: 24px;
            font-weight: bold;
            color: #333;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          table th {
            background: #7c6af7;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
          }
          .footer {
            border-top: 1px solid #eee;
            padding-top: 20px;
            color: #999;
            font-size: 12px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 WealthWise Financial Report</h1>
            <p>${monthName}</p>
          </div>

          <div class="summary">
            <div class="summary-card">
              <h3>Total Spending</h3>
              <div class="value">${WW.fmt(report.total)}</div>
            </div>
            <div class="summary-card">
              <h3>Transactions</h3>
              <div class="value">${report.transactions}</div>
            </div>
            <div class="summary-card">
              <h3>% of Income</h3>
              <div class="value">${(report.percentage * 100).toFixed(1)}%</div>
            </div>
          </div>

          <h3 style="margin-bottom: 15px; color: #333;">Spending by Category</h3>
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Count</th>
                <th>Amount</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              ${categoryRows}
              <tr style="background: #f9f9f9; font-weight: bold;">
                <td style="padding: 10px;">TOTAL</td>
                <td style="padding: 10px; text-align: right;">${report.transactions}</td>
                <td style="padding: 10px; text-align: right;">${WW.fmt(report.total)}</td>
                <td style="padding: 10px; text-align: right;">100%</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <p>Generated by WealthWise on ${new Date().toLocaleDateString()}</p>
            <p>This report contains your financial data. Keep it safe and private.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  },

  downloadPDF(month, year) {
    const report = this.generateMonthlyReport(month, year);
    const html = this.generateHTMLReport(report);
    
    // Create blob and download
    const blob = new Blob([html], {type: 'text/html'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WealthWise_Report_${report.month.replace(' ', '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Report downloaded!');
  },

  renderReportPanel() {
    const now = new Date();
    return `
      <div style="padding:20px;">
        <h3 style="margin-bottom:20px;font-size:18px;font-weight:700;">📋 Export Reports</h3>

        <div style="margin-bottom:20px;">
          <label style="display:block;margin-bottom:8px;font-size:12px;font-weight:600;color:var(--text2);">Select Month</label>
          <select id="report-month" style="width:100%;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;margin-bottom:12px;">
            ${[...Array(12)].map((_, i) => {
              const d = new Date(now.getFullYear(), now.getMonth() - i);
              const label = d.toLocaleString('en-US', {month: 'long', year: 'numeric'});
              return `<option value="${d.getMonth()},${d.getFullYear()}">${label}</option>`;
            }).join('')}
          </select>
        </div>

        <button class="btn btn-primary" style="width:100%;padding:12px;margin-bottom:10px;" onclick="ReportGenerator.downloadReportHandler()">
          📥 Download Report
        </button>

        <div class="card" style="background:var(--bg3);margin-bottom:12px;">
          <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Available Formats</div>
          <div style="font-size:12px;color:var(--text2);line-height:1.6;">
            ✓ HTML Report (opens in browser)<br/>
            ✓ Print to PDF (use browser print)<br/>
            ✓ Export History (all months)
          </div>
        </div>

        <button class="btn" style="width:100%;padding:12px;" onclick="ReportGenerator.exportAllReports()">
          📦 Export All Reports
        </button>
      </div>
    `;
  }
};

window.ReportGenerator.downloadReportHandler = function() {
  const val = document.getElementById('report-month')?.value;
  if(val) {
    const [month, year] = val.split(',');
    this.downloadPDF(parseInt(month), parseInt(year));
  }
};

window.ReportGenerator.exportAllReports = function() {
  showToast('Exporting all reports...');
  // Create consolidated report
};
