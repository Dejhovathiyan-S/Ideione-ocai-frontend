import type { Nomination } from '../types';

export const openPrintableCertificate = (nomination: Nomination): void => {
  const awardTitle =
    typeof nomination.awardCategory === 'object'
      ? nomination.awardCategory.title
      : 'OCAI 2026 Award';
  const issueDate = new Date(nomination.reviewedAt || nomination.updatedAt).toLocaleDateString(
    'en-US',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>OCAI Awards 2026 Certificate — ${nomination.nominationId}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: Georgia, "Times New Roman", serif;
      background: #faf7f2;
      color: #1f0a17;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .cert {
      width: 100%;
      max-width: 1020px;
      padding: 46px 56px;
      background: linear-gradient(145deg, #fffdf9, #faf3e4);
      border: 8px solid #4b122e;
      outline: 3px solid #e8a317;
      outline-offset: -18px;
      text-align: center;
      position: relative;
    }
    .kicker {
      font-family: sans-serif;
      font-size: 12px;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: #9a6c0c;
      font-weight: 700;
    }
    h1 {
      font-size: 40px;
      margin: 14px 0 8px;
      color: #4b122e;
      letter-spacing: 0.04em;
    }
    .sub {
      font-size: 16px;
      color: #5b4852;
      margin-bottom: 24px;
    }
    .nominee {
      font-size: 44px;
      font-weight: bold;
      color: #1a0712;
      border-bottom: 2px solid #e8a317;
      display: inline-block;
      padding: 4px 36px 8px;
      margin: 8px 0 18px;
    }
    .category {
      font-size: 22px;
      color: #4b122e;
      font-weight: bold;
      margin: 8px 0 16px;
    }
    .meta {
      margin-top: 38px;
      display: flex;
      justify-content: space-between;
      font-family: sans-serif;
      font-size: 12px;
      color: #4b122e;
      border-top: 1px solid #d9c398;
      padding-top: 18px;
    }
    .seal {
      display: inline-block;
      padding: 8px 18px;
      border: 2px solid #e8a317;
      border-radius: 999px;
      font-family: monospace;
      font-size: 13px;
      font-weight: 700;
      color: #4b122e;
      background: #fef3c7;
    }
    .no-print {
      position: fixed;
      top: 16px;
      right: 16px;
      background: #4b122e;
      color: #f3c64f;
      border: 1px solid #e8a317;
      padding: 10px 18px;
      border-radius: 8px;
      font-family: sans-serif;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; background: #ffffff; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <button class="no-print" onclick="window.print()">Print / Save PDF</button>
  <div class="cert">
    <svg viewBox="0 0 216 92" fill="none" xmlns="http://www.w3.org/2000/svg" style="height:52px;width:auto;display:block;margin:0 auto 10px;">
      <path d="M50 22 C37.2 22 27.2 31.8 27.2 44.2 C27.2 52.4 31.8 59.5 38.2 63.8 C40.1 65.1 41.2 67.2 41.2 69.6 V73.5 H58.8 V69.6 C58.8 67.2 59.9 65.1 61.8 63.8 C68.2 59.5 72.8 52.4 72.8 44.2 C72.8 31.8 62.8 22 50 22 Z" fill="#FFFDF7"/>
      <path d="M46 6 C48.5 4.6 51.5 4.6 54 6 L84 23.2 C86.5 24.6 88 27.3 88 30.2 V62.8 C88 65.7 86.5 68.4 84 69.8 L60.2 83.4 C59.4 83.8 58.8 83.3 58.8 82.4 V70.2 C58.8 67.5 60.2 65.3 62.4 63.8 C68.8 59.5 73 52.3 73 44 C73 31.4 62.7 21.4 50 21.4 C37.3 21.4 27 31.4 27 44 C27 52.3 31.2 59.5 37.6 63.8 C39.8 65.3 41.2 67.5 41.2 70.2 V82.4 C41.2 83.3 40.6 83.8 39.8 83.4 L16 69.8 C13.5 68.4 12 65.7 12 62.8 V30.2 C12 27.3 13.5 24.6 16 23.2 Z" fill="#4B0E29"/>
      <circle cx="50" cy="40.5" r="5.6" fill="#DF8716"/>
      <rect x="44.8" y="49.5" width="10.4" height="36" rx="5.2" fill="#DF8716"/>
      <rect x="104" y="12.5" width="8.5" height="31" rx="1" fill="#4B0E29"/>
      <circle cx="136.5" cy="28" r="12.2" stroke="#4B0E29" stroke-width="8" fill="none"/>
      <text x="159" y="19" fill="#4B0E29" font-family="sans-serif" font-weight="700" font-size="8.5">TM</text>
      <text x="104" y="64" fill="#4B0E29" font-family="sans-serif" font-weight="500" font-size="20.5">IdiaOne</text>
      <text x="104" y="84" fill="#DF8716" font-family="sans-serif" font-weight="500" font-size="20.5">Events</text>
    </svg>
    <div class="kicker">IdiaOne Events &bull; One Creators Asia Impact Awards 2026</div>
    <h1>CERTIFICATE OF OFFICIAL NOMINATION</h1>
    <p class="sub">This prestigious honor certifies that the following nominee has been officially accepted into the 2026 shortlist:</p>
    <div class="nominee">${escapeHtml(nomination.nomineeName)}</div>
    <p class="sub" style="margin: 8px 0 4px;">Recognized in the category of</p>
    <div class="category">${escapeHtml(awardTitle)}</div>
    <div style="margin-top: 18px;">
      <span class="seal">VERIFIED ID: ${escapeHtml(nomination.nominationId)}</span>
    </div>
    <div class="meta">
      <div><strong>Accepted Date:</strong> ${escapeHtml(issueDate)}</div>
      <div><strong>Age Bracket:</strong> ${escapeHtml(nomination.ageGroup)} Years</div>
      <div><strong>Authorized By:</strong> OCAI Grand Jury Council</div>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=1100,height=780');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
