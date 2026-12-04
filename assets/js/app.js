import { loadState, saveState, freshState, makeId, today } from './store.js';
import { renderApp, walletBalance, totalsForMonth, getCategory, getWallet } from './views.js';
import { icon, rupiah, dateLabel, monthKey, escapeHtml, percent, clamp } from './utils.js';

let state = loadState();
function storageGet(key, fallback = '') { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
function storageSet(key, value) { try { localStorage.setItem(key, value); } catch (error) { console.warn('Preferensi browser tidak dapat disimpan.', error); } }
function storageRemove(key) { try { localStorage.removeItem(key); } catch (error) { console.warn('Data browser tidak dapat dihapus.', error); } }
const ui = {
  route: location.hash.replace('#', '') || 'dashboard',
  theme: storageGet('budgetku-theme', 'light'),
  collapsed: storageGet('budgetku-sidebar') === '1',
  mobileOpen: false,
  authMode: 'login',
  filters: { search: '', type: 'all', month: monthKey() }
};

const app = document.getElementById('app');
const modalRoot = document.getElementById('modalRoot');
const toastRegion = document.getElementById('toastRegion');

function persist() {
  if (!saveState(state)) toast('Penyimpanan browser penuh atau tidak tersedia. Data mungkin tidak tersimpan.', 'error');
}
function render() {
  document.body.dataset.theme = ui.theme;
  app.innerHTML = renderApp(state, ui);
  document.title = `${routeTitle(ui.route)} — Budgetku`;
}
function routeTitle(route) {
  return ({ dashboard: 'Dashboard', transactions: 'Transaksi', budget: 'Budget Planner', wallets: 'Dompet', recurring: 'Transaksi Berulang', goals: 'Target Tabungan', profile: 'Edit Profil' })[route] || 'Budgetku';
}
function toast(message, type = 'success') {
  const node = document.createElement('div');
  node.className = `toast ${type === 'error' ? 'error' : ''}`;
  node.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
  toastRegion.append(node);
  window.setTimeout(() => node.remove(), 3400);
}
function navigate(route) {
  const allowed = ['dashboard', 'transactions', 'budget', 'wallets', 'recurring', 'goals', 'profile'];
  ui.route = allowed.includes(route) ? route : 'dashboard';
  ui.mobileOpen = false;
  if (location.hash !== `#${ui.route}`) history.replaceState(null, '', `#${ui.route}`);
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function closeModal() { modalRoot.innerHTML = ''; document.body.style.overflow = ''; }
function openModal({ title, subtitle = '', entity, recordId = '', body, submitText = 'Simpan' }) {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><div><h2 id="modalTitle">${escapeHtml(title)}</h2><p>${escapeHtml(subtitle)}</p></div><button class="icon-button" type="button" data-action="close-modal" aria-label="Tutup">${icon('close')}</button></div><form id="entityForm" data-entity="${entity}" data-record-id="${recordId}" novalidate><div class="modal-body">${body}</div><div class="modal-foot"><button class="btn btn-outline" type="button" data-action="close-modal">Batal</button><button class="btn btn-primary" type="submit">${submitText}</button></div></form></section></div>`;
  document.body.style.overflow = 'hidden';
  const first = modalRoot.querySelector('input:not([type="hidden"]),select,textarea');
  first?.focus({ preventScroll: true });
}
function formField(label, name, control, hint = '', full = false) {
  return `<div class="form-field ${full ? 'full' : ''}"><label for="f-${name}">${label}</label>${control}${hint ? `<span class="form-hint">${hint}</span>` : ''}</div>`;
}
function input(name, value = '', type = 'text', options = {}) {
  const attrs = [options.required ? 'required' : '', options.min !== undefined ? `min="${options.min}"` : '', options.max !== undefined ? `max="${options.max}"` : '', options.step !== undefined ? `step="${options.step}"` : '', options.maxlength ? `maxlength="${options.maxlength}"` : '', options.placeholder ? `placeholder="${escapeHtml(options.placeholder)}"` : '', options.readonly ? 'readonly' : '', options.disabled ? 'disabled' : ''].filter(Boolean).join(' ');
  return `<input class="field" id="f-${name}" name="${name}" type="${type}" value="${escapeHtml(value)}" ${attrs}>`;
}
function select(name, entries, selected, required = true) {
  return `<select class="field" id="f-${name}" name="${name}" ${required ? 'required' : ''}>${entries.map(item => `<option value="${escapeHtml(item.value)}" ${String(item.value) === String(selected) ? 'selected' : ''}>${escapeHtml(item.label)}</option>`).join('')}</select>`;
}
function amountField(label, name, value = '', full = false) {
  return formField(label, name, `<div style="position:relative"><span style="position:absolute;left:11px;top:10px;color:var(--muted);font-size:10px">Rp</span>${input(name, value, 'number', { required: true, min: 1, step: 1000, placeholder: '0' }).replace('class="field"', 'class="field" style="padding-left:34px"')}</div>`, 'Masukkan nominal dalam Rupiah tanpa titik pemisah.', full);
}
function walletEntries(state, includeArchived = false) {
  return state.wallets.filter(w => includeArchived || !w.isArchived).map(w => ({ value: w.id, label: `${w.name}${w.isArchived ? ' (Arsip)' : ''}` }));
}
function categoryEntries(state, type) {
  return state.categories.filter(cat => cat.type === type).map(cat => ({ value: cat.id, label: cat.name }));
}
function transactionModal(record = null) {
  const type = record?.type || 'expense';
  const wallets = walletEntries(state);
  const categories = categoryEntries(state, type);
  const body = `<div class="form-grid">
    ${formField('Jenis transaksi', 'type', select('type', [{value:'expense',label:'Pengeluaran'},{value:'income',label:'Pemasukan'}], type))}
    ${formField('Tanggal transaksi', 'date', input('date', record?.date || today(), 'date', { required: true }))}
    ${formField('Dompet', 'walletId', select('walletId', wallets, record?.walletId || state.wallets.find(w=>w.isDefault && !w.isArchived)?.id || wallets[0]?.value))}
    ${formField('Kategori', 'categoryId', select('categoryId', categories, record?.categoryId || categories[0]?.value))}
    ${amountField('Jumlah', 'amount', record?.amount || '', true)}
    ${formField('Catatan', 'description', `<input class="field" id="f-description" name="description" maxlength="180" placeholder="Contoh: Belanja kebutuhan bulanan" value="${escapeHtml(record?.description || '')}">`, '', true)}
  </div>`;
  openModal({ title: record ? 'Ubah transaksi' : 'Tambah transaksi', subtitle: 'Catat arus uang pada dompet dan kategori yang sesuai.', entity: 'transaction', recordId: record?.id || '', body });
  modalRoot.querySelector('#f-type')?.addEventListener('change', event => {
    const list = categoryEntries(state, event.target.value);
    const control = modalRoot.querySelector('#f-categoryId');
    control.innerHTML = list.map(item => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`).join('');
  });
}
function categoryModal(record = null, presetType = 'expense') {
  const type = record?.type || presetType;
  const category = record || { name: '', targetLimit: '' };
  const body = `<div class="form-grid">${formField('Nama kategori', 'name', input('name', category.name, 'text', { required: true, maxlength: 70, placeholder: 'Contoh: Pendidikan', readonly: !!record?.isDefault }))}${formField('Jenis kategori', 'type', select('type', [{value:'expense',label:'Pengeluaran'},{value:'income',label:'Pemasukan'}], type, true))}${amountField('Batas anggaran bulanan', 'targetLimit', category.targetLimit || '', true)}<div class="form-field full"><span class="form-hint">Batas anggaran terutama digunakan untuk kategori pengeluaran. Isi 0 jika tidak ingin menetapkan batas.</span></div></div>`;
  openModal({ title: record ? 'Ubah kategori' : 'Tambah kategori', subtitle: 'Kategori membantu mengelompokkan transaksi.', entity: 'category', recordId: record?.id || '', body });
  if (record?.isDefault) modalRoot.querySelector('#f-type').disabled = true;
}
function walletModal(record = null) {
  const body = `<div class="form-grid">${formField('Nama dompet', 'name', input('name', record?.name || '', 'text', { required: true, maxlength: 70, placeholder: 'Contoh: Rekening tabungan' }), '', true)}${formField('Jenis dompet', 'type', select('type', [{value:'bank',label:'Rekening bank'},{value:'cash',label:'Tunai'},{value:'ewallet',label:'E-Wallet'},{value:'other',label:'Lainnya'}], record?.type || 'bank'))}${amountField('Saldo awal', 'openingBalance', record?.openingBalance ?? 0, true)}</div>`;
  openModal({ title: record ? 'Ubah dompet' : 'Tambah dompet', subtitle: 'Saldo berjalan dihitung dari saldo awal, transaksi, dan transfer.', entity: 'wallet', recordId: record?.id || '', body });
}
function transferModal() {
  const wallets = walletEntries(state);
  const body = `<div class="form-grid">${formField('Dari dompet', 'fromWalletId', select('fromWalletId', wallets, wallets[0]?.value))}${formField('Ke dompet', 'toWalletId', select('toWalletId', wallets, wallets[1]?.value))}${amountField('Jumlah transfer', 'amount', '', true)}${formField('Tanggal transfer', 'date', input('date', today(), 'date', { required: true }))}${formField('Catatan', 'note', input('note', '', 'text', { maxlength: 140, placeholder: 'Opsional' }), '', true)}</div>`;
  openModal({ title: 'Transfer antar dompet', subtitle: 'Transfer hanya memindahkan saldo, bukan pemasukan atau pengeluaran.', entity: 'transfer', body });
}
function recurringModal(record = null) {
  const type = record?.type || 'expense';
  const walletList = walletEntries(state);
  const cats = categoryEntries(state, type);
  const body = `<div class="form-grid">${formField('Jenis', 'type', select('type', [{value:'expense',label:'Pengeluaran'},{value:'income',label:'Pemasukan'}], type))}${formField('Frekuensi', 'frequency', select('frequency', [{value:'monthly',label:'Bulanan'},{value:'weekly',label:'Mingguan'}], record?.frequency || 'monthly'))}${formField('Dompet', 'walletId', select('walletId', walletList, record?.walletId || walletList[0]?.value))}${formField('Kategori', 'categoryId', select('categoryId', cats, record?.categoryId || cats[0]?.value))}${amountField('Jumlah', 'amount', record?.amount || '', true)}${formField('Nama / catatan', 'description', input('description', record?.description || '', 'text', { maxlength: 140, placeholder: 'Mis. Internet rumah' }), '', true)}${formField('Tanggal mulai', 'startDate', input('startDate', record?.startDate || today(), 'date', { required: true }))}${formField('Tanggal dalam bulan', 'dayOfMonth', input('dayOfMonth', record?.dayOfMonth || 1, 'number', { min: 1, max: 31 }), 'Dipakai untuk frekuensi bulanan.')}${formField('Tanggal berakhir', 'endDate', input('endDate', record?.endDate || '', 'date'), 'Kosongkan jika tidak ada batas akhir.', true)}</div>`;
  openModal({ title: record ? 'Ubah transaksi berulang' : 'Aturan transaksi berulang', subtitle: 'Pada versi statis, aturan menjadi pengingat dan tidak diproses otomatis.', entity: 'recurring', recordId: record?.id || '', body });
  modalRoot.querySelector('#f-type')?.addEventListener('change', event => {
    const list = categoryEntries(state, event.target.value);
    modalRoot.querySelector('#f-categoryId').innerHTML = list.map(item => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`).join('');
  });
  modalRoot.querySelector('#f-frequency')?.addEventListener('change', event => {
    const day = modalRoot.querySelector('#f-dayOfMonth')?.closest('.form-field');
    if (day) day.style.display = event.target.value === 'monthly' ? '' : 'none';
  });
}
function goalModal(record = null) {
  const body = `<div class="form-grid">${formField('Nama target', 'name', input('name', record?.name || '', 'text', { required: true, maxlength: 70, placeholder: 'Contoh: Dana darurat' }), '', true)}${amountField('Nominal target', 'targetAmount', record?.targetAmount || '', true)}${formField('Tenggat (opsional)', 'deadline', input('deadline', record?.deadline || '', 'date'), 'Tanggal target penyelesaian.', true)}</div>`;
  openModal({ title: record ? 'Ubah target tabungan' : 'Target tabungan baru', subtitle: 'Tentukan nominal dan tanggal tujuan finansial Anda.', entity: 'goal', recordId: record?.id || '', body });
}
function contributionModal(goal) {
  const body = `<div class="form-grid"><div class="form-field full"><div class="demo-note" style="margin:0">${escapeHtml(goal.name)} · sudah terkumpul <strong>${rupiah(goal.saved)}</strong> dari ${rupiah(goal.targetAmount)}</div></div>${amountField('Jumlah dana ditambahkan', 'amount', '', true)}${formField('Tanggal', 'date', input('date', today(), 'date', { required: true }))}${formField('Catatan', 'note', input('note', '', 'text', { maxlength: 120, placeholder: 'Contoh: Sisihan gaji' }), '', true)}</div>`;
  openModal({ title: 'Tambah dana tabungan', subtitle: 'Catatan kontribusi akan menambah saldo target ini.', entity: 'contribution', recordId: goal.id, body });
}

function setSession(email, name = '') {
  if (name) state.user.name = name;
  if (email) state.user.email = email;
  state.authenticated = true;
  persist();
  navigate('dashboard');
  toast('Sesi Budgetku aktif di browser ini.');
}
function getById(list, id) { return list.find(item => item.id === id); }
function confirmAction(message) { return window.confirm(message); }
function handleClick(event) {
  const routeEl = event.target.closest('[data-route]');
  if (routeEl) {
    event.preventDefault();
    navigate(routeEl.dataset.route);
    return;
  }
  const authMode = event.target.closest('[data-auth-mode]');
  if (authMode) { ui.authMode = authMode.dataset.authMode; render(); return; }
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) {
    if (event.target.matches('[data-modal-backdrop]')) closeModal();
    return;
  }
  const { action, id } = actionEl.dataset;
  switch (action) {
    case 'demo-login': setSession(state.user.email || 'demo@budgetku.local', state.user.name || 'Pengguna Demo'); break;
    case 'toggle-theme': ui.theme = ui.theme === 'dark' ? 'light' : 'dark'; storageSet('budgetku-theme', ui.theme); render(); break;
    case 'toggle-collapse': ui.collapsed = !ui.collapsed; storageSet('budgetku-sidebar', ui.collapsed ? '1' : '0'); render(); break;
    case 'toggle-mobile': ui.mobileOpen = !ui.mobileOpen; render(); break;
    case 'close-mobile': ui.mobileOpen = false; render(); break;
    case 'close-modal': closeModal(); break;
    case 'logout':
      if (confirmAction('Keluar dari Budgetku? Data Anda tetap tersimpan di browser ini.')) { state.authenticated = false; persist(); ui.authMode = 'login'; closeModal(); render(); }
      break;
    case 'delete-local-data':
      if (confirmAction('Hapus profil dan SELURUH data Budgetku pada browser ini? Tindakan ini tidak dapat dibatalkan.')) {
        storageRemove('budgetku-static-v1');
        state = freshState(); state.authenticated = false; ui.authMode = 'login'; ui.route = 'dashboard'; history.replaceState(null, '', '#dashboard'); closeModal(); render(); toast('Data lokal Budgetku telah dihapus.');
      }
      break;
    case 'reset-demo':
      if (confirmAction('Reset seluruh data demo ke kondisi awal? Perubahan lokal yang ada akan hilang.')) {
        const previousUser = { ...state.user };
        state = freshState(); state.user = previousUser; state.authenticated = true; persist(); ui.route = 'dashboard'; history.replaceState(null, '', '#dashboard'); render(); toast('Data demo dikembalikan ke kondisi awal.');
      }
      break;
    case 'add-transaction': transactionModal(); break;
    case 'edit-transaction': transactionModal(getById(state.transactions, id)); break;
    case 'delete-transaction':
      if (confirmAction('Hapus catatan transaksi ini?')) { state.transactions = state.transactions.filter(tx=>tx.id!==id); persist(); render(); toast('Transaksi dihapus.'); }
      break;
    case 'add-category': categoryModal(null, actionEl.dataset.type || 'expense'); break;
    case 'edit-category': categoryModal(getById(state.categories, id)); break;
    case 'delete-category': {
      const used = state.transactions.some(tx=>tx.categoryId===id) || state.recurring.some(tx=>tx.categoryId===id);
      if (used) { toast('Kategori masih digunakan transaksi atau aturan berulang.', 'error'); break; }
      if (confirmAction('Hapus kategori ini?')) { state.categories = state.categories.filter(cat=>cat.id!==id); persist(); render(); toast('Kategori dihapus.'); }
      break;
    }
    case 'add-wallet': walletModal(); break;
    case 'edit-wallet': walletModal(getById(state.wallets,id)); break;
    case 'default-wallet': {
      const wallet = getById(state.wallets,id);
      if (wallet && !wallet.isArchived) { state.wallets.forEach(w=>w.isDefault=w.id===id); persist(); render(); toast('Dompet utama diperbarui.'); }
      break;
    }
    case 'archive-wallet': {
      const wallet = getById(state.wallets,id);
      if (!wallet) break;
      if (wallet.isDefault) { toast('Pilih dompet utama lain sebelum mengarsipkan dompet ini.', 'error'); break; }
      wallet.isArchived = !wallet.isArchived;
      if (!wallet.isArchived && !state.wallets.some(w=>w.isDefault)) wallet.isDefault = true;
      persist(); render(); toast(wallet.isArchived?'Dompet diarsipkan.':'Dompet diaktifkan.');
      break;
    }
    case 'delete-wallet': {
      const used = state.transactions.some(tx=>tx.walletId===id) || state.transfers.some(tx=>tx.fromWalletId===id || tx.toWalletId===id) || state.recurring.some(tx=>tx.walletId===id);
      if (used) { toast('Dompet memiliki riwayat transaksi. Arsipkan sebagai gantinya.', 'error'); break; }
      if (confirmAction('Hapus dompet ini secara permanen?')) { state.wallets = state.wallets.filter(w=>w.id!==id); persist(); render(); toast('Dompet dihapus.'); }
      break;
    }
    case 'transfer': transferModal(); break;
    case 'delete-transfer':
      if (confirmAction('Hapus riwayat transfer ini? Saldo kedua dompet akan dihitung ulang.')) { state.transfers = state.transfers.filter(t=>t.id!==id); persist(); render(); toast('Transfer dihapus.'); }
      break;
    case 'add-recurring': recurringModal(); break;
    case 'edit-recurring': recurringModal(getById(state.recurring,id)); break;
    case 'toggle-recurring': { const row=getById(state.recurring,id); if(row){row.isActive=!row.isActive;persist();render();toast(row.isActive?'Aturan diaktifkan.':'Aturan dijeda.');} break; }
    case 'delete-recurring': if(confirmAction('Hapus aturan transaksi berulang ini?')){state.recurring=state.recurring.filter(r=>r.id!==id);persist();render();toast('Aturan dihapus.');} break;
    case 'add-goal': goalModal(); break;
    case 'edit-goal': goalModal(getById(state.goals,id)); break;
    case 'contribute-goal': { const goal=getById(state.goals,id); if(goal) contributionModal(goal); break; }
    case 'delete-goal': if(confirmAction('Hapus target tabungan ini beserta riwayat kontribusinya?')){state.goals=state.goals.filter(g=>g.id!==id);persist();render();toast('Target dihapus.');} break;
    case 'remove-avatar': state.user.avatar=''; persist(); render(); toast('Foto profil dihapus.'); break;
    case 'clear-tx-filter': ui.filters={search:'',type:'all',month:'all'}; render(); break;
    case 'export-csv': exportCsv(); break;
    case 'print-page': window.print(); break;
  }
}

function handleAuthSubmit(form) {
  const data = new FormData(form);
  const mode = form.dataset.mode;
  const email = String(data.get('email') || '').trim().toLowerCase();
  const password = String(data.get('password') || '');
  const name = String(data.get('name') || '').trim();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) { toast('Masukkan alamat email yang valid.', 'error'); return; }
  if (password.length < 8) { toast('Kata sandi minimal 8 karakter.', 'error'); return; }
  if (mode === 'register' && !name) { toast('Nama lengkap wajib diisi.', 'error'); return; }
  // Password tidak disimpan. Autentikasi pada versi statis hanya simulasi lokal.
  setSession(email, mode === 'register' ? name : (state.user.name || 'Pengguna'));
  if (mode === 'register') toast('Profil lokal dibuat. Anda dapat mulai mencatat data.');
}

function validISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const [year, month, day] = String(value).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function handleEntitySubmit(form) {
  const data = new FormData(form);
  const entity = form.dataset.entity;
  const id = form.dataset.recordId;
  const value = name => data.get(name);
  const numeric = name => Number(value(name) || 0);
  const requiredAmount = name => Number.isFinite(numeric(name)) && numeric(name) > 0;
  if (entity === 'transaction') {
    if (!requiredAmount('amount')) { toast('Jumlah transaksi harus lebih besar dari 0.', 'error'); return; }
    if (!validISODate(value('date'))) { toast('Tanggal transaksi tidak valid.', 'error'); return; }
    const tx = { id: id || makeId('tx'), type: value('type'), walletId: value('walletId'), categoryId: value('categoryId'), amount: numeric('amount'), date: value('date'), description: String(value('description')||'').trim() };
    if (!getById(state.wallets, tx.walletId) || !getById(state.categories, tx.categoryId) || getCategory(state, tx.categoryId).type !== tx.type) { toast('Dompet atau kategori tidak sesuai dengan jenis transaksi.', 'error'); return; }
    if (id) state.transactions = state.transactions.map(row=>row.id===id?tx:row); else state.transactions.push(tx);
    toast(id ? 'Transaksi diperbarui.' : 'Transaksi ditambahkan.');
  } else if (entity === 'category') {
    const name = String(value('name')||'').trim();
    if (!name) { toast('Nama kategori wajib diisi.', 'error'); return; }
    const type = value('type');
    const targetLimit = Math.max(0, numeric('targetLimit'));
    const existing = getById(state.categories,id);
    const cat = { id:id||makeId('cat'), name: existing?.isDefault ? existing.name : name, type: existing?.isDefault ? existing.type : type, targetLimit, isDefault: existing?.isDefault || false };
    if (existing) state.categories = state.categories.map(row=>row.id===id?cat:row); else state.categories.push(cat);
    toast(id?'Kategori diperbarui.':'Kategori ditambahkan.');
  } else if (entity === 'wallet') {
    const name = String(value('name')||'').trim();
    if (!name) { toast('Nama dompet wajib diisi.', 'error'); return; }
    const wallet = { id:id||makeId('wallet'), name, type:value('type'), openingBalance:numeric('openingBalance'), isDefault:id?getById(state.wallets,id)?.isDefault || false:state.wallets.length===0, isArchived:false };
    if (id) state.wallets = state.wallets.map(row=>row.id===id?{...row,...wallet,isArchived:row.isArchived}:row); else state.wallets.push(wallet);
    toast(id?'Dompet diperbarui.':'Dompet ditambahkan.');
  } else if (entity === 'transfer') {
    const fromWalletId=value('fromWalletId'), toWalletId=value('toWalletId'), amount=numeric('amount');
    if (fromWalletId===toWalletId) { toast('Pilih dua dompet yang berbeda.', 'error'); return; }
    if (!getById(state.wallets, fromWalletId) || !getById(state.wallets, toWalletId) || getWallet(state, fromWalletId).isArchived || getWallet(state, toWalletId).isArchived) { toast('Pilih dompet aktif untuk transfer.', 'error'); return; }
    if (!validISODate(value('date'))) { toast('Tanggal transfer tidak valid.', 'error'); return; }
    if (!requiredAmount('amount')) { toast('Jumlah transfer harus lebih besar dari 0.', 'error'); return; }
    if (walletBalance(state,fromWalletId)<amount) { toast('Saldo dompet asal tidak mencukupi.', 'error'); return; }
    state.transfers.push({id:makeId('transfer'),fromWalletId,toWalletId,amount,date:value('date'),note:String(value('note')||'').trim()});
    toast('Transfer berhasil dicatat.');
  } else if (entity === 'recurring') {
    if (!requiredAmount('amount')) { toast('Jumlah harus lebih besar dari 0.', 'error'); return; }
    if (!validISODate(value('startDate')) || (value('endDate') && !validISODate(value('endDate')))) { toast('Tanggal mulai atau berakhir tidak valid.', 'error'); return; }
    if (value('endDate') && value('endDate') < value('startDate')) { toast('Tanggal akhir tidak boleh sebelum tanggal mulai.', 'error'); return; }
    const recurring = { id:id||makeId('rec'), type:value('type'), walletId:value('walletId'), categoryId:value('categoryId'), amount:numeric('amount'), description:String(value('description')||'').trim(), frequency:value('frequency'), dayOfMonth:Number(value('dayOfMonth')||1), startDate:value('startDate'), endDate:value('endDate')||'', isActive:id?getById(state.recurring,id)?.isActive ?? true:true };
    if (!getById(state.categories,recurring.categoryId) || getCategory(state,recurring.categoryId).type!==recurring.type) { toast('Kategori tidak sesuai jenis transaksi.', 'error'); return; }
    if (id) state.recurring=state.recurring.map(row=>row.id===id?recurring:row); else state.recurring.push(recurring);
    toast(id?'Aturan diperbarui.':'Aturan ditambahkan.');
  } else if (entity === 'goal') {
    const name=String(value('name')||'').trim();
    if (!name || !requiredAmount('targetAmount')) { toast('Nama target dan nominal target wajib diisi.', 'error'); return; }
    const existing=getById(state.goals,id);
    const goal={id:id||makeId('goal'),name,targetAmount:numeric('targetAmount'),saved:existing?.saved||0,deadline:value('deadline')||'',contributions:existing?.contributions||[]};
    if (id) state.goals=state.goals.map(row=>row.id===id?goal:row); else state.goals.push(goal);
    toast(id?'Target diperbarui.':'Target baru ditambahkan.');
  } else if (entity === 'contribution') {
    const goal=getById(state.goals,id);
    if (!goal || !requiredAmount('amount') || !validISODate(value('date'))) { toast('Masukkan jumlah kontribusi yang valid.', 'error'); return; }
    const amount=numeric('amount');
    goal.saved += amount;
    goal.contributions.push({id:makeId('contrib'),amount,date:value('date'),note:String(value('note')||'').trim()});
    toast('Kontribusi tabungan ditambahkan.');
  }
  persist(); closeModal(); render();
}

function handleProfileSubmit(form) {
  const formData = new FormData(form);
  const name = String(formData.get('name')||'').trim();
  const email = String(formData.get('email')||'').trim().toLowerCase();
  const file = formData.get('avatar');
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) { toast('Nama dan email harus diisi dengan benar.', 'error'); return; }
  const commit = avatar => {
    state.user = { ...state.user, name, email, ...(avatar !== undefined ? { avatar } : {}) };
    persist(); render(); toast('Profil berhasil diperbarui.');
  };
  if (file && file.size) {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) { toast('Gunakan gambar JPG, PNG, atau WEBP.', 'error'); return; }
    if (file.size > 1024 * 1024) { toast('Ukuran foto maksimal 1 MB untuk penyimpanan browser.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => commit(String(reader.result || ''));
    reader.onerror = () => toast('Foto gagal dibaca. Coba pilih file lain.', 'error');
    reader.readAsDataURL(file);
  } else commit(undefined);
}

function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.id === 'authForm') { event.preventDefault(); handleAuthSubmit(form); }
  else if (form.id === 'entityForm') { event.preventDefault(); handleEntitySubmit(form); }
  else if (form.id === 'profileForm') { event.preventDefault(); handleProfileSubmit(form); }
}

function updateTransactionFilters() {
  const search = document.getElementById('txSearch');
  const type = document.getElementById('txTypeFilter');
  const month = document.getElementById('txMonthFilter');
  if (!search || !type || !month) return;
  ui.filters = { search: search.value, type: type.value, month: month.value };
  const cursor = search === document.activeElement ? search.selectionStart : null;
  render();
  if (cursor !== null) { const next = document.getElementById('txSearch'); next?.focus(); next?.setSelectionRange(cursor,cursor); }
}
function exportCsv() {
  const filters = ui.filters;
  const rows = state.transactions.filter(tx => {
    const search = String(filters.search||'').toLowerCase();
    const cat=getCategory(state,tx.categoryId).name.toLowerCase();
    const wallet=getWallet(state,tx.walletId).name.toLowerCase();
    return (filters.type==='all'||tx.type===filters.type) && (filters.month==='all'||String(tx.date).slice(0,7)===filters.month) && (!search||`${cat} ${wallet} ${tx.description||''}`.toLowerCase().includes(search));
  }).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const escapeCell = value => `"${String(value ?? '').replace(/"/g,'""')}"`;
  const data = [['Tanggal','Jenis','Kategori','Dompet','Catatan','Jumlah'], ...rows.map(tx=>[tx.date, tx.type==='income'?'Pemasukan':'Pengeluaran',getCategory(state,tx.categoryId).name,getWallet(state,tx.walletId).name,tx.description,tx.amount])];
  const csv = '\ufeff' + data.map(row=>row.map(escapeCell).join(';')).join('\r\n');
  const blob = new Blob([csv], { type:'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href=url; link.download=`budgetku-transaksi-${today()}.csv`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  toast(`${rows.length} transaksi diekspor ke CSV.`);
}

app.addEventListener('click', handleClick);
app.addEventListener('submit', handleSubmit);
modalRoot.addEventListener('submit', handleSubmit);
app.addEventListener('input', event => {
  if (event.target.id === 'txSearch') updateTransactionFilters();
});
app.addEventListener('change', event => {
  if (['txTypeFilter','txMonthFilter'].includes(event.target.id)) updateTransactionFilters();
});
modalRoot.addEventListener('click', handleClick);
modalRoot.addEventListener('click', event => {
  if (event.target.matches('[data-modal-backdrop]')) closeModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modalRoot.innerHTML) closeModal();
});
window.addEventListener('hashchange', () => {
  const route = location.hash.replace('#','');
  if (!state.authenticated) { render(); return; }
  if (route && route !== ui.route) { ui.route=route; render(); }
});

if (!location.hash) history.replaceState(null, '', `#${ui.route}`);
if (state.authenticated && !['dashboard','transactions','budget','wallets','recurring','goals','profile'].includes(ui.route)) ui.route='dashboard';
render();
