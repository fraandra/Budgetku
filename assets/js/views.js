import { rupiah, number, dateLabel, monthKey, monthLabel, inMonth, sum, percent, clamp, escapeHtml, initials, icon } from './utils.js';

const colors = ['#536bd8', '#e5ad3d', '#49a88a', '#dc777d', '#8b78d8', '#56a7c8', '#a6adbf'];
const categoryIcon = name => {
  const n = String(name || '').toLowerCase();
  if (n.includes('makan') || n.includes('minum')) return 'coffee';
  if (n.includes('transport')) return 'car';
  if (n.includes('tagihan') || n.includes('listrik') || n.includes('internet')) return 'home';
  if (n.includes('belanja')) return 'shopping';
  if (n.includes('kesehatan')) return 'heart';
  if (n.includes('gaji') || n.includes('freelance')) return 'briefcase';
  if (n.includes('libur') || n.includes('wisata')) return 'plane';
  return 'coin';
};
const walletType = type => ({ bank: 'Rekening bank', cash: 'Tunai', ewallet: 'E-Wallet', other: 'Lainnya' }[type] || 'Dompet');
const walletIcon = type => ({ bank: 'bank', cash: 'cash', ewallet: 'card', other: 'wallet' }[type] || 'wallet');
const getCategory = (state, id) => state.categories.find(item => item.id === id) || { name: 'Kategori dihapus', type: 'expense' };
const getWallet = (state, id) => state.wallets.find(item => item.id === id) || { name: 'Dompet dihapus', type: 'other' };
const moneyColor = type => type === 'income' ? 'income' : 'expense';
const sortRecent = list => [...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

export function walletBalance(state, walletId) {
  const wallet = state.wallets.find(item => item.id === walletId);
  if (!wallet) return 0;
  const incoming = sum(state.transactions.filter(tx => tx.walletId === walletId && tx.type === 'income').map(tx => tx.amount));
  const outgoing = sum(state.transactions.filter(tx => tx.walletId === walletId && tx.type === 'expense').map(tx => tx.amount));
  const transfersIn = sum(state.transfers.filter(tx => tx.toWalletId === walletId).map(tx => tx.amount));
  const transfersOut = sum(state.transfers.filter(tx => tx.fromWalletId === walletId).map(tx => tx.amount));
  return Number(wallet.openingBalance || 0) + incoming - outgoing + transfersIn - transfersOut;
}

export function totalsForMonth(state, key = monthKey()) {
  const rows = state.transactions.filter(tx => inMonth(tx.date, key));
  const income = sum(rows.filter(tx => tx.type === 'income').map(tx => tx.amount));
  const expense = sum(rows.filter(tx => tx.type === 'expense').map(tx => tx.amount));
  return { income, expense, balance: income - expense, count: rows.length };
}

function avatar(user, sizeClass = '') {
  const label = initials(user.name);
  return `<div class="avatar ${sizeClass}">${user.avatar ? `<img src="${escapeHtml(user.avatar)}" alt="Foto profil">` : escapeHtml(label)}</div>`;
}

function navLink(route, active, label, glyph, count = '') {
  return `<a class="nav-link ${active === route ? 'active' : ''}" href="#${route}" data-route="${route}" aria-current="${active === route ? 'page' : 'false'}">${icon(glyph)}<span class="nav-text">${label}</span>${count ? `<span class="nav-count">${count}</span>` : ''}</a>`;
}

function authView(state, ui) {
  const register = ui.authMode === 'register';
  return `<main class="auth-screen" id="mainContent">
    <section class="auth-aside" aria-label="Tentang Budgetku">
      <div class="brand-lockup"><img class="brand-logo" src="./assets/img/logo-mark.webp" alt=""><div><div class="brand-name">Budgetku</div><span class="brand-subtitle">ATUR BUDGET TANPA RIBET</span></div></div>
      <div class="auth-copy"><span class="eyebrow">${icon('spark')} Keuangan lebih tertata</span><h1>Uangmu punya arah. Rencanakan dengan tenang.</h1><p>Catat transaksi, atur anggaran bulanan, dan pantau tujuan tabungan dalam satu tempat.</p></div>
      <div class="auth-stat"><div><strong>6 modul</strong><span>untuk mengelola keuangan</span></div><div><strong>100%</strong><span>data demo di perangkat ini</span></div></div>
    </section>
    <section class="auth-main"><div class="auth-card">
      <div class="brand-lockup" style="margin-bottom:22px"><img class="brand-logo" src="./assets/img/logo-mark.webp" alt=""><div><div class="brand-name" style="color:var(--ink)">Budgetku</div><span class="brand-subtitle" style="color:var(--muted)">PERSONAL FINANCE PLANNER</span></div></div>
      <span class="eyebrow">Selamat datang</span><h2>${register ? 'Buat akun demo' : 'Masuk ke Budgetku'}</h2><p>${register ? 'Buat profil lokal untuk mulai mencatat keuangan.' : 'Gunakan mode demo atau masuk ke profil lokal Anda.'}</p>
      <div class="auth-switch"><button type="button" data-auth-mode="login" class="${!register ? 'active' : ''}">Masuk</button><button type="button" data-auth-mode="register" class="${register ? 'active' : ''}">Daftar</button></div>
      <form id="authForm" data-mode="${register ? 'register' : 'login'}" novalidate>
        ${register ? `<div class="form-field" style="margin-bottom:13px"><label for="authName">Nama lengkap</label><input class="field" id="authName" name="name" placeholder="Nama Anda" autocomplete="name" required maxlength="70"></div>` : ''}
        <div class="form-field" style="margin-bottom:13px"><label for="authEmail">Email</label><input class="field" id="authEmail" name="email" type="email" placeholder="nama@email.com" autocomplete="email" required></div>
        <div class="form-field" style="margin-bottom:18px"><label for="authPassword">Kata sandi</label><input class="field" id="authPassword" name="password" type="password" placeholder="${register ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="8" required></div>
        <button class="btn btn-primary" type="submit" style="width:100%;min-height:44px">${register ? 'Buat profil' : 'Masuk'} ${icon('arrowRight')}</button>
      </form>
      ${!register ? `<button class="btn btn-outline" type="button" data-action="demo-login" style="width:100%;margin-top:10px;min-height:42px">${icon('eye')} Buka dashboard demo</button>` : ''}
      <div class="demo-note"><strong>Catatan versi statis:</strong> autentikasi hanya simulasi. Data disimpan di localStorage browser, tidak dikirim ke server, tidak tersinkron antarperangkat, dan bukan untuk menyimpan informasi keuangan sensitif.</div>
    </div></section>
  </main>`;
}

function shellView(state, ui, pageContent) {
  const route = ui.route;
  const pageNames = { dashboard: 'Dashboard', transactions: 'Transaksi', budget: 'Budget Planner', wallets: 'Dompet', recurring: 'Transaksi Berulang', goals: 'Target Tabungan', profile: 'Edit Profil' };
  const todayText = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  return `<div class="shell ${ui.collapsed ? 'is-collapsed' : ''}" id="appShell">
    <aside class="sidebar ${ui.mobileOpen ? 'mobile-open' : ''}" id="sidebar">
      <a href="#dashboard" class="sidebar-brand" data-route="dashboard"><img class="brand-logo" src="./assets/img/logo-mark.webp" alt=""><div class="brand-copy"><div class="brand-name">Budgetku</div><span class="brand-subtitle">ATUR BUDGET TANPA RIBET</span></div></a>
      <nav class="nav-scroll" aria-label="Navigasi utama">
        <div class="nav-label">Ringkasan</div>
        ${navLink('dashboard', route, 'Dashboard', 'grid')}
        <div class="nav-label">Kelola keuangan</div>
        ${navLink('transactions', route, 'Transaksi', 'arrows')}
        ${navLink('budget', route, 'Budget Planner', 'pie')}
        ${navLink('wallets', route, 'Dompet', 'wallet')}
        <div class="nav-label">Rencana</div>
        ${navLink('recurring', route, 'Transaksi Berulang', 'repeat')}
        ${navLink('goals', route, 'Target Tabungan', 'target')}
        <div class="nav-label">Akun</div>
        ${navLink('profile', route, 'Edit Profil', 'user')}
        <a class="nav-link" href="#logout" data-action="logout">${icon('logout')}<span class="nav-text">Keluar</span></a>
      </nav>
      <div class="sidebar-bottom"><div class="profile-mini">${avatar(state.user)}<div class="profile-copy"><strong>${escapeHtml(state.user.name)}</strong><small>Pengguna lokal</small></div></div><div class="sidebar-footer-actions"><button type="button" data-action="toggle-collapse">${icon('chevron')} <span class="action-text">Ciutkan menu</span></button><button type="button" data-action="reset-demo">${icon('refresh')} <span class="action-text">Reset demo</span></button></div></div>
    </aside>
    <div class="mobile-overlay ${ui.mobileOpen ? 'show' : ''}" data-action="close-mobile" aria-hidden="true"></div>
    <div class="main-area">
      <header class="topbar">
        <div class="topbar-left"><button class="icon-button mobile-menu" type="button" data-action="toggle-mobile" aria-label="Buka menu">${icon('menu')}</button><button class="icon-button collapse-button" type="button" data-action="toggle-collapse" aria-label="Ciutkan sidebar">${icon('menu')}</button><div class="topbar-context"><small>RUANG KENDALI KEUANGAN</small><strong>${pageNames[route] || 'Dashboard'}</strong></div></div>
        <div class="topbar-actions"><span class="current-date">${todayText}</span><button class="icon-button" type="button" data-action="toggle-theme" aria-label="Ganti tema">${icon(ui.theme === 'dark' ? 'sun' : 'moon')}</button><div class="topbar-profile">${avatar(state.user)}<div><strong>${escapeHtml(state.user.name)}</strong><small>Personal account</small></div></div></div>
      </header>
      <main class="content" id="mainContent">${pageContent}<div class="small muted" style="margin-top:27px;text-align:center">Budgetku Static Preview · Data tersimpan di browser ini saja</div></main>
    </div>
  </div>`;
}

function pageHeading(title, subtitle, actions = '') {
  return `<div class="page-heading"><div><span class="eyebrow">BUDGETKU / ${title.toUpperCase()}</span><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
}

function metric(label, value, glyph, color, foot = '') {
  return `<article class="metric-card ${color}"><div class="metric-top"><span class="metric-label">${label}</span><span class="metric-icon">${icon(glyph)}</span></div><div class="metric-value">${value}</div><div class="metric-foot">${foot}</div></article>`;
}

function transactionRows(state, rows) {
  if (!rows.length) return `<div class="empty-state"><div class="empty-illustration">${icon('file')}</div><strong>Belum ada transaksi</strong><p>Tambahkan pemasukan atau pengeluaran untuk mulai melihat arus keuangan.</p><button class="btn btn-primary btn-sm" data-action="add-transaction">${icon('plus')} Tambah transaksi</button></div>`;
  const desktop = `<div class="table-wrap tx-table"><table><thead><tr><th>Transaksi</th><th>Dompet</th><th>Tanggal</th><th>Jenis</th><th style="text-align:right">Jumlah</th><th></th></tr></thead><tbody>${rows.map(tx => {
    const category = getCategory(state, tx.categoryId);
    const wallet = getWallet(state, tx.walletId);
    return `<tr><td><div class="tx-category"><span class="category-icon">${icon(categoryIcon(category.name))}</span><div><strong>${escapeHtml(category.name)}</strong><small>${escapeHtml(tx.description || 'Tanpa catatan')}</small></div></div></td><td>${escapeHtml(wallet.name)}</td><td>${dateLabel(tx.date, { day: 'numeric', month: 'short' })}</td><td><span class="pill ${tx.type === 'income' ? 'pill-income' : 'pill-expense'}">${tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span></td><td style="text-align:right"><span class="amount ${moneyColor(tx.type)}">${tx.type === 'income' ? '+' : '−'} ${rupiah(tx.amount)}</span></td><td><div class="row-actions"><button class="icon-button" title="Edit" aria-label="Edit transaksi" data-action="edit-transaction" data-id="${tx.id}">${icon('edit')}</button><button class="icon-button" title="Hapus" aria-label="Hapus transaksi" data-action="delete-transaction" data-id="${tx.id}">${icon('trash')}</button></div></td></tr>`;
  }).join('')}</tbody></table></div>`;
  const mobile = `<div class="tx-mobile-list">${rows.map(tx => {
    const category = getCategory(state, tx.categoryId);
    const wallet = getWallet(state, tx.walletId);
    return `<article class="tx-mobile-card"><div class="tx-mobile-top"><div class="tx-category"><span class="category-icon">${icon(categoryIcon(category.name))}</span><div><strong>${escapeHtml(category.name)}</strong><small>${escapeHtml(tx.description || 'Tanpa catatan')}</small></div></div><span class="pill ${tx.type === 'income' ? 'pill-income' : 'pill-expense'}">${tx.type === 'income' ? 'Masuk' : 'Keluar'}</span></div><div class="tx-mobile-bottom"><div><span class="amount ${moneyColor(tx.type)}">${tx.type === 'income' ? '+' : '−'} ${rupiah(tx.amount)}</span><small>${dateLabel(tx.date, { day: 'numeric', month: 'short', year: 'numeric' })} · ${escapeHtml(wallet.name)}</small></div><div class="row-actions"><button class="icon-button" title="Edit" aria-label="Edit transaksi" data-action="edit-transaction" data-id="${tx.id}">${icon('edit')}</button><button class="icon-button" title="Hapus" aria-label="Hapus transaksi" data-action="delete-transaction" data-id="${tx.id}">${icon('trash')}</button></div></div></article>`;
  }).join('')}</div>`;
  return desktop + mobile;
}

function dashboardPage(state) {
  const key = monthKey();
  const total = totalsForMonth(state, key);
  const net = sum(state.wallets.filter(wallet => !wallet.isArchived).map(wallet => walletBalance(state, wallet.id)));
  const expenseCats = state.categories.filter(cat => cat.type === 'expense' && Number(cat.targetLimit) > 0);
  const budgets = expenseCats.map(cat => {
    const spent = sum(state.transactions.filter(tx => tx.categoryId === cat.id && tx.type === 'expense' && inMonth(tx.date, key)).map(tx => tx.amount));
    return { ...cat, spent, remaining: Number(cat.targetLimit) - spent, pct: percent(spent, cat.targetLimit) };
  }).sort((a, b) => b.pct - a.pct);
  const expenseByCat = state.categories.map(cat => ({ ...cat, spent: sum(state.transactions.filter(tx => tx.categoryId === cat.id && tx.type === 'expense' && inMonth(tx.date, key)).map(tx => tx.amount)) })).filter(cat => cat.type === 'expense' && cat.spent > 0).sort((a,b) => b.spent - a.spent);
  const expSum = sum(expenseByCat.map(cat => cat.spent));
  const stops = expenseByCat.map((cat, i) => `${colors[i]} ${i === 0 ? 0 : percent(sum(expenseByCat.slice(0,i).map(x => x.spent)), expSum)}% ${percent(sum(expenseByCat.slice(0,i+1).map(x => x.spent)), expSum)}%`);
  const donut = stops.length ? `conic-gradient(${stops.join(', ')})` : 'var(--surface-2)';
  const chartMonths = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const month = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const totals = totalsForMonth(state, month);
    return { label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d), ...totals };
  });
  const maxChart = Math.max(1, ...chartMonths.flatMap(m => [m.income, m.expense]));
  const recent = sortRecent(state.transactions).slice(0, 5);
  const greetings = new Date().getHours() < 11 ? 'Pagi' : new Date().getHours() < 15 ? 'Siang' : new Date().getHours() < 18 ? 'Sore' : 'Malam';
  const remaining = Math.max(0, sum(budgets.map(b => Math.max(0, b.remaining))));
  return `${pageHeading(`Selamat ${greetings}, ${escapeHtml(state.user.name.split(' ')[0])}`, `Berikut ringkasan keuangan Anda untuk ${monthLabel(key)}.`, `<button class="btn btn-outline" data-route="transactions">Lihat transaksi ${icon('arrowRight')}</button><button class="btn btn-primary" data-action="add-transaction">${icon('plus')} Catat transaksi</button>`)}
    <section class="metric-grid">
      ${metric('Total saldo aktif', rupiah(net), 'wallet', '', `<strong>${state.wallets.filter(w => !w.isArchived).length} dompet aktif</strong> · semua akun`) }
      ${metric('Pemasukan bulan ini', rupiah(total.income), 'arrowDown', 'green', `${total.count} transaksi tercatat`) }
      ${metric('Pengeluaran bulan ini', rupiah(total.expense), 'arrowUp', 'red', `Rasio pengeluaran ${percent(total.expense, total.income)}% dari pemasukan`) }
      ${metric('Sisa anggaran', rupiah(remaining), 'pie', 'amber', `${budgets.length} kategori memiliki batas`) }
    </section>
    <section class="dashboard-grid">
      <article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Arus kas</h2><p class="panel-subtitle">Perbandingan pemasukan dan pengeluaran selama 6 bulan</p></div><div class="chart-legend"><span><i class="legend-dot"></i>Masuk</span><span><i class="legend-dot orange"></i>Keluar</span></div></div>
        <div class="bar-chart"><div class="y-labels"><span>${number(maxChart)}</span><span>${number(maxChart*.75)}</span><span>${number(maxChart*.5)}</span><span>${number(maxChart*.25)}</span><span>0</span></div><div class="chart-plot">${chartMonths.map((m, i) => `<div class="chart-month"><span class="bar" style="height:${Math.max(2,m.income/maxChart*100)}%" title="Pemasukan ${rupiah(m.income)}"></span><span class="bar expense" style="height:${Math.max(2,m.expense/maxChart*100)}%" title="Pengeluaran ${rupiah(m.expense)}"></span><span class="chart-month-label">${m.label}</span></div>`).join('')}</div></div>
      </article>
      <article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Pengeluaran per kategori</h2><p class="panel-subtitle">Distribusi untuk ${monthLabel(key)}</p></div><button class="btn btn-quiet btn-sm" data-route="budget">Detail</button></div>
        ${expenseByCat.length ? `<div class="donut-wrap"><div class="donut" style="background:${donut}"><div class="donut-center"><strong>${rupiah(expSum)}</strong><span>Total keluar</span></div></div><div class="legend-list">${expenseByCat.map((cat,i) => `<div class="legend-row"><span class="legend-label"><i class="legend-swatch" style="background:${colors[i]}"></i><span>${escapeHtml(cat.name)}</span></span><strong>${percent(cat.spent,expSum)}%</strong></div>`).join('')}</div></div>` : `<div class="empty-state" style="min-height:160px"><div class="empty-illustration">${icon('pie')}</div><strong>Belum ada pengeluaran bulan ini</strong><p>Grafik kategori akan terisi setelah transaksi dicatat.</p></div>`}
      </article>
    </section>
    <section class="lower-grid">
      <article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Transaksi terbaru</h2><p class="panel-subtitle">Aktivitas terakhir di semua dompet</p></div><button class="btn btn-quiet btn-sm" data-route="transactions">Semua transaksi ${icon('arrowRight')}</button></div>${transactionRows(state, recent)}</article>
      <article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Pantauan anggaran</h2><p class="panel-subtitle">Batas kategori bulan berjalan</p></div><button class="btn btn-quiet btn-sm" data-route="budget">Kelola</button></div>
        ${budgets.length ? budgets.map(item => `<div class="budget-item"><div class="budget-meta"><strong>${escapeHtml(item.name)}</strong><span>${rupiah(item.spent)} / ${rupiah(item.targetLimit)}</span></div><div class="progress-track"><div class="progress-fill ${item.pct >= 100 ? 'over' : item.pct >= 80 ? 'warn' : ''}" style="width:${clamp(item.pct)}%"></div></div><div class="budget-foot">${item.pct >= 100 ? `Melebihi batas ${rupiah(Math.abs(item.remaining))}` : `${item.pct}% terpakai · sisa ${rupiah(item.remaining)}`}</div></div>`).join('') : `<div class="empty-state"><div class="empty-illustration">${icon('pie')}</div><strong>Belum ada batas anggaran</strong><p>Tetapkan batas belanja per kategori untuk membantu menjaga pengeluaran.</p><button class="btn btn-primary btn-sm" data-route="budget">Atur anggaran</button></div>`}
      </article>
    </section>`;
}

function transactionsPage(state, ui) {
  const filters = ui.filters || { search: '', type: 'all', month: monthKey() };
  const search = String(filters.search || '').toLowerCase();
  const rows = sortRecent(state.transactions).filter(tx => {
    const cat = getCategory(state, tx.categoryId).name.toLowerCase();
    const wallet = getWallet(state, tx.walletId).name.toLowerCase();
    const matchesSearch = !search || `${cat} ${wallet} ${tx.description || ''}`.toLowerCase().includes(search);
    const matchesType = filters.type === 'all' || tx.type === filters.type;
    const matchesMonth = filters.month === 'all' || inMonth(tx.date, filters.month);
    return matchesSearch && matchesType && matchesMonth;
  });
  const totals = { income: sum(rows.filter(tx => tx.type === 'income').map(tx => tx.amount)), expense: sum(rows.filter(tx => tx.type === 'expense').map(tx => tx.amount)) };
  const actions = `<button class="btn btn-outline" data-action="export-csv">${icon('download')} Ekspor CSV</button><button class="btn btn-outline" data-action="print-page">${icon('file')} Cetak / PDF</button><button class="btn btn-primary" data-action="add-transaction">${icon('plus')} Tambah transaksi</button>`;
  const months = [...new Set(state.transactions.map(tx => String(tx.date).slice(0,7)))].sort().reverse();
  return `${pageHeading('Transaksi', 'Semua pemasukan dan pengeluaran dari dompet Anda.', actions)}
    <div class="panel panel-pad" style="margin-bottom:15px"><div class="filters"><div class="search-field">${icon('search')}<input class="field" id="txSearch" type="search" placeholder="Cari kategori, dompet, atau catatan..." value="${escapeHtml(filters.search)}"></div><select class="field" id="txTypeFilter" style="max-width:150px"><option value="all" ${filters.type==='all'?'selected':''}>Semua jenis</option><option value="income" ${filters.type==='income'?'selected':''}>Pemasukan</option><option value="expense" ${filters.type==='expense'?'selected':''}>Pengeluaran</option></select><select class="field" id="txMonthFilter" style="max-width:175px"><option value="all" ${filters.month==='all'?'selected':''}>Semua bulan</option>${months.map(m=>`<option value="${m}" ${filters.month===m?'selected':''}>${monthLabel(m)}</option>`).join('')}</select><button class="btn btn-outline btn-sm" data-action="clear-tx-filter">Reset filter</button></div><div class="small muted">${rows.length} transaksi · Pemasukan <strong style="color:var(--success)">${rupiah(totals.income)}</strong> · Pengeluaran <strong style="color:var(--danger)">${rupiah(totals.expense)}</strong> · Selisih <strong>${rupiah(totals.income-totals.expense)}</strong></div></div>
    <article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Riwayat transaksi</h2><p class="panel-subtitle">Pilih transaksi untuk mengubah atau menghapus catatan.</p></div><span class="pill pill-primary">${rows.length} data</span></div>${transactionRows(state, rows)}</article>`;
}

function budgetPage(state) {
  const key = monthKey();
  const expenses = state.categories.filter(cat => cat.type === 'expense');
  const incomes = state.categories.filter(cat => cat.type === 'income');
  const budgetRows = expenses.map(cat => {
    const spent = sum(state.transactions.filter(tx => tx.categoryId === cat.id && tx.type === 'expense' && inMonth(tx.date,key)).map(tx => tx.amount));
    return { ...cat, spent, remaining: Number(cat.targetLimit || 0)-spent, pct: percent(spent, cat.targetLimit) };
  });
  return `${pageHeading('Budget Planner', `Pantau batas pengeluaran kategori untuk ${monthLabel(key)}.`, `<button class="btn btn-primary" data-action="add-category">${icon('plus')} Tambah kategori</button>`)}
    <section class="metric-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))"><article class="metric-card"><div class="metric-top"><span class="metric-label">Total batas bulanan</span><span class="metric-icon">${icon('pie')}</span></div><div class="metric-value">${rupiah(sum(expenses.map(cat=>cat.targetLimit)))}</div><div class="metric-foot">Akumulasi seluruh kategori</div></article><article class="metric-card red"><div class="metric-top"><span class="metric-label">Pengeluaran bulan ini</span><span class="metric-icon">${icon('arrowUp')}</span></div><div class="metric-value">${rupiah(sum(budgetRows.map(row=>row.spent)))}</div><div class="metric-foot">Dari ${expenses.length} kategori pengeluaran</div></article><article class="metric-card green"><div class="metric-top"><span class="metric-label">Sisa batas anggaran</span><span class="metric-icon">${icon('check')}</span></div><div class="metric-value">${rupiah(sum(budgetRows.map(row=>row.remaining)))}</div><div class="metric-foot">Dapat bernilai negatif jika melewati batas</div></article></section>
    <section class="dashboard-grid"><article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Progress anggaran</h2><p class="panel-subtitle">Pengeluaran dibanding batas setiap kategori</p></div><span class="pill pill-primary">${monthLabel(key)}</span></div>
      ${budgetRows.length ? budgetRows.map(row => `<div class="budget-item"><div class="budget-meta"><div><strong>${escapeHtml(row.name)}</strong>${row.isDefault ? ' <span class="pill pill-neutral">Bawaan</span>' : ''}</div><span>${rupiah(row.spent)} / ${rupiah(row.targetLimit)}</span></div><div class="progress-track" style="height:9px"><div class="progress-fill ${row.pct>=100?'over':row.pct>=80?'warn':''}" style="width:${clamp(row.pct)}%"></div></div><div class="budget-foot">${row.targetLimit > 0 ? `${row.pct}% digunakan · ${row.remaining >= 0 ? `tersisa ${rupiah(row.remaining)}` : `melebihi ${rupiah(Math.abs(row.remaining))}`}` : 'Belum diberi batas bulanan'} <span style="float:right"><button class="btn btn-quiet btn-sm" data-action="edit-category" data-id="${row.id}">Ubah</button>${row.isDefault ? '' : `<button class="btn btn-quiet btn-sm" data-action="delete-category" data-id="${row.id}">Hapus</button>`}</span></div></div>`).join('') : `<div class="empty-state"><div class="empty-illustration">${icon('pie')}</div><strong>Belum ada kategori pengeluaran</strong><p>Tambahkan kategori pertama untuk mulai menyusun batas bulanan.</p><button class="btn btn-primary btn-sm" data-action="add-category">Tambah kategori</button></div>`}
    </article><article class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Kategori pemasukan</h2><p class="panel-subtitle">Kelompok untuk mencatat uang masuk</p></div><button class="btn btn-outline btn-sm" data-action="add-category" data-type="income">Tambah</button></div>
      ${incomes.map(cat=>`<div class="budget-item" style="display:flex;align-items:center;justify-content:space-between"><div class="tx-category"><span class="category-icon">${icon(categoryIcon(cat.name))}</span><div><strong>${escapeHtml(cat.name)}</strong><small>${cat.isDefault?'Kategori bawaan':'Kategori tambahan'}</small></div></div><div class="row-actions"><button class="icon-button" data-action="edit-category" data-id="${cat.id}" aria-label="Edit kategori">${icon('edit')}</button>${cat.isDefault?'':`<button class="icon-button" data-action="delete-category" data-id="${cat.id}" aria-label="Hapus kategori">${icon('trash')}</button>`}</div></div>`).join('')}
      <div class="demo-note">Kategori bawaan tetap tersedia. Kategori yang sudah dipakai transaksi tidak dapat dihapus sampai catatan terkait dipindahkan atau dihapus.</div>
    </article></section>`;
}

function walletsPage(state) {
  const activeWallets = state.wallets.filter(w => !w.isArchived);
  const total = sum(activeWallets.map(w => walletBalance(state,w.id)));
  const transfers = [...state.transfers].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,6);
  return `${pageHeading('Dompet', 'Pisahkan saldo rekening, uang tunai, dan e-wallet.', `<button class="btn btn-outline" data-action="transfer" ${activeWallets.length<2?'disabled':''}>${icon('arrows')} Transfer saldo</button><button class="btn btn-primary" data-action="add-wallet">${icon('plus')} Tambah dompet</button>`)}
    <section class="metric-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))"><article class="metric-card"><div class="metric-top"><span class="metric-label">Total saldo</span><span class="metric-icon">${icon('wallet')}</span></div><div class="metric-value">${rupiah(total)}</div><div class="metric-foot">Dari ${activeWallets.length} dompet aktif</div></article><article class="metric-card green"><div class="metric-top"><span class="metric-label">Dompet utama</span><span class="metric-icon">${icon('bank')}</span></div><div class="metric-value" style="font-size:18px">${escapeHtml(state.wallets.find(w=>w.isDefault)?.name || 'Belum dipilih')}</div><div class="metric-foot">Tujuan awal pencatatan</div></article><article class="metric-card amber"><div class="metric-top"><span class="metric-label">Dompet diarsipkan</span><span class="metric-icon">${icon('archive')}</span></div><div class="metric-value">${state.wallets.filter(w=>w.isArchived).length}</div><div class="metric-foot">Tidak dihitung dalam saldo aktif</div></article></section>
    <div class="wallet-grid">${state.wallets.map(w=>`<article class="panel wallet-card" style="${w.isArchived?'opacity:.58':''}"><div class="wallet-card-head"><span class="category-icon">${icon(walletIcon(w.type))}</span><div style="display:flex;gap:5px;flex-wrap:wrap">${w.isDefault?'<span class="pill pill-primary">Utama</span>':''}${w.isArchived?'<span class="pill pill-neutral">Arsip</span>':''}</div></div><div class="wallet-balance">${rupiah(walletBalance(state,w.id))}</div><div class="wallet-type">${escapeHtml(walletType(w.type))} · ${escapeHtml(w.name)}</div><div class="wallet-actions"><button class="btn btn-outline btn-sm" data-action="edit-wallet" data-id="${w.id}">${icon('edit')} Edit</button>${!w.isDefault&&!w.isArchived?`<button class="btn btn-quiet btn-sm" data-action="default-wallet" data-id="${w.id}">Jadikan utama</button>`:''}${!w.isDefault ? `<button class="btn btn-quiet btn-sm" data-action="archive-wallet" data-id="${w.id}">${w.isArchived?'Aktifkan':'Arsipkan'}</button>` : ''}${!w.isDefault?`<button class="btn btn-quiet btn-sm" data-action="delete-wallet" data-id="${w.id}">${icon('trash')}</button>`:''}</div></article>`).join('')}</div>
    <article class="panel panel-pad" style="margin-top:16px"><div class="panel-head"><div><h2 class="panel-title">Transfer antar dompet</h2><p class="panel-subtitle">Perpindahan saldo tidak dihitung sebagai pemasukan atau pengeluaran.</p></div></div>${transfers.length?`<div class="table-wrap"><table><thead><tr><th>Dari</th><th>Ke</th><th>Tanggal</th><th>Catatan</th><th style="text-align:right">Jumlah</th><th></th></tr></thead><tbody>${transfers.map(t=>`<tr><td>${escapeHtml(getWallet(state,t.fromWalletId).name)}</td><td>${escapeHtml(getWallet(state,t.toWalletId).name)}</td><td>${dateLabel(t.date)}</td><td>${escapeHtml(t.note||'—')}</td><td style="text-align:right" class="amount">${rupiah(t.amount)}</td><td><button class="icon-button" data-action="delete-transfer" data-id="${t.id}" aria-label="Hapus transfer">${icon('trash')}</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty-state" style="min-height:130px"><div class="empty-illustration">${icon('arrows')}</div><strong>Belum ada transfer</strong><p>Transfer akan muncul di sini setelah saldo dipindahkan antar dompet.</p></div>`}</article>`;
}

function recurringPage(state) {
  const rows = state.recurring;
  return `${pageHeading('Transaksi Berulang', 'Simpan aturan tagihan dan pemasukan rutin agar mudah dipantau.', `<button class="btn btn-primary" data-action="add-recurring">${icon('plus')} Tambah aturan</button>`)}
    ${rows.length?`<div class="recurring-grid">${rows.map(row=>{const cat=getCategory(state,row.categoryId);const wallet=getWallet(state,row.walletId);const schedule=row.frequency==='weekly'?'Setiap pekan':`Setiap tanggal ${row.dayOfMonth||'mulai'}`;return `<article class="panel recurring-card" style="${row.isActive?'':'opacity:.6'}"><div class="panel-head"><div><h3>${escapeHtml(row.description||cat.name)}</h3><p class="panel-subtitle">${escapeHtml(cat.name)} · ${escapeHtml(wallet.name)}</p></div><span class="pill ${row.type==='income'?'pill-income':'pill-expense'}">${row.type==='income'?'Pemasukan':'Pengeluaran'}</span></div><div class="recurring-value">${rupiah(row.amount)}</div><div class="small muted">${schedule} · ${row.frequency==='weekly'?'Mingguan':'Bulanan'}</div><div class="recurring-foot">${row.isActive?'Aktif':'Dijeda'}${row.endDate?` · Berakhir ${dateLabel(row.endDate)}`:''}<div class="wallet-actions"><button class="btn btn-outline btn-sm" data-action="edit-recurring" data-id="${row.id}">Edit</button><button class="btn btn-quiet btn-sm" data-action="toggle-recurring" data-id="${row.id}">${row.isActive?'Jeda':'Aktifkan'}</button><button class="btn btn-quiet btn-sm" data-action="delete-recurring" data-id="${row.id}">${icon('trash')}</button></div></div></article>`;}).join('')}</div>`:`<article class="panel"><div class="empty-state"><div class="empty-illustration">${icon('repeat')}</div><strong>Belum ada transaksi berulang</strong><p>Catat aturan gaji, cicilan, tagihan listrik, atau langganan bulanan Anda.</p><button class="btn btn-primary btn-sm" data-action="add-recurring">Buat aturan pertama</button></div></article>`}
    <div class="demo-note" style="margin-top:15px">Pada versi statis, aturan berulang hanya disimpan dan ditampilkan sebagai pengingat. Sistem tidak menjalankan transaksi otomatis di latar belakang.</div>`;
}

function goalsPage(state) {
  const rows = state.goals;
  const totalTarget = sum(rows.map(g=>g.targetAmount));
  const totalSaved = sum(rows.map(g=>g.saved));
  return `${pageHeading('Target Tabungan', 'Rencanakan tujuan finansial dan pantau progresnya.', `<button class="btn btn-primary" data-action="add-goal">${icon('plus')} Target baru</button>`)}
    <section class="metric-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))"><article class="metric-card"><div class="metric-top"><span class="metric-label">Total target</span><span class="metric-icon">${icon('target')}</span></div><div class="metric-value">${rupiah(totalTarget)}</div><div class="metric-foot">${rows.length} tujuan tabungan</div></article><article class="metric-card green"><div class="metric-top"><span class="metric-label">Sudah terkumpul</span><span class="metric-icon">${icon('check')}</span></div><div class="metric-value">${rupiah(totalSaved)}</div><div class="metric-foot">${percent(totalSaved,totalTarget)}% dari seluruh target</div></article><article class="metric-card amber"><div class="metric-top"><span class="metric-label">Kekurangan</span><span class="metric-icon">${icon('coin')}</span></div><div class="metric-value">${rupiah(Math.max(0,totalTarget-totalSaved))}</div><div class="metric-foot">Sisa untuk mencapai semua tujuan</div></article></section>
    ${rows.length?`<div class="goal-grid">${rows.map(goal=>{const pct=percent(goal.saved,goal.targetAmount);return `<article class="panel goal-card"><div class="panel-head"><div><span class="eyebrow">${pct>=100?'TARGET TERCAPAI':'TUJUAN TABUNGAN'}</span><h3 style="margin-top:7px">${escapeHtml(goal.name)}</h3></div><span class="pill ${pct>=100?'pill-income':'pill-primary'}">${clamp(pct)}%</span></div><div class="goal-amount">${rupiah(goal.saved)}</div><div class="small muted">dari ${rupiah(goal.targetAmount)}</div><div class="goal-progress"><div class="progress-track" style="height:9px"><div class="progress-fill ${pct>=100?'':' ' }" style="width:${clamp(pct)}%"></div></div><div class="goal-details"><span>${goal.deadline?`Target ${dateLabel(goal.deadline)}`:'Tanpa tenggat'}</span><strong>${rupiah(Math.max(0,goal.targetAmount-goal.saved))} lagi</strong></div></div><div class="wallet-actions"><button class="btn btn-primary btn-sm" data-action="contribute-goal" data-id="${goal.id}">${icon('plus')} Tambah dana</button><button class="btn btn-outline btn-sm" data-action="edit-goal" data-id="${goal.id}">Edit</button><button class="btn btn-quiet btn-sm" data-action="delete-goal" data-id="${goal.id}">${icon('trash')}</button></div></article>`;}).join('')}</div>`:`<article class="panel"><div class="empty-state"><div class="empty-illustration">${icon('target')}</div><strong>Belum ada target tabungan</strong><p>Buat tujuan seperti dana darurat, biaya pendidikan, atau liburan.</p><button class="btn btn-primary btn-sm" data-action="add-goal">Buat target</button></div></article>`}`;
}

function profilePage(state) {
  return `${pageHeading('Edit Profil', 'Kelola identitas yang ditampilkan pada aplikasi ini.', '')}
    <div class="profile-layout"><section class="panel"><div class="profile-hero">${avatar(state.user)}<div><h3>${escapeHtml(state.user.name)}</h3><p>${escapeHtml(state.user.email)} · Profil lokal</p></div></div><form id="profileForm" class="panel-pad"><div class="form-grid"><div class="form-field full"><label for="profileName">Nama tampilan</label><input class="field" id="profileName" name="name" value="${escapeHtml(state.user.name)}" maxlength="70" required></div><div class="form-field full"><label for="profileEmail">Alamat email</label><input class="field" id="profileEmail" name="email" type="email" value="${escapeHtml(state.user.email)}" required><span class="form-hint">Email hanya digunakan sebagai label profil pada perangkat ini.</span></div><div class="form-field full"><label for="profileAvatar">Foto profil</label><input class="field" id="profileAvatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp"><span class="form-hint">Format JPG, PNG, atau WEBP. Foto disimpan di browser ini; ukuran disarankan di bawah 1 MB.</span>${state.user.avatar?`<button class="btn btn-quiet btn-sm" type="button" style="margin-top:8px" data-action="remove-avatar">${icon('trash')} Hapus foto profil</button>`:''}</div></div><div style="display:flex;justify-content:flex-end;margin-top:18px"><button class="btn btn-primary" type="submit">Simpan profil</button></div></form></section>
    <div style="display:grid;gap:16px"><section class="panel panel-pad"><div class="panel-head"><div><h2 class="panel-title">Preferensi tampilan</h2><p class="panel-subtitle">Atur kenyamanan saat menggunakan Budgetku.</p></div></div><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><strong style="font-size:11px">Tema aplikasi</strong><div class="small muted">Mode gelap atau terang</div></div><button class="btn btn-outline btn-sm" data-action="toggle-theme">${icon('moon')} Ganti tema</button></div></section>
    <section class="panel panel-pad danger-zone"><div class="panel-head"><div><h2 class="panel-title">Zona pengaturan data</h2><p class="panel-subtitle">Tindakan untuk data lokal pada browser ini.</p></div><span class="pill pill-expense">Perhatian</span></div><p class="danger-copy">Reset demo akan mengembalikan transaksi, dompet, kategori, aturan berulang, dan target ke data contoh awal. Tindakan ini tidak dapat dibatalkan.</p><button class="btn btn-outline" data-action="reset-demo">${icon('refresh')} Reset seluruh data demo</button><hr style="border:0;border-top:1px solid var(--line);margin:19px 0"><p class="danger-copy">Hapus profil dan seluruh catatan Budgetku yang tersimpan di browser ini.</p><button class="btn btn-danger" data-action="delete-local-data">${icon('trash')} Hapus seluruh data lokal</button><hr style="border:0;border-top:1px solid var(--line);margin:19px 0"><p class="danger-copy">Keluar akan mengakhiri sesi tampilan. Data tetap berada di penyimpanan browser sampai Anda menghapusnya.</p><button class="btn btn-danger" data-action="logout">${icon('logout')} Keluar dari aplikasi</button></section></div></div>`;
}

export function renderApp(state, ui) {
  if (!state.authenticated) return authView(state, ui);
  let content = '';
  switch (ui.route) {
    case 'transactions': content = transactionsPage(state, ui); break;
    case 'budget': content = budgetPage(state); break;
    case 'wallets': content = walletsPage(state); break;
    case 'recurring': content = recurringPage(state); break;
    case 'goals': content = goalsPage(state); break;
    case 'profile': content = profilePage(state); break;
    default: content = dashboardPage(state);
  }
  return shellView(state, ui, content);
}

export { getCategory, getWallet, walletType, walletIcon, categoryIcon };
