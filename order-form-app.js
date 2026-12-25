const draftOrdersCardEl = document.getElementById('draftOrdersCard');
const draftOrdersTitleEl = document.getElementById('draftOrdersTitle');
const draftOrdersListEl = document.getElementById('draftOrdersList');
const clearDraftOrdersBtn = document.getElementById('clearDraftOrdersBtn');

let activeDraftId = '';
let bottomMemoRafId_ = 0;
let lastAppliedThumbBottom_ = '';
let lastAppliedBottomSpace_ = '';

const toastContainer = document.getElementById('toastContainer');
const reloadCatalogBtn = document.getElementById('reloadCatalogBtn');
const submitKeepCustomerBtn = document.getElementById('submitKeepCustomerBtn');
const restoreDraftBtn = document.getElementById('restoreDraftBtn');
const historyAutoAdvanceCheck = document.getElementById('historyAutoAdvanceCheck');
const historyBatchBarEl = document.getElementById('historyBatchBar');

const pendingQueueCardEl = document.getElementById('pendingQueueCard');
const pendingQueueTitleEl = document.getElementById('pendingQueueTitle');
const pendingQueueListEl = document.getElementById('pendingQueueList');
const retryAllQueueBtn = document.getElementById('retryAllQueueBtn');
const clearQueueBtn = document.getElementById('clearQueueBtn');

const lineMemoCardEl = document.getElementById('lineMemoCard');
const lineMemoHeadEl = document.getElementById('lineMemoHead');
const lineMemoBodyEl = document.getElementById('lineMemoBody');
const lineMemoAreaEl = document.getElementById('lineMemoArea');
const extractLineMemoBtn = document.getElementById('extractLineMemoBtn');
const memoExtractBoxEl = document.getElementById('memoExtractBox');
const memoExtractChipsEl = document.getElementById('memoExtractChips');
const toggleLineMemoBtn = document.getElementById('toggleLineMemoBtn');
const clearLineMemoBtn = document.getElementById('clearLineMemoBtn');
const keepLineMemoOnSubmitCheck = document.getElementById('keepLineMemoOnSubmitCheck');
const lineMemoStatusEl = document.getElementById('lineMemoStatus');

const thumbNavBarEl = document.getElementById('thumbNavBar');
const editHistoryHeadEl = document.getElementById('editHistoryHead');
const editHistoryBodyEl = document.getElementById('editHistoryBody');
const toggleEditHistoryBtn = document.getElementById('toggleEditHistoryBtn');

const editHistoryCard = document.getElementById('editHistoryCard');
const recentOrderFilterInput = document.getElementById('recentOrderFilter');
const clearRecentOrderFilterBtn = document.getElementById('clearRecentOrderFilterBtn');
const recentOrderSelect = document.getElementById('recentOrderSelect');
const editModeBadge = document.getElementById('editModeBadge');
const exitEditModeBtn = document.getElementById('exitEditModeBtn');
const submitBtn = document.getElementById('submitBtn');

const issuerInput = document.getElementById('issuer');
const userNameInput = document.getElementById('userName');
const contactPersonInput = document.getElementById('contactPerson');
const phoneInput = document.getElementById('phone');
const siteNameInput = document.getElementById('siteName');
const siteAddressInput = document.getElementById('siteAddress');
const destinationSelect = document.getElementById('destination');
const deliveryRequestSelect = document.getElementById('deliveryRequest');
const orderSourceInput = document.getElementById('orderSource');

const directDeliveryFieldsEl = document.getElementById('directDeliveryFields');
const directNameInput = document.getElementById('directName');
const directAddressInput = document.getElementById('directAddress');
const directPhoneInput = document.getElementById('directPhone');

const otherDeliveryFieldsEl = document.getElementById('otherDeliveryFields');
const otherNameInput = document.getElementById('otherName');
const otherAddressInput = document.getElementById('otherAddress');
const otherPhoneInput = document.getElementById('otherPhone');
const savedDirectPresetSelect = document.getElementById('savedDirectPresetSelect');
const savedOtherPresetSelect = document.getElementById('savedOtherPresetSelect');
const copyFromSiteBtn = document.getElementById('copyFromSiteBtn');

const customerHistoryTitleEl = document.getElementById('customerHistoryTitle');
const activeDetailTargetBadgeEl = document.getElementById('activeDetailTargetBadge');
const customerHistoryFilterEl = document.getElementById('customerHistoryFilter');
const customerHistoryListEl = document.getElementById('customerHistoryList');

const itemsContainer = document.getElementById('itemsContainer');
const resetAllItemsBtn = document.getElementById('resetAllItemsBtn');
const clearBasicBtn = document.getElementById('clearBasicBtn');
const statusText = document.getElementById('statusText');
const orderForm = document.getElementById('orderForm');

const STORAGE_KEY_CONFIRM_SESSION = 'tsubame_confirm_session_v1';
const STORAGE_KEY_CONFIRM_RESULT = 'tsubame_confirm_result_v1';
const CONFIRM_PAGE_URL = './order-confirm.html';

let lastSubmittedFingerprint = '';
let lastSubmittedAtMs = 0;
let lastPendingQueueRenderSignature = '';
const dropdownControllers = new Map();
const itemCardDropdownMap = new WeakMap();
const stockCheckSelect =
  document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');

let remoteIssuerOrders = [];
var allHistorySheetCache_ = null;
var allHistorySheetCacheQuery_ = null;
var allHistoryFetchSeq_ = 0;
let issuerFetchSeq = 0;
let reloadBtnResetTimer = null;
let catalogFetchSeq = 0;
let activeItemCard = null;
let editingOrderId = '';
let keepCustomerOnNextSubmit = false;

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function flashAutoField(el) {
  if (!el) return;
  el.classList.remove('is-auto-flash');
  void el.offsetWidth;
  el.classList.add('is-auto-flash');
  setTimeout(() => {
    el.classList.remove('is-auto-flash');
  }, 900);
}

function uniqueValues(arr) {
  return Array.from(new Set((arr || []).map((v) => String(v || '').trim()).filter(Boolean)));
}

function getOrCreateDeviceId() {
  let id = '';
  try {
    id = (localStorage.getItem(STORAGE_KEY_DEVICE_ID) || '').trim();
    if (!id) {
      id = 'dev-' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(STORAGE_KEY_DEVICE_ID, id);
    }
  } catch (e) {
    id = 'dev-temp';
  }
  return id;
}

const deviceId = getOrCreateDeviceId();

function getGasUrl() {
  let savedUrl = '';
  try {
    savedUrl = (localStorage.getItem(STORAGE_KEY_GAS_URL) || '').trim();
  } catch (e) {
    savedUrl = '';
  }
  return savedUrl || DEFAULT_GAS_URL.trim();
}

function showToast(message, type = 'info', durationMs = 3200) {
  if (!toastContainer || !message) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  toastContainer.appendChild(el);

  requestAnimationFrame(() => {
    el.classList.add('is-visible');
  });

  setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 220);
  }, durationMs);
}

let topStatusBannerEl = null;
let topStatusHideTimer = null;

function ensureTopStatusBanner_() {
  if (topStatusBannerEl && document.body.contains(topStatusBannerEl)) {
    return topStatusBannerEl;
  }
  const el = document.createElement('div');
  el.id = 'topSyncStatusBanner';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.style.cssText = [
    'position: sticky;',
    'top: 0;',
    'z-index: 950;',
    'display: none;',
    'align-items: center;',
    'justify-content: space-between;',
    'gap: 8px;',
    'padding: 6px 12px;',
    'font-size: 12px;',
    'line-height: 1.4;',
    'font-weight: 600;',
    'border-bottom: 1px solid rgba(0, 0, 0, 0.08);',
    'box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);',
    'backdrop-filter: blur(6px);'
  ].join(' ');

  const textSpan = document.createElement('span');
  textSpan.className = 'top-status-text';
  textSpan.style.flex = '1';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', '通知を閉じる');
  closeBtn.style.cssText = [
    'border: none;',
    'background: transparent;',
    'color: inherit;',
    'font-size: 14px;',
    'line-height: 1;',
    'padding: 0 4px;',
    'cursor: pointer;',
    'opacity: 0.75;'
  ].join(' ');
  closeBtn.addEventListener('click', () => {
    el.style.display = 'none';
  });

  el.appendChild(textSpan);
  el.appendChild(closeBtn);

  if (document.body.firstChild) {
    document.body.insertBefore(el, document.body.firstChild);
  } else {
    document.body.appendChild(el);
  }
  topStatusBannerEl = el;
  return el;
}

function applyTopBannerTone_(el, tone) {
  const palette = {
    sending: { bg: '#ecfdf5', color: '#0f766e', border: '#99f6e4' },
    success: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
    warn:    { bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
    error:   { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' },
    info:    { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' }
  };
  const c = palette[tone] || { bg: '#f8fafc', color: '#334155', border: '#e2e8f0' };
  el.style.backgroundColor = c.bg;
  el.style.color = c.color;
  el.style.borderBottomColor = c.border;
}

function setStatus(message, tone = '') {
  if (statusText) {
    statusText.textContent = message;
    statusText.className = tone ? `sub is-${tone}` : 'sub';
  }

  const msg = String(message || '').trim();
  const banner = ensureTopStatusBanner_();
  const textSpan = banner.querySelector('.top-status-text');

  if (topStatusHideTimer) {
    clearTimeout(topStatusHideTimer);
    topStatusHideTimer = null;
  }

  const shouldShowTop =
    Boolean(msg) &&
    (tone === 'sending' ||
      tone === 'success' ||
      tone === 'warn' ||
      tone === 'error' ||
      /同期|読込|マスター|送信|キュー/.test(msg));

  if (!shouldShowTop) {
    banner.style.display = 'none';
    return;
  }

  if (textSpan) {
    textSpan.textContent = msg;
  }
  applyTopBannerTone_(banner, tone);
  banner.style.display = 'flex';

  if (tone === 'success') {
    topStatusHideTimer = setTimeout(() => {
      if (banner.style.display !== 'none') {
        banner.style.display = 'none';
      }
    }, 6000);
  }
}

function getBackupPayload() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BACKUP_PAYLOAD);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.payload ? parsed : null;
  } catch (e) {
    return null;
  }
}

function refreshRestoreDraftButton() {
  if (!restoreDraftBtn) return;
  const backup = getBackupPayload();
  if (backup && backup.payload) {
    const label = [backup.payload['ユーザー名'], backup.payload['現場名'], backup.payload['品名1']]
      .filter(Boolean)
      .join(' / ');
    restoreDraftBtn.style.display = 'inline-block';
    restoreDraftBtn.textContent = `退避データを復元${label ? `（${label}）` : ''}`;
  } else {
    restoreDraftBtn.style.display = 'none';
  }
}

function saveBackupPayload(payload, reason = 'backup') {
  if (!payload) return;
  try {
    localStorage.setItem(STORAGE_KEY_BACKUP_PAYLOAD, JSON.stringify({
      savedAt: Date.now(),
      reason,
      payload
    }));
  } catch (e) {}
  refreshRestoreDraftButton();
}

function clearBackupPayload() {
  try {
    localStorage.removeItem(STORAGE_KEY_BACKUP_PAYLOAD);
  } catch (e) {}
  refreshRestoreDraftButton();
}

function getDraftOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DRAFT_ORDERS);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveDraftOrders(list) {
  try {
    localStorage.setItem(STORAGE_KEY_DRAFT_ORDERS, JSON.stringify((list || []).slice(0, 30)));
  } catch (e) {}
  renderDraftOrders();
}

function upsertDraftOrder(payload, explicitDraftId = '') {
  if (!payload || typeof payload !== 'object') return '';
  const draftId = String(explicitDraftId || payload.draftId || activeDraftId || '').trim() ||
    `DRF-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

  const nextPayload = { ...payload, draftId };
  const now = new Date();
  const currentList = getDraftOrders().filter((item) => item && item.draftId !== draftId);

  currentList.unshift({
    draftId,
    savedAt: now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
    payload: nextPayload
  });

  saveDraftOrders(currentList);
  return draftId;
}

function removeDraftOrder(draftId) {
  const targetId = String(draftId || '').trim();
  if (!targetId) return false;
  const currentList = getDraftOrders();
  const nextList = currentList.filter((item) => item && item.draftId !== targetId);
  if (nextList.length === currentList.length) return false;
  if (activeDraftId === targetId) {
    activeDraftId = '';
  }
  saveDraftOrders(nextList);
  return true;
}

function loadDraftOrderIntoForm(draftId) {
  const found = getDraftOrders().find((item) => item && item.draftId === draftId);
  if (!found || !found.payload) return;

  const p = { ...found.payload, draftId: found.draftId };
  populateFormFromPayload(p);
  activeDraftId = found.draftId;

  if (p.mode === 'update' && p.orderId) {
    setEditMode(p.orderId);
  } else {
    setEditMode('');
  }

  setStatus(`仮作成を呼び出しました（${p['ユーザー名'] || '名称なし'} / 確定送信で一覧から削除）`, 'info');
  showToast('仮作成をフォームに読み込みました', 'info');
}

function renderDraftOrders() {
  if (!draftOrdersCardEl || !draftOrdersListEl || !draftOrdersTitleEl) return;

  const list = getDraftOrders().filter((item) => item && item.payload);
  draftOrdersTitleEl.textContent = `仮作成一覧（${list.length}件）`;

  if (list.length === 0) {
    draftOrdersCardEl.style.display = 'none';
    draftOrdersListEl.innerHTML = '';
    syncBottomMemoSpacing();
    return;
  }

  draftOrdersCardEl.style.display = 'block';
  const fragment = document.createDocumentFragment();

  list.forEach((item) => {
    const p = item.payload;
    const row = document.createElement('div');
    row.className = 'queue-row';
    row.style.borderColor = item.draftId === activeDraftId ? '#2563eb' : '#bfdbfe';

    const qtyUnit = p['数量1'] && p['単位1'] ? `${p['数量1']}${p['単位1']}` : '';
    const summary = [
      p['ユーザー名'],
      p['現場名'],
      [p['品名1'], p['色1'], p['容量1'], qtyUnit].filter(Boolean).join(' ')
    ].filter(Boolean).join(' / ');

    const info = document.createElement('div');
    const editingTag = item.draftId === activeDraftId ? '［編集中］' : '';
    info.innerHTML = `
      <div><strong>[${escapeHtml(item.savedAt || '')}]</strong> ${escapeHtml(editingTag)} ${escapeHtml(summary || item.draftId)}</div>
      <div class="sub">端末内保存（シート未送信・ID: ${escapeHtml(item.draftId)}）</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'btn-group';

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn-ghost';
    loadBtn.textContent = '呼出・編集';
    loadBtn.addEventListener('click', () => {
      loadDraftOrderIntoForm(item.draftId);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-danger';
    delBtn.textContent = '削除';
    delBtn.addEventListener('click', () => {
      removeDraftOrder(item.draftId);
      setStatus('仮作成を1件削除しました');
    });

    actions.appendChild(loadBtn);
    actions.appendChild(delBtn);
    row.appendChild(info);
    row.appendChild(actions);
    fragment.appendChild(row);
  });

  draftOrdersListEl.replaceChildren(fragment);
  syncBottomMemoSpacing();
}

function getPendingQueue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PENDING_QUEUE);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function savePendingQueue(list, { render = true } = {}) {
  try {
    localStorage.setItem(STORAGE_KEY_PENDING_QUEUE, JSON.stringify((list || []).slice(0, 30)));
  } catch (e) {}
  if (render) {
    renderPendingQueue();
  }
}

function ensureQueueOrderId(payload) {
  if (!payload || typeof payload !== 'object') return '';
  const existing = String(payload.orderId || '').trim();
  if (existing) return existing;
  const generated = generateClientOrderId();
  payload.orderId = generated;
  return generated;
}

function upsertPendingQueueItem(payload, state = 'error', errorMessage = '', { render = true } = {}) {
  if (!payload || typeof payload !== 'object') return;
  const orderId = ensureQueueOrderId(payload);
  if (!orderId) return;

  const currentQueue = getPendingQueue();
  const prevItem = currentQueue.find((item) => item && item.orderId === orderId);
  const nextPayload = { ...payload, orderId };

  let nextErrorMessage = '';
  if (state === 'sending') {
    nextErrorMessage = errorMessage || (prevItem ? prevItem.errorMessage || '' : '');
  } else if (state === 'error') {
    nextErrorMessage = errorMessage || (prevItem ? prevItem.errorMessage || '' : '送信失敗');
  } else {
    nextErrorMessage = errorMessage || '';
  }

  const nextList = currentQueue.filter((item) => item && item.orderId !== orderId);
  nextList.unshift({
    orderId,
    state,
    errorMessage: nextErrorMessage,
    savedAt: (prevItem && prevItem.savedAt) ||
      new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
    payload: nextPayload
  });
  savePendingQueue(nextList, { render });
}

function removePendingQueueItem(orderId, { render = true } = {}) {
  const targetId = String(orderId || '').trim();
  if (!targetId) return;
  const next = getPendingQueue().filter((item) => item && item.orderId !== targetId);
  savePendingQueue(next, { render });
}

function renderPendingQueue() {
  if (!pendingQueueCardEl || !pendingQueueListEl || !pendingQueueTitleEl) return;

  const queue = getPendingQueue().filter((item) => item && item.payload);
  const count = queue.length;

  const signature = JSON.stringify(
    queue.map((item) => [
      item.orderId,
      item.state,
      item.errorMessage || '',
      item.savedAt || '',
      item.payload['ユーザー名'] || '',
      item.payload['現場名'] || '',
      item.payload['品名1'] || '',
      item.payload['色1'] || '',
      item.payload['容量1'] || '',
      item.payload['数量1'] || '',
      item.payload['単位1'] || '',
      item.payload.mode || ''
    ])
  );

  if (signature === lastPendingQueueRenderSignature) {
    return;
  }
  lastPendingQueueRenderSignature = signature;

  pendingQueueTitleEl.textContent = `未送信キュー（${count}件）`;

  if (count === 0) {
    pendingQueueCardEl.style.display = 'none';
    pendingQueueListEl.innerHTML = '';
    syncBottomMemoSpacing();
    return;
  }

  pendingQueueCardEl.style.display = 'block';
  const fragment = document.createDocumentFragment();

  queue.forEach((item) => {
    const p = item.payload;
    const row = document.createElement('div');
    row.className = 'queue-row';

    const stateLabel =
      item.state === 'sending' ? '送信中...' :
      item.state === 'error' ? `失敗${item.errorMessage ? `（${item.errorMessage}）` : ''}` :
      '待機中';

    const info = document.createElement('div');
    const summary = [
      p['ユーザー名'],
      p['現場名'],
      [p['品名1'], p['色1'], p['容量1'], p['数量1'] && p['単位1'] ? `${p['数量1']}${p['単位1']}` : '']
        .filter(Boolean)
        .join(' ')
    ].filter(Boolean).join(' / ');

    info.innerHTML = `
      <div><strong>[${escapeHtml(item.savedAt || '')}]</strong> ${escapeHtml(summary || item.orderId)}</div>
      <div class="sub">状態: ${escapeHtml(stateLabel)}（ID: ${escapeHtml(item.orderId)}）</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'btn-group';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn-ghost';
    retryBtn.textContent = '再送';
    retryBtn.disabled = item.state === 'sending';
    retryBtn.addEventListener('click', () => {
      retrySingleQueueItem(item.orderId);
    });

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn-ghost';
    loadBtn.textContent = 'フォームへ戻す';
    loadBtn.disabled = item.state === 'sending';
    loadBtn.addEventListener('click', () => {
      const restoredPayload = {
        ...p,
        orderId: p.orderId || item.orderId
      };
      populateFormFromPayload(restoredPayload);
      if (restoredPayload.mode === 'update' && restoredPayload.orderId) {
        setEditMode(restoredPayload.orderId);
      } else {
        setEditMode('');
      }
      if (restoredPayload.orderId) {
        saveBackupPayload(restoredPayload, 'restored-from-queue');
      }
      removePendingQueueItem(item.orderId);
      setStatus(
        `未送信キューから注文をフォームへ読み込みました（ID: ${restoredPayload.orderId || item.orderId}）`,
        'info'
      );
      showToast('未送信キューの内容をフォームへ戻しました', 'info');
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-danger';
    delBtn.textContent = '削除';
    delBtn.disabled = item.state === 'sending';
    delBtn.addEventListener('click', () => {
      removePendingQueueItem(item.orderId);
      setStatus(`未送信キューから1件削除しました（ID: ${item.orderId}）`);
    });

    actions.appendChild(retryBtn);
    actions.appendChild(loadBtn);
    actions.appendChild(delBtn);

    row.appendChild(info);
    row.appendChild(actions);
    fragment.appendChild(row);
  });

  pendingQueueListEl.replaceChildren(fragment);
  syncBottomMemoSpacing();
}

async function sendPayloadToGas(gasUrl, payload, { timeoutMs = GAS_SEND_TIMEOUT_MS } = {}) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('オフライン状態のため送信できません');
  }

  const effectiveTimeoutMs = Math.max(Number(timeoutMs) || 0, 20000);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timerId = controller
    ? setTimeout(
        () => controller.abort(new Error(`送信がタイムアウトしました（${Math.round(effectiveTimeoutMs / 1000)}秒）`)),
        effectiveTimeoutMs
      )
    : null;

  try {
    await fetch(gasUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      ...(controller ? { signal: controller.signal } : {})
    });
    return {
      transportOk: true,
      verifiedByServer: false
    };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error(`送信がタイムアウトしました（${Math.round(effectiveTimeoutMs / 1000)}秒）`);
    }
    throw err;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

async function retrySingleQueueItem(orderId) {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    showToast('送信先URLが設定されていません', 'error');
    return;
  }
  const target = getPendingQueue().find((item) => item.orderId === orderId);
  if (!target || !target.payload) return;

  setStatus(`キュー再送中（${target.payload['ユーザー名'] || ''} ${target.payload['品名1'] || ''}）...`, 'sending');

  try {
    const sendResult = await sendPayloadToGas(gasUrl, target.payload);
    removePendingQueueItem(orderId);
    clearBackupPayload();
    saveRecentOrder(target.payload);
    const verifyNote = sendResult && sendResult.verifiedByServer === false ? '（応答未確認）' : '';
    setStatus(
      `キュー再送完了${verifyNote}（${target.payload['ユーザー名'] || ''} ${target.payload['品名1'] || ''}）`,
      'success'
    );
    showToast(`未送信キューを再送しました${verifyNote}`, 'success');
  } catch (err) {
    upsertPendingQueueItem(target.payload, 'error', err.message || '送信失敗');
    setStatus(`再送エラー: ${err.message}`, 'error');
    showToast('再送に失敗しました', 'error');
  }
}

let isRetryingAllQueue = false;

async function retryAllPendingQueue() {
  if (isRetryingAllQueue) {
    setStatus('未送信キューの一括再送を実行中です', 'info');
    showToast('一括再送を実行中です', 'info');
    return;
  }

  const gasUrl = getGasUrl();
  if (!gasUrl) {
    setStatus('送信先URLが設定されていません', 'error');
    showToast('送信先URLが設定されていません', 'error');
    return;
  }

  const initialQueue = getPendingQueue();
  if (!Array.isArray(initialQueue) || initialQueue.length === 0) {
    renderPendingQueue();
    setStatus('再送待ちの未送信キューはありません');
    showToast('再送待ちの未送信キューはありません', 'info');
    return;
  }

  isRetryingAllQueue = true;
  if (retryAllQueueBtn) retryAllQueueBtn.disabled = true;

  let successCount = 0;
  let failCount = 0;
  const processedOrderIds = new Set();

  try {
    while (true) {
      const currentQueue = getPendingQueue();
      const nextEntry = currentQueue.find(
        (item) => item && item.payload && !processedOrderIds.has(item.orderId || ensureQueueOrderId(item.payload))
      );
      if (!nextEntry) break;

      const activeOrderId = ensureQueueOrderId({
        ...nextEntry.payload,
        ...(nextEntry.orderId ? { orderId: nextEntry.orderId } : {})
      });
      processedOrderIds.add(activeOrderId);

      const payload = {
        ...nextEntry.payload,
        orderId: activeOrderId
      };

      try {
        await sendPayloadToGas(gasUrl, payload);
        removePendingQueueItem(activeOrderId, { render: false });
        clearBackupPayload();
        saveRecentOrder(payload);
        successCount++;
      } catch (err) {
        const msg = (err && err.message) ? err.message : String(err || '送信エラー');
        upsertPendingQueueItem(payload, 'error', msg, { render: false });
        failCount++;
      }
    }

    renderPendingQueue();

    if (successCount === 0 && failCount === 0) {
      setStatus('再送待ちの未送信キューはありません');
      showToast('再送待ちの未送信キューはありません', 'info');
    } else if (failCount === 0) {
      const msg = `未送信キュー ${successCount} 件を再送しました`;
      setStatus(msg, 'success');
      showToast(msg, 'success');
    } else {
      const msg = `再送完了：成功 ${successCount} 件 / 失敗 ${failCount} 件`;
      setStatus(msg, 'warn');
      showToast(msg, 'warn');
    }
  } finally {
    isRetryingAllQueue = false;
    if (retryAllQueueBtn) retryAllQueueBtn.disabled = false;
    renderPendingQueue();
  }
}

function getRecentOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECENT_ORDERS);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function mergeOrdersById(remoteList = [], localList = [], issuerFilter = '') {
  const targetIssuer = normalizeText(issuerFilter);
  const map = new Map();

  (Array.isArray(localList) ? localList : []).forEach((item) => {
    if (!item || !item.orderId) return;
    const itemIssuer = normalizeText((item.payload && item.payload['発行者']) || item.issuer || '');
    if (targetIssuer && itemIssuer && itemIssuer !== targetIssuer) return;
    map.set(item.orderId, item);
  });

  (Array.isArray(remoteList) ? remoteList : []).forEach((item) => {
    if (!item || !item.orderId) return;
    const itemIssuer = normalizeText((item.payload && item.payload['発行者']) || item.issuer || '');
    if (targetIssuer && itemIssuer && itemIssuer !== targetIssuer) return;
    map.set(item.orderId, item);
  });

  const toMs = (item) => {
    if (!item) return 0;
    if (typeof item.sortMs === 'number' && item.sortMs > 0) return item.sortMs;
    const raw = (item.payload && (item.payload['タイムスタンプ'] || item.payload['送信日時'])) || item.savedAt || '';
    const ms = Date.parse(String(raw).trim().replace(/\//g, '-').replace(' ', 'T'));
    return Number.isNaN(ms) ? 0 : ms;
  };

  return Array.from(map.values())
    .sort((a, b) => toMs(b) - toMs(a))
    .slice(0, 30);
}

function getCombinedRecentOrders() {
  const currentIssuer = issuerInput.value.trim();
  const localList = getRecentOrders();
  return mergeOrdersById(remoteIssuerOrders, localList, currentIssuer);
}

function buildRecentOrderSearchText(entry) {
  if (!entry || typeof entry !== 'object') return '';
  const p = entry.payload && typeof entry.payload === 'object' ? entry.payload : {};
  const userVal = entry.userName || p['ユーザー名'] || '';
  const userKana = getUserSearchHaystack(userVal);
  const parts = [
    entry.savedAt,
    entry.issuer,
    userVal,
    userKana,
    entry.siteName,
    entry.firstProduct,
    p['発行者'],
    p['ユーザー名'],
    p['担当者'],
    p['電話番号'],
    p['現場名'],
    p['現場住所'],
    p['届け先'],
    p['配達依頼'],
    p['発注先'],
    p['直送先名称'],
    p['直送住所'],
    p['直送先電話番号'],
    p['etc.']
  ];

  for (let i = 1; i <= MAX_ITEMS; i++) {
    ITEM_FIELDS.forEach((field) => {
      if (p[`${field}${i}`]) {
        parts.push(p[`${field}${i}`]);
      }
    });
  }

  return normalizeText(parts.join(' '));
}

function saveRecentOrder(payload) {
  if (!payload || !payload.orderId) return;
  const now = new Date();
  const list = getRecentOrders().filter((item) => item.orderId !== payload.orderId);
  list.unshift({
    orderId: payload.orderId,
    issuer: payload['発行者'] || '',
    sortMs: now.getTime(),
    savedAt: now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
    userName: payload['ユーザー名'] || '',
    siteName: payload['現場名'] || '',
    firstProduct: payload['品名1'] || '',
    payload
  });
  try {
    localStorage.setItem(STORAGE_KEY_RECENT_ORDERS, JSON.stringify(list.slice(0, 30)));
  } catch (e) {}
  renderRecentOrderSelect();
}

function renderRecentOrderSelect() {
  const currentIssuer = issuerInput.value.trim();
  const list = getCombinedRecentOrders();
  const currentVal = recentOrderSelect.value;
  const keywords = splitSearchKeywords(recentOrderFilterInput ? recentOrderFilterInput.value : '');

  const filteredList = keywords.length === 0
    ? list
    : list.filter((entry) => matchesKeywords(buildRecentOrderSearchText(entry), keywords));

  recentOrderSelect.innerHTML = '';

  const placeholderOpt = document.createElement('option');
  placeholderOpt.value = '';
  if (keywords.length > 0) {
    placeholderOpt.textContent = filteredList.length > 0
      ? `-- 絞り込み結果 ${filteredList.length}件から選択 --`
      : '-- 一致する送信履歴がありません --';
  } else if (currentIssuer) {
    placeholderOpt.textContent = `-- ${currentIssuer} の送信履歴から選択（${list.length}件） --`;
  } else {
    placeholderOpt.textContent = `-- 選択するとフォームに読込（${list.length}件） --`;
  }
  recentOrderSelect.appendChild(placeholderOpt);

  filteredList.forEach((entry) => {
    const opt = document.createElement('option');
    opt.value = entry.orderId;
    const summary = [entry.userName, entry.siteName, entry.firstProduct].filter(Boolean).join(' / ');
    opt.textContent = `[${entry.savedAt || ''}] ${summary || entry.orderId}`;
    recentOrderSelect.appendChild(opt);
  });

  if (currentVal && Array.from(recentOrderSelect.options).some((o) => o.value === currentVal)) {
    recentOrderSelect.value = currentVal;
  } else {
    recentOrderSelect.value = '';
  }
}

async function fetchOrdersByIssuerFromGas(issuerName) {
  const seq = ++issuerFetchSeq;
  const url = getGasUrl();
  const target = String(issuerName || '').trim();
  if (!url || !target) {
    if (seq !== issuerFetchSeq) return;
    remoteIssuerOrders = [];
    renderRecentOrderSelect();
    return;
  }

  try {
    const sep = url.includes('?') ? '&' : '?';
    const reqUrl = `${url}${sep}action=recentByIssuer&issuer=${encodeURIComponent(target)}`;
    const res = await fetch(reqUrl, { method: 'GET' });
    if (!res.ok) return;
    const data = await res.json();
    if (seq !== issuerFetchSeq) return;
    if (data && data.ok && Array.isArray(data.orders)) {
      remoteIssuerOrders = data.orders;
      renderRecentOrderSelect();
      mobileBottomSheetPicker.refresh();
    }
  } catch (e) {}
}

function saveCatalogCache(data) {
  try {
    localStorage.setItem(STORAGE_KEY_CATALOG_CACHE, JSON.stringify({
      savedAt: Date.now(),
      data
    }));
  } catch (e) {}
}

function restoreCatalogCache() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATALOG_CACHE);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const data = parsed && parsed.data ? parsed.data : null;
    if (!data || !data.ok) return false;
    applyCatalogData(data);
    return true;
  } catch (e) {
    return false;
  }
}

function pickFirstNonEmpty_(obj, keys = []) {
  if (!obj || typeof obj !== 'object') return '';
  for (const k of keys) {
    const val = obj[k];
    if (val !== undefined && val !== null) {
      const str = String(val).trim();
      if (str !== '') return str;
    }
  }
  return '';
}

const DELIVERY_HISTORY_CONFIG_ = {
  direct: {
    label: '直送先',
    storageKey: STORAGE_KEY_DIRECT_HISTORY,
    selectEl: () => savedDirectPresetSelect,
    nameEl: () => directNameInput,
    addressEl: () => directAddressInput,
    phoneEl: () => directPhoneInput,
    destValue: '直送',
    sheetKeys: {
      name: ['directName', '直送先名称', '直送先名', '直送名称', '直送先'],
      address: ['directAddress', '直送住所', '直送先住所'],
      phone: ['directPhone', '直送先電話番号', '直送電話番号', '直送TEL']
    },
    payloadKeys: {
      name: ['直送先名称', '直送先名', '直送名称', '直送先'],
      address: ['直送住所', '直送先住所'],
      phone: ['直送先電話番号', '直送電話番号', '直送TEL']
    },
    rowKeys: {
      name: ['directName', '直送先名称', '直送先名', '直送先'],
      address: ['directAddress', '直送住所', '直送先住所'],
      phone: ['directPhone', '直送先電話番号', '直送電話番号', '直送TEL']
    },
    colMap: { '直送先名称': 'name', '直送住所': 'address', '直送先電話番号': 'phone' }
  },
  other: {
    label: 'その他',
    storageKey: `${STORAGE_KEY_DIRECT_HISTORY}_other_v1`,
    selectEl: () => savedOtherPresetSelect,
    nameEl: () => otherNameInput,
    addressEl: () => otherAddressInput,
    phoneEl: () => otherPhoneInput,
    destValue: 'その他',
    sheetKeys: {
      name: ['otherName', 'その他名称', 'その他名'],
      address: ['otherAddress', 'その他住所'],
      phone: ['otherPhone', 'その他電話番号', 'その他TEL']
    },
    payloadKeys: {
      name: ['その他名称', 'その他名'],
      address: ['その他住所'],
      phone: ['その他電話番号', 'その他TEL']
    },
    rowKeys: {
      name: ['otherName', 'その他名称', 'その他名'],
      address: ['otherAddress', 'その他住所'],
      phone: ['otherPhone', 'その他電話番号', 'その他TEL']
    },
    colMap: { 'その他名称': 'name', 'その他住所': 'address', 'その他電話番号': 'phone' }
  }
};

function getDeliveryHistoryList_(mode, userName = '', { fallbackToAll = true } = {}) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode] || DELIVERY_HISTORY_CONFIG_.direct;
  const rawUser = String(userName || '').trim();
  const targetUser = normalizeText(resolveCanonicalUserName(rawUser) || rawUser);
  const list = [];
  const seen = new Set();

  const pushRec = (rec) => {
    if (!rec) return;
    const rawU = String(rec.userName || '').trim();
    const uName = resolveCanonicalUserName(rawU) || rawU;
    const name = String(rec.name || '').trim();
    const address = String(rec.address || '').trim();
    const phone = String(rec.phone || '').trim();
    if (!name && !address && !phone) return;
    const key = `${normalizeText(uName)}::${normalizeText(name)}::${normalizeText(address)}::${normalizeText(phone)}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push({
      userName: uName,
      siteName: String(rec.siteName || '').trim(),
      name,
      address,
      phone,
      updatedAt: String(rec.updatedAt || '').trim()
    });
  };

  // 1. 受注履歴一覧シート（キャッシュがある場合のみ参照し、入力中の自動 fetch はしない）
  if (typeof allHistorySheetCache_ !== 'undefined' && Array.isArray(allHistorySheetCache_)) {
    allHistorySheetCache_.forEach((grp) => {
      if (!grp) return;
      pushRec({
        userName: grp.userName || '',
        siteName: grp.siteName || '',
        name: pickFirstNonEmpty_(grp, cfg.sheetKeys.name),
        address: pickFirstNonEmpty_(grp, cfg.sheetKeys.address),
        phone: pickFirstNonEmpty_(grp, cfg.sheetKeys.phone),
        updatedAt: formatShortMonthDay(grp.timestamp || '') || ''
      });
    });
  }

  // 2. 端末控え
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    const saved = raw ? JSON.parse(raw) : [];
    if (Array.isArray(saved)) saved.forEach(pushRec);
  } catch (e) {}

  // 3. 送信済み履歴
  getCombinedRecentOrders().forEach((entry) => {
    const p = entry && entry.payload;
    if (!p) return;
    pushRec({
      userName: pickFirstNonEmpty_(p, ['ユーザー名', '得意先名', '顧客名']) || entry.userName || '',
      siteName: pickFirstNonEmpty_(p, ['現場名']) || entry.siteName || '',
      name: pickFirstNonEmpty_(p, cfg.payloadKeys.name),
      address: pickFirstNonEmpty_(p, cfg.payloadKeys.address),
      phone: pickFirstNonEmpty_(p, cfg.payloadKeys.phone),
      updatedAt: formatShortMonthDay(p['タイムスタンプ'] || p['送信日時'] || '') || entry.savedAt || ''
    });
  });

  // 4. マスターの顧客注文データ
  (catalogState.customerOrders || []).forEach((row) => {
    if (!row) return;
    pushRec({
      userName: pickFirstNonEmpty_(row, ['userName', 'ユーザー名', '得意先名', '顧客名']),
      siteName: pickFirstNonEmpty_(row, ['siteName', '現場名']),
      name: pickFirstNonEmpty_(row, cfg.rowKeys.name),
      address: pickFirstNonEmpty_(row, cfg.rowKeys.address),
      phone: pickFirstNonEmpty_(row, cfg.rowKeys.phone),
      updatedAt: formatShortMonthDay(row.timestamp || row['タイムスタンプ'] || '')
    });
  });

  if (!targetUser) return list;
  const scoped = list.filter((r) => normalizeText(resolveCanonicalUserName(r.userName) || r.userName) === targetUser);
  return (scoped.length > 0 || !fallbackToAll) ? scoped : list;
}

function getSavedDirectHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DIRECT_HISTORY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}

function getSavedOtherHistory_() {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_DIRECT_HISTORY}_other_v1`);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}

const getDirectRecordsForUser = (u = '') => getDeliveryHistoryList_('direct', u, { fallbackToAll: false });
const getOtherRecordsForUser_ = (u = '') => getDeliveryHistoryList_('other', u, { fallbackToAll: false });

function saveDeliveryHistory_(mode, entry = {}) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  if (!cfg) return;
  const name = String(entry.name ?? (cfg.nameEl() && cfg.nameEl().value) ?? '').trim();
  const address = String(entry.address ?? (cfg.addressEl() && cfg.addressEl().value) ?? '').trim();
  const phone = String(entry.phone ?? (cfg.phoneEl() && cfg.phoneEl().value) ?? '').trim();
  if (!name && !address && !phone) return;
  const rawUser = String(entry.userName ?? (userNameInput && userNameInput.value) ?? '').trim();
  const userName = resolveCanonicalUserName(rawUser) || rawUser;
  const siteName = String(entry.siteName ?? (siteNameInput && siteNameInput.value) ?? '').trim();
  const key = `${normalizeText(userName)}::${normalizeText(name)}::${normalizeText(address)}::${normalizeText(phone)}`;
  let current = [];
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    current = raw ? JSON.parse(raw) : [];
  } catch (e) { current = []; }
  const next = (Array.isArray(current) ? current : []).filter((i) => i && i.key !== key);
  next.unshift({ key, userName, siteName, name, address, phone, updatedAt: new Date().toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' }) });
  try { localStorage.setItem(cfg.storageKey, JSON.stringify(next.slice(0, 50))); } catch (e) {}
}

const saveDirectHistoryEntry = (entry = {}) => saveDeliveryHistory_('direct', entry);
const saveOtherHistoryEntry_ = (entry = {}) => saveDeliveryHistory_('other', entry);

function renderDeliveryPresetSelect_(mode) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  const selectEl = cfg && cfg.selectEl();
  if (!selectEl) return;

  const activeUser = userNameInput ? userNameInput.value.trim() : '';
  const targetUserNorm = normalizeText(resolveCanonicalUserName(activeUser) || activeUser);
  const scoped = getDeliveryHistoryList_(mode, activeUser, { fallbackToAll: false });
  const fallbackAll = Boolean(targetUserNorm && scoped.length === 0);
  const list = fallbackAll ? getDeliveryHistoryList_(mode, '', { fallbackToAll: false }) : scoped;

  selectEl.innerHTML = '';
  const ph = document.createElement('option');
  ph.value = '';
  ph.textContent = fallbackAll
    ? `-- 全履歴から${cfg.label}呼出（${list.length}件） --`
    : `-- ${activeUser || '全'}の${cfg.label}履歴（${list.length}件） --`;
  selectEl.appendChild(ph);

  const trimLabel = (txt, maxLen = 16) => {
    const s = String(txt || '').trim();
    return s.length > maxLen ? `${s.slice(0, maxLen)}…` : s;
  };

  list.forEach((item, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    const mainName = trimLabel(item.name || item.siteName || item.userName, 16);
    const shortAddr = trimLabel(String(item.address || '').replace(/^〒?\s*\d{3}-?\d{4}\s*/, ''), 14);
    const prefix = (fallbackAll || !targetUserNorm) && item.userName ? `[${trimLabel(item.userName, 8)}] ` : '';
    const datePart = item.updatedAt ? `${item.updatedAt} ` : '';
    opt.textContent = `${prefix}${datePart}${[mainName, shortAddr].filter(Boolean).join(' / ') || `${cfg.label}履歴`}`;
    opt.title = [
      item.userName && `ユーザー: ${item.userName}`,
      item.siteName && `現場: ${item.siteName}`,
      item.name && `${cfg.label}: ${item.name}`,
      item.address && `住所: ${item.address}`,
      item.phone && `TEL: ${item.phone}`
    ].filter(Boolean).join(' / ');
    selectEl.appendChild(opt);
  });
}

const renderSavedDirectPresetSelect = () => renderDeliveryPresetSelect_('direct');
const renderSavedOtherPresetSelect = () => renderDeliveryPresetSelect_('other');

function applyOtherPresetItem_(item) {
  if (!item) return;
  if (destinationSelect && getDestinationMode_(destinationSelect.value) !== 'other') {
    destinationSelect.value = 'その他';
    syncDirectDeliveryVisibility({ clearWhenHidden: false });
  }
  if (otherNameInput && item.name) { otherNameInput.value = item.name; flashAutoField(otherNameInput); }
  if (otherAddressInput && item.address) { otherAddressInput.value = item.address; flashAutoField(otherAddressInput); }
  if (otherPhoneInput && item.phone) { otherPhoneInput.value = item.phone; flashAutoField(otherPhoneInput); }
  setStatus('その他履歴を呼び出しました', 'success');
}

['direct', 'other'].forEach((mode) => {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  const selectEl = cfg && cfg.selectEl();
  if (!selectEl) return;
  selectEl.addEventListener('change', () => {
    const idx = Number(selectEl.value);
    if (selectEl.value === '' || Number.isNaN(idx)) return;
    const activeUser = userNameInput ? userNameInput.value.trim() : '';
    const targetUserNorm = normalizeText(resolveCanonicalUserName(activeUser) || activeUser);
    const scoped = getDeliveryHistoryList_(mode, activeUser, { fallbackToAll: false });
    const list = (targetUserNorm && scoped.length === 0)
      ? getDeliveryHistoryList_(mode, '', { fallbackToAll: false })
      : scoped;
    const item = list[idx];
    if (!item) return;

    if (destinationSelect && getDestinationMode_(destinationSelect.value) !== mode) {
      destinationSelect.value = cfg.destValue;
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
    }
    if (cfg.nameEl() && item.name) { cfg.nameEl().value = item.name; flashAutoField(cfg.nameEl()); }
    if (cfg.addressEl() && item.address) { cfg.addressEl().value = item.address; flashAutoField(cfg.addressEl()); }
    if (cfg.phoneEl() && item.phone) { cfg.phoneEl().value = item.phone; flashAutoField(cfg.phoneEl()); }
    setStatus(`${cfg.label}履歴を呼び出しました`, 'success');
  });
});

function getDeliveryColumnCandidates_(mode, colName) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  const key = cfg && cfg.colMap[colName];
  if (!key) return [];
  const activeUser = userNameInput ? userNameInput.value.trim() : '';
  const out = [];
  const seen = new Set();
  getDeliveryHistoryList_(mode, activeUser, { fallbackToAll: true }).forEach((rec) => {
    const val = String(rec[key] || '').trim();
    const norm = normalizeText(val);
    if (val && !seen.has(norm)) { seen.add(norm); out.push(val); }
  });
  return out;
}

const getDirectColumnCandidates = (col) => getDeliveryColumnCandidates_('direct', col);
const getOtherColumnCandidates_ = (col) => getDeliveryColumnCandidates_('other', col);

function findMatchingDeliveryRecord_(mode, userName, targetName, currentAddress = '') {
  const normName = normalizeText(targetName);
  if (!normName) return null;
  const normUser = normalizeText(resolveCanonicalUserName(userName));
  const normAddr = normalizeText(currentAddress);
  const all = getDeliveryHistoryList_(mode, '', { fallbackToAll: false })
    .filter((r) => r && normalizeText(r.name) === normName);
  if (!all.length) return null;
  const scoped = normUser ? all.filter((r) => normalizeText(resolveCanonicalUserName(r.userName)) === normUser) : all;
  const pool = scoped.length ? scoped : all;
  return (normAddr && pool.find((r) => normalizeText(r.address) === normAddr)) || pool[0];
}

const findMatchingDirectRecord_ = (u, n, a = '') => findMatchingDeliveryRecord_('direct', u, n, a);
const findMatchingOtherRecord_ = (u, n, a = '') => findMatchingDeliveryRecord_('other', u, n, a);

// ★ ここに入れる
function applyDeliveryPresetByIndex_(mode, rawIndex) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  if (!cfg || rawIndex === '') return;
  const idx = Number(rawIndex);
  if (Number.isNaN(idx)) return;

  const activeUser = userNameInput ? userNameInput.value.trim() : '';
  const targetUserNorm = normalizeText(resolveCanonicalUserName(activeUser));
  const scoped = getDeliveryHistoryList_(mode, activeUser, { fallbackToAll: false });
  const list = (targetUserNorm && scoped.length === 0)
    ? getDeliveryHistoryList_(mode, '', { fallbackToAll: false })
    : scoped;

  const item = list[idx];
  if (!item) return;

  if (destinationSelect && getDestinationMode_(destinationSelect.value) !== mode) {
    destinationSelect.value = cfg.destValue;
    syncDirectDeliveryVisibility({ clearWhenHidden: false });
  }

  const nameEl = cfg.nameEl && cfg.nameEl();
  const addrEl = cfg.addressEl && cfg.addressEl();
  const phoneEl = cfg.phoneEl && cfg.phoneEl();

  if (nameEl && item.name) { nameEl.value = item.name; flashAutoField(nameEl); }
  if (addrEl && item.address) { addrEl.value = item.address; flashAutoField(addrEl); }
  if (phoneEl && item.phone) { phoneEl.value = item.phone; flashAutoField(phoneEl); }

  setStatus(`${cfg.label}履歴を呼び出しました`, 'success');
}

function clearDeliveryFieldsBulk_(mode) {
  const cfg = DELIVERY_HISTORY_CONFIG_[mode];
  if (!cfg) return;

  const nameEl = cfg.nameEl && cfg.nameEl();
  const addrEl = cfg.addressEl && cfg.addressEl();
  const phoneEl = cfg.phoneEl && cfg.phoneEl();
  const selectEl = cfg.selectEl && cfg.selectEl();

  [nameEl, addrEl, phoneEl].forEach((el) => {
    if (!el) return;
    el.value = '';
    flashAutoField(el);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });

  if (selectEl) {
    selectEl.value = '';
  }

  setStatus(`${cfg.label}の入力内容を一括クリアしました`);
}

function initDeliveryBulkClearButtons_() {
  document.querySelectorAll('[data-clear-delivery]').forEach((btn) => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const mode = btn.dataset.clearDelivery === 'other' ? 'other' : 'direct';
      clearDeliveryFieldsBulk_(mode);
    });
  });
}

function saveDeviceIssuer(name) {
  const clean = String(name || '').trim();
  try {
    if (clean) {
      localStorage.setItem(STORAGE_KEY_DEVICE_ISSUER, clean);
    } else {
      localStorage.removeItem(STORAGE_KEY_DEVICE_ISSUER);
    }
  } catch (e) {}
}

function restoreDeviceIssuer() {
  let saved = '';
  try {
    saved = (localStorage.getItem(STORAGE_KEY_DEVICE_ISSUER) || '').trim();
  } catch (e) {
    saved = '';
  }
  if (saved) {
    issuerInput.value = saved;
  }
  return saved;
}

function isMobileViewport() {
  return window.innerWidth <= 768;
}

function blurWithoutScroll(el) {
  if (!el || document.activeElement !== el) return;
  try {
    el.blur({ preventScroll: true });
  } catch (e) {
    try {
      el.blur();
    } catch (e2) {}
  }
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFKC')
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\u3000\s]+/g, ' ')
    .replace(/[‐‑‒–—―−－]/g, '-')
    .trim()
    .toLowerCase();
}

function splitSearchKeywords(keyword) {
  return normalizeText(keyword)
    .split(/\s+/)
    .filter(Boolean);
}

function matchesKeywords(haystack, keywords) {
  if (!Array.isArray(keywords) || keywords.length === 0) return true;
  const normHay = normalizeText(haystack);
  return keywords.every((kw) => normHay.includes(kw));
}

function computeMatchScore(text, keywords) {
  if (!Array.isArray(keywords) || keywords.length === 0) return 0;
  const norm = normalizeText(text);
  let score = 0;
  keywords.forEach((kw) => {
    const idx = norm.indexOf(kw);
    if (idx === 0) {
      score += 100;
    } else if (idx > 0 && /[\s\/\-（(・]/.test(norm[idx - 1])) {
      score += 50;
    } else if (idx > 0) {
      score += 20;
    }
  });
  return score;
}

function renderHighlightedText(containerEl, rawText, keywords) {
  containerEl.innerHTML = '';
  const text = String(rawText || '');
  if (!keywords || keywords.length === 0 || !text) {
    containerEl.textContent = text;
    return;
  }

  const chars = Array.from(text);
  const normChars = [];
  const charIndexMap = [];

  chars.forEach((ch, idx) => {
    const n = normalizeText(ch);
    if (n.length > 0) {
      for (let k = 0; k < n.length; k++) {
        normChars.push(n[k]);
        charIndexMap.push(idx);
      }
    } else {
      if (normChars.length === 0 || normChars[normChars.length - 1] !== ' ') {
        normChars.push(' ');
        charIndexMap.push(idx);
      }
    }
  });

  const normStr = normChars.join('');
  const ranges = [];

  keywords.forEach((kw) => {
    if (!kw) return;
    let pos = 0;
    while (pos < normStr.length) {
      const found = normStr.indexOf(kw, pos);
      if (found === -1) break;
      const startRawIdx = charIndexMap[found];
      const endRawCharIdx = charIndexMap[Math.min(charIndexMap.length - 1, found + kw.length - 1)];
      if (typeof startRawIdx === 'number' && typeof endRawCharIdx === 'number') {
        ranges.push([startRawIdx, endRawCharIdx + 1]);
      }
      pos = found + Math.max(1, kw.length);
    }
  });

  if (ranges.length === 0) {
    containerEl.textContent = text;
    return;
  }

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  ranges.forEach(([s, e]) => {
    if (merged.length === 0 || s > merged[merged.length - 1][1]) {
      merged.push([s, e]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    }
  });

  let cursor = 0;
  merged.forEach(([s, e]) => {
    if (s > cursor) {
      containerEl.appendChild(document.createTextNode(chars.slice(cursor, s).join('')));
    }
    const mark = document.createElement('mark');
    mark.className = 'match-highlight';
    mark.textContent = chars.slice(s, e).join('');
    containerEl.appendChild(mark);
    cursor = e;
  });
  if (cursor < chars.length) {
    containerEl.appendChild(document.createTextNode(chars.slice(cursor).join('')));
  }
}

function formatDateYmd(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortMonthDay(timestampStr) {
  const raw = String(timestampStr || '').trim();
  if (!raw) return '';

  const match = raw.match(/(?:\d{4}[\/\-])?(\d{1,2})[\/\-](\d{1,2})/);
  if (!match) return '';

  const month = String(Number(match[1]));
  const day = String(Number(match[2]));
  return `${month}/${day}`;
}

function generateClientOrderId() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const rand = Math.floor(100 + Math.random() * 900);
  return `ORD-${stamp}-${rand}`;
}

function setEditHistoryCollapsed(collapsed) {
  const isCollapsed = Boolean(collapsed);
  if (editHistoryBodyEl) {
    editHistoryBodyEl.classList.toggle('is-collapsed', isCollapsed);
  }
  if (editHistoryHeadEl) {
    editHistoryHeadEl.classList.toggle('is-collapsed', isCollapsed);
  }
  if (toggleEditHistoryBtn) {
    toggleEditHistoryBtn.textContent = isCollapsed ? '開く' : '閉じる';
  }
  syncBottomMemoSpacing();
}

function initThumbNavFeature() {
  if (!thumbNavBarEl) return;
  thumbNavBarEl.querySelectorAll('.thumb-nav-btn[data-jump-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetKey = btn.dataset.jumpTarget;
      let targetEl = null;

      if (targetKey === 'activeItem') {
        const card = getTargetItemCardForAutofill();
        if (card) {
          setItemCardCollapsed(card, false);
          setActiveItemCard(card, { scrollIntoView: false });
          targetEl = card;
        }
      } else {
        targetEl = document.getElementById(targetKey);
      }

      if (!targetEl) return;

      const y = targetEl.getBoundingClientRect().top + window.scrollY - 14;
      window.scrollTo({
        top: Math.max(0, y),
        behavior: 'smooth'
      });

      thumbNavBarEl.querySelectorAll('.thumb-nav-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      setTimeout(() => btn.classList.remove('is-active'), 800);
    });
  });
}

function updateLineMemoStatus() {
  if (!lineMemoStatusEl || !lineMemoAreaEl) return;
  const len = String(lineMemoAreaEl.value || '').length;
  if (len === 0) {
    lineMemoStatusEl.textContent = '下部固定・端末内に自動保存されます';
  } else {
    lineMemoStatusEl.textContent = `保存済み（${len}文字）— 送信データには含まれません`;
  }
}

function saveLineMemoState() {
  if (!lineMemoAreaEl) return;
  try {
    localStorage.setItem(STORAGE_KEY_LINE_MEMO, lineMemoAreaEl.value || '');
  } catch (e) {}
  updateLineMemoStatus();
  syncBottomMemoSpacing();
}

function setLineMemoCollapsed(collapsed) {
  const isCollapsed = Boolean(collapsed);
  if (lineMemoBodyEl) {
    lineMemoBodyEl.style.display = isCollapsed ? 'none' : 'block';
  }
  if (lineMemoHeadEl) {
    lineMemoHeadEl.classList.toggle('is-collapsed', isCollapsed);
  }
  if (toggleLineMemoBtn) {
    toggleLineMemoBtn.textContent = isCollapsed ? '開く' : '折りたたむ';
  }
  try {
    localStorage.setItem(STORAGE_KEY_LINE_MEMO_COLLAPSED, isCollapsed ? '1' : '0');
  } catch (e) {}
  syncBottomMemoSpacing();
}

function extractCandidatesFromLineMemo(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return [];
  const norm = text.normalize('NFKC');
  const candidates = [];
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const addCandidate = (type, label, applyFn) => {
    if (!label || candidates.some((c) => c.type === type && c.label === label)) return;
    candidates.push({ type, label, applyFn });
  };

  getAllUserCandidates().forEach((uName) => {
    if (uName && matchesKeywords(norm, splitSearchKeywords(uName))) {
      addCandidate('user', `ユーザー: ${uName}`, () => {
        userNameInput.value = uName;
        flashAutoField(userNameInput);
        applyCustomerHistoryAutofill();
      });
    }
  });

  const knownSites = uniqueValues((catalogState.customerOrders || []).map((r) => r.siteName));
  knownSites.forEach((sName) => {
    if (sName && sName.length >= 2 && matchesKeywords(norm, splitSearchKeywords(sName))) {
      addCandidate('site', `現場名: ${sName}`, () => {
        siteNameInput.value = sName;
        flashAutoField(siteNameInput);
        applyAddressBySiteAutofill();
      });
    }
  });

  if (/明日/.test(norm)) {
    const ymd = formatDateYmd(tomorrow);
    addCandidate('date', `希望納期: ${ymd.replace(/-/g, '/')}`, () => {
      const el = document.getElementById('deliveryDate');
      el.value = ymd;
      flashAutoField(el);
    });
  } else if (/本日|今日/.test(norm)) {
    const ymd = formatDateYmd(today);
    addCandidate('date', `希望納期: ${ymd.replace(/-/g, '/')}`, () => {
      const el = document.getElementById('deliveryDate');
      el.value = ymd;
      flashAutoField(el);
    });
  }

  const mdMatch = norm.match(/(?:納期|着)?\s*(\d{1,2})[\/月](\d{1,2})日?/);
  if (mdMatch) {
    const month = Number(mdMatch[1]);
    const day = Number(mdMatch[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      let year = today.getFullYear();
      const candidateDate = new Date(year, month - 1, day);
      if (candidateDate < new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)) {
        year += 1;
      }
      const ymd = formatDateYmd(new Date(year, month - 1, day));
      addCandidate('date', `希望納期: ${ymd.replace(/-/g, '/')}`, () => {
        const el = document.getElementById('deliveryDate');
        el.value = ymd;
        flashAutoField(el);
      });
    }
  }

  if (/\bAM\b|午前|朝イチ|朝一/i.test(norm)) {
    addCandidate('time', '時間帯: AM', () => {
      const el = document.getElementById('deliveryTime');
      el.value = 'AM';
      flashAutoField(el);
    });
  }
  if (/\bPM\b|午後/i.test(norm)) {
    addCandidate('time', '時間帯: PM', () => {
      const el = document.getElementById('deliveryTime');
      el.value = 'PM';
      flashAutoField(el);
    });
  }
  if (/至急|急ぎ/.test(norm)) {
    addCandidate('time', '時間帯: 至急', () => {
      const el = document.getElementById('deliveryTime');
      el.value = '至急';
      flashAutoField(el);
    });
  }

  if (/現場直送/.test(norm)) {
    addCandidate('dest', '届け先: 現場直送', () => {
      destinationSelect.value = '現場直送';
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    });
  } else if (/貴社直送/.test(norm)) {
    addCandidate('dest', '届け先: 貴社直送', () => {
      destinationSelect.value = '貴社直送';
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    });
  } else if (/直送/.test(norm)) {
    addCandidate('dest', '届け先: 直送', () => {
      destinationSelect.value = '直送';
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
      flashAutoField(destinationSelect);
    });
  } else if (/店渡し|引取|引き取り/.test(norm)) {
    addCandidate('dest', '届け先: 店渡し', () => {
      destinationSelect.value = '店渡し';
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    });
  } else if (/現場/.test(norm)) {
    addCandidate('dest', '届け先: 現場', () => {
      destinationSelect.value = '現場';
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    });
  }

  const lines = norm.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  lines.forEach((line) => {
    const directNameMatch = line.match(/^(?:直送先?(?:名称|名|宛名)|納品先?(?:名称|名))\s*[:：\-]\s*(.+)$/);
    if (directNameMatch && directNameMatch[1]) {
      const val = directNameMatch[1].trim();
      addCandidate('directName', `直送先名称: ${val}`, () => {
        if (destinationSelect.value.trim() !== '直送') {
          destinationSelect.value = '直送';
          syncDirectDeliveryVisibility({ clearWhenHidden: false });
        }
        if (directNameInput) {
          directNameInput.value = val;
          flashAutoField(directNameInput);
        }
      });
    }
    const siteMatch = line.match(/^(?:現場(?:名)?|物件(?:名)?|工事(?:名)?)\s*[:：\-]\s*(.+)$/);
    if (siteMatch && siteMatch[1]) {
      const val = siteMatch[1].trim();
      addCandidate('site', `現場名: ${val}`, () => {
        siteNameInput.value = val;
        flashAutoField(siteNameInput);
        applyAddressBySiteAutofill();
      });
    }
    const addrMatch = line.match(/^(?:住所|現場住所|直送先?|納品先?住所)\s*[:：\-]\s*(.+)$/);
    if (addrMatch && addrMatch[1]) {
      const val = addrMatch[1].trim();
      addCandidate('addr', `住所: ${val}`, () => {
        if (destinationSelect.value.trim() === '直送' && directAddressInput) {
          directAddressInput.value = val;
          flashAutoField(directAddressInput);
        } else {
          siteAddressInput.value = val;
          flashAutoField(siteAddressInput);
        }
      });
    }
    const telMatch = line.match(/(?:電話|TEL|Tel|携帯)\s*[:：\-]?\s*(0\d{1,3}-?\d{2,4}-?\d{3,4})/);
    if (telMatch && telMatch[1]) {
      const val = telMatch[1].trim();
      addCandidate('tel', `電話: ${val}`, () => {
        if (destinationSelect.value.trim() === '直送' && directPhoneInput) {
          directPhoneInput.value = val;
          flashAutoField(directPhoneInput);
        } else {
          phoneInput.value = val;
          flashAutoField(phoneInput);
        }
      });
    }
  });

  const allProducts = uniqueValues(Object.values(catalogState.productsByMaker || {}).flat());
  allProducts.forEach((pName) => {
    if (pName && pName.length >= 2 && matchesKeywords(norm, splitSearchKeywords(pName))) {
      addCandidate('product', `品名: ${pName}`, () => {
        const card = getTargetItemCardForAutofill();
        if (!card) return;
        const nEl = card.querySelector('[data-field="品名"]');
        if (nEl) {
          nEl.value = pName;
          flashAutoField(nEl);
          applyProductHistoryFilter(card, true);
          if (historyAutoAdvanceCheck && historyAutoAdvanceCheck.checked) {
            advanceTargetCardAfterHistoryApply(card);
          }
        }
      });
    }
  });

  const qtyMatches = Array.from(norm.matchAll(/(\d+)\s*(缶|本|袋|ケース|枚|部|パック|個|セット|巻|丁)/g));
  qtyMatches.slice(0, 6).forEach((m) => {
    const qty = m[1];
    const unit = m[2];
    addCandidate('qtyUnit', `明細へ反映: ${qty}${unit}`, () => {
      const card = getTargetItemCardForAutofill();
      if (!card) return;
      const qEl = card.querySelector('[data-field="数量"]');
      const uEl = card.querySelector('[data-field="単位"]');
      if (qEl) {
        qEl.value = String(Math.max(1, Number(qty) || 1));
        flashAutoField(qEl);
      }
      if (uEl) {
        uEl.value = unit;
        flashAutoField(uEl);
      }
      setStatus(`明細${card.dataset.index}に数量「${qEl ? qEl.value : qty}」・単位「${unit}」を反映しました`, 'success');
    });
  });

  return candidates.slice(0, 16);
}

function renderLineMemoExtractions() {
  if (!memoExtractBoxEl || !memoExtractChipsEl || !lineMemoAreaEl) return;
  const list = extractCandidatesFromLineMemo(lineMemoAreaEl.value);
  memoExtractChipsEl.innerHTML = '';

  if (list.length === 0) {
    memoExtractBoxEl.classList.remove('is-open');
    syncBottomMemoSpacing();
    setStatus('メモから抽出できる候補が見つかりませんでした', 'warn');
    return;
  }

  list.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      item.applyFn();
      syncBottomMemoSpacing();
    });
    memoExtractChipsEl.appendChild(btn);
  });

  memoExtractBoxEl.classList.add('is-open');
  syncBottomMemoSpacing();
  setStatus(`メモから${list.length}件の候補を抽出しました`, 'success');
}

function initLineMemoFeature() {
  if (!lineMemoAreaEl) return;
  try {
    const savedText = localStorage.getItem(STORAGE_KEY_LINE_MEMO);
    if (savedText !== null) {
      lineMemoAreaEl.value = savedText;
    }
    const savedKeep = localStorage.getItem(STORAGE_KEY_LINE_MEMO_KEEP);
    if (savedKeep !== null && keepLineMemoOnSubmitCheck) {
      keepLineMemoOnSubmitCheck.checked = savedKeep === '1';
    }
    const savedCollapsed = localStorage.getItem(STORAGE_KEY_LINE_MEMO_COLLAPSED);
    if (savedCollapsed === '1') {
      setLineMemoCollapsed(true);
    }
  } catch (e) {}

  updateLineMemoStatus();
  syncBottomMemoSpacing();

  lineMemoAreaEl.addEventListener('input', () => {
    saveLineMemoState();
  });

  if (extractLineMemoBtn) {
    extractLineMemoBtn.addEventListener('click', () => {
      renderLineMemoExtractions();
    });
  }

  if (keepLineMemoOnSubmitCheck) {
    keepLineMemoOnSubmitCheck.addEventListener('change', () => {
      try {
        localStorage.setItem(STORAGE_KEY_LINE_MEMO_KEEP, keepLineMemoOnSubmitCheck.checked ? '1' : '0');
      } catch (e) {}
    });
  }

  if (toggleLineMemoBtn) {
    toggleLineMemoBtn.addEventListener('click', () => {
      const currentlyHidden = lineMemoBodyEl && lineMemoBodyEl.style.display === 'none';
      setLineMemoCollapsed(!currentlyHidden);
    });
  }

  if (clearLineMemoBtn) {
    clearLineMemoBtn.addEventListener('click', () => {
      lineMemoAreaEl.value = '';
      saveLineMemoState();
      if (memoExtractBoxEl) {
        memoExtractBoxEl.classList.remove('is-open');
      }
      syncBottomMemoSpacing();
      lineMemoAreaEl.focus({ preventScroll: true });
      setStatus('LINE貼り付けメモをクリアしました');
    });
  }

  if (typeof ResizeObserver !== 'undefined' && lineMemoCardEl) {
    const ro = new ResizeObserver(() => syncBottomMemoSpacing());
    ro.observe(lineMemoCardEl);
  }
  window.addEventListener('resize', syncBottomMemoSpacing);
}

function formatZipCode_(raw7Digits) {
  const digits = String(raw7Digits || '').replace(/\D/g, '');
  if (digits.length !== 7) return '';
  return `${digits.slice(0, 3)}-${digits.slice(3)}`;
}

function extractStandaloneZip7_(text) {
  const norm = String(text || '').normalize('NFKC').trim();
  const m = norm.match(/^〒?\s*(\d{3})-?(\d{4})\s*$/);
  if (!m) return '';
  return `${m[1]}${m[2]}`;
}

function hasLeadingZip_(addrText) {
  return /^〒?\s*\d{3}-?\d{4}/.test(String(addrText || '').normalize('NFKC').trim());
}

function cleanAddressForSearch_(raw) {
  return String(raw || '')
    .normalize('NFKC')
    .replace(/〒\s*\d{3}-?\d{4}/g, ' ')
    .replace(/(\d+\s*丁目|\d+\s*番地?|\d+\s*号|\d+[-‐−ーー]\d+).*$/g, ' ')
    .replace(/\s+\d+[0-9\-‐−ーー]*$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildAddressSearchQueries_(addrText) {
  const base = cleanAddressForSearch_(addrText);
  if (!base) return [];

  const queries = [];
  const hasPref = /(?:北海道|.{2,3}都|.{2,3}府|.{2,3}県)/.test(base);

  if (hasPref) {
    queries.push(base);
  } else {
    const prefs = ['埼玉県', '群馬県', '栃木県', '千葉県', '東京都', '茨城県', '神奈川県', '長野県', '山梨県'];
    prefs.forEach((pref) => {
      queries.push(`${pref}${base}`);
    });
    queries.push(base);
  }

  return Array.from(new Set(queries));
}

async function fetchZipCloud_(paramsObj) {
  const qs = new URLSearchParams(paramsObj).toString();
  const res = await fetch(`${ZIPCLOUD_API_URL}?${qs}`, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.status !== 200) {
    throw new Error(json.message || '検索エラー');
  }
  return Array.isArray(json.results) ? json.results : [];
}

async function lookupAddressByZip_(zip7) {
  const results = await fetchZipCloud_({ zipcode: zip7 });
  if (results.length === 0) return null;
  const r = results[0];
  const pref = r.address1 || '';
  const city = r.address2 || '';
  const town = r.address3 || '';
  const formattedZip = formatZipCode_(r.zipcode || zip7);
  return {
    zipcode: formattedZip,
    address: `〒${formattedZip} ${pref}${city}${town}`.trim(),
    count: results.length
  };
}

async function lookupZipByAddress_(rawAddr) {
  const candidates = buildAddressSearchQueries_(rawAddr);
  for (const q of candidates) {
    const results = await fetchZipCloud_({ address: q, limit: 1 });
    if (results.length > 0) {
      const r = results[0];
      const formattedZip = formatZipCode_(r.zipcode);
      if (formattedZip) {
        return {
          zipcode: formattedZip,
          matchedQuery: q,
          count: results.length
        };
      }
    }
  }
  return null;
}

async function handleZipAddressAction_(inputEl, btnEl, { silentOnNoMatch = false } = {}) {
  if (!inputEl) return;
  const currentVal = String(inputEl.value || '').trim();
  if (!currentVal) {
    if (!silentOnNoMatch) {
      setStatus('郵便番号（7桁）または住所を入力してから実行してください', 'warn');
      showToast('郵便番号または住所を入力してください', 'warn');
    }
    return;
  }

  if (btnEl) btnEl.disabled = true;
  try {
    const zip7 = extractStandaloneZip7_(currentVal);

    if (zip7) {
      setStatus(`郵便番号 ${formatZipCode_(zip7)} から住所を検索中...`, 'sending');
      const found = await lookupAddressByZip_(zip7);
      if (!found) {
        setStatus(`郵便番号 ${formatZipCode_(zip7)} に該当する住所が見つかりませんでした`, 'warn');
        if (!silentOnNoMatch) showToast('該当する住所が見つかりませんでした', 'warn');
        return;
      }
      inputEl.value = found.address;
      flashAutoField(inputEl);
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      const msg = found.count > 1
        ? `住所を反映しました（${found.address} ※複数町域のため番地等を確認してください）`
        : `住所を反映しました（${found.address}）`;
      setStatus(msg, 'success');
      if (!silentOnNoMatch) showToast('郵便番号から住所を反映しました', 'success');
      return;
    }

    if (hasLeadingZip_(currentVal)) {
      const normalizedLeading = currentVal
        .normalize('NFKC')
        .replace(/^〒?\s*(\d{3})-?(\d{4})\s*/, (_, a, b) => `〒${a}-${b} `);
      if (normalizedLeading !== currentVal) {
        inputEl.value = normalizedLeading;
        flashAutoField(inputEl);
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (!silentOnNoMatch) {
        setStatus('すでに郵便番号が付与されています');
      }
      return;
    }

    setStatus('住所から郵便番号を検索中...', 'sending');
    const zipResult = await lookupZipByAddress_(currentVal);
    if (!zipResult) {
      setStatus(`「${currentVal}」に一致する郵便番号が見つかりませんでした`, 'warn');
      if (!silentOnNoMatch) showToast('郵便番号が見つかりませんでした', 'warn');
      return;
    }

    inputEl.value = `〒${zipResult.zipcode} ${currentVal}`;
    flashAutoField(inputEl);
    inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    setStatus(`郵便番号 〒${zipResult.zipcode} を付与しました（検索語：${zipResult.matchedQuery}）`, 'success');
    if (!silentOnNoMatch) showToast(`〒${zipResult.zipcode} を付与しました`, 'success');
  } catch (err) {
    setStatus(`郵便番号検索エラー: ${err.message}`, 'error');
    if (!silentOnNoMatch) showToast(`郵便番号検索に失敗しました: ${err.message}`, 'error');
  } finally {
    if (btnEl) btnEl.disabled = false;
  }
}

function initZipAddressFeature() {
  document.querySelectorAll('.zip-lookup-btn[data-zip-target]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetId = btn.dataset.zipTarget;
      const targetInput = document.getElementById(targetId);
      handleZipAddressAction_(targetInput, btn, { silentOnNoMatch: false });
    });
  });

  ['siteAddress', 'directAddress', 'otherAddress'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      const val = String(el.value || '').trim();
      if (extractStandaloneZip7_(val)) {
        handleZipAddressAction_(el, null, { silentOnNoMatch: true });
      }
    });
  });
}

const copyFromSiteToOtherBtn = document.getElementById('copyFromSiteToOtherBtn');
if (copyFromSiteToOtherBtn) {
  copyFromSiteToOtherBtn.addEventListener('click', () => {
    if (destinationSelect && destinationSelect.value.trim() !== 'その他') {
      destinationSelect.value = 'その他';
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
    }
    if (otherNameInput && siteNameInput && siteNameInput.value.trim()) {
      otherNameInput.value = siteNameInput.value.trim();
      flashAutoField(otherNameInput);
    }
    if (otherAddressInput && siteAddressInput && siteAddressInput.value.trim()) {
      otherAddressInput.value = siteAddressInput.value.trim();
      flashAutoField(otherAddressInput);
    }
    if (otherPhoneInput && phoneInput && phoneInput.value.trim()) {
      otherPhoneInput.value = phoneInput.value.trim();
      flashAutoField(otherPhoneInput);
    }
    setStatus('現場名・現場住所・電話番号をその他欄へ反映しました', 'success');
  });
}

function getHelpMessage(key, itemIndex = '') {
  const base = FIELD_HELP_TEXTS[key] || '';
  if (!base) return '';
  if (itemIndex) {
    return `【明細${itemIndex}の${key}】${base}`;
  }
  return base;
}

function closeAllHelpBoxes(exceptBox = null, exceptBtn = null) {
  document.querySelectorAll('.field-help-box.is-open').forEach((openBox) => {
    if (openBox !== exceptBox) {
      openBox.classList.remove('is-open');
    }
  });
  document.querySelectorAll('.help-btn.is-open').forEach((openBtn) => {
    if (openBtn !== exceptBtn) {
      openBtn.classList.remove('is-open');
    }
  });
}

function toggleHelpBox(btn, key, itemIndex = '') {
  const container = btn.closest('.field') || btn.parentElement;
  if (!container) return;
  const box = container.querySelector('.field-help-box');
  if (!box) return;

  const isOpen = box.classList.contains('is-open');
  closeAllHelpBoxes(isOpen ? null : box, isOpen ? null : btn);

  if (isOpen) {
    box.classList.remove('is-open');
    btn.classList.remove('is-open');
  } else {
    box.textContent = getHelpMessage(key, itemIndex);
    box.classList.add('is-open');
    btn.classList.add('is-open');
  }
}

function refreshItemHelpTexts(card) {
  if (!card) return;
  const idx = card.dataset.index || '';
  card.querySelectorAll('.help-btn[data-help-key]').forEach((btn) => {
    const key = btn.dataset.helpKey;
    const box = card.querySelector(`.field-help-box[data-help-for="${key}"]`);
    if (box && box.classList.contains('is-open')) {
      box.textContent = getHelpMessage(key, idx);
    }
  });
}

function applyCatalogData(data) {
  const rawDeliveryRequests = Array.isArray(data.deliveryRequests)
    ? data.deliveryRequests
    : (Array.isArray(data.formAdminDeliveryRequests) ? data.formAdminDeliveryRequests : []);
  const cleanedDeliveryRequests = uniqueValues(rawDeliveryRequests);

  const rawOrderSources = Array.isArray(data.orderSources)
    ? data.orderSources
    : (Array.isArray(data.combinedViewOrderSources) ? data.combinedViewOrderSources : []);
  const cleanedOrderSources = uniqueValues(rawOrderSources);

  const mergedFuriganaByUser = Object.assign({}, data.furiganaByUser || {});
  (Array.isArray(data.customerOrders) ? data.customerOrders : []).forEach((row) => {
    if (!row) return;
    const u = String(row.userName || '').trim();
    const f = String(row.furigana || '').trim();
    if (!u || !f) return;
    if (!Array.isArray(mergedFuriganaByUser[u])) {
      mergedFuriganaByUser[u] = [];
    }
    if (!mergedFuriganaByUser[u].includes(f)) {
      mergedFuriganaByUser[u].push(f);
    }
  });

  catalogState = {
    makers: uniqueValues(data.makers),
    issuers: uniqueValues(data.issuers),
    deliveryRequests: cleanedDeliveryRequests,
    orderSources: cleanedOrderSources,
    productsByMaker: data.productsByMaker || {},
    historyByProduct: data.historyByProduct || {},
    rankedUsers: Array.isArray(data.rankedUsers) ? uniqueValues(data.rankedUsers) : [],
    customerOrders: Array.isArray(data.customerOrders) ? data.customerOrders : [],
    contactsByUser: data.contactsByUser || {},
    furiganaByUser: mergedFuriganaByUser,
    addressByUser: data.addressByUser && typeof data.addressByUser === 'object'
      ? data.addressByUser
      : {}
  };
}

function setReloadButtonState(state, text = '') {
  if (!reloadCatalogBtn) return;
  const labelEl = reloadCatalogBtn.querySelector('.btn-reload-label');

  if (reloadBtnResetTimer) {
    clearTimeout(reloadBtnResetTimer);
    reloadBtnResetTimer = null;
  }

  reloadCatalogBtn.classList.remove('is-loading', 'is-success', 'is-error');
  reloadCatalogBtn.disabled = false;

  if (state === 'loading') {
    reloadCatalogBtn.classList.add('is-loading');
    reloadCatalogBtn.disabled = true;
    if (labelEl) labelEl.textContent = text || '再読込中...';
    return;
  }

  if (state === 'success') {
    reloadCatalogBtn.classList.add('is-success');
    if (labelEl) labelEl.textContent = text || '読込完了';
    reloadBtnResetTimer = setTimeout(() => {
      setReloadButtonState('idle');
    }, 3000);
    return;
  }

  if (state === 'error') {
    reloadCatalogBtn.classList.add('is-error');
    if (labelEl) labelEl.textContent = text || '読込失敗';
    reloadBtnResetTimer = setTimeout(() => {
      setReloadButtonState('idle');
    }, 3500);
    return;
  }

  if (labelEl) labelEl.textContent = 'マスター再読込';
}

function summarizeCatalogCounts() {
  const makerCount = Array.isArray(catalogState.makers) ? catalogState.makers.length : 0;
  const productCount = uniqueValues(Object.values(catalogState.productsByMaker || {}).flat()).length;
  const customerCount = Array.isArray(catalogState.customerOrders) ? catalogState.customerOrders.length : 0;
  return `メーカー${makerCount} / 品名${productCount} / 顧客行${customerCount}`;
}

async function loadCatalogFromGas({ force = false } = {}) {
  const seq = ++catalogFetchSeq;
  const url = getGasUrl();
  if (!url) {
    setStatus('送信先URLが設定されていません（オフライン初期値で動作中）', 'warn');
    setReloadButtonState('error', 'URL未設定');
    renderRecentOrderSelect();
    renderCustomerHistoryLookup();
    return;
  }

  if (!force && restoreCatalogCache()) {
    refreshGlobalSuggestions();
    refreshAllItemProductLists();
    renderCustomerHistoryLookup();
  }

  setReloadButtonState('loading', force ? '再読込中...' : '同期中...');
  setStatus(force ? 'マスターデータを再読込中...' : 'マスターデータを同期中...', 'sending');
  try {
    const sep = url.includes('?') ? '&' : '?';
    const reqUrl = `${url}${sep}action=catalog&deviceId=${encodeURIComponent(deviceId)}&_t=${Date.now()}`;
    const res = await fetch(reqUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !data.ok) throw new Error(data.error || 'マスター取得失敗');
    if (seq !== catalogFetchSeq) return;

    applyCatalogData(data);
    saveCatalogCache(data);
    refreshGlobalSuggestions();
    refreshAllItemProductLists();
    renderCustomerHistoryLookup();

    const currentIssuer = issuerInput.value.trim();
    if (currentIssuer) {
      fetchOrdersByIssuerFromGas(currentIssuer);
    }

    const countsText = summarizeCatalogCounts();
    const updatedLabel = data.updatedAt ? `更新: ${data.updatedAt}` : '最新取得';
    setStatus(`マスター同期完了（${updatedLabel}・${countsText}）`, 'success');
    setReloadButtonState('success', '読込完了');
    if (force) {
      showToast(`マスターを再読込しました（${countsText}）`, 'success');
    }
  } catch (err) {
    if (seq !== catalogFetchSeq) return;
    const errDetail = (err && err.message) ? err.message : '取得失敗';

    if (!force && restoreCatalogCache()) {
      refreshGlobalSuggestions();
      refreshAllItemProductLists();
      renderCustomerHistoryLookup();
      setStatus(`キャッシュ済みマスターで動作中（同期失敗: ${errDetail}）`, 'warn');
      setReloadButtonState('error', 'キャッシュ使用');
    } else {
      setStatus(`マスター読込エラー（${errDetail}）— オフライン初期値で動作中`, 'error');
      setReloadButtonState('error', '読込失敗');
      if (force) {
        showToast(`マスター再読込に失敗しました: ${errDetail}`, 'error');
      }
    }
  }
}

function getAllUserCandidates() {
  const out = [];
  const add = (u) => {
    const clean = String(u || '').trim();
    if (clean && !out.includes(clean)) out.push(clean);
  };

  (catalogState.rankedUsers || []).forEach(add);
  (catalogState.customerOrders || []).forEach((r) => add(r.userName));
  Object.keys(catalogState.contactsByUser || {}).forEach(add);
  Object.keys(catalogState.furiganaByUser || {}).forEach(add);
  Object.keys(catalogState.addressByUser || {}).forEach(add);

  return out;
}

function getUserFuriganaList(userName) {
  const cleanUser = String(userName || '').trim();
  if (!cleanUser) return [];
  const normUser = normalizeText(cleanUser);
  const out = [];

  const mapObj = catalogState.furiganaByUser || {};
  const matchedKey = Object.keys(mapObj).find((k) => normalizeText(k) === normUser);
  if (matchedKey && Array.isArray(mapObj[matchedKey])) {
    mapObj[matchedKey].forEach((f) => {
      const val = String(f || '').trim();
      if (val && !out.includes(val)) out.push(val);
    });
  }

  (catalogState.customerOrders || []).forEach((row) => {
    if (!row) return;
    if (normalizeText(row.userName) === normUser && row.furigana) {
      const val = String(row.furigana || '').trim();
      if (val && !out.includes(val)) out.push(val);
    }
  });

  return out;
}

function getUserSearchHaystack(userName) {
  const cleanUser = String(userName || '').trim();
  const furiganas = getUserFuriganaList(cleanUser);
  return [cleanUser, ...furiganas].filter(Boolean).join(' ');
}

function resolveCanonicalUserName(inputName) {
  const clean = String(inputName || '').trim();
  if (!clean) return '';
  const norm = normalizeText(clean);
  const candidates = getAllUserCandidates();

  const exactUser = candidates.find((u) => normalizeText(u) === norm);
  if (exactUser) return exactUser;

  const exactKanaUser = candidates.find((u) =>
    getUserFuriganaList(u).some((kana) => normalizeText(kana) === norm)
  );
  if (exactKanaUser) return exactKanaUser;

  return clean;
}

function getIssuerUserUsageMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ISSUER_USER_USAGE);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function recordIssuerUserUsage(issuerName, userName) {
  const cleanIssuer = String(issuerName || '').trim();
  const canonicalUser = resolveCanonicalUserName(String(userName || '').trim());
  if (!cleanIssuer || !canonicalUser) return;

  const issuerKey = normalizeText(cleanIssuer);
  const userKey = normalizeText(canonicalUser);
  const allMap = getIssuerUserUsageMap();
  const issuerBucket = (allMap[issuerKey] && typeof allMap[issuerKey] === 'object')
    ? allMap[issuerKey]
    : { label: cleanIssuer, users: {} };

  issuerBucket.label = cleanIssuer;
  const prev = issuerBucket.users[userKey] || { name: canonicalUser, count: 0, lastUsed: 0 };
  issuerBucket.users[userKey] = {
    name: canonicalUser,
    count: Number(prev.count || 0) + 1,
    lastUsed: Date.now()
  };

  allMap[issuerKey] = issuerBucket;
  try {
    localStorage.setItem(STORAGE_KEY_ISSUER_USER_USAGE, JSON.stringify(allMap));
  } catch (e) {}
}

function getFrequentUsersForIssuer(issuerName, limit = 6) {
  const cleanIssuer = String(issuerName || '').trim();
  const issuerKey = normalizeText(cleanIssuer);
  const allMap = getIssuerUserUsageMap();
  const issuerBucket = issuerKey && allMap[issuerKey] ? allMap[issuerKey] : null;

  const scoredMap = new Map();

  if (issuerBucket && issuerBucket.users && typeof issuerBucket.users === 'object') {
    Object.values(issuerBucket.users).forEach((entry) => {
      if (!entry || !entry.name) return;
      const resolvedName = resolveCanonicalUserName(entry.name);
      const count = Number(entry.count || 1);
      const lastUsed = Number(entry.lastUsed || 0);
      scoredMap.set(resolvedName, {
        name: resolvedName,
        score: count * 10000000000 + lastUsed,
        fromUsage: true
      });
    });
  }

  if (issuerKey) {
    getCombinedRecentOrders().forEach((order, idx) => {
      const orderIssuer = normalizeText((order.payload && order.payload['発行者']) || order.issuer || '');
      if (orderIssuer !== issuerKey) return;
      const rawUser = (order.payload && order.payload['ユーザー名']) || order.userName || '';
      const resolvedName = resolveCanonicalUserName(rawUser);
      if (!resolvedName) return;
      const existing = scoredMap.get(resolvedName);
      const historyBonus = Math.max(1, 30 - idx) * 1000000;
      if (!existing) {
        scoredMap.set(resolvedName, {
          name: resolvedName,
          score: historyBonus,
          fromUsage: true
        });
      }
    });
  }

  const sortedPersonal = Array.from(scoredMap.values())
    .sort((a, b) => b.score - a.score)
    .map((item) => item.name);

  const fallbackUsers = getAllUserCandidates();
  return uniqueValues([...sortedPersonal, ...fallbackUsers]).slice(0, limit);
}

function getContactsForUser(userName) {
  const cleanUser = String(userName || '').trim();
  if (!cleanUser) return [];

  const mapObj = catalogState.contactsByUser || {};
  const matchedKey = Object.keys(mapObj).find((k) => normalizeText(k) === normalizeText(cleanUser));
  const directList = matchedKey && Array.isArray(mapObj[matchedKey]) ? mapObj[matchedKey] : [];

  const fromOrders = (catalogState.customerOrders || [])
    .filter((r) => normalizeText(r.userName) === normalizeText(cleanUser))
    .map((r) => r.contactPerson);

  return uniqueValues([...directList, ...fromOrders]);
}

function getSitesForUser(userName) {
  const cleanUser = String(userName || '').trim();
  if (!cleanUser) return [];

  const rows = catalogState.customerOrders || [];
  return uniqueValues(
    rows
      .filter((r) => normalizeText(r.userName) === normalizeText(cleanUser))
      .map((r) => r.siteName)
  );
}

function getAddressesForContext(userName, siteName) {
  const cleanUser = String(userName || '').trim();
  const cleanSite = String(siteName || '').trim();
  if (!cleanUser) return [];

  const normUser = normalizeText(cleanUser);
  const normSite = normalizeText(cleanSite);
  const rows = catalogState.customerOrders || [];

  const exact = rows
    .filter(
      (r) =>
        normalizeText(r.userName) === normUser &&
        (!normSite || normalizeText(r.siteName) === normSite)
    )
    .map((r) => r.siteAddress);

  const addrMap = catalogState.addressByUser || {};
  const matchedKey = Object.keys(addrMap).find((k) => normalizeText(k) === normUser);
  const rawByUser = matchedKey ? addrMap[matchedKey] : [];
  const fromMap = Array.isArray(rawByUser)
    ? rawByUser
    : (rawByUser && typeof rawByUser === 'object'
        ? Object.values(rawByUser).flat()
        : [rawByUser]);

  if (exact.length > 0) {
    return uniqueValues([...exact, ...fromMap]);
  }

  const fallbackRows = rows
    .filter((r) => normalizeText(r.userName) === normUser)
    .map((r) => r.siteAddress);

  return uniqueValues([...fromMap, ...fallbackRows]);
}

function findBestCustomerRow(userName, contactPerson = '', siteName = '') {
  const u = normalizeText(userName);
  const c = normalizeText(contactPerson);
  const s = normalizeText(siteName);
  const rows = catalogState.customerOrders || [];

  const byUserOrKana = (r) => {
    if (!u) return true;
    if (normalizeText(r.userName) === u) return true;
    const furiganas = getUserFuriganaList(r.userName);
    return furiganas.some((f) => normalizeText(f) === u);
  };

  return (
    rows.find((r) => byUserOrKana(r) && (!c || normalizeText(r.contactPerson) === c) && (!s || normalizeText(r.siteName) === s)) ||
    rows.find((r) => byUserOrKana(r) && (!s || normalizeText(r.siteName) === s)) ||
    rows.find((r) => byUserOrKana(r) && (!c || normalizeText(r.contactPerson) === c)) ||
    rows.find((r) => byUserOrKana(r)) ||
    null
  );
}

function getMakersForProduct(productName) {
  const p = String(productName || '').trim();
  if (!p) return catalogState.makers || [];
  const hist = (catalogState.historyByProduct || {})[p];
  if (hist && Array.isArray(hist.makers) && hist.makers.length > 0) {
    return uniqueValues(hist.makers);
  }
  const matched = [];
  Object.entries(catalogState.productsByMaker || {}).forEach(([maker, prods]) => {
    if (Array.isArray(prods) && prods.includes(p)) {
      matched.push(maker);
    }
  });
  return matched.length > 0 ? matched : (catalogState.makers || []);
}

function getProductsForMaker(makerName) {
  const m = String(makerName || '').trim();
  const mapObj = catalogState.productsByMaker || {};
  if (m && Array.isArray(mapObj[m]) && mapObj[m].length > 0) {
    return uniqueValues(mapObj[m]);
  }
  return uniqueValues(Object.values(mapObj).flat());
}

function getLatestEntryTimeMsForUser_(prodName, normUser) {
  if (!normUser) return 0;
  const hist = (catalogState.historyByProduct || {})[prodName];
  const entries = hist && Array.isArray(hist.recentEntries) ? hist.recentEntries : [];
  let maxMs = 0;

  entries.forEach((entry, idx) => {
    if (!entry || normalizeText(entry.userName) !== normUser) return;
    const rawTs = String(entry.timestamp || '').trim();
    const parsed = rawTs
      ? Date.parse(rawTs.replace(/\//g, '-').replace(' ', 'T'))
      : NaN;
    const scoreMs = !Number.isNaN(parsed) && parsed > 0
      ? parsed
      : Math.max(1, 100000 - idx);
    if (scoreMs > maxMs) {
      maxMs = scoreMs;
    }
  });

  return maxMs;
}

function getProductsForUserAndMaker(userName, makerName) {
  const baseProducts = getProductsForMaker(makerName);
  const normUser = normalizeText(resolveCanonicalUserName(userName));
  if (!normUser) return baseProducts;

  const userUsedWithTime = [];
  const otherProducts = [];

  uniqueValues(baseProducts).forEach((cleanProd) => {
    const latestMs = getLatestEntryTimeMsForUser_(cleanProd, normUser);
    if (latestMs > 0) {
      userUsedWithTime.push({ prod: cleanProd, latestMs });
    } else {
      otherProducts.push(cleanProd);
    }
  });

  userUsedWithTime.sort((a, b) => b.latestMs - a.latestMs);

  return [
    ...userUsedWithTime.map((item) => item.prod),
    ...otherProducts
  ];
}

function getHistoryOptionsForProduct(productName, fieldName, userName = '') {
  const p = String(productName || '').trim();
  const hist = (catalogState.historyByProduct || {})[p];
  if (!hist) return [];

  const keyMap = { '艶': 'gloss', '色': 'color', '容量': 'size', '単位': 'unit' };
  const entryKeyMap = { '艶': 'gloss', '色': 'color', '容量': 'size', '単位': 'unit' };
  const optKey = keyMap[fieldName];
  const entryKey = entryKeyMap[fieldName];

  const priorityList = [];
  const normUser = normalizeText(resolveCanonicalUserName(userName));

  if (normUser && entryKey && Array.isArray(hist.recentEntries)) {
    hist.recentEntries.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      if (normalizeText(entry.userName) !== normUser) return;
      const val = String(entry[entryKey] || '').trim();
      if (val && !priorityList.includes(val)) {
        priorityList.push(val);
      }
    });
  }

  const generalList =
    optKey && hist.options && Array.isArray(hist.options[optKey])
      ? hist.options[optKey]
      : [];

  return uniqueValues([...priorityList, ...generalList]);
}

function createMobileBottomSheetPicker() {
  const backdropEl = document.getElementById('mobilePickerBackdrop');
  const sheetEl = backdropEl ? backdropEl.querySelector('.mobile-picker-sheet') : null;
  const titleEl = document.getElementById('mobilePickerTitle');
  const searchInputEl = document.getElementById('mobilePickerSearchInput');
  const clearBtnEl = document.getElementById('mobilePickerClearBtn');
  const toggleKbBtnEl = document.getElementById('mobilePickerToggleKbBtn');
  const closeBtnEl = document.getElementById('mobilePickerCloseBtn');
  const quickBarEl = document.getElementById('mobilePickerQuickBar');
  const quickLabelEl = document.getElementById('mobilePickerQuickLabel');
  const quickChipsEl = document.getElementById('mobilePickerQuickChips');
  const listEl = document.getElementById('mobilePickerList');

  if (!backdropEl || !sheetEl || !searchInputEl || !listEl) {
    return { openForConfig: () => {}, close: () => {}, refresh: () => {} };
  }

  let currentConfig = null;
  let isOpen = false;
  let openingGuardTimer = null;

  const commitValue = (item) => {
    const cfg = currentConfig;
    if (!cfg) return;
    const nextVal = item && item.value !== undefined ? item.value : (item ? item.label : '');
    if (cfg.inputEl) {
      cfg.inputEl.value = nextVal;
      flashAutoField(cfg.inputEl);
    }
    if (cfg.trackUserUsage && nextVal) {
      const activeIssuer = issuerInput ? issuerInput.value.trim() : '';
      if (activeIssuer) {
        recordIssuerUserUsage(activeIssuer, nextVal);
      }
    }
    close({ syncBackValue: false, blurSearch: true });
    if (typeof cfg.onSelect === 'function') {
      cfg.onSelect(item);
    } else if (cfg.inputEl) {
      cfg.inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const renderQuickChips = () => {
    if (!quickBarEl || !quickChipsEl) return;
    const cfg = currentConfig;
    if (!cfg || !cfg.showUserQuickChips) {
      quickBarEl.classList.remove('is-visible');
      return;
    }

    const activeIssuer = issuerInput ? issuerInput.value.trim() : '';
    const chips = getFrequentUsersForIssuer(activeIssuer, 6);

    if (quickLabelEl) {
      quickLabelEl.textContent = activeIssuer
        ? `よく使うユーザー（${activeIssuer}）`
        : 'よく使うユーザー（全発行者共通）';
    }

    quickChipsEl.innerHTML = '';
    if (chips.length === 0) {
      quickBarEl.classList.remove('is-visible');
      return;
    }

    chips.forEach((userName) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mobile-picker-quick-chip';
      btn.textContent = userName;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        commitValue({ label: userName, value: userName });
      });
      quickChipsEl.appendChild(btn);
    });

    quickBarEl.classList.add('is-visible');
  };

  const updateSheetViewportLayout = () => {
    if (!isOpen) return;
    const vv = window.visualViewport;
    if (vv) {
      const visibleHeight = Math.max(240, Math.floor(vv.height * 0.82));
      sheetEl.style.height = `${visibleHeight}px`;
      sheetEl.style.maxHeight = `${visibleHeight}px`;
      const bottomOffset = Math.max(0, Math.round(window.innerHeight - (vv.offsetTop + vv.height)));
      sheetEl.style.bottom = `${bottomOffset}px`;
    } else {
      sheetEl.style.height = '78dvh';
      sheetEl.style.maxHeight = '78dvh';
      sheetEl.style.bottom = '0px';
    }

    const kbVisible = Boolean(vv && window.innerHeight - vv.height > 120);
    if (toggleKbBtnEl) {
      toggleKbBtnEl.textContent = kbVisible ? 'キーボードを閉じる' : 'キーボードを開く';
    }
  };

  const renderList = () => {
    if (!isOpen || !currentConfig) return;
    const cfg = currentConfig;
    renderQuickChips();

    const query = searchInputEl.value || '';
    const keywords = splitSearchKeywords(query);
    const rawItems = typeof cfg.getItems === 'function' ? cfg.getItems(query) : [];
    const items = Array.isArray(rawItems) ? rawItems : [];

    const matched = items
      .map((item, idx) => {
        if (!item) return null;
        const hay = item.searchText || [item.label, item.value, item.sub].filter(Boolean).join(' ');
        if (keywords.length > 0 && !matchesKeywords(hay, keywords)) return null;
        const score = computeMatchScore(item.label || hay, keywords);
        return { item, idx, score };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (keywords.length > 0 && b.score !== a.score) return b.score - a.score;
        return a.idx - b.idx;
      })
      .slice(0, cfg.maxItems || 40)
      .map((x) => x.item);

    const baseTitle = typeof cfg.getTitle === 'function' ? cfg.getTitle() : (cfg.title || '候補');
    if (titleEl) {
      titleEl.textContent = `${baseTitle}（${matched.length}件）`;
    }

    listEl.innerHTML = '';

    if (matched.length === 0) {
      const emptyRow = document.createElement('div');
      emptyRow.className = 'mobile-picker-item';
      emptyRow.innerHTML = `<span class="kana-suggest-sub">${escapeHtml(cfg.emptyText || '該当する候補がありません（このまま「閉じる」で手入力できます）')}</span>`;
      listEl.appendChild(emptyRow);
      return;
    }

    matched.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'mobile-picker-item';
      row.setAttribute('role', 'option');

      const labelDiv = document.createElement('div');
      renderHighlightedText(labelDiv, item.label, keywords);
      row.appendChild(labelDiv);

      if (item.sub) {
        const subSpan = document.createElement('span');
        subSpan.className = 'kana-suggest-sub';
        subSpan.textContent = item.sub;
        row.appendChild(subSpan);
      }

      row.addEventListener('click', () => {
        commitValue(item);
      });

      listEl.appendChild(row);
    });
  };

  const close = ({ syncBackValue = true, blurSearch = true } = {}) => {
    if (!isOpen) return;
    const cfg = currentConfig;
    isOpen = false;
    if (openingGuardTimer) {
      clearTimeout(openingGuardTimer);
      openingGuardTimer = null;
    }
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');

    if (blurSearch && document.activeElement === searchInputEl) {
      blurWithoutScroll(searchInputEl);
    }

    if (syncBackValue && cfg && cfg.inputEl) {
      const currentVal = searchInputEl.value;
      cfg.inputEl.value = currentVal;
      if (typeof cfg.onInput === 'function') {
        cfg.onInput(currentVal);
      }
    }
  };

  const openForConfig = (cfg) => {
    if (!isMobileViewport() || !cfg || !cfg.inputEl) return;
    currentConfig = cfg;

    if (typeof cfg.onBeforeOpen === 'function') {
      cfg.onBeforeOpen();
    }

    blurWithoutScroll(cfg.inputEl);

    if (searchInputEl) {
      const resolvedTitle = typeof cfg.getTitle === 'function' ? cfg.getTitle() : (cfg.title || '候補');
      searchInputEl.placeholder = cfg.placeholder || `${resolvedTitle}を検索...`;
      searchInputEl.value = cfg.inputEl.value || '';
    }

    isOpen = true;
    backdropEl.classList.add('is-open');
    backdropEl.setAttribute('aria-hidden', 'false');
    updateSheetViewportLayout();
    renderList();

    openingGuardTimer = setTimeout(() => {
      if (!isOpen) return;
      blurWithoutScroll(cfg.inputEl);
      try {
        searchInputEl.focus({ preventScroll: true });
      } catch (e) {
        searchInputEl.focus();
      }
      updateSheetViewportLayout();
    }, 50);
  };

  searchInputEl.addEventListener('input', () => {
    if (!isOpen || !currentConfig) return;
    const val = searchInputEl.value || '';
    if (currentConfig.inputEl) {
      currentConfig.inputEl.value = val;
    }
    if (typeof currentConfig.onInput === 'function') {
      currentConfig.onInput(val);
    }
    renderList();
  });

  if (clearBtnEl) {
    clearBtnEl.addEventListener('click', () => {
      searchInputEl.value = '';
      if (currentConfig && currentConfig.inputEl) {
        currentConfig.inputEl.value = '';
      }
      if (currentConfig && typeof currentConfig.onInput === 'function') {
        currentConfig.onInput('');
      }
      renderList();
      try {
        searchInputEl.focus({ preventScroll: true });
      } catch (e) {
        searchInputEl.focus();
      }
    });
  }

  if (toggleKbBtnEl) {
    toggleKbBtnEl.addEventListener('click', () => {
      const vv = window.visualViewport;
      const kbVisible = Boolean(vv && window.innerHeight - vv.height > 120);
      if (kbVisible) {
        blurWithoutScroll(searchInputEl);
      } else {
        try {
          searchInputEl.focus({ preventScroll: true });
        } catch (e) {
          searchInputEl.focus();
        }
      }
      setTimeout(updateSheetViewportLayout, 180);
    });
  }

  if (closeBtnEl) {
    closeBtnEl.addEventListener('click', () => close({ syncBackValue: true, blurSearch: true }));
  }

  backdropEl.addEventListener('click', (e) => {
    if (e.target === backdropEl) {
      close({ syncBackValue: true, blurSearch: true });
    }
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateSheetViewportLayout);
    window.visualViewport.addEventListener('scroll', updateSheetViewportLayout);
  }

  window.addEventListener('resize', () => {
    if (isOpen && !isMobileViewport()) {
      close({ syncBackValue: true, blurSearch: true });
    }
  });

  return {
    openForConfig,
    close,
    refresh: () => {
      if (isOpen) renderList();
    }
  };
}

const mobileBottomSheetPicker = createMobileBottomSheetPicker();

function createSuggestDropdownController({
  inputEl,
  dropdownEl,
  getItems,
  onSelect,
  onInput,
  onBeforeOpen,
  clearOnDismiss = false,
  maxItems = 30,
  emptyText = '該当する候補がありません（手入力も可能です）',
  sheetTitle = '候補',
  getSheetTitle = null,
  sheetPlaceholder = 'キーワード・カナで検索...',
  showUserQuickChips = false,
  trackUserUsage = false
}) {
  if (!inputEl || !dropdownEl || typeof getItems !== 'function') {
    return { open: () => {}, close: () => {}, refresh: () => {}, destroy: () => {} };
  }

  let blurTimer = null;
  let isOpen = false;
  let isTouchingDropdown = false;
  let didScrollDropdown = false;
  let hasCommittedSelection = false;
  let touchStartY = 0;

  const sheetConfig = {
    inputEl,
    getItems,
    onSelect,
    onInput,
    onBeforeOpen,
    maxItems: Math.max(maxItems, 40),
    emptyText,
    title: sheetTitle,
    getTitle: getSheetTitle,
    placeholder: sheetPlaceholder,
    showUserQuickChips,
    trackUserUsage
  };

  const openSheetIfMobile = () => {
    if (!isMobileViewport()) return false;
    mobileBottomSheetPicker.openForConfig(sheetConfig);
    return true;
  };

  const updateDropdownPositionAndHeight = () => {
    if (!isOpen) return;
    const vv = window.visualViewport;
    const viewportTop = vv ? vv.offsetTop : 0;
    const viewportHeight = vv ? vv.height : window.innerHeight;
    const memoRect = lineMemoCardEl ? lineMemoCardEl.getBoundingClientRect() : null;
    const bottomLimit = memoRect ? Math.min(viewportTop + viewportHeight, memoRect.top) : (viewportTop + viewportHeight);

    const targetEl = inputEl.closest('.input-clear-wrap') || inputEl;
    const rect = targetEl.getBoundingClientRect();
    const spaceBelow = bottomLimit - rect.bottom - 12;
    const spaceAbove = rect.top - viewportTop - 12;

    if (spaceBelow < 140 && spaceAbove > spaceBelow) {
      dropdownEl.classList.add('is-above');
      const maxH = Math.max(110, Math.min(240, Math.floor(spaceAbove)));
      dropdownEl.style.maxHeight = `${maxH}px`;
    } else {
      dropdownEl.classList.remove('is-above');
      const maxH = Math.max(110, Math.min(240, Math.floor(spaceBelow)));
      dropdownEl.style.maxHeight = `${maxH}px`;
    }
  };

  let inputRenderTimer_ = null;
  let isComposingInput_ = false;

  const close = () => {
    if (blurTimer) {
      clearTimeout(blurTimer);
      blurTimer = null;
    }
    if (inputRenderTimer_) {
      clearTimeout(inputRenderTimer_);
      inputRenderTimer_ = null;
    }
    isComposingInput_ = false;
    isOpen = false;
    isTouchingDropdown = false;
    didScrollDropdown = false;
    dropdownEl.classList.remove('is-open', 'is-above');
    dropdownEl.style.maxHeight = '';
  };

  const dismissWithoutSelecting = () => {
    const wasOpen = isOpen;
    close();
    if (wasOpen && clearOnDismiss && !hasCommittedSelection && String(inputEl.value || '').trim() !== '') {
      inputEl.value = '';
      if (typeof onInput === 'function') {
        onInput('');
      }
    }
  };

  const render = () => {
    if (openSheetIfMobile()) return;
    if (typeof onBeforeOpen === 'function') {
      onBeforeOpen();
    }
    hasCommittedSelection = false;
    const rawQuery = inputEl.value || '';
    const keywords = splitSearchKeywords(rawQuery);
    const rawItems = getItems(rawQuery);
    const items = Array.isArray(rawItems) ? rawItems : [];

    const matched = items
      .map((item, idx) => {
        if (!item) return null;
        const hay = item.searchText || [item.label, item.value, item.sub].filter(Boolean).join(' ');
        if (keywords.length > 0 && !matchesKeywords(hay, keywords)) return null;
        const score = computeMatchScore(item.label || hay, keywords);
        return { item, idx, score };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (keywords.length > 0 && b.score !== a.score) return b.score - a.score;
        return a.idx - b.idx;
      })
      .slice(0, maxItems)
      .map((x) => x.item);

    dropdownEl.innerHTML = '';

    if (matched.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'kana-suggest-item';
      const subSpan = document.createElement('span');
      subSpan.className = 'kana-suggest-sub';
      subSpan.textContent = emptyText;
      emptyDiv.appendChild(subSpan);
      dropdownEl.appendChild(emptyDiv);
      dropdownEl.classList.add('is-open');
      isOpen = true;
      updateDropdownPositionAndHeight();
      return;
    }

    matched.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'kana-suggest-item';
      row.setAttribute('role', 'option');

      const titleDiv = document.createElement('div');
      renderHighlightedText(titleDiv, item.label, keywords);
      row.appendChild(titleDiv);

      if (item.sub) {
        const subSpan = document.createElement('span');
        subSpan.className = 'kana-suggest-sub';
        subSpan.textContent = item.sub;
        row.appendChild(subSpan);
      }

      const commitSelection = () => {
        hasCommittedSelection = true;
        const nextVal = item.value !== undefined ? item.value : item.label;
        inputEl.value = nextVal;
        flashAutoField(inputEl);
        if (trackUserUsage && nextVal) {
          const activeIssuer = issuerInput ? issuerInput.value.trim() : '';
          if (activeIssuer) {
            recordIssuerUserUsage(activeIssuer, nextVal);
          }
        }
        close();
        if (typeof onSelect === 'function') {
          onSelect(item);
        } else {
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      };

      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        commitSelection();
      });

      row.addEventListener('touchend', (e) => {
        if (didScrollDropdown) return;
        e.preventDefault();
        commitSelection();
      }, { passive: false });

      row.addEventListener('click', (e) => {
        if (e.detail === 0) {
          commitSelection();
        }
      });

      dropdownEl.appendChild(row);
    });

    dropdownEl.classList.add('is-open');
    isOpen = true;
    updateDropdownPositionAndHeight();
  };

  const handleDropdownTouchStart = (e) => {
    if (!isOpen) return;
    isTouchingDropdown = true;
    didScrollDropdown = false;
    if (e.touches && e.touches.length > 0) {
      touchStartY = e.touches[0].clientY;
    }
    if (blurTimer) {
      clearTimeout(blurTimer);
      blurTimer = null;
    }
  };

  const handleDropdownTouchMove = (e) => {
    if (!isOpen) return;
    if (e.touches && e.touches.length > 0) {
      const moveY = Math.abs(e.touches[0].clientY - touchStartY);
      if (moveY > 8) {
        didScrollDropdown = true;
      }
    }
  };

  const handleDropdownTouchEnd = () => {
    isTouchingDropdown = false;
    setTimeout(() => {
      didScrollDropdown = false;
    }, 60);
  };

  const handleClick = (e) => {
    if (openSheetIfMobile()) {
      e.preventDefault();
    }
  };

  const handleFocus = () => {
    if (openSheetIfMobile()) return;
    if (blurTimer) {
      clearTimeout(blurTimer);
      blurTimer = null;
    }
    render();
    setTimeout(() => {
      if (!isMobileViewport() && document.activeElement === inputEl && !isOpen) {
        render();
      }
    }, 0);
  };

  let inputRenderTimer_ = null;

  const handleCompositionStart = () => {
    if (inputRenderTimer_) {
      clearTimeout(inputRenderTimer_);
      inputRenderTimer_ = null;
    }
  };

  const handleCompositionEnd = () => {
    if (isMobileViewport()) return;
    hasCommittedSelection = false;
    if (typeof onInput === 'function') {
      onInput(inputEl.value || '');
    }
    render();
  };

  const scheduleInputRender_ = (delayMs = 140) => {
    if (inputRenderTimer_) {
      clearTimeout(inputRenderTimer_);
      inputRenderTimer_ = null;
    }
    inputRenderTimer_ = setTimeout(() => {
      inputRenderTimer_ = null;
      if (isComposingInput_) return;
      render();
    }, delayMs);
  };

  const handleCompositionStart = () => {
    isComposingInput_ = true;
    if (inputRenderTimer_) {
      clearTimeout(inputRenderTimer_);
      inputRenderTimer_ = null;
    }
  };

  const handleCompositionEnd = () => {
    isComposingInput_ = false;
    if (isMobileViewport()) return;
    hasCommittedSelection = false;
    const val = inputEl.value || '';
    if (typeof onInput === 'function') {
      onInput(val);
    }
    // 確定直後の文字列で絞り込み（空白なら全体候補）
    scheduleInputRender_(30);
  };

  const handleInput = (e) => {
    if (isMobileViewport()) return;
    hasCommittedSelection = false;
    const val = inputEl.value || '';
    if (typeof onInput === 'function') {
      onInput(val);
    }

    if (e && e.isComposing) {
      isComposingInput_ = true;
      return;
    }
    if (isComposingInput_) return;

    // 空白に戻ったときは全体候補をすぐ表示
    if (val.trim() === '') {
      if (inputRenderTimer_) {
        clearTimeout(inputRenderTimer_);
        inputRenderTimer_ = null;
      }
      render();
      return;
    }

    scheduleInputRender_(140);
  };

  const handleBlur = () => {
    if (isMobileViewport()) return;
    if (blurTimer) {
      clearTimeout(blurTimer);
    }
    blurTimer = setTimeout(() => {
      if (isTouchingDropdown || didScrollDropdown) return;
      if (document.activeElement === inputEl || dropdownEl.contains(document.activeElement)) return;
      dismissWithoutSelecting();
    }, 180);
  };

  const handleDocumentTouchStart = (e) => {
    if (!isOpen) return;
    if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
      dismissWithoutSelecting();
    }
  };

  const handleDocumentClick = (e) => {
    if (!isOpen) return;
    if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
      dismissWithoutSelecting();
    }
  };

  const handleViewportResize = () => {
    if (isOpen) {
      updateDropdownPositionAndHeight();
    }
  };

  inputEl.addEventListener('click', handleClick);
  inputEl.addEventListener('focus', handleFocus);
  inputEl.addEventListener('compositionstart', handleCompositionStart);
  inputEl.addEventListener('compositionend', handleCompositionEnd);
  inputEl.addEventListener('input', handleInput);
  inputEl.addEventListener('blur', handleBlur);
  dropdownEl.addEventListener('touchstart', handleDropdownTouchStart, { passive: true });
  dropdownEl.addEventListener('touchmove', handleDropdownTouchMove, { passive: true });
  dropdownEl.addEventListener('touchend', handleDropdownTouchEnd, { passive: true });
  document.addEventListener('touchstart', handleDocumentTouchStart, { passive: true });
  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('scroll', handleViewportResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportResize);
  }

  return {
    open: () => {
      if (!openSheetIfMobile()) render();
    },
    close,
    refresh: () => {
      mobileBottomSheetPicker.refresh();
      if (isOpen) render();
    },
    destroy: () => {
      close();
      inputEl.removeEventListener('click', handleClick);
      inputEl.removeEventListener('focus', handleFocus);
      inputEl.removeEventListener('compositionstart', handleCompositionStart);
      inputEl.removeEventListener('compositionend', handleCompositionEnd);
      inputEl.removeEventListener('input', handleInput);
      inputEl.removeEventListener('blur', handleBlur);
      dropdownEl.removeEventListener('touchstart', handleDropdownTouchStart);
      dropdownEl.removeEventListener('touchmove', handleDropdownTouchMove);
      dropdownEl.removeEventListener('touchend', handleDropdownTouchEnd);
      document.removeEventListener('touchstart', handleDocumentTouchStart);
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('scroll', handleViewportResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
      }
    }
  };
}

function registerDropdown(key, config) {
  if (dropdownControllers.has(key)) {
    dropdownControllers.get(key).destroy();
  }
  const ctrl = createSuggestDropdownController(config);
  dropdownControllers.set(key, ctrl);
  return ctrl;
}

function destroyCardDropdowns(card) {
  if (!card) return;
  const mapObj = itemCardDropdownMap.get(card);
  if (mapObj) {
    Object.values(mapObj).forEach((ctrl) => {
      if (ctrl && typeof ctrl.destroy === 'function') ctrl.destroy();
    });
    itemCardDropdownMap.delete(card);
  }
  const idx = card.dataset.index;
  if (idx) {
    const prefix = `item-${idx}-`;
    Array.from(dropdownControllers.keys()).forEach((key) => {
      if (key.startsWith(prefix)) {
        dropdownControllers.delete(key);
      }
    });
  }
}

function closeAllSuggestDropdowns() {
  dropdownControllers.forEach((ctrl) => ctrl.close());
  mobileBottomSheetPicker.close({ syncBackValue: false, blurSearch: true });
}

function placeDirectDeliveryBelowDestination_() {
  if (!directDeliveryFieldsEl || !destinationSelect) return;

  const destinationAnchor = destinationSelect.closest('.field') || destinationSelect;
  const parent = destinationAnchor.parentNode;
  if (!parent) return;

  directDeliveryFieldsEl.style.gridColumn = '1 / -1';

  if (destinationAnchor.nextElementSibling !== directDeliveryFieldsEl) {
    parent.insertBefore(directDeliveryFieldsEl, destinationAnchor.nextElementSibling);
  }
}

function setDeliveryRequestSelectValue(value) {
  if (!deliveryRequestSelect) return;
  const target = String(value || '').trim();
  if (!target) {
    deliveryRequestSelect.value = '';
    return;
  }
  const exists = Array.from(deliveryRequestSelect.options).some((opt) => opt.value === target);
  if (!exists) {
    const extraOpt = document.createElement('option');
    extraOpt.value = target;
    extraOpt.textContent = target;
    deliveryRequestSelect.appendChild(extraOpt);
  }
  deliveryRequestSelect.value = target;
}

function syncDeliveryRequestOptions(values) {
  if (!deliveryRequestSelect) return;
  const currentVal = String(deliveryRequestSelect.value || '').trim();
  const cleanList = uniqueValues(values);

  deliveryRequestSelect.innerHTML = '<option value="">指定なし</option>';
  cleanList.forEach((val) => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val;
    deliveryRequestSelect.appendChild(opt);
  });

  if (currentVal) {
    setDeliveryRequestSelectValue(currentVal);
  } else {
    deliveryRequestSelect.value = '';
  }
}

function syncActiveDetailUI() {
  const cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
  if (!activeItemCard || !itemsContainer.contains(activeItemCard)) {
    activeItemCard = cards[cards.length - 1] || null;
  }

  cards.forEach((card) => {
    const isCurrent = card === activeItemCard;
    card.classList.toggle('is-active', isCurrent);
    const setTargetBtn = card.querySelector('.set-target-btn');
    if (setTargetBtn) {
      setTargetBtn.disabled = isCurrent;
      setTargetBtn.textContent = isCurrent ? '反映先中' : '反映先に指定';
    }
  });

  if (activeDetailTargetBadgeEl) {
    const idx = activeItemCard ? activeItemCard.dataset.index : '1';
    activeDetailTargetBadgeEl.textContent = `反映先：明細${idx}`;
  }
}

function setActiveItemCard(card, { scrollIntoView = false, collapseOthers = true } = {}) {
  if (!card || !itemsContainer.contains(card)) return;
  activeItemCard = card;
  setItemCardCollapsed(card, false);
  syncActiveDetailUI();

  if (collapseOthers) {
    itemsContainer.querySelectorAll('.item-card').forEach((otherCard) => {
      if (otherCard !== card) {
        setItemCardCollapsed(otherCard, true);
      }
    });
  }

  if (scrollIntoView) {
    requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const memoRect = lineMemoCardEl ? lineMemoCardEl.getBoundingClientRect() : null;
      const navRect = (thumbNavBarEl && getComputedStyle(thumbNavBarEl).display !== 'none')
        ? thumbNavBarEl.getBoundingClientRect()
        : null;
      const bottomObstacleTop = Math.min(
        memoRect ? memoRect.top : window.innerHeight,
        navRect ? navRect.top : window.innerHeight
      );

      if (rect.bottom > bottomObstacleTop - 12) {
        window.scrollBy({
          top: rect.bottom - (bottomObstacleTop - 12),
          behavior: 'smooth'
        });
      } else if (rect.top < 12) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
}

function getTargetItemCardForAutofill() {
  syncActiveDetailUI();
  if (activeItemCard && itemsContainer.contains(activeItemCard)) {
    return activeItemCard;
  }
  return itemsContainer.querySelector('.item-card');
}

function isItemCardEmpty(card) {
  if (!card) return true;
  const nameVal = String((card.querySelector('[data-field="品名"]') || {}).value || '').trim();
  const makerVal = String((card.querySelector('[data-field="メーカー"]') || {}).value || '').trim();
  const colorVal = String((card.querySelector('[data-field="色"]') || {}).value || '').trim();
  const sizeVal = String((card.querySelector('[data-field="容量"]') || {}).value || '').trim();
  return !nameVal && !makerVal && !colorVal && !sizeVal;
}

function advanceTargetCardAfterHistoryApply(appliedCard) {
  if (!historyAutoAdvanceCheck || !historyAutoAdvanceCheck.checked) {
    setActiveItemCard(appliedCard, { scrollIntoView: false });
    return;
  }

  const cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
  const currentPos = cards.indexOf(appliedCard);

  const nextEmpty = cards.slice(currentPos + 1).find((c) => isItemCardEmpty(c));
  if (nextEmpty) {
    setActiveItemCard(nextEmpty, { scrollIntoView: true });
    return;
  }

  if (cards.length < MAX_ITEMS) {
    addItemRow({ 数量: '1', 単位: '缶' }, { setActive: true, scrollIntoView: true, silent: true });
    return;
  }

  if (currentPos >= 0 && currentPos + 1 < cards.length) {
    setActiveItemCard(cards[currentPos + 1], { scrollIntoView: true });
  } else {
    setActiveItemCard(appliedCard, { scrollIntoView: false });
  }
}

function collectMatchingOrderHistory(userName, siteName, keyword = '') {
  const u = normalizeText(userName);
  const s = normalizeText(siteName);
  const keywords = splitSearchKeywords(keyword);
  const items = [];

  const histMap = catalogState.historyByProduct || {};
  Object.entries(histMap).forEach(([prodName, hist]) => {
    if (!hist || typeof hist !== 'object') return;
    const entries = Array.isArray(hist.recentEntries) ? hist.recentEntries : [];

    entries.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const eUser = String(entry.userName || '').trim();
      const eSite = String(entry.siteName || '').trim();

      const userMatch = !u || normalizeText(eUser) === u;
      const siteMatch = !s || normalizeText(eSite) === s;
      if (!userMatch || !siteMatch) return;

      const record = {
        timestamp: String(entry.timestamp || '').trim(),
        userName: eUser,
        siteName: eSite,
        maker: String(entry.maker || (hist.latest && hist.latest.maker) || '').trim(),
        name: String(entry.name || prodName || '').trim(),
        detail: String(entry.detail || '').trim(),
        gloss: String(entry.gloss || '').trim(),
        color: String(entry.color || '').trim(),
        size: String(entry.size || '').trim(),
        unit: String(entry.unit || hist.defaultUnit || '缶').trim()
      };

      if (keywords.length > 0) {
        const userKanaHay = getUserSearchHaystack(record.userName);
        const hay = [
          record.timestamp,
          record.userName,
          userKanaHay,
          record.siteName,
          record.maker,
          record.name,
          record.detail,
          record.gloss,
          record.color,
          record.size,
          record.unit
        ].join(' ');

        if (!matchesKeywords(hay, keywords)) return;
      }

      items.push(record);
    });
  });

  items.sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
  return items.slice(0, 50);
}

function applyHistoryRecordToCard(card, rec, { autoAdvance = true } = {}) {
  if (!card || !rec) return;

  const setField = (fieldName, val) => {
    const el = card.querySelector(`[data-field="${fieldName}"]`);
    if (el) {
      el.value = val || '';
      flashAutoField(el);
    }
  };

  setField('メーカー', rec.maker);
  setField('品名', rec.name);
  setField('詳細', rec.detail);
  setField('艶', rec.gloss);
  setField('色', rec.color);
  setField('容量', rec.size);
  if (rec.unit) setField('単位', rec.unit);

  const shortDate = formatShortMonthDay(rec.timestamp);
  const remarkText = shortDate ? `追加${shortDate}` : '追加';
  setField('摘要', remarkText);

  const qtyEl = card.querySelector('[data-field="数量"]');
  if (qtyEl && !String(qtyEl.value || '').trim()) {
    qtyEl.value = '1';
  }

  applyMakerFilter(card, false);
  applyProductHistoryFilter(card, false);
  refreshItemCardSummary(card);

  const appliedIndex = card.dataset.index;
  if (autoAdvance) {
    advanceTargetCardAfterHistoryApply(card);
  } else {
    setActiveItemCard(card, { scrollIntoView: false });
  }
  const nextIdx = activeItemCard ? activeItemCard.dataset.index : appliedIndex;
  setStatus(
    `明細${appliedIndex}に履歴を反映しました（${rec.timestamp || '日付不明'} / ${rec.name} / 摘要:${remarkText}）→ 次の反映先：明細${nextIdx}`,
    'success'
  );
}

function applyBatchHistoryRecords(records) {
  if (!Array.isArray(records) || records.length === 0) return;
  const targetSlice = records.slice(0, MAX_ITEMS);
  let cards = Array.from(itemsContainer.querySelectorAll('.item-card'));

  const targetCardQueue = [];
  let startCard = getTargetItemCardForAutofill();
  if (!isItemCardEmpty(startCard)) {
    const firstEmpty = cards.find((c) => isItemCardEmpty(c));
    if (firstEmpty) startCard = firstEmpty;
  }
  let startIdx = cards.indexOf(startCard);
  if (startIdx < 0) startIdx = 0;

  while (cards.length < startIdx + targetSlice.length && cards.length < MAX_ITEMS) {
    addItemRow({ 数量: '1', 単位: '缶' }, { setActive: false, scrollIntoView: false, silent: true });
    cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
  }

  for (let i = startIdx; i < cards.length && targetCardQueue.length < targetSlice.length; i++) {
    targetCardQueue.push(cards[i]);
  }

  let appliedCount = 0;
  targetSlice.slice(0, targetCardQueue.length).forEach((rec, idx) => {
    const targetCard = targetCardQueue[idx];
    if (!targetCard) return;
    applyHistoryRecordToCard(targetCard, rec, { autoAdvance: false });
    appliedCount += 1;
  });

  const lastAppliedCard = cards[Math.min(cards.length - 1, startIdx + appliedCount - 1)];
  const nextCard = cards[startIdx + appliedCount] || lastAppliedCard;
  if (nextCard) {
    setActiveItemCard(nextCard, { scrollIntoView: false });
  }
  setStatus(`過去履歴から${appliedCount}件を明細へ一括反映しました`, 'success');
  showToast(`${appliedCount}件の履歴を明細へ反映しました`, 'success');
}

function renderCustomerHistoryLookup() {
  if (!customerHistoryTitleEl || !customerHistoryListEl) return;

  const rawUser = userNameInput.value.trim();
  const canonicalUser = resolveCanonicalUserName(rawUser);
  const u = canonicalUser || rawUser;
  const s = siteNameInput.value.trim();
  const kw = customerHistoryFilterEl ? customerHistoryFilterEl.value.trim() : '';

  if (historyBatchBarEl) {
    historyBatchBarEl.innerHTML = '';
    historyBatchBarEl.classList.remove('is-visible');
  }

  if (!u && !s && !kw) {
    customerHistoryTitleEl.textContent = '過去の注文履歴（ユーザー・現場連動）';
    customerHistoryListEl.className = 'sub';
    customerHistoryListEl.style.padding = '6px 2px';
    customerHistoryListEl.textContent = 'ユーザー名を選ぶと、過去の利用履歴（日付・品名・色・容量・現場名など）が表示されます。';
    return;
  }

  const scopeLabel = [u || '全ユーザー', s || '全現場'].join(' / ');
  const matches = collectMatchingOrderHistory(u, s, kw);
  customerHistoryTitleEl.textContent = `過去の注文履歴：${scopeLabel}（${matches.length}件表示）`;
  customerHistoryListEl.className = 'history-lookup-list';
  customerHistoryListEl.style.padding = '0';

  if (matches.length === 0) {
    customerHistoryListEl.innerHTML = '<div class="history-lookup-row"><span class="sub">一致する過去履歴が見つかりませんでした。</span></div>';
    return;
  }

  if (historyBatchBarEl) {
    const groupMap = new Map();
    matches.forEach((rec) => {
      const dayKey = rec.timestamp ? rec.timestamp.slice(0, 10) : '日付不明';
      const siteKey = rec.siteName || '現場なし';
      const gKey = `${dayKey}__${siteKey}`;
      if (!groupMap.has(gKey)) {
        groupMap.set(gKey, { dayKey, siteKey, records: [] });
      }
      groupMap.get(gKey).records.push(rec);
    });

    const multiGroups = Array.from(groupMap.values())
      .filter((g) => g.records.length >= 2)
      .slice(0, 3);

    if (multiGroups.length > 0) {
      const labelSpan = document.createElement('span');
      labelSpan.className = 'chips-label';
      labelSpan.textContent = 'まとめて反映:';
      historyBatchBarEl.appendChild(labelSpan);

      multiGroups.forEach((grp) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip';
        btn.textContent = `${grp.dayKey} / ${grp.siteKey}（${Math.min(grp.records.length, MAX_ITEMS)}点）`;
        btn.addEventListener('click', () => applyBatchHistoryRecords(grp.records));
        historyBatchBarEl.appendChild(btn);
      });
      historyBatchBarEl.classList.add('is-visible');
    }
  }

  const keywords = splitSearchKeywords(kw);
  customerHistoryListEl.innerHTML = '';
  matches.forEach((rec) => {
    const row = document.createElement('div');
    row.className = 'history-lookup-row';

    const info = document.createElement('div');
    const specText = [
      rec.maker,
      rec.gloss && `艶:${rec.gloss}`,
      rec.color && `色:${rec.color}`,
      rec.size && `容量:${rec.size}`
    ].filter(Boolean).join(' / ');

    const siteBadge = (!s && rec.siteName) ? ` [${rec.siteName}]` : '';
    const fullLine = `${rec.timestamp || '日付不明'} — ${rec.name}${specText ? ` (${specText})` : ''}${siteBadge}`;
    renderHighlightedText(info, fullLine, keywords);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ghost';
    btn.textContent = '明細へ反映';
    btn.addEventListener('click', () => {
      const targetCard = getTargetItemCardForAutofill();
      applyHistoryRecordToCard(targetCard, rec, { autoAdvance: true });
    });

    row.appendChild(info);
    row.appendChild(btn);
    customerHistoryListEl.appendChild(row);
  });
}

function setEditMode(orderId = '') {
  editingOrderId = orderId || '';
  if (editingOrderId) {
    setEditHistoryCollapsed(false);
    editHistoryCard.classList.add('editing');
    editModeBadge.textContent = `編集中（対象ID: ${editingOrderId}）— 送信で上書き更新`;
    exitEditModeBtn.style.display = 'inline-block';
    submitBtn.textContent = '変更を送信（上書き）';
  } else {
    editHistoryCard.classList.remove('editing');
    editModeBadge.textContent = '新規作成モード';
    exitEditModeBtn.style.display = 'none';
    submitBtn.textContent = 'フォーム送信';
    recentOrderSelect.value = '';
  }
}

function populateFormFromPayload(p) {
  if (!p) return;

  if (p['発行者']) {
    issuerInput.value = p['発行者'];
  }
  userNameInput.value = p['ユーザー名'] || '';
  contactPersonInput.value = p['担当者'] || '';
  phoneInput.value = p['電話番号'] || '';
  siteNameInput.value = p['現場名'] || '';
  siteAddressInput.value = p['現場住所'] || '';

  const rawDate = String(p['希望納期'] || '').replace(/\//g, '-');
  document.getElementById('deliveryDate').value = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  document.getElementById('deliveryTime').value = p['納期時間帯'] || '';
  destinationSelect.value = p['届け先'] || '貴社';
  setDeliveryRequestSelectValue(p['配達依頼'] || '');
  orderSourceInput.value = p['発注先'] || '';
  if (directNameInput) directNameInput.value = p['直送先名'] || p['直送名称'] || '';
if (directAddressInput) directAddressInput.value = p['直送先住所'] || p['直送住所'] || '';
if (directPhoneInput) directPhoneInput.value = p['直送先電話番号'] || p['直送電話番号'] || '';
if (otherNameInput) otherNameInput.value = p['その他名称'] || '';
if (otherAddressInput) otherAddressInput.value = p['その他住所'] || '';
if (otherPhoneInput) otherPhoneInput.value = p['その他電話番号'] || '';
  syncDirectDeliveryVisibility({ clearWhenHidden: false });
  document.getElementById('etcNote').value = p['etc.'] || '';
  const stockCheckEl =
    typeof stockCheckSelect !== 'undefined' && stockCheckSelect
      ? stockCheckSelect
      : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');
  if (stockCheckEl) {
    stockCheckEl.value = p['在庫確認'] || '';
    if (typeof syncStockCheckButtons === 'function') {
      syncStockCheckButtons(stockCheckEl.value);
    }
  }

  const rows = [];
  for (let i = 1; i <= MAX_ITEMS; i++) {
    const rowObj = {};
    let hasAny = false;
    ITEM_FIELDS.forEach((field) => {
      const val = p[`${field}${i}`] ?? '';
      rowObj[field] = val;
      if (String(val).trim() !== '' && !(field === '数量' && String(val) === '1')) {
        hasAny = true;
      }
    });
    if (i === 1 || hasAny || String(p[`品名${i}`] || '').trim() !== '') {
      rows.push(rowObj);
    }
  }

  Array.from(itemsContainer.querySelectorAll('.item-card')).forEach((c) => destroyCardDropdowns(c));
  itemsContainer.innerHTML = '';
  activeItemCard = null;
  (rows.length ? rows : [{ 数量: '1', 単位: '缶' }]).forEach((r, idx) => {
    const card = createItemCard(idx + 1, r);
    itemsContainer.appendChild(card);
    if (idx === 0) activeItemCard = card;
  });
  renumberItems();
  setActiveItemCard(activeItemCard, { scrollIntoView: false });
  refreshGlobalSuggestions();
  refreshAllItemProductLists();
  renderCustomerHistoryLookup();
}

function buildItemSummaryText(card) {
  if (!card) return '';
  const idx = card.dataset.index || '';
  const maker = String((card.querySelector('[data-field="メーカー"]') || {}).value || '').trim();
  const name = String((card.querySelector('[data-field="品名"]') || {}).value || '').trim();
  const color = String((card.querySelector('[data-field="色"]') || {}).value || '').trim();
  const size = String((card.querySelector('[data-field="容量"]') || {}).value || '').trim();
  const qty = String((card.querySelector('[data-field="数量"]') || {}).value || '1').trim();
  const unit = String((card.querySelector('[data-field="単位"]') || {}).value || '缶').trim();
  const remark = String((card.querySelector('[data-field="摘要"]') || {}).value || '').trim();

  const body = [maker, name, color, size].filter(Boolean).join(' / ');
  const qtyUnit = (body || remark) ? `${qty || '1'}${unit || '缶'}` : '未入力';
  return `明細${idx}: ${body || '（品名未入力）'} — ${qtyUnit}${remark ? ` [${remark}]` : ''}`;
}

function refreshItemCardSummary(card) {
  if (!card) return;
  const summaryEl = card.querySelector('[data-summary-line]');
  if (summaryEl) {
    summaryEl.textContent = buildItemSummaryText(card);
  }
  const toggleBtn = card.querySelector('.toggle-collapse-btn');
  if (toggleBtn) {
    toggleBtn.textContent = card.classList.contains('is-collapsed') ? '展開' : '畳む';
  }
}

function setItemCardCollapsed(card, collapsed) {
  if (!card) return;
  card.classList.toggle('is-collapsed', Boolean(collapsed));
  refreshItemCardSummary(card);
}

function renumberItems() {
  const cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
  cards.forEach((c, i) => {
    const newIndex = i + 1;
    c.dataset.index = String(newIndex);
    const badge = c.querySelector('.item-badge');
    if (badge) badge.textContent = `明細 ${newIndex}`;

    refreshItemCardSummary(c);
    refreshItemHelpTexts(c);

    const ctrlMap = itemCardDropdownMap.get(c);
    if (ctrlMap) {
      Object.values(ctrlMap).forEach((ctrl) => {
        if (ctrl && typeof ctrl.refresh === 'function') ctrl.refresh();
      });
    }
    applyMakerFilter(c, false);
  });

  syncActiveDetailUI();
}

function refreshAllItemProductLists() {
  itemsContainer.querySelectorAll('.item-card').forEach((card) => {
    refreshItemCardSummary(card);
    attachItemRowSuggestDropdowns(card);
    applyMakerFilter(card, false);
  });
}

function applyCustomerHistoryAutofill() {
  const rawUser = userNameInput.value.trim();
  const canonicalUser = resolveCanonicalUserName(rawUser);
  const u = normalizeText(canonicalUser || rawUser);
  const currentContact = contactPersonInput.value.trim();
  const c = normalizeText(currentContact);

  if (!u) {
    renderCustomerHistoryLookup();
    return;
  }

  const rows = catalogState.customerOrders || [];
  const userRows = rows.filter((r) => {
    if (normalizeText(r.userName) === u) return true;
    return getUserFuriganaList(r.userName).some((f) => normalizeText(f) === u);
  });

  const matched =
    userRows.find((r) => (!c || normalizeText(r.contactPerson) === c)) ||
    userRows[0] ||
    null;

  if (matched) {
    if (!currentContact && matched.contactPerson) {
      contactPersonInput.value = matched.contactPerson;
      flashAutoField(contactPersonInput);
    }
    if (matched.phone) {
      phoneInput.value = matched.phone;
      flashAutoField(phoneInput);
    }
    if (matched.destination) {
      destinationSelect.value = matched.destination;
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    }
    if (matched.deliveryRequest) {
      setDeliveryRequestSelectValue(matched.deliveryRequest);
      flashAutoField(deliveryRequestSelect);
    }
  }

  refreshGlobalSuggestions();
  renderCustomerHistoryLookup();
}

function applyContactAutofill() {
  const u = normalizeText(resolveCanonicalUserName(userNameInput.value.trim()));
  const c = normalizeText(contactPersonInput.value.trim());
  if (!u) {
    renderCustomerHistoryLookup();
    return;
  }

  const rows = catalogState.customerOrders || [];
  const matched =
    rows.find((r) => normalizeText(r.userName) === u && normalizeText(r.contactPerson) === c) ||
    rows.find((r) => normalizeText(r.userName) === u && !c && !normalizeText(r.contactPerson)) ||
    rows.find((r) => normalizeText(r.userName) === u) ||
    null;

  if (matched) {
    phoneInput.value = matched.phone || '';
    flashAutoField(phoneInput);
    if (matched.siteName) {
      siteNameInput.value = matched.siteName;
      flashAutoField(siteNameInput);
    }
    if (matched.siteAddress) {
      siteAddressInput.value = matched.siteAddress;
      flashAutoField(siteAddressInput);
    }
    if (matched.destination) {
      destinationSelect.value = matched.destination;
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
      flashAutoField(destinationSelect);
    }
    if (matched.deliveryRequest) {
      setDeliveryRequestSelectValue(matched.deliveryRequest);
      flashAutoField(deliveryRequestSelect);
    }
  } else if (!c) {
    phoneInput.value = '';
    flashAutoField(phoneInput);
  }

  refreshGlobalSuggestions();
  renderCustomerHistoryLookup();
}

function applyAddressBySiteAutofill() {
  const u = normalizeText(resolveCanonicalUserName(userNameInput.value.trim()));
  const s = normalizeText(siteNameInput.value.trim());

  if (!s) {
    siteAddressInput.value = '';
    renderCustomerHistoryLookup();
    return;
  }

  const rows = catalogState.customerOrders || [];
  const matched =
    rows.find((r) => (!u || normalizeText(r.userName) === u) && normalizeText(r.siteName) === s) ||
    rows.find((r) => normalizeText(r.siteName) === s) ||
    null;

  if (matched && matched.siteAddress) {
    siteAddressInput.value = matched.siteAddress;
    flashAutoField(siteAddressInput);
  }

  renderCustomerHistoryLookup();
}

function applySiteByAddressAutofill({ overwriteExisting = false } = {}) {
  if (!siteAddressInput || !siteNameInput) return;
  const rawAddr = String(siteAddressInput.value || '').trim();
  const normAddr = normalizeText(rawAddr);
  if (!normAddr) {
    renderCustomerHistoryLookup();
    return;
  }

  const u = normalizeText(resolveCanonicalUserName(userNameInput ? userNameInput.value.trim() : ''));
  const rows = Array.isArray(catalogState.customerOrders) ? catalogState.customerOrders : [];

  const isAddrMatch = (rowAddr) => {
    const cleanRowAddr = normalizeText(rowAddr);
    if (!cleanRowAddr) return false;
    return cleanRowAddr === normAddr || cleanRowAddr.includes(normAddr) || normAddr.includes(cleanRowAddr);
  };

  const matched =
    rows.find((r) => (!u || normalizeText(r.userName) === u) && r.siteName && isAddrMatch(r.siteAddress)) ||
    rows.find((r) => r.siteName && isAddrMatch(r.siteAddress)) ||
    null;

  if (matched && matched.siteName) {
    const currentSite = String(siteNameInput.value || '').trim();
    if (overwriteExisting || !currentSite) {
      siteNameInput.value = matched.siteName;
      flashAutoField(siteNameInput);
    }
  }

  renderCustomerHistoryLookup();
}

function refreshGlobalSuggestions() {
  syncDeliveryRequestOptions(catalogState.deliveryRequests || []);
  renderSavedDirectPresetSelect();
  renderSavedOtherPresetSelect();

  const issuerList = uniqueValues([...(catalogState.issuers || []), issuerInput.value.trim()]);
  registerDropdown('issuer', {
    inputEl: issuerInput,
    dropdownEl: document.getElementById('issuerSuggestList'),
    maxItems: 20,
    sheetTitle: '発行者',
    sheetPlaceholder: '発行者名で検索...',
    getItems: () => issuerList.map((name) => ({ label: name, value: name })),
    onSelect: () => {
      const val = issuerInput.value.trim();
      saveDeviceIssuer(val);
      renderRecentOrderSelect();
      fetchOrdersByIssuerFromGas(val);
      mobileBottomSheetPicker.refresh();
    },
    onInput: (val) => {
      saveDeviceIssuer(val);
      renderRecentOrderSelect();
      fetchOrdersByIssuerFromGas(val);
      mobileBottomSheetPicker.refresh();
    }
  });

  const userList = getAllUserCandidates();
  const userItemsCache = userList.map((u) => {
    const furiganas = getUserFuriganaList(u);
    return {
      label: u,
      value: u,
      searchText: `${u} ${furiganas.join(' ')}`
    };
  });

  registerDropdown('userName', {
    inputEl: userNameInput,
    dropdownEl: document.getElementById('userSuggestList'),
    maxItems: 30,
    sheetTitle: 'ユーザー名',
    sheetPlaceholder: '顧客名・ひらがな・カタカナ・半角カナで検索...',
    showUserQuickChips: false,
    trackUserUsage: true,
    getItems: () => userItemsCache,
    onSelect: () => {
      applyCustomerHistoryAutofill();
    },
    onInput: () => {
      renderCustomerHistoryLookup();
    }
  });

  registerDropdown('contactPerson', {
    inputEl: contactPersonInput,
    dropdownEl: document.getElementById('contactPersonSuggestList'),
    maxItems: 20,
    sheetTitle: '担当者',
    sheetPlaceholder: '担当者名で検索...',
    getItems: () => getContactsForUser(userNameInput.value.trim()).map((c) => ({ label: c, value: c })),
    onSelect: () => {
      applyContactAutofill();
    },
    onInput: () => {
      renderCustomerHistoryLookup();
    }
  });

  registerDropdown('siteName', {
    inputEl: siteNameInput,
    dropdownEl: document.getElementById('siteNameSuggestList'),
    maxItems: 30,
    sheetTitle: '現場名',
    sheetPlaceholder: '現場名で検索...',
    getItems: () => getSitesForUser(userNameInput.value.trim()).map((s) => ({ label: s, value: s })),
    onSelect: () => {
      applyAddressBySiteAutofill();
    },
    onInput: () => {
      renderCustomerHistoryLookup();
    }
  });

  registerDropdown('siteAddress', {
    inputEl: siteAddressInput,
    dropdownEl: document.getElementById('siteAddressSuggestList'),
    maxItems: 20,
    sheetTitle: '現場住所',
    sheetPlaceholder: '住所・郵便番号で検索...',
    getItems: () => getAddressesForContext(userNameInput.value.trim(), siteNameInput.value.trim()).map((a) => ({ label: a, value: a })),
    onSelect: () => {
      applySiteByAddressAutofill({ overwriteExisting: false });
    },
    onInput: () => {
      renderCustomerHistoryLookup();
    }
  });

  registerDropdown('orderSource', {
    inputEl: orderSourceInput,
    dropdownEl: document.getElementById('orderSourceSuggestList'),
    maxItems: 30,
    sheetTitle: '発注先',
    sheetPlaceholder: '発注先名で検索...',
    getItems: () => {
      const sources = uniqueValues(catalogState.orderSources || []);
      return sources.map((src) => ({ label: src, value: src }));
    }
  });

  if (directNameInput) {
    registerDropdown('directName', {
      inputEl: directNameInput,
      dropdownEl: document.getElementById('directNameSuggestList'),
      maxItems: 25,
      sheetTitle: '直送先名称',
      sheetPlaceholder: '直送先名称で検索...',
      getItems: () => getDirectColumnCandidates('直送先名称').map((n) => ({ label: n, value: n })),
      onSelect: (item) => {
        const chosen = String((item && (item.value !== undefined ? item.value : item.label)) || directNameInput.value || '').trim();
        directNameInput.value = chosen;

        const activeUser = userNameInput ? userNameInput.value.trim() : '';
        const currentAddr = directAddressInput ? directAddressInput.value.trim() : '';
        const historyMatch = findMatchingDirectRecord_(activeUser, chosen, currentAddr);

        if (historyMatch) {
          if (historyMatch.address && directAddressInput) {
            directAddressInput.value = historyMatch.address;
            flashAutoField(directAddressInput);
          }
          if (historyMatch.phone && directPhoneInput) {
            directPhoneInput.value = historyMatch.phone;
            flashAutoField(directPhoneInput);
          }
        }
      }
    });
  }

  if (directAddressInput) {
    registerDropdown('directAddress', {
      inputEl: directAddressInput,
      dropdownEl: document.getElementById('directAddressSuggestList'),
      maxItems: 25,
      sheetTitle: '直送住所',
      sheetPlaceholder: '直送住所・郵便番号で検索...',
      getItems: () => getDirectColumnCandidates('直送住所').map((a) => ({ label: a, value: a }))
    });
  }

  const directPhoneSuggestEl = document.getElementById('directPhoneSuggestList');
  if (directPhoneInput && directPhoneSuggestEl) {
    registerDropdown('directPhone', {
      inputEl: directPhoneInput,
      dropdownEl: directPhoneSuggestEl,
      maxItems: 25,
      sheetTitle: '直送先電話番号',
      sheetPlaceholder: '直送先電話番号で検索...',
      getItems: () => getDirectColumnCandidates('直送先電話番号').map((p) => ({ label: p, value: p }))
    });
  }

  const otherNameSuggestEl = document.getElementById('otherNameSuggestList');
  if (otherNameInput && otherNameSuggestEl) {
    registerDropdown('otherName', {
      inputEl: otherNameInput,
      dropdownEl: otherNameSuggestEl,
      maxItems: 25,
      sheetTitle: 'その他名称',
      sheetPlaceholder: 'その他名称で検索...',
      getItems: () => getOtherColumnCandidates_('その他名称').map((n) => ({ label: n, value: n })),
      onSelect: (item) => {
        const chosen = String((item && (item.value !== undefined ? item.value : item.label)) || otherNameInput.value || '').trim();
        otherNameInput.value = chosen;

        const activeUser = userNameInput ? userNameInput.value.trim() : '';
        const currentAddr = otherAddressInput ? otherAddressInput.value.trim() : '';
        const historyMatch = findMatchingOtherRecord_(activeUser, chosen, currentAddr);

        if (historyMatch) {
          if (historyMatch.address && otherAddressInput) {
            otherAddressInput.value = historyMatch.address;
            flashAutoField(otherAddressInput);
          }
          if (historyMatch.phone && otherPhoneInput) {
            otherPhoneInput.value = historyMatch.phone;
            flashAutoField(otherPhoneInput);
          }
        }
      }
    });
  }

  const otherAddressSuggestEl = document.getElementById('otherAddressSuggestList');
  if (otherAddressInput && otherAddressSuggestEl) {
    registerDropdown('otherAddress', {
      inputEl: otherAddressInput,
      dropdownEl: otherAddressSuggestEl,
      maxItems: 25,
      sheetTitle: 'その他住所',
      sheetPlaceholder: 'その他住所・郵便番号で検索...',
      getItems: () => getOtherColumnCandidates_('その他住所').map((a) => ({ label: a, value: a }))
    });
  }

  const otherPhoneSuggestEl = document.getElementById('otherPhoneSuggestList');
  if (otherPhoneInput && otherPhoneSuggestEl) {
    registerDropdown('otherPhone', {
      inputEl: otherPhoneInput,
      dropdownEl: otherPhoneSuggestEl,
      maxItems: 25,
      sheetTitle: 'その他電話番号',
      sheetPlaceholder: 'その他電話番号で検索...',
      getItems: () => getOtherColumnCandidates_('その他電話番号').map((p) => ({ label: p, value: p }))
    });
  }
}

function applyMakerFilter(card, clearProductIfMismatch = false) {
  if (!card) return;
  const makerEl = card.querySelector('[data-field="メーカー"]');
  const prodEl = card.querySelector('[data-field="品名"]');
  const makerVal = makerEl.value.trim();
  const prodVal = prodEl.value.trim();
  const allowedProducts = getProductsForMaker(makerVal);

  if (clearProductIfMismatch && makerVal && prodVal && !allowedProducts.includes(prodVal)) {
    prodEl.value = '';
  }

  const ctrlMap = itemCardDropdownMap.get(card);
  if (ctrlMap && ctrlMap['品名']) {
    ctrlMap['品名'].refresh();
  }
}

function applyDetailPreset(card, detailVal) {
  if (!card) return;
  const d = String(detailVal || '').trim();
  const sizeEl = card.querySelector('[data-field="容量"]');
  const unitEl = card.querySelector('[data-field="単位"]');
  const prevPreset = card.dataset.detailPreset || '';

  if (d === '塗板') {
    if (sizeEl) {
      sizeEl.value = '20×30';
      flashAutoField(sizeEl);
    }
    if (unitEl) {
      unitEl.value = '枚';
      flashAutoField(unitEl);
    }
    card.dataset.detailPreset = '塗板';
  } else if (d === 'カタログ' || d === '見本帳') {
    if (sizeEl) {
      sizeEl.value = '';
      flashAutoField(sizeEl);
    }
    if (unitEl) {
      unitEl.value = '部';
      flashAutoField(unitEl);
    }
    card.dataset.detailPreset = d;
  } else if (!d && prevPreset) {
    if (prevPreset === '塗板') {
      if (sizeEl && sizeEl.value.trim() === '20×30') sizeEl.value = '';
      if (unitEl && unitEl.value.trim() === '枚') unitEl.value = '缶';
    } else if (prevPreset === 'カタログ' || prevPreset === '見本帳') {
      if (unitEl && unitEl.value.trim() === '部') unitEl.value = '缶';
    }
    delete card.dataset.detailPreset;
  }
  refreshItemCardSummary(card);
}

function applyProductHistoryFilter(card, autofillSpecs = true) {
  if (!card) return;
  const makerEl = card.querySelector('[data-field="メーカー"]');
  const prodEl = card.querySelector('[data-field="品名"]');
  const detailEl = card.querySelector('[data-field="詳細"]');
  const glossEl = card.querySelector('[data-field="艶"]');
  const colorEl = card.querySelector('[data-field="色"]');
  const sizeEl = card.querySelector('[data-field="容量"]');
  const unitEl = card.querySelector('[data-field="単位"]');

  const prodVal = prodEl.value.trim();
  const hist = (catalogState.historyByProduct || {})[prodVal];

  const makers = getMakersForProduct(prodVal);
  if (autofillSpecs && makers.length === 1 && !makerEl.value.trim()) {
    makerEl.value = makers[0];
    flashAutoField(makerEl);
  }

  if (autofillSpecs && hist) {
    const currentUser = resolveCanonicalUserName(userNameInput.value.trim());
    const recentEntries = Array.isArray(hist.recentEntries) ? hist.recentEntries : [];

    const matchedEntry =
      (currentUser && recentEntries.find(
        (e) => normalizeText(e.userName) === normalizeText(currentUser)
      )) ||
      recentEntries[0] ||
      null;

    const latest = matchedEntry || hist.latest || {};

    if (latest.maker && !makerEl.value.trim()) {
      makerEl.value = latest.maker;
      flashAutoField(makerEl);
    }
    if (detailEl && latest.detail && !detailEl.value.trim()) {
      detailEl.value = latest.detail;
      flashAutoField(detailEl);
    }
    if (glossEl && latest.gloss !== undefined) {
      glossEl.value = latest.gloss || '';
      flashAutoField(glossEl);
    }
    if (colorEl && latest.color !== undefined) {
      colorEl.value = latest.color || '';
      flashAutoField(colorEl);
    }
    if (sizeEl && latest.size !== undefined) {
      sizeEl.value = latest.size || '';
      flashAutoField(sizeEl);
    }
    if (unitEl) {
      unitEl.value = latest.unit || hist.defaultUnit || unitEl.value || '缶';
      flashAutoField(unitEl);
    }
  }

  refreshItemCardSummary(card);

  const ctrlMap = itemCardDropdownMap.get(card);
  if (ctrlMap) {
    ['艶', '色', '容量', '単位'].forEach((f) => {
      if (ctrlMap[f]) ctrlMap[f].refresh();
    });
  }
}

function attachItemRowSuggestDropdowns(card) {
  destroyCardDropdowns(card);

  const idx = card.dataset.index;
  const prefix = `item-${idx}-`;
  const ctrlMap = {};

  const makerEl = card.querySelector('[data-field="メーカー"]');
  const prodEl = card.querySelector('[data-field="品名"]');
  const detailEl = card.querySelector('[data-field="詳細"]');
  const glossEl = card.querySelector('[data-field="艶"]');
  const colorEl = card.querySelector('[data-field="色"]');
  const sizeEl = card.querySelector('[data-field="容量"]');
  const unitEl = card.querySelector('[data-field="単位"]');
  const remarkEl = card.querySelector('[data-field="摘要"]');

  ctrlMap['メーカー'] = registerDropdown(prefix + 'メーカー', {
    inputEl: makerEl,
    dropdownEl: card.querySelector('[data-suggest="メーカー"]'),
    maxItems: 25,
    getSheetTitle: () => `明細${card.dataset.index} メーカー`,
    sheetPlaceholder: 'メーカー名で検索...',
    getItems: () => {
      const pVal = prodEl.value.trim();
      const list = pVal ? getMakersForProduct(pVal) : (catalogState.makers || []);
      return uniqueValues(list).map((m) => ({ label: m, value: m }));
    },
    onSelect: () => {
      applyMakerFilter(card, false);
      refreshItemCardSummary(card);
    }
  });

  ctrlMap['品名'] = registerDropdown(prefix + '品名', {
    inputEl: prodEl,
    dropdownEl: card.querySelector('[data-suggest="品名"]'),
    maxItems: 35,
    getSheetTitle: () => `明細${card.dataset.index} 品名`,
    sheetPlaceholder: '品名・ひらがな・カタカナ・半角カナで検索...',
    getItems: () => {
      const mVal = makerEl.value.trim();
      const uVal = userNameInput ? userNameInput.value.trim() : '';
      const list = getProductsForUserAndMaker(uVal, mVal);
      const normUser = normalizeText(resolveCanonicalUserName(uVal));

      return uniqueValues(list).map((p) => {
        const hist = (catalogState.historyByProduct || {})[p];
        const entries = hist && Array.isArray(hist.recentEntries) ? hist.recentEntries : [];
        const userEntry = normUser
          ? entries.find((e) => e && normalizeText(e.userName) === normUser)
          : null;
        const refSpec = userEntry || (hist && hist.latest) || null;
        const subParts = [];
        if (userEntry) subParts.push('過去利用あり');
        if (refSpec) {
          const specText = [refSpec.maker, refSpec.color, refSpec.size].filter(Boolean).join(' / ');
          if (specText) subParts.push(specText);
        }
        return { label: p, value: p, sub: subParts.join(' · ') };
      });
    },
    onSelect: () => {
      applyProductHistoryFilter(card, true);
    }
  });

  ctrlMap['詳細'] = registerDropdown(prefix + '詳細', {
    inputEl: detailEl,
    dropdownEl: card.querySelector('[data-suggest="詳細"]'),
    maxItems: 15,
    getSheetTitle: () => `明細${card.dataset.index} 詳細`,
    sheetPlaceholder: '詳細を選択・入力...',
    getItems: () => DETAIL_OPTIONS.map((d) => ({ label: d, value: d })),
    onSelect: () => {
      applyDetailPreset(card, detailEl.value.trim());
    },
    onInput: (val) => {
      applyDetailPreset(card, String(val || '').trim());
    }
  });

  ['艶', '色', '容量', '単位'].forEach((fieldName) => {
    const el = card.querySelector(`[data-field="${fieldName}"]`);
    const dd = card.querySelector(`[data-suggest="${fieldName}"]`);
    ctrlMap[fieldName] = registerDropdown(prefix + fieldName, {
      inputEl: el,
      dropdownEl: dd,
      maxItems: 25,
      getSheetTitle: () => `明細${card.dataset.index} ${fieldName}`,
      sheetPlaceholder: `${fieldName}を検索・選択...`,
      getItems: () => {
        const currentUser = userNameInput ? userNameInput.value.trim() : '';
        const histOpts = getHistoryOptionsForProduct(prodEl.value.trim(), fieldName, currentUser);
        const fallbackOpts = fieldName === '単位' ? UNIT_OPTIONS : [];
        return uniqueValues([...histOpts, ...fallbackOpts]).map((v) => ({ label: v, value: v }));
      },
      onSelect: () => {
        refreshItemCardSummary(card);
      }
    });
  });

  ctrlMap['摘要'] = registerDropdown(prefix + '摘要', {
    inputEl: remarkEl,
    dropdownEl: card.querySelector('[data-suggest="摘要"]'),
    maxItems: 15,
    getSheetTitle: () => `明細${card.dataset.index} 摘要`,
    sheetPlaceholder: '摘要を選択・入力...',
    getItems: () => REMARK_OPTIONS.map((r) => ({ label: r, value: r })),
    onSelect: () => {
      refreshItemCardSummary(card);
    }
  });

  itemCardDropdownMap.set(card, ctrlMap);
}

function createItemCard(index, initialValues = {}) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.dataset.index = String(index);

  const qtyVal = initialValues['数量'] !== undefined && String(initialValues['数量']).trim() !== ''
    ? String(initialValues['数量'])
    : '1';
  const unitVal = initialValues['単位'] !== undefined && String(initialValues['単位']).trim() !== ''
    ? String(initialValues['単位'])
    : '缶';

  const getVal = (f) => {
    if (f === '数量') return qtyVal;
    if (f === '単位') return unitVal;
    return initialValues[f] ?? '';
  };

  card.innerHTML = `
    <div class="item-top">
      <div class="item-header-main">
        <div class="item-badge-wrap">
          <span class="item-badge">明細 ${index}</span>
          <span class="item-active-tag">履歴反映先</span>
        </div>
        <div class="item-summary-line" data-summary-line></div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-ghost set-target-btn">反映先に指定</button>
        <button type="button" class="btn-danger remove-item-btn">削除</button>
      </div>
    </div>

    <div class="item-row-upper">
      <div class="field">
        <div class="label-row">
          <label>メーカー</label>
          <button type="button" class="help-btn" data-help-key="メーカー" aria-label="メーカーの説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="メーカー" autocomplete="off" placeholder="選択または入力" value="${escapeHtml(getVal('メーカー'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="メーカー" title="メーカーを削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="メーカー" role="listbox"></div>
        <div class="field-help-box" data-help-for="メーカー"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>品名（カナ検索対応）</label>
          <button type="button" class="help-btn" data-help-key="品名" aria-label="品名の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="品名" autocomplete="off" placeholder="品名・かな検索" value="${escapeHtml(getVal('品名'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="品名" title="品名を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="品名" role="listbox"></div>
        <div class="field-help-box" data-help-for="品名"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>詳細</label>
          <button type="button" class="help-btn" data-help-key="詳細" aria-label="詳細の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="詳細" autocomplete="off" placeholder="塗板・カタログ等" value="${escapeHtml(getVal('詳細'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="詳細" title="詳細を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="詳細" role="listbox"></div>
        <div class="field-help-box" data-help-for="詳細"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>艶</label>
          <button type="button" class="help-btn" data-help-key="艶" aria-label="艶の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="艶" autocomplete="off" placeholder="艶指定" value="${escapeHtml(getVal('艶'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="艶" title="艶を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="艶" role="listbox"></div>
        <div class="field-help-box" data-help-for="艶"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>色</label>
          <button type="button" class="help-btn" data-help-key="色" aria-label="色の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="色" autocomplete="off" placeholder="色番・色名" value="${escapeHtml(getVal('色'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="色" title="色を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="色" role="listbox"></div>
        <div class="field-help-box" data-help-for="色"></div>
      </div>
    </div>

    <div class="item-row-lower">
      <div class="field">
        <div class="label-row">
          <label>容量</label>
          <button type="button" class="help-btn" data-help-key="容量" aria-label="容量の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="容量" autocomplete="off" placeholder="15kg / 16L 等" value="${escapeHtml(getVal('容量'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="容量" title="容量を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="容量" role="listbox"></div>
        <div class="field-help-box" data-help-for="容量"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>数量</label>
          <button type="button" class="help-btn" data-help-key="数量" aria-label="数量の説明">？</button>
        </div>
        <div class="qty-control-wrap">
          <input type="number" data-field="数量" min="1" step="1" value="${escapeHtml(qtyVal)}" />
          <div class="qty-step-group">
            <button type="button" class="qty-step-btn qty-dec-btn" title="数量を1減らす（最小1）">−</button>
            <button type="button" class="qty-step-btn qty-inc-btn" title="数量を1増やす">＋</button>
          </div>
        </div>
        <div class="field-help-box" data-help-for="数量"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>単位</label>
          <button type="button" class="help-btn" data-help-key="単位" aria-label="単位の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="単位" autocomplete="off" placeholder="缶・本・袋等" value="${escapeHtml(unitVal)}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="単位" title="単位を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="単位" role="listbox"></div>
        <div class="field-help-box" data-help-for="単位"></div>
      </div>
      <div class="field">
        <div class="label-row">
          <label>摘要</label>
          <button type="button" class="help-btn" data-help-key="摘要" aria-label="摘要の説明">？</button>
        </div>
        <div class="input-clear-wrap">
          <input type="text" data-field="摘要" autocomplete="off" placeholder="在庫・追加等" value="${escapeHtml(getVal('摘要'))}" />
          <button type="button" class="field-clear-btn" data-clear-item-field="摘要" title="摘要を削除">×</button>
        </div>
        <div class="kana-suggest-dropdown" data-suggest="摘要" role="listbox"></div>
        <div class="field-help-box" data-help-for="摘要"></div>
      </div>
    </div>

    <div class="item-footer-actions">
      <button type="button" class="btn-ghost add-below-btn">＋ 下に明細を追加</button>
      <button type="button" class="btn-ghost copy-item-btn">＋複製</button>
    </div>
  `;

  card.querySelectorAll('.help-btn[data-help-key]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleHelpBox(btn, btn.dataset.helpKey, card.dataset.index);
    });
  });

  const setTargetBtn = card.querySelector('.set-target-btn');
  if (setTargetBtn) {
    setTargetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setItemCardCollapsed(card, false);
      setActiveItemCard(card, { scrollIntoView: false });
      setStatus(`履歴の反映先を明細${card.dataset.index}に設定しました`);
    });
  }

  const toggleCollapseByTap = () => {
    const willCollapse = !card.classList.contains('is-collapsed');
    setItemCardCollapsed(card, willCollapse);
    if (!willCollapse) {
      setActiveItemCard(card, { scrollIntoView: false });
    }
    syncBottomMemoSpacing();
  };

  const itemTopEl = card.querySelector('.item-top');
  if (itemTopEl) {
    itemTopEl.style.cursor = 'pointer';
    itemTopEl.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, select, textarea, label')) {
        return;
      }
      e.preventDefault();
      toggleCollapseByTap();
    });
  }

  const qtyInput = card.querySelector('[data-field="数量"]');
  const decBtn = card.querySelector('.qty-dec-btn');
  const incBtn = card.querySelector('.qty-inc-btn');

  const normalizeQtyValue = (rawVal, fallback = 1) => {
    const n = parseInt(String(rawVal ?? '').trim(), 10);
    if (Number.isNaN(n) || n < 1) return Math.max(1, fallback);
    return n;
  };

  const stepQty = (delta) => {
    const current = normalizeQtyValue(qtyInput.value, 1);
    const next = Math.max(1, current + delta);
    qtyInput.value = String(next);
    flashAutoField(qtyInput);
    refreshItemCardSummary(card);
    qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
  };

  if (qtyInput) {
    qtyInput.addEventListener('focus', () => {
      setTimeout(() => {
        try {
          qtyInput.select();
        } catch (e) {}
      }, 0);
    });
    qtyInput.addEventListener('change', () => {
      qtyInput.value = String(normalizeQtyValue(qtyInput.value, 1));
      refreshItemCardSummary(card);
    });
    qtyInput.addEventListener('blur', () => {
      qtyInput.value = String(normalizeQtyValue(qtyInput.value, 1));
      refreshItemCardSummary(card);
    });
  }

  if (decBtn) {
    decBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveItemCard(card, { scrollIntoView: false });
      stepQty(-1);
    });
  }

  if (incBtn) {
    incBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveItemCard(card, { scrollIntoView: false });
      stepQty(1);
    });
  }

  card.querySelectorAll('[data-clear-item-field]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fieldName = btn.dataset.clearItemField;
      const input = card.querySelector(`[data-field="${fieldName}"]`);
      if (!input) return;
      input.value = '';
      input.focus();
      if (fieldName === 'メーカー') {
        applyMakerFilter(card, false);
      } else if (fieldName === '品名') {
        applyProductHistoryFilter(card, false);
      } else if (fieldName === '詳細') {
        applyDetailPreset(card, '');
      }
      refreshItemCardSummary(card);
      const ctrlMap = itemCardDropdownMap.get(card);
      if (ctrlMap && ctrlMap[fieldName]) {
        ctrlMap[fieldName].refresh();
      }
    });
  });

  const detailInput = card.querySelector('[data-field="詳細"]');
  if (detailInput) {
    detailInput.addEventListener('change', () => {
      applyDetailPreset(card, detailInput.value.trim());
    });
  }

  card.querySelector('.copy-item-btn').addEventListener('click', () => {
    const currentCount = itemsContainer.querySelectorAll('.item-card').length;
    if (currentCount >= MAX_ITEMS) {
      setStatus(`明細は最大${MAX_ITEMS}行までです`, 'warn');
      return;
    }
    const vals = readItemCardValues(card);
    const newCard = createItemCard(currentCount + 1, vals);
    card.insertAdjacentElement('afterend', newCard);
    renumberItems();
    focusItemCardInput(newCard, { scrollIntoView: true });
    setStatus(`明細${card.dataset.index}を複製して明細${newCard.dataset.index}に追加しました`, 'success');
  });

  card.querySelector('.remove-item-btn').addEventListener('click', () => {
    const cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
    const wasActive = card === activeItemCard;
    if (cards.length <= 1) {
      ITEM_FIELDS.forEach((f) => {
        const el = card.querySelector(`[data-field="${f}"]`);
        if (el) {
          if (f === '数量') el.value = '1';
          else if (f === '単位') el.value = '缶';
          else el.value = '';
        }
      });
      delete card.dataset.detailPreset;
      applyMakerFilter(card, false);
      renumberItems();
      setActiveItemCard(card, { scrollIntoView: false });
      setStatus('明細1を初期状態にリセットしました');
      return;
    }
    const idxPos = cards.indexOf(card);
    destroyCardDropdowns(card);
    card.remove();
    renumberItems();
    const remaining = Array.from(itemsContainer.querySelectorAll('.item-card'));
    if (wasActive || !activeItemCard || !itemsContainer.contains(activeItemCard)) {
      const nextCard = remaining[Math.min(Math.max(0, idxPos), remaining.length - 1)] || remaining[0] || null;
      if (nextCard) {
        setActiveItemCard(nextCard, { scrollIntoView: false });
      }
    } else {
      syncActiveDetailUI();
    }
    setStatus('明細行を削除しました');
  });

  card.querySelector('.add-below-btn').addEventListener('click', () => {
    const currentCount = itemsContainer.querySelectorAll('.item-card').length;
    if (currentCount >= MAX_ITEMS) {
      setStatus(`明細は最大${MAX_ITEMS}行までです`, 'warn');
      return;
    }
    const newCard = createItemCard(currentCount + 1, { 数量: '1', 単位: '缶' });
    card.insertAdjacentElement('afterend', newCard);
    renumberItems();
    focusItemCardInput(newCard, { scrollIntoView: true });
    setStatus(`明細${card.dataset.index}の下に明細${newCard.dataset.index}を追加しました`);
  });

  attachItemRowSuggestDropdowns(card);
  refreshItemCardSummary(card);
  return card;
}

function focusItemCardInput(card, { scrollIntoView = true } = {}) {
  if (!card || !itemsContainer.contains(card)) return;

  setActiveItemCard(card, { scrollIntoView, collapseOthers: true });
  syncBottomMemoSpacing();

  if (!isMobileViewport()) {
    const preferredInput =
      card.querySelector('[data-field="メーカー"]') ||
      card.querySelector('[data-field="品名"]') ||
      card.querySelector('input, select');

    if (preferredInput && typeof preferredInput.focus === 'function') {
      setTimeout(() => {
        if (!itemsContainer.contains(card)) return;
        try {
          preferredInput.focus({ preventScroll: true });
        } catch (err) {
          preferredInput.focus();
        }
      }, 50);
    }
  }
}

function addItemRow(initialValues = {}, { setActive = false, scrollIntoView = false, silent = false } = {}) {
  const currentCount = itemsContainer.querySelectorAll('.item-card').length;
  if (currentCount >= MAX_ITEMS) {
    if (!silent) setStatus(`明細は最大${MAX_ITEMS}行までです`, 'warn');
    return null;
  }
  const card = createItemCard(currentCount + 1, initialValues);
  itemsContainer.appendChild(card);
  renumberItems();
  if (setActive) {
    setActiveItemCard(card, { scrollIntoView });
  }
  if (!silent) {
    setStatus(`明細${card.dataset.index}を追加しました`);
  }
  return card;
}

function readItemCardValues(card) {
  const vals = {};
  ITEM_FIELDS.forEach((f) => {
    const el = card.querySelector(`[data-field="${f}"]`);
    const raw = el ? el.value.trim() : '';
    if (f === '数量') {
      const parsedQty = parseInt(raw, 10);
      vals[f] = (!Number.isNaN(parsedQty) && parsedQty >= 1) ? String(parsedQty) : '1';
    } else if (f === '単位') {
      vals[f] = raw || '缶';
    } else {
      vals[f] = raw;
    }
  });
  return vals;
}

function resetAllItemsToSingleRow() {
  Array.from(itemsContainer.querySelectorAll('.item-card')).forEach((c) => destroyCardDropdowns(c));
  itemsContainer.innerHTML = '';
  activeItemCard = null;
  const firstCard = createItemCard(1, { 数量: '1', 単位: '缶' });
  itemsContainer.appendChild(firstCard);
  activeItemCard = firstCard;
  renumberItems();
  setActiveItemCard(firstCard, { scrollIntoView: false });
}

/* =========================================================
 * 「届け先＝直送／その他」専用枠の表示制御（一本化・安全化）
 * ========================================================= */
function setBoxVisibility_(boxEl, visible) {
  if (!boxEl) return;
  if (visible) {
    boxEl.style.display = 'block';
    boxEl.hidden = false;
    boxEl.classList.remove('is-hidden', 'hidden');
    boxEl.setAttribute('aria-hidden', 'false');
  } else {
    boxEl.style.display = 'none';
    boxEl.hidden = true;
    boxEl.classList.add('is-hidden');
    boxEl.setAttribute('aria-hidden', 'true');
  }
}

function clearDeliveryBoxInputs_(boxEl) {
  if (!boxEl) return;
  boxEl.querySelectorAll('input, textarea, select').forEach((el) => {
    if (el.tagName === 'SELECT') {
      const hasEmpty = Array.from(el.options).some((opt) => opt.value === '');
      el.value = hasEmpty ? '' : (el.options[0] ? el.options[0].value : '');
    } else {
      el.value = '';
    }
  });
}

function syncDirectDeliveryVisibility({ clearWhenHidden = true } = {}) {
  if (!destinationSelect) return;
  const mode = getDestinationMode_(destinationSelect.value);

  const directBox =
    directDeliveryFieldsEl ||
    document.getElementById('directDeliverySection') ||
    document.getElementById('directDeliveryBox') ||
    document.getElementById('directDeliveryFields') ||
    null;

  const otherBox =
    otherDeliveryFieldsEl ||
    document.getElementById('otherDeliverySection') ||
    document.getElementById('otherDeliveryBox') ||
    document.getElementById('otherDeliveryFields') ||
    null;

  const anchor = destinationSelect.closest('.field') || destinationSelect;
  if ((mode === 'direct' || mode === 'other') && anchor && anchor.parentNode) {
    const targetBox = mode === 'direct' ? directBox : otherBox;
    if (targetBox) {
      targetBox.style.gridColumn = '1 / -1';
      if (anchor.nextElementSibling !== targetBox) {
        anchor.parentNode.insertBefore(targetBox, anchor.nextElementSibling);
      }
    }
  }

  if (directBox) {
    const isDirect = mode === 'direct';
    setBoxVisibility_(directBox, isDirect);
    if (!isDirect && clearWhenHidden) {
      if (directNameInput) directNameInput.value = '';
      if (directAddressInput) directAddressInput.value = '';
      if (directPhoneInput) directPhoneInput.value = '';
      clearDeliveryBoxInputs_(directBox);
    }
  }

  if (otherBox) {
    const isOther = mode === 'other';
    setBoxVisibility_(otherBox, isOther);
    if (!isOther && clearWhenHidden) {
      if (otherNameInput) otherNameInput.value = '';
      if (otherAddressInput) otherAddressInput.value = '';
      if (otherPhoneInput) otherPhoneInput.value = '';
      clearDeliveryBoxInputs_(otherBox);
    }
  }
}

function buildSubmissionFingerprint(payload) {
  if (!payload || typeof payload !== 'object') return '';
  const headerPart = [
    payload['発行者'] || '',
    payload['ユーザー名'] || '',
    payload['担当者'] || '',
    payload['電話番号'] || '',
    payload['現場名'] || '',
    payload['現場住所'] || '',
    payload['希望納期'] || '',
    payload['納期時間帯'] || '',
    payload['届け先'] || '',
    payload['配達依頼'] || '',
    payload['発注先'] || '',
    payload['直送先名称'] || '',
    payload['直送住所'] || '',
    payload['直送先電話番号'] || '',
    payload['その他名称'] || '',
    payload['その他住所'] || '',
    payload['その他電話番号'] || '',
    payload['在庫確認'] || '',
    payload['etc.'] || ''
  ].join('|');

  const itemParts = [];
  for (let i = 1; i <= MAX_ITEMS; i++) {
    const rowStr = ITEM_FIELDS.map((f) => String(payload[`${f}${i}`] ?? '')).join(',');
    itemParts.push(`${i}:${rowStr}`);
  }
  return `${headerPart}##${itemParts.join(';')}`;
}

function highlightRequiredField_(el, active = true) {
  if (!el) return;
  const wrap = el.closest('.input-clear-wrap') || el;
  if (active) {
    wrap.style.outline = '2px solid #dc2626';
    wrap.style.borderRadius = '6px';
    wrap.style.backgroundColor = '#fef2f2';
  } else {
    wrap.style.outline = '';
    wrap.style.borderRadius = '';
    wrap.style.backgroundColor = '';
  }
}

function clearAllRequiredHighlights_() {
  if (userNameInput) highlightRequiredField_(userNameInput, false);
  const groupEl = document.getElementById('stockCheckGroup');
  if (groupEl) {
    groupEl.style.outline = '';
    groupEl.style.borderRadius = '';
    groupEl.style.backgroundColor = '';
  }
}

// 入力・選択されたら自動で赤枠を解除
if (userNameInput) {
  userNameInput.addEventListener('input', () => highlightRequiredField_(userNameInput, false));
  userNameInput.addEventListener('change', () => highlightRequiredField_(userNameInput, false));
}
document.addEventListener('click', (e) => {
  if (e.target.closest('.stock-choice-btn')) {
    const groupEl = document.getElementById('stockCheckGroup');
    if (groupEl) {
      groupEl.style.outline = '';
      groupEl.style.borderRadius = '';
      groupEl.style.backgroundColor = '';
    }
  }
});

function validateBeforeSubmit() {
  clearAllRequiredHighlights_();

  const rawUser = userNameInput.value.trim();
  const canonicalUser = resolveCanonicalUserName(rawUser);
  if (!rawUser) {
    highlightRequiredField_(userNameInput, true);
    setStatus('【必須未入力】ユーザー名を入力してください', 'error');
    showToast('ユーザー名を入力してください', 'error');
    userNameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    userNameInput.focus();
    return false;
  }
  if (canonicalUser && canonicalUser !== rawUser) {
    userNameInput.value = canonicalUser;
  }

  const stockCheckEl =
    typeof stockCheckSelect !== 'undefined' && stockCheckSelect
      ? stockCheckSelect
      : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');
  const stockCheckVal = stockCheckEl ? String(stockCheckEl.value || '').trim() : '';

  if (!stockCheckVal) {
    setStatus('在庫確認（「在庫あり」または「在庫なし」）を選択してください', 'error');
    showToast('在庫確認を選択してください', 'error');
    const groupEl = document.getElementById('stockCheckGroup');
    if (groupEl) {
      groupEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      groupEl.style.outline = '2px solid #dc2626';
      groupEl.style.borderRadius = '6px';
      setTimeout(() => {
        groupEl.style.outline = '';
      }, 2000);
    }
    return false;
  }

  let hasItem = false;
  itemsContainer.querySelectorAll('.item-card').forEach((card) => {
    const rowValues = readItemCardValues(card);
    const makerVal = String(rowValues['メーカー'] ?? '').trim();
    const productVal = String(rowValues['品名'] ?? '').trim();
    if (makerVal || productVal) {
      hasItem = true;
    }
  });

  if (!hasItem) {
    setStatus('明細にメーカーまたは品名を1件以上入力してください', 'error');
    showToast('明細にメーカーまたは品名を入力してください', 'error');
    return false;
  }

  return true;
}

function clearBasicFields({ keepIssuer = true, keepCustomer = false } = {}) {
  if (!keepIssuer && issuerInput) {
    issuerInput.value = '';
  }

  const deliveryDateEl = document.getElementById('deliveryDate');
  const deliveryTimeEl = document.getElementById('deliveryTime');
  const etcNoteEl = document.getElementById('etcNote');
  const stockCheckEl =
    typeof stockCheckSelect !== 'undefined' && stockCheckSelect
      ? stockCheckSelect
      : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');

  if (!keepCustomer) {
    if (userNameInput) userNameInput.value = '';
    if (contactPersonInput) contactPersonInput.value = '';
    if (phoneInput) phoneInput.value = '';
    if (siteNameInput) siteNameInput.value = '';
    if (siteAddressInput) siteAddressInput.value = '';
    if (directNameInput) directNameInput.value = '';
    if (directAddressInput) directAddressInput.value = '';
    if (directPhoneInput) directPhoneInput.value = '';
    if (otherNameInput) otherNameInput.value = '';
    if (otherAddressInput) otherAddressInput.value = '';
    if (otherPhoneInput) otherPhoneInput.value = '';
    if (destinationSelect) destinationSelect.value = '貴社';
    if (deliveryRequestSelect) deliveryRequestSelect.value = '';
    if (orderSourceInput) orderSourceInput.value = '';
    if (deliveryDateEl) deliveryDateEl.value = '';
    if (deliveryTimeEl) deliveryTimeEl.value = '';
    if (etcNoteEl) etcNoteEl.value = '';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  } else {
    // 「同じ顧客で次へ」の場合は基本情報（顧客・現場・納期・届け先・備考など）を維持し、
    // 届け先に応じた専用欄の表示状態だけ整合させる
    syncDirectDeliveryVisibility({ clearWhenHidden: false });
  }

  if (stockCheckEl && !keepCustomer) {
    stockCheckEl.value = '';
    if (typeof syncStockCheckButtons === 'function') {
      syncStockCheckButtons('');
    }
  }
}

function resetFormAfterSubmit({ keepCustomer = false, preservedPayload = null } = {}) {
  const shouldKeepCustomer = Boolean(keepCustomer);

  // 万が一、復帰直前に値が欠けている項目があれば payload から補完する
  if (shouldKeepCustomer && preservedPayload && typeof preservedPayload === 'object') {
    if (userNameInput && !userNameInput.value.trim() && preservedPayload['ユーザー名']) {
      userNameInput.value = preservedPayload['ユーザー名'];
    }
    if (contactPersonInput && !contactPersonInput.value.trim() && preservedPayload['担当者']) {
      contactPersonInput.value = preservedPayload['担当者'];
    }
    if (phoneInput && !phoneInput.value.trim() && preservedPayload['電話番号']) {
      phoneInput.value = preservedPayload['電話番号'];
    }
    if (siteNameInput && !siteNameInput.value.trim() && preservedPayload['現場名']) {
      siteNameInput.value = preservedPayload['現場名'];
    }
    if (siteAddressInput && !siteAddressInput.value.trim() && preservedPayload['現場住所']) {
      siteAddressInput.value = preservedPayload['現場住所'];
    }
    if (destinationSelect && preservedPayload['届け先']) {
      destinationSelect.value = preservedPayload['届け先'];
    }
    if (deliveryRequestSelect && preservedPayload['配達依頼']) {
      setDeliveryRequestSelectValue(preservedPayload['配達依頼']);
    }
    if (orderSourceInput && !orderSourceInput.value.trim() && preservedPayload['発注先']) {
      orderSourceInput.value = preservedPayload['発注先'];
    }
    const deliveryDateEl = document.getElementById('deliveryDate');
    const deliveryTimeEl = document.getElementById('deliveryTime');
    const etcNoteEl = document.getElementById('etcNote');
    if (deliveryDateEl && !deliveryDateEl.value && preservedPayload['希望納期']) {
      deliveryDateEl.value = String(preservedPayload['希望納期']).replace(/\//g, '-');
    }
    if (deliveryTimeEl && !deliveryTimeEl.value && preservedPayload['納期時間帯']) {
      deliveryTimeEl.value = preservedPayload['納期時間帯'];
    }
    if (etcNoteEl && !etcNoteEl.value && preservedPayload['etc.']) {
      etcNoteEl.value = preservedPayload['etc.'];
    }
    if (directNameInput && !directNameInput.value.trim()) {
      directNameInput.value = preservedPayload['直送先名称'] || preservedPayload['直送先名'] || '';
    }
    if (directAddressInput && !directAddressInput.value.trim()) {
      directAddressInput.value = preservedPayload['直送住所'] || preservedPayload['直送先住所'] || '';
    }
    if (directPhoneInput && !directPhoneInput.value.trim()) {
      directPhoneInput.value = preservedPayload['直送先電話番号'] || preservedPayload['直送電話番号'] || '';
    }
    if (otherNameInput && !otherNameInput.value.trim()) {
      otherNameInput.value = preservedPayload['その他名称'] || '';
    }
    if (otherAddressInput && !otherAddressInput.value.trim()) {
      otherAddressInput.value = preservedPayload['その他住所'] || '';
    }
    if (otherPhoneInput && !otherPhoneInput.value.trim()) {
      otherPhoneInput.value = preservedPayload['その他電話番号'] || '';
    }
  }

  clearBasicFields({ keepIssuer: true, keepCustomer: shouldKeepCustomer });
  resetAllItemsToSingleRow();
  setEditMode('');

  if (shouldKeepCustomer) {
    refreshGlobalSuggestions();
    renderCustomerHistoryLookup();
  }

  if (keepLineMemoOnSubmitCheck && !keepLineMemoOnSubmitCheck.checked && lineMemoAreaEl) {
    lineMemoAreaEl.value = '';
    saveLineMemoState();
    if (memoExtractBoxEl) {
      memoExtractBoxEl.classList.remove('is-open');
    }
  }
}

function applyPreset(presetKey) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const dateEl = document.getElementById('deliveryDate');
  const timeEl = document.getElementById('deliveryTime');

  if (presetKey === 'stock') {
    if (userNameInput) {
      userNameInput.value = '在庫';
      flashAutoField(userNameInput);
      const activeIssuer = issuerInput ? issuerInput.value.trim() : '';
      if (activeIssuer) {
        recordIssuerUserUsage(activeIssuer, '在庫');
      }
      renderCustomerHistoryLookup();
    }
    destinationSelect.value = '貴社';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  } else if (presetKey === 'company-direct') {
    destinationSelect.value = '貴社直送';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  } else if (presetKey === 'store') {
    destinationSelect.value = '店渡し';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
    dateEl.value = formatDateYmd(today);
  } else if (presetKey === 'warehouse') {
    destinationSelect.value = '倉庫';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  } else if (presetKey === 'site') {
    destinationSelect.value = '現場';
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  } else if (presetKey === 'direct') {
    destinationSelect.value = '直送';
    syncDirectDeliveryVisibility({ clearWhenHidden: false });
  } else if (presetKey === 'tomorrow-am') {
    dateEl.value = formatDateYmd(tomorrow);
    timeEl.value = 'AM';
  }
}

function initHistoryAutoAdvanceSetting() {
  if (!historyAutoAdvanceCheck) return;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY_AUTO_ADVANCE);
    if (saved !== null) {
      historyAutoAdvanceCheck.checked = saved === '1';
    }
  } catch (e) {}

  historyAutoAdvanceCheck.addEventListener('change', () => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY_AUTO_ADVANCE, historyAutoAdvanceCheck.checked ? '1' : '0');
    } catch (e) {}
  });
}

if (toggleEditHistoryBtn) {
  toggleEditHistoryBtn.addEventListener('click', () => {
    const currentlyCollapsed = editHistoryBodyEl && editHistoryBodyEl.classList.contains('is-collapsed');
    setEditHistoryCollapsed(!currentlyCollapsed);
  });
}

document.querySelectorAll('.help-btn[data-help-key]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleHelpBox(btn, btn.dataset.helpKey);
  });
});

orderForm.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return;

  const target = e.target;
  if (!target) return;

  if (target.tagName === 'TEXTAREA') return;
  if (target.tagName === 'BUTTON' && target.type === 'submit') return;

  e.preventDefault();
});

/**
 * 仮受注書（order-confirm.html / GAS側）へ流し込みやすい形式にペイロードを正規化・拡張する
 */
function findCustomerMasterMeta_(userName, contactPerson = '', siteName = '') {
  const row = typeof findBestCustomerRow === 'function'
    ? findBestCustomerRow(userName, contactPerson, siteName)
    : null;
  if (!row || typeof row !== 'object') {
    return { customerCode: '', closingDay: '' };
  }
  return {
    customerCode: String(
      row.customerCode ?? row.code ?? row['コード'] ?? row['得意先コード'] ?? ''
    ).trim(),
    closingDay: String(
      row.closingDay ?? row.cutoff ?? row['〆'] ?? row['締日'] ?? ''
    ).trim()
  };
}

function formatPdfOrderDateJp_(isoOrSlashDate) {
  const raw = String(isoOrSlashDate || '').trim();
  const m = raw.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (!m) return raw;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  const w = ['日', '月', '火', '水', '木', '金', '土'][dt.getDay()] || '';
  return `${mo}/${d}(${w})`;
}

function normalizePayloadForConfirm_(rawPayload, { isDraft = false, draftId = '' } = {}) {
  const base = rawPayload && typeof rawPayload === 'object' ? { ...rawPayload } : {};
  const dest = String(base['届け先'] ?? '').trim() || '貴社';
  const modeType = typeof getDestinationMode_ === 'function' ? getDestinationMode_(dest) : 'none';
  const isDirect = modeType === 'direct';
  const isOther = modeType === 'other';

  const userName = String(base['ユーザー名'] ?? '').trim();
  const contactPerson = String(base['担当者'] ?? '').trim();
  const siteName = String(base['現場名'] ?? '').trim();
  const masterMeta = findCustomerMasterMeta_(userName, contactPerson, siteName);

  const items = [];
  for (let i = 1; i <= MAX_ITEMS; i++) {
    const maker = String(base[`メーカー${i}`] ?? '').trim();
    const name = String(base[`品名${i}`] ?? '').trim();
    const detail = String(base[`詳細${i}`] ?? '').trim();
    const gloss = String(base[`艶${i}`] ?? '').trim();
    const color = String(base[`色${i}`] ?? '').trim();
    const size = String(base[`容量${i}`] ?? '').trim();
    const rawQty = String(base[`数量${i}`] ?? '').trim();
    const unit = String(base[`単位${i}`] ?? '').trim();
    const remark = String(base[`摘要${i}`] ?? '').trim();
    const unitPrice = String(base[`単価${i}`] ?? '').trim();
    const split = String(base[`仕切り${i}`] ?? '').trim();

    const hasContent = Boolean(
      maker || name || detail || gloss || color || size || remark || unitPrice || split
    );
    if (!hasContent && i > 1) continue;

    const parsedQty = parseInt(rawQty, 10);
    const qty = !Number.isNaN(parsedQty) && parsedQty >= 1
      ? String(parsedQty)
      : (hasContent ? '1' : '');

    items.push({
      lineNo: i,
      maker,
      name,
      detail,
      gloss,
      color,
      size,
      qty: hasContent ? qty : '',
      unit: hasContent ? (unit || '缶') : '',
      unitPrice,
      split,
      remark
    });
  }

  const resolvedDraftId = String(draftId || base.draftId || '').trim();
  const deliveryDateRaw = String(base['希望納期'] ?? '').trim();
  const stockCheck = String(base['在庫確認'] ?? '').trim();

  const pdfMeta = {
    template: 'kumagai_order_sheet_v1',
    generatePdf: !isDraft,
    stockRoute: stockCheck === '在庫なし' ? 'order_required' : 'in_stock',
    customerCode: String(base['コード'] ?? masterMeta.customerCode ?? '').trim(),
    closingDay: String(base['〆'] ?? masterMeta.closingDay ?? '').trim(),
    deliveryDateLabel: formatPdfOrderDateJp_(deliveryDateRaw),
    issuer: String(base['発行者'] ?? '').trim(),
    userName,
    siteName
  };

  return {
    ...base,
    formVersion: base.formVersion || FORM_VERSION,
    mode: base.mode || 'create',
    orderId: String(base.orderId || '').trim(),
    deviceId: String(base.deviceId || deviceId || '').trim(),
    'コード': pdfMeta.customerCode,
    '〆': pdfMeta.closingDay,
    '発行者': pdfMeta.issuer,
    'ユーザー名': userName,
    '担当者': contactPerson,
    '電話番号': String(base['電話番号'] ?? '').trim(),
    '現場名': siteName,
    '現場住所': String(base['現場住所'] ?? '').trim(),
    '希望納期': deliveryDateRaw,
    '納期時間帯': String(base['納期時間帯'] ?? '').trim(),
    '届け先': dest,
    '配達依頼': String(base['配達依頼'] ?? '').trim(),
    '発注先': String(base['発注先'] ?? '').trim(),
    '直送先名称': isDirect ? String(base['直送先名称'] ?? '').trim() : '',
    '直送住所': isDirect ? String(base['直送住所'] ?? '').trim() : '',
    '直送先電話番号': isDirect ? String(base['直送先電話番号'] ?? '').trim() : '',
    'その他名称': isOther ? String(base['その他名称'] ?? '').trim() : '',
    'その他住所': isOther ? String(base['その他住所'] ?? '').trim() : '',
    'その他電話番号': isOther ? String(base['その他電話番号'] ?? '').trim() : '',
    '在庫確認': stockCheck,
    'etc.': String(base['etc.'] ?? '').trim(),
    '登録番号': String(base['登録番号'] ?? '').trim(),
    isDraft: Boolean(isDraft),
    ...(resolvedDraftId ? { draftId: resolvedDraftId } : {}),
    itemCount: items.filter((it) => it.maker || it.name).length,
    items,
    pdfMeta
  };
}

function buildPayload(orderId = '', mode = 'create') {
  const deliveryDateEl = document.getElementById('deliveryDate');
  const deliveryTimeEl = document.getElementById('deliveryTime');
  const etcNoteEl = document.getElementById('etcNote');
  const stockCheckEl =
    typeof stockCheckSelect !== 'undefined' && stockCheckSelect
      ? stockCheckSelect
      : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');

  const destVal = destinationSelect ? String(destinationSelect.value || '').trim() : '貴社';
  const modeType = typeof getDestinationMode_ === 'function' ? getDestinationMode_(destVal) : 'none';

  const directName =
    modeType === 'direct'
      ? String((directNameInput && directNameInput.value) || '').trim()
      : '';
  const directAddress =
    modeType === 'direct'
      ? String((directAddressInput && directAddressInput.value) || '').trim()
      : '';
  const directPhone =
    modeType === 'direct'
      ? String((directPhoneInput && directPhoneInput.value) || '').trim()
      : '';

  const otherName =
    modeType === 'other'
      ? String((otherNameInput && otherNameInput.value) || '').trim()
      : '';
  const otherAddress =
    modeType === 'other'
      ? String((otherAddressInput && otherAddressInput.value) || '').trim()
      : '';
  const otherPhone =
    modeType === 'other'
      ? String((otherPhoneInput && otherPhoneInput.value) || '').trim()
      : '';

  const payload = {
    formVersion: typeof FORM_VERSION !== 'undefined' ? FORM_VERSION : '5.6',
    mode,
    orderId: String(orderId || '').trim(),
    deviceId: String(typeof deviceId !== 'undefined' ? deviceId : '').trim(),
    '発行者': issuerInput ? String(issuerInput.value || '').trim() : '',
    'ユーザー名': userNameInput ? String(userNameInput.value || '').trim() : '',
    '担当者': contactPersonInput ? String(contactPersonInput.value || '').trim() : '',
    '電話番号': phoneInput ? String(phoneInput.value || '').trim() : '',
    '現場名': siteNameInput ? String(siteNameInput.value || '').trim() : '',
    '現場住所': siteAddressInput ? String(siteAddressInput.value || '').trim() : '',
    '希望納期': deliveryDateEl ? String(deliveryDateEl.value || '').trim() : '',
    '納期時間帯': deliveryTimeEl ? String(deliveryTimeEl.value || '').trim() : '',
    '届け先': destVal || '貴社',
    '配達依頼': deliveryRequestSelect ? String(deliveryRequestSelect.value || '').trim() : '',
    '発注先': orderSourceInput ? String(orderSourceInput.value || '').trim() : '',
    '直送先名称': directName,
    '直送住所': directAddress,
    '直送先電話番号': directPhone,
    '直送先名': directName,
    '直送名称': directName,
    '直送先住所': directAddress,
    '直送住所控え': directAddress,
    '直送電話番号': directPhone,
    'その他名称': otherName,
    'その他住所': otherAddress,
    'その他電話番号': otherPhone,
    '在庫確認': stockCheckEl ? String(stockCheckEl.value || '').trim() : '',
    'etc.': etcNoteEl ? String(etcNoteEl.value || '').trim() : ''
  };

  const cards = Array.from(itemsContainer.querySelectorAll('.item-card'));
  const maxRows = typeof MAX_ITEMS !== 'undefined' ? MAX_ITEMS : 6;
  const fields = typeof ITEM_FIELDS !== 'undefined'
    ? ITEM_FIELDS
    : ['メーカー', '品名', '詳細', '艶', '色', '容量', '数量', '単位', '摘要'];

  for (let i = 1; i <= maxRows; i++) {
    const card = cards[i - 1];
    const rowVals = card ? readItemCardValues(card) : {};
    fields.forEach((f) => {
      payload[`${f}${i}`] = rowVals[f] ?? '';
    });
  }

  return payload;
}

function openSubmitConfirmModal_({ keepCustomer = false } = {}) {
  closeAllSuggestDropdowns();
  closeAllHelpBoxes();

  if (!validateBeforeSubmit()) {
    return;
  }

  const targetOrderId = editingOrderId || generateClientOrderId();
  const targetMode = editingOrderId ? 'update' : 'create';
  const rawPayload = buildPayload(targetOrderId, targetMode);
  const payload = normalizePayloadForConfirm_(rawPayload, {
    isDraft: false,
    draftId: activeDraftId || ''
  });

  if (typeof saveBackupPayload === 'function') {
    saveBackupPayload(payload, 'before-confirm-page');
  }

  const buildCustomerLookupMaps_ = () => {
    const addressByUser = Object.assign(
      {},
      (typeof catalogState !== 'undefined' && catalogState && catalogState.addressByUser) || {}
    );
    const addressByCode = {};
    const telByUser = {};
    const telByCode = {};

    const rows = (typeof catalogState !== 'undefined' && Array.isArray(catalogState.customerOrders))
      ? catalogState.customerOrders
      : [];

    rows.forEach((row) => {
      if (!row || typeof row !== 'object') return;
      const code = String(row.customerCode ?? row.code ?? row['得意先コード'] ?? row['コード'] ?? '').trim();
      const user = String(row.userName ?? row['ユーザー名'] ?? row['得意先名'] ?? '').trim();
      const addr = String(row.address ?? row.siteAddress ?? row['住所'] ?? '').trim();
      const tel = String(row.phone ?? row.tel ?? row['電話番号'] ?? row['TEL'] ?? '').trim();

      if (code && addr && !addressByCode[code]) addressByCode[code] = addr;
      if (user && addr && !addressByUser[user]) addressByUser[user] = addr;
      if (code && tel && !telByCode[code]) telByCode[code] = tel;
      if (user && tel && !telByUser[user]) telByUser[user] = tel;
    });

    return { addressByUser, addressByCode, telByUser, telByCode };
  };

  const lookupMaps = buildCustomerLookupMaps_();

  const sessionData = {
    createdAt: Date.now(),
    returnUrl: window.location.href,
    keepCustomer: Boolean(keepCustomer),
    targetOrderId,
    targetMode,
    payload,
    sourceDraftId: activeDraftId || '',
    addressByUser: lookupMaps.addressByUser,
    addressByCode: lookupMaps.addressByCode,
    telByUser: lookupMaps.telByUser,
    telByCode: lookupMaps.telByCode
  };

  try {
    localStorage.setItem(STORAGE_KEY_CONFIRM_SESSION, JSON.stringify(sessionData));
    localStorage.removeItem(STORAGE_KEY_CONFIRM_RESULT);
  } catch (err) {
    console.error('openSubmitConfirmModal_ save error:', err);
    const errDetail = err && err.message ? err.message : String(err || '不明なエラー');
    setStatus(`確認画面データの保存に失敗しました（${errDetail}）`, 'error');
    showToast(`確認画面データの保存に失敗しました（${errDetail}）`, 'error');
    return;
  }

  setStatus(`仮受注書の確認画面へ移動します（ID: ${targetOrderId}）`, 'info');
  window.location.href = CONFIRM_PAGE_URL;
}

function executeConfirmedPayloadFromPage_(result) {
  if (!result || !result.payload) return;

  const { keepCustomer, targetOrderId, targetMode, payload, asDraft } = result;
  const gasUrl = getGasUrl();
  const fingerprint = buildSubmissionFingerprint(payload) + (asDraft ? '##DRAFT' : '##FINAL');
  const nowMs = Date.now();

  if (fingerprint && fingerprint === lastSubmittedFingerprint && (nowMs - lastSubmittedAtMs) < 15000) {
    const okDup = window.confirm(
      '直前とまったく同じ内容の注文が送信されています。\n重複送信しますか？'
    );
    if (!okDup) {
      setStatus('重複送信をキャンセルしました', 'warn');
      showToast('重複送信をキャンセルしました', 'warn');
      return;
    }
  }

  lastSubmittedFingerprint = fingerprint;
  lastSubmittedAtMs = Date.now();

  if (payload['発行者']) {
    saveDeviceIssuer(payload['発行者']);
    if (payload['ユーザー名']) {
      recordIssuerUserUsage(payload['発行者'], payload['ユーザー名']);
    }
  }
  const destMode = typeof getDestinationMode_ === 'function'
    ? getDestinationMode_(payload['届け先'])
    : (payload['届け先'] === '直送' ? 'direct' : (payload['届け先'] === 'その他' ? 'other' : 'none'));

  if (destMode === 'direct' && (payload['直送先名称'] || payload['直送住所'] || payload['直送先電話番号'])) {
    saveDirectHistoryEntry({
      userName: payload['ユーザー名'],
      siteName: payload['現場名'],
      name: payload['直送先名称'],
      address: payload['直送住所'],
      phone: payload['直送先電話番号']
    });
  } else if (destMode === 'other' && (payload['その他名称'] || payload['その他住所'] || payload['その他電話番号'])) {
    saveOtherHistoryEntry_({
      userName: payload['ユーザー名'],
      siteName: payload['現場名'],
      name: payload['その他名称'],
      address: payload['その他住所'],
      phone: payload['その他電話番号']
    });
  }

  resetFormAfterSubmit({ keepCustomer, preservedPayload: payload });
  const draftIdToRemove = String(
    (result && result.sourceDraftId) ||
    (payload && payload.draftId) ||
    activeDraftId ||
    ''
  ).trim();
  if (draftIdToRemove) {
    removeDraftOrder(draftIdToRemove);
  }

  if (!gasUrl) {
    saveBackupPayload(payload, 'no-gas-url');
    upsertPendingQueueItem(payload, 'error', '送信先URL未設定');
    setStatus('送信先URL未設定のため未送信キューに保存しました', 'error');
    showToast('送信先URL未設定のため未送信キューに保存しました', 'error');
    return;
  }

  saveBackupPayload(payload, asDraft ? 'before-draft-submit' : 'before-submit');
  setStatus(
    asDraft
      ? `バックグラウンドで仮作成送信中（ID: ${targetOrderId}）`
      : targetMode === 'update'
        ? `バックグラウンドで変更送信中（ID: ${targetOrderId}）— 次の入力が可能です`
        : `バックグラウンドで送信中（ID: ${targetOrderId}）— 次の入力が可能です`,
    'sending'
  );
  showToast(asDraft ? '仮作成送信を開始しました' : 'バックグラウンド送信を開始しました', 'info');

  void (async () => {
    try {
      const sendResult = await sendPayloadToGas(gasUrl, payload);
      removePendingQueueItem(targetOrderId);
      clearBackupPayload();
      saveRecentOrder(payload);

      const verifyNote = sendResult && sendResult.verifiedByServer === false ? '（応答未確認・no-cors）' : '';
      const completedMsg = asDraft
        ? `バックグラウンド仮作成完了${verifyNote}（ID: ${targetOrderId}）`
        : targetMode === 'update'
          ? `バックグラウンド変更完了${verifyNote}（ID: ${targetOrderId}）`
          : `バックグラウンド送信完了${verifyNote}（ID: ${targetOrderId}）`;
      setStatus(completedMsg, 'success');
      showToast(completedMsg, 'success');

      if (payload['発行者']) {
        setTimeout(() => {
          fetchOrdersByIssuerFromGas(payload['発行者']);
        }, 1200);
      }
    } catch (err) {
      const errMsg = (err && err.message) ? err.message : '送信エラー';
      upsertPendingQueueItem(payload, 'error', errMsg);
      setStatus(`送信失敗（ID: ${targetOrderId} / ${errMsg}）— 未送信キューに保存しました`, 'error');
      showToast(`送信失敗：未送信キューに保存しました（${targetOrderId}）`, 'error');
    }
  })();
}

function restorePayloadFromSessionOrBackup_() {
  try {
    const rawSession = localStorage.getItem(STORAGE_KEY_CONFIRM_SESSION);
    if (rawSession) {
      const parsedSession = JSON.parse(rawSession);
      if (parsedSession && parsedSession.payload) {
        return {
          payload: parsedSession.payload,
          sourceDraftId: parsedSession.sourceDraftId || ''
        };
      }
    }
  } catch (e) {}

  if (typeof getBackupPayload === 'function') {
    const backup = getBackupPayload();
    if (backup && backup.payload) {
      return {
        payload: backup.payload,
        sourceDraftId: backup.payload.draftId || ''
      };
    }
  }
  return null;
}

function consumeConfirmPageResultIfAny_() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIRM_RESULT);
    if (!raw) return;
    localStorage.removeItem(STORAGE_KEY_CONFIRM_RESULT);
    const result = JSON.parse(raw);
    if (!result || !result.action) return;

    const keepCustomerFlag = Boolean(result.keepCustomer);

    if (result.action === 'save_draft' && result.payload) {
      const targetDraftId = String(result.draftId || result.payload.draftId || activeDraftId || '').trim();
      const draftPayload = normalizePayloadForConfirm_(result.payload, {
        isDraft: true,
        draftId: targetDraftId
      });
      const savedDraftId = upsertDraftOrder(draftPayload, targetDraftId);
      try { localStorage.removeItem(STORAGE_KEY_CONFIRM_SESSION); } catch (e) {}
      clearBackupPayload();
      resetFormAfterSubmit({ keepCustomer: keepCustomerFlag });
      activeDraftId = '';
      renderDraftOrders();
      setStatus(`仮作成として端末に保存しました（シート未送信・ID: ${savedDraftId}）`, 'info');
      showToast('仮作成として保存しました（シートには送信されません）', 'info');
      return;
    }

    if (result.action === 'submit' && result.payload) {
      const targetDraftId = String(result.sourceDraftId || result.payload.draftId || activeDraftId || '').trim();
      const normalizedResult = {
        ...result,
        keepCustomer: keepCustomerFlag,
        sourceDraftId: targetDraftId,
        payload: normalizePayloadForConfirm_(result.payload, {
          isDraft: Boolean(result.asDraft),
          draftId: targetDraftId
        })
      };
      try { localStorage.removeItem(STORAGE_KEY_CONFIRM_SESSION); } catch (e) {}
      executeConfirmedPayloadFromPage_(normalizedResult);
      return;
    }

    if (result.action === 'back') {
      const restoredObj = result.payload
        ? { payload: result.payload, sourceDraftId: result.sourceDraftId || result.payload.draftId || '' }
        : restorePayloadFromSessionOrBackup_();

      try { localStorage.removeItem(STORAGE_KEY_CONFIRM_SESSION); } catch (e) {}

      if (restoredObj && restoredObj.payload) {
        populateFormFromPayload(restoredObj.payload);
        activeDraftId = restoredObj.sourceDraftId || restoredObj.payload.draftId || '';
        if (restoredObj.payload.mode === 'update' && restoredObj.payload.orderId) {
          setEditMode(restoredObj.payload.orderId);
        } else {
          setEditMode('');
        }
        renderDraftOrders();
      }
      setStatus('確認画面から戻りました。内容を修正できます。', 'info');
    }
  } catch (e) {
    console.error('consumeConfirmPageResultIfAny_ failed:', e);
    setStatus(`確認画面からの復帰処理でエラーが発生しました: ${e && e.message ? e.message : e}`, 'error');
  }
}

orderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const shouldKeepCustomer = keepCustomerOnNextSubmit;
  keepCustomerOnNextSubmit = false;
  openSubmitConfirmModal_({ keepCustomer: shouldKeepCustomer });
});

if (submitKeepCustomerBtn) {
  submitKeepCustomerBtn.addEventListener('click', () => {
    keepCustomerOnNextSubmit = true;
    openSubmitConfirmModal_({ keepCustomer: true });
  });
}

if (restoreDraftBtn) {
  restoreDraftBtn.addEventListener('click', () => {
    const backup = getBackupPayload();
    if (!backup || !backup.payload) {
      setStatus('復元できる退避データがありません', 'warn');
      return;
    }
    populateFormFromPayload(backup.payload);
    if (backup.payload.mode === 'update' && backup.payload.orderId) {
      setEditMode(backup.payload.orderId);
    } else {
      setEditMode('');
    }
    setStatus('退避データをフォームに復元しました', 'success');
    showToast('退避データを復元しました', 'success');
  });
}

if (retryAllQueueBtn) {
  retryAllQueueBtn.addEventListener('click', () => {
    retryAllPendingQueue();
  });
}

if (clearQueueBtn) {
  clearQueueBtn.addEventListener('click', () => {
    savePendingQueue([]);
    setStatus('未送信キューを破棄しました');
  });
}

if (recentOrderFilterInput) {
  recentOrderFilterInput.addEventListener('input', () => {
    renderRecentOrderSelect();
  });
}

if (clearRecentOrderFilterBtn) {
  clearRecentOrderFilterBtn.addEventListener('click', () => {
    if (recentOrderFilterInput) {
      recentOrderFilterInput.value = '';
      recentOrderFilterInput.focus();
    }
    renderRecentOrderSelect();
  });
}

recentOrderSelect.addEventListener('change', () => {
  const selectedId = recentOrderSelect.value;
  if (!selectedId) return;
  const found = getCombinedRecentOrders().find((item) => item.orderId === selectedId);
  if (!found || !found.payload) return;
  populateFormFromPayload(found.payload);
  setEditMode(found.orderId);
  setStatus(`送信済みデータを読み込みました（ID: ${found.orderId}）`);
});

exitEditModeBtn.addEventListener('click', () => {
  clearBasicFields({ keepIssuer: true, keepCustomer: false });
  resetAllItemsToSingleRow();
  setEditMode('');
  renderCustomerHistoryLookup();
  setStatus('新規作成モードに戻し、入力内容をリセットしました');
});

destinationSelect.addEventListener('change', () => {
  syncDirectDeliveryVisibility({ clearWhenHidden: true });
  refreshGlobalSuggestions();
});

if (copyFromSiteBtn) {
  copyFromSiteBtn.addEventListener('click', () => {
    if (destinationSelect.value.trim() !== '直送') {
      destinationSelect.value = '直送';
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
    }
    if (directNameInput && siteNameInput.value.trim()) {
      directNameInput.value = siteNameInput.value.trim();
      flashAutoField(directNameInput);
    }
    if (directAddressInput && siteAddressInput.value.trim()) {
      directAddressInput.value = siteAddressInput.value.trim();
      flashAutoField(directAddressInput);
    }
    if (directPhoneInput && phoneInput.value.trim()) {
      directPhoneInput.value = phoneInput.value.trim();
      flashAutoField(directPhoneInput);
    }
    setStatus('現場名・現場住所・電話番号を直送先欄へ反映しました', 'success');
  });
}

if (savedDirectPresetSelect) {
  savedDirectPresetSelect.addEventListener('change', () => {
    const rawVal = savedDirectPresetSelect.value;
    if (rawVal === '') return;
    const idx = Number(rawVal);
    const activeUser = userNameInput ? userNameInput.value.trim() : '';
    const targetUserNorm = normalizeText(resolveCanonicalUserName(activeUser));
    const allRecords = getDirectRecordsForUser(activeUser);
    const userScoped = targetUserNorm
      ? allRecords.filter((r) => normalizeText(resolveCanonicalUserName(r.userName)) === targetUserNorm)
      : allRecords;
    const list = userScoped.length > 0 ? userScoped : allRecords;
    if (Number.isNaN(idx) || !list[idx]) return;
    const item = list[idx];
    if (destinationSelect.value.trim() !== '直送') {
      destinationSelect.value = '直送';
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
    }
    if (directNameInput && item.name) {
      directNameInput.value = item.name;
      flashAutoField(directNameInput);
    }
    if (directAddressInput && item.address) {
      directAddressInput.value = item.address;
      flashAutoField(directAddressInput);
    }
    if (directPhoneInput && item.phone) {
      directPhoneInput.value = item.phone;
      flashAutoField(directPhoneInput);
    }
    setStatus('端末の直送先控えを呼び出しました', 'success');
  });
}

function syncDeliveryInputsWithActiveUser_() {
  renderSavedDirectPresetSelect();
  renderSavedOtherPresetSelect();

  ['directName', 'directAddress', 'directPhone', 'otherName', 'otherAddress', 'otherPhone'].forEach((key) => {
    const ctrl = dropdownControllers.get(key);
    if (ctrl && typeof ctrl.refresh === 'function') {
      ctrl.refresh();
    }
  });
}

userNameInput.addEventListener('change', () => {
  const raw = userNameInput.value.trim();
  const canonical = resolveCanonicalUserName(raw);
  if (canonical && canonical !== raw) {
    userNameInput.value = canonical;
  }
  applyCustomerHistoryAutofill();
  syncDeliveryInputsWithActiveUser_();
});

let userNameInputTimer_ = null;
userNameInput.addEventListener('input', () => {
  if (userNameInputTimer_) {
    clearTimeout(userNameInputTimer_);
  }
  userNameInputTimer_ = setTimeout(() => {
    userNameInputTimer_ = null;
    renderCustomerHistoryLookup();
  }, 180);
});
contactPersonInput.addEventListener('change', applyContactAutofill);
siteNameInput.addEventListener('change', applyAddressBySiteAutofill);
if (customerHistoryFilterEl) {
  customerHistoryFilterEl.addEventListener('input', renderCustomerHistoryLookup);
}
if (siteAddressInput) {
  siteAddressInput.addEventListener('change', () => {
    applySiteByAddressAutofill({ overwriteExisting: false });
  });
}

document.querySelectorAll('.field-clear-btn[data-clear-target]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const targetId = btn.dataset.clearTarget;
    const label = btn.dataset.label || targetId;
    const el = document.getElementById(targetId);
    if (!el) return;
    el.value = '';

    if (targetId === 'issuer') {
      saveDeviceIssuer('');
      renderRecentOrderSelect();
      fetchOrdersByIssuerFromGas('');
      mobileBottomSheetPicker.refresh();
    } else if (targetId === 'userName') {
      contactPersonInput.value = '';
      phoneInput.value = '';
      siteNameInput.value = '';
      siteAddressInput.value = '';
      renderCustomerHistoryLookup();
    } else if (targetId === 'contactPerson') {
      applyContactAutofill();
    } else if (targetId === 'siteName') {
      siteAddressInput.value = '';
      renderCustomerHistoryLookup();
    } else if (targetId === 'destination') {
      syncDirectDeliveryVisibility({ clearWhenHidden: true });
    }

    refreshGlobalSuggestions();
    setStatus(`${label}を削除しました`);

    const ctrl = dropdownControllers.get(targetId);
    if (ctrl && typeof ctrl.open === 'function') {
      setTimeout(() => {
        if (!isMobileViewport()) {
          try {
            el.focus({ preventScroll: true });
          } catch (err) {
            el.focus();
          }
        }
        ctrl.open();
      }, 0);
    } else if (!isMobileViewport()) {
      try {
        el.focus({ preventScroll: true });
      } catch (err) {
        el.focus();
      }
    }
  });
});

document.querySelectorAll('.chip[data-preset]').forEach((chip) => {
  chip.addEventListener('click', () => {
    applyPreset(chip.dataset.preset);
  });
});

clearBasicBtn.addEventListener('click', () => {
  clearBasicFields({ keepIssuer: true, keepCustomer: false });
  setStatus('基本情報をクリアしました（発行者は維持）');
});

resetAllItemsBtn.addEventListener('click', () => {
  resetAllItemsToSingleRow();
  setStatus('全明細をリセットしました');
});

reloadCatalogBtn.addEventListener('click', () => {
  loadCatalogFromGas({ force: true });
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.field-help-box') && !e.target.closest('.help-btn')) {
    closeAllHelpBoxes();
  }
});

function getStockButtonValue(btn) {
  if (!btn) return '';
  return String(
    btn.dataset.stockValue ||
    btn.dataset.value ||
    btn.textContent ||
    ''
  )
    .replace(/^✓\s*/, '')
    .trim();
}

function syncStockCheckButtons(value) {
  const targetVal = String(value || '').trim();
  document.querySelectorAll('.stock-choice-btn').forEach((btn) => {
    const btnVal = getStockButtonValue(btn);
    const isMatch = targetVal !== '' && btnVal === targetVal;

    btn.classList.toggle('is-selected', isMatch);
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');

    if (isMatch) {
      btn.setAttribute('data-selected', 'true');
      if (btnVal === '在庫なし') {
        btn.style.backgroundColor = '#b91c1c';
        btn.style.borderColor = '#7f1d1d';
        btn.style.color = '#ffffff';
        btn.style.fontWeight = '700';
      } else {
        btn.style.backgroundColor = '#15803d';
        btn.style.borderColor = '#14532d';
        btn.style.color = '#ffffff';
        btn.style.fontWeight = '700';
      }
    } else {
      btn.removeAttribute('data-selected');
      btn.style.backgroundColor = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.style.fontWeight = '';
    }
  });
}

function initStockCheckButtons() {
  const targetEl =
    typeof stockCheckSelect !== 'undefined' && stockCheckSelect
      ? stockCheckSelect
      : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');

  if (targetEl) {
    targetEl.addEventListener('change', () => {
      syncStockCheckButtons(targetEl.value);
    });
    syncStockCheckButtons(targetEl.value);
  }

  if (document.body.dataset.stockCheckButtonsBound === '1') {
    return;
  }
  document.body.dataset.stockCheckButtonsBound = '1';

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.stock-choice-btn');
    if (!btn) return;

    e.preventDefault();
    const clickedVal = getStockButtonValue(btn);
    if (!clickedVal) return;

    const currentTargetEl =
      typeof stockCheckSelect !== 'undefined' && stockCheckSelect
        ? stockCheckSelect
        : document.getElementById('stockCheck') || document.querySelector('[name="在庫確認"]');
    const currentVal = currentTargetEl ? String(currentTargetEl.value || '').trim() : '';

    // すでに同じ値が選択されている場合は未選択に戻さず維持する
    const nextVal = clickedVal;

    if (currentTargetEl) {
      currentTargetEl.value = nextVal;
      if (typeof flashAutoField === 'function' && currentVal !== nextVal) {
        flashAutoField(currentTargetEl);
      }
      currentTargetEl.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      syncStockCheckButtons(nextVal);
    }
  });
}

initStockCheckButtons();

const initialIssuer = restoreDeviceIssuer();
initThumbNavFeature();
initHistoryAutoAdvanceSetting();
initLineMemoFeature();
initZipAddressFeature();
initDeliveryBulkClearButtons_(); // ★ ここに入れる
refreshRestoreDraftButton();
renderPendingQueue();
resetAllItemsToSingleRow();
syncDirectDeliveryVisibility({ clearWhenHidden: false });
refreshGlobalSuggestions();
renderRecentOrderSelect();
renderCustomerHistoryLookup();
consumeConfirmPageResultIfAny_();
if (initialIssuer) {
  fetchOrdersByIssuerFromGas(initialIssuer);
}
loadCatalogFromGas({ force: false });

if (clearDraftOrdersBtn) {
  clearDraftOrdersBtn.addEventListener('click', () => {
    saveDraftOrders([]);
    activeDraftId = '';
    setStatus('仮作成一覧をすべて削除しました');
  });
}

renderDraftOrders();

/* =========================================================
 * 軽量化補助：全履歴キャッシュ / 検索デバウンス / レイアウト抑制
 * ========================================================= */
let cachedAllOrderGroups_ = null;
let allHistorySearchTimer_ = null;

function invalidateAllOrderGroupsCache_() {
  cachedAllOrderGroups_ = null;
}

const origApplyCatalogDataForPerf_ = typeof applyCatalogData === 'function' ? applyCatalogData : null;
if (origApplyCatalogDataForPerf_) {
  applyCatalogData = function patchedApplyCatalogData(data) {
    invalidateAllOrderGroupsCache_();
    return origApplyCatalogDataForPerf_.call(this, data);
  };
}

function syncBottomMemoSpacing() {
  if (!lineMemoCardEl) return;
  if (bottomMemoRafId_) return;
  bottomMemoRafId_ = requestAnimationFrame(() => {
    bottomMemoRafId_ = 0;
    const memoRect = lineMemoCardEl.getBoundingClientRect();
    const navVisible = thumbNavBarEl && getComputedStyle(thumbNavBarEl).display !== 'none';
    const navRect = navVisible ? thumbNavBarEl.getBoundingClientRect() : { height: 0 };
    const memoHeight = Math.max(40, Math.ceil(memoRect.height));
    const navHeight = navVisible ? Math.max(36, Math.ceil(navRect.height)) : 0;

    const nextThumbBottom = `${memoHeight + 6}px`;
    const nextBottomSpace = `${Math.max(64, memoHeight + navHeight + 22)}px`;

    if (nextThumbBottom !== lastAppliedThumbBottom_) {
      lastAppliedThumbBottom_ = nextThumbBottom;
      document.documentElement.style.setProperty('--thumb-nav-bottom', nextThumbBottom);
    }
    if (nextBottomSpace !== lastAppliedBottomSpace_) {
      lastAppliedBottomSpace_ = nextBottomSpace;
      document.documentElement.style.setProperty('--bottom-memo-space', nextBottomSpace);
    }
  });
}

/* =========================================================
 * 全履歴検索モーダル（#allHistoryModal / 「受注履歴一覧」シート連動）
 * ========================================================= */
const allHistoryModalEl = document.getElementById('allHistoryModal');
const allHistoryModalTitleEl = document.getElementById('allHistoryModalTitle');
const allHistorySearchInputEl = document.getElementById('allHistorySearchInput');
const allHistoryClearBtnEl = document.getElementById('allHistoryClearBtn');
const allHistoryCountEl = document.getElementById('allHistoryCount');
const allHistoryListEl = document.getElementById('allHistoryList');
const allHistoryCloseBtnEl = document.getElementById('allHistoryCloseBtn');
const reloadAllHistoryBtnEl = document.getElementById('reloadAllHistoryBtn');

const ALL_HISTORY_SHEET_FETCH_LIMIT_ = 5000; // 検索対象として読み込む全件側の上限（必要に応じて調整）
const ALL_HISTORY_DISPLAY_LIMIT_ = 300;    // 一覧表示する件数上限

function getOrderHistoryGasUrl_() {
  if (typeof getGasUrl === 'function') {
    return String(getGasUrl() || '').trim();
  }
  return typeof DEFAULT_GAS_URL === 'string' ? DEFAULT_GAS_URL.trim() : '';
}

function normalizeSheetHistoryRecord_(rawRec) {
  const rec = (rawRec && typeof rawRec === 'object') ? rawRec : {};
  const rawItems = Array.isArray(rec.items) ? rec.items : [];
  const items = rawItems
    .map((it, idx) => ({
      slot: it.slot || (idx + 1),
      maker: String(it.maker || '').trim(),
      name: String(it.itemName || it.name || '').trim(),
      detail: String(it.detail || '').trim(),
      gloss: String(it.gloss || '').trim(),
      color: String(it.color || '').trim(),
      size: String(it.size || it.spec || '').trim(),
      qty: String(it.qty || '').trim(),
      unit: String(it.unit || '缶').trim(),
      note: String(it.note || '').trim()
    }))
    .filter((it) => it.maker || it.name || it.detail || it.gloss || it.color || it.size || it.qty || it.note);

  const otherName = String(rec.otherName || rec['その他名称'] || rec['その他名'] || '').trim();
  const otherAddress = String(rec.otherAddress || rec['その他住所'] || '').trim();
  const otherPhone = String(rec.otherPhone || rec['その他電話番号'] || rec['その他TEL'] || '').trim();

  const group = {
    orderId: String(rec.orderId || '').trim(),
    timestamp: String(rec.timestamp || rec.shortDate || '').trim(),
    issuer: String(rec.issuer || '').trim(),
    userName: String(rec.userName || '').trim(),
    contactPerson: String(rec.contactPerson || '').trim(),
    phone: String(rec.phone || '').trim(),
    siteName: String(rec.siteName || '').trim(),
    siteAddress: String(rec.siteAddress || '').trim(),
    directName: String(rec.directName || '').trim(),
    directAddress: String(rec.directAddress || '').trim(),
    directPhone: String(rec.directPhone || '').trim(),
    otherName,
    otherAddress,
    otherPhone,
    deliveryDate: String(rec.deliveryDate || '').trim(),
    deliveryTime: String(rec.deliveryTime || '').trim(),
    destination: String(rec.destination || '').trim(),
    deliveryRequest: String(rec.deliveryRequest || '').trim(),
    orderSource: String(rec.orderSource || '').trim(),
    note: String(rec.note || '').trim(),
    stockStatus: String(rec.stockStatus || '').trim(),
    items
  };

  const itemsText = items
    .map((it) => [it.maker, it.name, it.detail, it.gloss, it.color, it.size, it.qty, it.unit, it.note].filter(Boolean).join(' '))
    .join(' ');

  group._searchHaystack = normalizeText([
    group.orderId,
    group.timestamp,
    group.issuer,
    group.userName,
    group.contactPerson,
    group.phone,
    group.siteName,
    group.siteAddress,
    group.directName,
    group.directAddress,
    group.directPhone,
    group.otherName,
    group.otherAddress,
    group.otherPhone,
    group.deliveryDate,
    group.deliveryTime,
    group.destination,
    group.deliveryRequest,
    group.orderSource,
    group.note,
    itemsText
  ].filter(Boolean).join(' '));

  return group;
}

async function fetchOrderHistoryFromSheet_({ query = '', force = false } = {}) {
  const cleanQuery = String(query || '').trim();
  if (!force && Array.isArray(allHistorySheetCache_) && allHistorySheetCacheQuery_ === cleanQuery) {
    return allHistorySheetCache_;
  }

  const endpoint = getOrderHistoryGasUrl_();
  if (!endpoint) return [];

  const url = new URL(endpoint);
  url.searchParams.set('action', 'historyList');
  url.searchParams.set('limit', String(ALL_HISTORY_SHEET_FETCH_LIMIT_));
  if (cleanQuery) {
    url.searchParams.set('q', cleanQuery);
  }
  url.searchParams.set('_t', String(Date.now()));

  const res = await fetch(url.toString(), { method: 'GET', cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json || json.ok === false || !Array.isArray(json.orders)) {
    throw new Error((json && json.error) || '受注履歴一覧の取得に失敗しました');
  }

  const normalized = json.orders.map(normalizeSheetHistoryRecord_);
  allHistorySheetCache_ = normalized;
  allHistorySheetCacheQuery_ = cleanQuery;
  return normalized;
}

function setHistoryTextOrHighlight_(el, rawText, keywords) {
  if (!el) return;
  if (!Array.isArray(keywords) || keywords.length === 0) {
    el.textContent = String(rawText || '');
    return;
  }
  renderHighlightedText(el, rawText, keywords);
}

function applyOrderGroupToForm_(grp, { closeModal = true } = {}) {
  if (!grp) return;

  const setField = (el, val) => {
    if (!el || !val) return;
    el.value = val;
    flashAutoField(el);
  };

  const dateEl = document.getElementById('deliveryDate');
  const timeEl = document.getElementById('deliveryTime');
  const noteEl = document.getElementById('etcNote');

  if (typeof userNameInput !== 'undefined') setField(userNameInput, grp.userName);
  if (typeof contactPersonInput !== 'undefined') setField(contactPersonInput, grp.contactPerson);
  if (typeof phoneInput !== 'undefined') setField(phoneInput, grp.phone);
  if (typeof siteNameInput !== 'undefined') setField(siteNameInput, grp.siteName);
  if (typeof siteAddressInput !== 'undefined') setField(siteAddressInput, grp.siteAddress);

  if (dateEl && grp.deliveryDate) {
    const isoDate = String(grp.deliveryDate).replace(/\//g, '-').slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
      setField(dateEl, isoDate);
    }
  }
  if (timeEl) setField(timeEl, grp.deliveryTime);

  if (typeof destinationSelect !== 'undefined' && destinationSelect && grp.destination) {
    destinationSelect.value = grp.destination;
    if (typeof syncDirectDeliveryVisibility === 'function') {
      syncDirectDeliveryVisibility({ clearWhenHidden: false });
    }
    flashAutoField(destinationSelect);
  }

  if (typeof deliveryRequestSelect !== 'undefined') setField(deliveryRequestSelect, grp.deliveryRequest);
  if (typeof orderSourceInput !== 'undefined') setField(orderSourceInput, grp.orderSource);
  if (noteEl) setField(noteEl, grp.note);

  if (grp.directName || grp.directAddress || grp.directPhone) {
    if (
      typeof destinationSelect !== 'undefined' &&
      destinationSelect &&
      (!destinationSelect.value || destinationSelect.value === '貴社')
    ) {
      destinationSelect.value = '直送';
      if (typeof syncDirectDeliveryVisibility === 'function') {
        syncDirectDeliveryVisibility({ clearWhenHidden: false });
      }
      flashAutoField(destinationSelect);
    }
    if (typeof directNameInput !== 'undefined') setField(directNameInput, grp.directName);
    if (typeof directAddressInput !== 'undefined') setField(directAddressInput, grp.directAddress);
    if (typeof directPhoneInput !== 'undefined') setField(directPhoneInput, grp.directPhone);
  }

  if (grp.otherName || grp.otherAddress || grp.otherPhone) {
    if (typeof destinationSelect !== 'undefined' && destinationSelect) {
      const currentDest = String(destinationSelect.value || '').trim();
      if (!currentDest || currentDest === '貴社' || currentDest === 'その他') {
        destinationSelect.value = 'その他';
        flashAutoField(destinationSelect);
      }
      if (typeof syncDirectDeliveryVisibility === 'function') {
        syncDirectDeliveryVisibility({ clearWhenHidden: false });
      }
    }
    if (typeof otherNameInput !== 'undefined') setField(otherNameInput, grp.otherName);
    if (typeof otherAddressInput !== 'undefined') setField(otherAddressInput, grp.otherAddress);
    if (typeof otherPhoneInput !== 'undefined') setField(otherPhoneInput, grp.otherPhone);
  }

  if (typeof renderCustomerHistoryLookup === 'function') {
    renderCustomerHistoryLookup();
  }

  if (Array.isArray(grp.items) && grp.items.length > 0 && typeof applyBatchHistoryRecords === 'function') {
    const mappedItems = grp.items.map((it) => ({
      ...it,
      detail: it.detail || '',
      gloss: it.gloss || '',
      color: it.color || '',
      size: it.size || '',
      unit: it.unit || '缶',
      remark: it.remark || it.note || ''
    }));
    applyBatchHistoryRecords(mappedItems);
  }

  if (closeModal && typeof closeAllHistoryModal_ === 'function') {
    closeAllHistoryModal_();
  }
}

/* =========================================================
 * 「届け先＝直送／その他」専用枠の表示制御（一本化・安全化）
 * ========================================================= */
function getDestinationMode_(val) {
  const raw = val !== undefined
    ? val
    : (typeof destinationSelect !== 'undefined' && destinationSelect ? destinationSelect.value : '');
  const s = String(raw || '').trim();
  if (!s) return 'none';
  if (s === '直送' || (s.includes('直送') && !s.includes('貴社') && !s.includes('現場'))) {
    return 'direct';
  }
  if (s === 'その他' || s.includes('その他')) {
    return 'other';
  }
  return 'none';
}

if (typeof destinationSelect !== 'undefined' && destinationSelect) {
  destinationSelect.addEventListener('change', () => {
    syncDirectDeliveryVisibility({ clearWhenHidden: true });
  });
}

function buildSheetHistoryCardEl_(grp, keywords) {
  const card = document.createElement('div');
  card.className = 'history-card';

  const topEl = document.createElement('div');
  topEl.className = 'history-card-top';
  const tsSpan = document.createElement('span');
  tsSpan.textContent = [grp.timestamp || '日時不明', grp.issuer ? `発行: ${grp.issuer}` : ''].filter(Boolean).join(' ／ ');
  const countSpan = document.createElement('span');
  countSpan.textContent = `${(grp.items || []).length}明細${grp.destination ? `・${grp.destination}` : ''}`;
  topEl.appendChild(tsSpan);
  topEl.appendChild(countSpan);

  const mainEl = document.createElement('div');
  mainEl.className = 'history-card-main';
  const mainText = [grp.userName || 'ユーザー未記載', grp.siteName || '現場未記載'].join(' ／ ');
  setHistoryTextOrHighlight_(mainEl, mainText, keywords);

  const subParts = [];
  if (grp.siteAddress) subParts.push(`現場住所: ${grp.siteAddress}`);
  if (grp.directName) subParts.push(`直送先: ${grp.directName}`);
  if (grp.directAddress) subParts.push(`直送住所: ${grp.directAddress}`);
  if (grp.directPhone) subParts.push(`直送TEL: ${grp.directPhone}`);
  if (grp.otherName) subParts.push(`その他: ${grp.otherName}`);
  if (grp.otherAddress) subParts.push(`その他住所: ${grp.otherAddress}`);
  if (grp.otherPhone) subParts.push(`その他TEL: ${grp.otherPhone}`);
  if (grp.orderSource) subParts.push(`発注先: ${grp.orderSource}`);

  const subEl = document.createElement('div');
  subEl.className = 'history-card-sub';
  if (subParts.length > 0) {
    setHistoryTextOrHighlight_(subEl, subParts.join(' ／ '), keywords);
  } else {
    subEl.textContent = '住所・直送先控えなし';
  }

  const itemsWrap = document.createElement('div');
  itemsWrap.className = 'history-card-items';

  (grp.items || []).forEach((it) => {
    const row = document.createElement('div');
    row.className = 'history-item-row';

    const textDiv = document.createElement('div');
    textDiv.className = 'history-item-text';
    const qtyUnitStr = [it.qty, it.unit].filter(Boolean).join('');
    const specStr = [
      it.maker,
      it.detail && `詳細:${it.detail}`,
      it.gloss && `艶:${it.gloss}`,
      it.color && `色:${it.color}`,
      it.size && `容量:${it.size}`,
      qtyUnitStr && `数量:${qtyUnitStr}`,
      it.note && `摘要:${it.note}`
    ]
      .filter(Boolean)
      .join(' / ');
    setHistoryTextOrHighlight_(textDiv, `${it.name || '品名なし'}${specStr ? `（${specStr}）` : ''}`, keywords);

    const oneBtn = document.createElement('button');
    oneBtn.type = 'button';
    oneBtn.className = 'btn-ghost';
    oneBtn.textContent = 'この1件を反映';
    oneBtn.addEventListener('click', () => {
      if (grp.userName && userNameInput && !userNameInput.value.trim()) {
        userNameInput.value = grp.userName;
        flashAutoField(userNameInput);
      }
      if (grp.siteName && siteNameInput && !siteNameInput.value.trim()) {
        siteNameInput.value = grp.siteName;
        flashAutoField(siteNameInput);
      }
      if (typeof renderCustomerHistoryLookup === 'function') {
        renderCustomerHistoryLookup();
      }
      const targetCard = typeof getTargetItemCardForAutofill === 'function' ? getTargetItemCardForAutofill() : null;
      if (targetCard && typeof applyHistoryRecordToCard === 'function') {
        applyHistoryRecordToCard(targetCard, it, { autoAdvance: true });
      }
      closeAllHistoryModal_();
    });

    row.appendChild(textDiv);
    row.appendChild(oneBtn);
    itemsWrap.appendChild(row);
  });

  const actionsEl = document.createElement('div');
  actionsEl.className = 'history-card-actions';

  const applyAllBtn = document.createElement('button');
  applyAllBtn.type = 'button';
  applyAllBtn.className = 'btn-primary';
  applyAllBtn.textContent = 'この注文をまとめて反映';
  applyAllBtn.addEventListener('click', () => {
    applyOrderGroupToForm_(grp, { closeModal: true });
  });

  actionsEl.appendChild(applyAllBtn);

  card.appendChild(topEl);
  card.appendChild(mainEl);
  card.appendChild(subEl);
  card.appendChild(itemsWrap);
  card.appendChild(actionsEl);
  return card;
}

function renderSheetHistoryResults_(groups, keywords, { totalScanned = 0 } = {}) {
  if (!allHistoryListEl) return;
  const shown = groups.slice(0, ALL_HISTORY_DISPLAY_LIMIT_);

  if (allHistoryCountEl) {
    allHistoryCountEl.textContent = `${shown.length}件表示（該当${groups.length} / 読込${totalScanned}件）`;
  }
  if (allHistoryModalTitleEl) {
    allHistoryModalTitleEl.textContent = `受注履歴一覧（${groups.length}件）`;
  }

  allHistoryListEl.innerHTML = '';

  if (shown.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'history-modal-empty';
    emptyEl.textContent = keywords.length > 0
      ? '「受注履歴一覧」シート内に一致する履歴が見つかりませんでした。'
      : '「受注履歴一覧」シートに履歴データがありません。';
    allHistoryListEl.appendChild(emptyEl);
    return;
  }

  const fragment = document.createDocumentFragment();
  shown.forEach((grp) => {
    fragment.appendChild(buildSheetHistoryCardEl_(grp, keywords));
  });
  allHistoryListEl.appendChild(fragment);
}

async function refreshAllHistoryFromSheet_({ force = false } = {}) {
  if (!allHistoryListEl) return;
  const seq = ++allHistoryFetchSeq_;
  const rawQuery = allHistorySearchInputEl ? allHistorySearchInputEl.value : '';
  const keywords = splitSearchKeywords(rawQuery);

  if (allHistoryListEl.children.length === 0 || force) {
    allHistoryListEl.innerHTML = '<div class="history-modal-empty">「受注履歴一覧」シートから取得中...</div>';
  }

  try {
    const rows = await fetchOrderHistoryFromSheet_({ query: '', force });
    if (seq !== allHistoryFetchSeq_) return;

    const filtered = keywords.length === 0
      ? rows
      : rows.filter((grp) => keywords.every((kw) => (grp._searchHaystack || '').includes(kw)));

    renderSheetHistoryResults_(filtered, keywords, { totalScanned: rows.length });
  } catch (err) {
    if (seq !== allHistoryFetchSeq_) return;
    const errMsg = escapeHtml(String(err && err.message ? err.message : err));
    allHistoryListEl.innerHTML = `<div class="history-modal-empty">履歴の取得に失敗しました: ${errMsg}</div>`;
  }
}

function openAllHistoryModal_(initialQuery = '') {
  if (!allHistoryModalEl) return;

  allHistoryModalEl.classList.add('is-open');
  allHistoryModalEl.setAttribute('aria-hidden', 'false');

  if (allHistorySearchInputEl) {
    allHistorySearchInputEl.value = initialQuery || '';
    try {
      allHistorySearchInputEl.focus({ preventScroll: true });
    } catch (e) {
      allHistorySearchInputEl.focus();
    }
  }

  refreshAllHistoryFromSheet_({ force: false });
}

function closeAllHistoryModal_() {
  if (!allHistoryModalEl) return;
  if (allHistorySearchTimer_) {
    clearTimeout(allHistorySearchTimer_);
    allHistorySearchTimer_ = null;
  }
  allHistoryModalEl.classList.remove('is-open');
  allHistoryModalEl.setAttribute('aria-hidden', 'true');
  if (allHistorySearchInputEl && document.activeElement === allHistorySearchInputEl) {
    blurWithoutScroll(allHistorySearchInputEl);
  }
}

function initAllHistoryModalFeature_() {
  if (!allHistoryModalEl) return;

  document.querySelectorAll('[data-open-history-modal], #openAllHistoryModalBtn, #openHistoryModalBtn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openAllHistoryModal_('');
    });
  });

  if (allHistoryCloseBtnEl) {
    allHistoryCloseBtnEl.addEventListener('click', () => closeAllHistoryModal_());
  }

  if (reloadAllHistoryBtnEl) {
    reloadAllHistoryBtnEl.addEventListener('click', async () => {
      await refreshAllHistoryFromSheet_({ force: true });
    });
  }

  allHistoryModalEl.addEventListener('click', (e) => {
    if (e.target === allHistoryModalEl) {
      closeAllHistoryModal_();
    }
  });

  if (allHistorySearchInputEl) {
    allHistorySearchInputEl.addEventListener('input', () => {
      if (allHistorySearchTimer_) {
        clearTimeout(allHistorySearchTimer_);
      }
      allHistorySearchTimer_ = setTimeout(() => {
        allHistorySearchTimer_ = null;
        refreshAllHistoryFromSheet_({ force: false });
      }, 150);
    });
  }

  if (allHistoryClearBtnEl) {
    allHistoryClearBtnEl.addEventListener('click', () => {
      if (allHistorySearchInputEl) {
        allHistorySearchInputEl.value = '';
        refreshAllHistoryFromSheet_({ force: false });
        try {
          allHistorySearchInputEl.focus({ preventScroll: true });
        } catch (e) {
          allHistorySearchInputEl.focus();
        }
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && allHistoryModalEl.classList.contains('is-open')) {
      closeAllHistoryModal_();
    }
  });
}

initAllHistoryModalFeature_();
