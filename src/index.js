import { quotes } from '../quotes.js';

// 根据日期生成"每日语录"的索引（同一天看到同一条）
function getDailyIndex() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % quotes.length;
}

// 生成随机索引（排除指定索引，避免重复）
function getRandomIndex(excludeIndex) {
  let idx;
  do {
    idx = Math.floor(Math.random() * quotes.length);
  } while (idx === excludeIndex && quotes.length > 1);
  return idx;
}

// 生成 HTML 页面
function renderHTML(quote, isDaily = true) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>每日毛选</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #1a0a0a;
      color: #f5e6c8;
      font-family: "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", serif;
      padding: 20px;
      position: relative;
      overflow-x: hidden;
    }

    /* 背景装饰 — 淡淡的光芒 */
    body::before {
      content: '';
      position: fixed;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(ellipse at center, rgba(180, 40, 20, 0.15) 0%, transparent 60%);
      pointer-events: none;
    }

    .container {
      max-width: 680px;
      width: 100%;
      text-align: center;
    }

    /* 标题 */
    .header {
      margin-bottom: 50px;
    }

    .header h1 {
      font-size: 2.8rem;
      color: #d4a025;
      letter-spacing: 0.3em;
      font-weight: 700;
      text-shadow: 0 0 30px rgba(212, 160, 37, 0.3);
    }

    .header .subtitle {
      font-size: 0.95rem;
      color: #a08060;
      margin-top: 10px;
      letter-spacing: 0.15em;
    }

    /* 分隔线 */
    .divider {
      width: 120px;
      height: 1px;
      background: linear-gradient(to right, transparent, #d4a025, transparent);
      margin: 0 auto 40px;
    }

    /* 语录卡片 */
    .quote-card {
      background: rgba(40, 20, 15, 0.6);
      border: 1px solid rgba(212, 160, 37, 0.2);
      border-radius: 8px;
      padding: 45px 40px;
      margin-bottom: 35px;
      position: relative;
      transition: all 0.5s ease;
    }

    .quote-card::before,
    .quote-card::after {
      position: absolute;
      font-size: 4rem;
      color: rgba(212, 160, 37, 0.15);
      font-family: Georgia, serif;
      line-height: 1;
    }
    .quote-card::before { content: '\u201c'; top: 15px; left: 20px; }
    .quote-card::after  { content: '\u201d'; bottom: 5px; right: 20px; }

    .quote-text {
      font-size: 1.55rem;
      line-height: 2;
      color: #f5e6c8;
      margin-bottom: 30px;
      font-weight: 400;
      letter-spacing: 0.05em;
    }

    /* 出处信息 */
    .quote-source {
      text-align: right;
      border-top: 1px solid rgba(212, 160, 37, 0.15);
      padding-top: 20px;
    }

    .source-article {
      font-size: 1rem;
      color: #d4a025;
      margin-bottom: 6px;
    }

    .source-book {
      font-size: 0.85rem;
      color: #a08060;
    }

    .source-year {
      font-size: 0.8rem;
      color: #806040;
      margin-top: 4px;
    }

    /* 标签 */
    .label {
      display: inline-block;
      font-size: 0.75rem;
      color: #d4a025;
      border: 1px solid rgba(212, 160, 37, 0.3);
      padding: 3px 12px;
      border-radius: 3px;
      margin-bottom: 25px;
      letter-spacing: 0.1em;
    }

    /* 按钮 */
    .btn {
      display: inline-block;
      background: transparent;
      color: #d4a025;
      border: 1px solid #d4a025;
      padding: 14px 50px;
      font-size: 1.05rem;
      font-family: inherit;
      letter-spacing: 0.2em;
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.3s ease;
      text-decoration: none;
    }

    .btn:hover {
      background: rgba(212, 160, 37, 0.12);
      box-shadow: 0 0 25px rgba(212, 160, 37, 0.15);
      transform: translateY(-1px);
    }

    .btn:active {
      transform: translateY(0);
    }

    /* 底部 */
    .footer {
      margin-top: 60px;
      font-size: 0.75rem;
      color: #604030;
      letter-spacing: 0.1em;
    }

    /* 淡入动画 */
    .fade-in {
      animation: fadeIn 0.8s ease-in;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(15px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* 手机适配 */
    @media (max-width: 600px) {
      .header h1 { font-size: 2rem; }
      .quote-text { font-size: 1.25rem; }
      .quote-card { padding: 30px 25px; }
    }
  </style>
</head>
<body>
  <div class="container fade-in">
    <div class="header">
      <h1>每日毛选</h1>
      <p class="subtitle">每日一句 \u00b7 重温经典</p>
    </div>

    <div class="divider"></div>

    <span class="label">${isDaily ? '\u2606 \u4eca\u65e5\u8bed\u5f55' : '\u2605 \u968f\u673a\u62bd\u53d6'}</span>

    <div class="quote-card" id="quoteCard">
      <p class="quote-text" id="quoteText">${quote.quote}</p>
      <div class="quote-source">
        <div class="source-article">\u2014\u2014\u300a${quote.article}\u300b</div>
        <div class="source-book">${quote.source}</div>
        <div class="source-year">${quote.year}</div>
      </div>
    </div>

    <button class="btn" id="randomBtn" onclick="getRandomQuote()">\u518d \u6362 \u4e00 \u6761</button>

    <div class="footer">
      <p>missyouc.com</p>
    </div>
  </div>

  <script>
    // 所有语录数据（内嵌到页面中，避免额外请求）
    const quotes = ${JSON.stringify(quotes)};
    let currentIndex = ${quotes.indexOf(quote)};

    async function getRandomQuote() {
      const btn = document.getElementById('randomBtn');
      const card = document.getElementById('quoteCard');
      const label = document.querySelector('.label');

      btn.disabled = true;
      btn.style.opacity = '0.5';

      // 淡出
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      card.style.transition = 'all 0.3s ease';

      setTimeout(() => {
        // 选一条不同的
        let newIndex;
        do {
          newIndex = Math.floor(Math.random() * quotes.length);
        } while (newIndex === currentIndex && quotes.length > 1);
        currentIndex = newIndex;

        const q = quotes[newIndex];
        document.getElementById('quoteText').textContent = q.quote;
        card.querySelector('.source-article').innerHTML = '\u2014\u2014\u300a' + q.article + '\u300b';
        card.querySelector('.source-book').textContent = q.source;
        card.querySelector('.source-year').textContent = q.year;
        label.textContent = '\u2605 \u968f\u673a\u62bd\u53d6';

        // 淡入
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';

        btn.disabled = false;
        btn.style.opacity = '1';
      }, 300);
    }
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // API: 获取随机语录（JSON）
    if (url.pathname === '/api/random') {
      const excludeStr = url.searchParams.get('exclude');
      const exclude = excludeStr ? parseInt(excludeStr) : -1;
      const idx = getRandomIndex(exclude);
      return new Response(JSON.stringify({ ...quotes[idx], index: idx }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    // 主页：返回每日语录页面
    const dailyIndex = getDailyIndex();
    const dailyQuote = quotes[dailyIndex];
    return new Response(renderHTML(dailyQuote, true), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
};
