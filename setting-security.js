// ==========================================
// setting-security.js — Security + Change PIN
// ==========================================
(function() {

function applyDarkHeadNav()   { window._settingHelpers?.applyDarkHeadNav(); }
function removeDarkHeadNav()  { window._settingHelpers?.removeDarkHeadNav(); }
function replaceBackBtnSvg()  { window._settingHelpers?.replaceBackBtnSvg(); }

function openSecuritySubLayout() {
    if (typeof window.openSubLayout !== 'function') return;
    window.openSubLayout(window.t('menu_security_info'), () => `
        <div id="security-view-marker" style="display:none;"></div>
        <div class="list-wrapper setting-list-wrapper">
            <div class="menu-row setting-menu-row" id="open-change-pin-menu">
                <div class="menu-row-left">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a5568" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="menu-row-icon">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        <circle cx="12" cy="16" r="1" fill="#4a5568"></circle>
                    </svg>
                    <span class="menu-row-label">${window.t('menu_change_pin')}</span>
                </div>
                <span class="arrow-right">›</span>
            </div>
        </div>`);

    replaceBackBtnSvg();
    applyDarkHeadNav();
    const backBtn = document.getElementById('sub-back-btn')
        || document.querySelector('.sub-layout .back-btn')
        || document.querySelector('.head-nav .back-btn');
    backBtn?.addEventListener('click', removeDarkHeadNav, { once: true });
    document.getElementById('open-change-pin-menu')?.addEventListener('click', openChangePinFlow);
}

function openChangePinFlow() {
    var existingPin = localStorage.getItem('app_pin');
    var isCreate    = !existingPin;
    var step        = isCreate ? 'enter_new' : 'verify_old';
    var newPinTemp  = '';

    function getStepLabel() {
        if (step === 'verify_old')  return window.t('change_pin_enter_old');
        if (step === 'enter_new')   return isCreate ? window.t('create_pin_enter') : window.t('change_pin_enter_new');
        return isCreate ? window.t('create_pin_confirm') : window.t('change_pin_confirm_new');
    }
    function getHeadTitle() { return isCreate ? window.t('create_pin_title') : window.t('menu_change_pin'); }

    function renderPinScreen(errorMsg) {
        errorMsg = errorMsg || '';
        var cv = document.getElementById('content-view'); if (!cv) return;
        cv.innerHTML = `
            <div class="sub-layout cp-sub-layout">
            <div class="sub-head">
                <div class="head-nav dark-mode cp-head-nav">
                    <button id="sub-back-btn" class="back-btn cp-back-btn">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                    <div class="head-title cp-head-title">${getHeadTitle()}</div>
                </div>
            </div>
            <div id="change-pin-wrapper" class="sub-body cp-wrapper">
                <div class="cp-upper">
                    <p id="cp-step-label" class="cp-step-label">${getStepLabel()}</p>
                    <div id="cp-dots" class="cp-dots">
                        ${[0,1,2,3,4,5].map(i => '<div class="cp-dot" data-index="'+i+'"></div>').join('')}
                    </div>
                    <p id="cp-error" class="cp-error">${errorMsg}</p>
                </div>
                <div id="cp-keypad" class="cp-keypad">
                    ${['1','2','3','4','5','6','7','8','9','','0','DEL'].map(function(key, idx) {
                        var isEmpty = key === '', isDel = key === 'DEL';
                        var col = idx % 3;
                        var bR = col < 2 ? 'border-right:1px solid #e2e8f0;' : '';
                        var bB = idx < 9 ? 'border-bottom:1px solid #e2e8f0;' : '';
                        return '<button class="cp-key" data-key="'+key+'" style="'+bR+bB+'pointer-events:'+(isEmpty?'none':'auto')+';cursor:'+(isEmpty?'default':'pointer')+';">'
                            + (isDel ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="#5b21b6" stroke="none" style="display:block;"><path d="M22 3H7c-.55 0-1.05.28-1.35.72L1 12l4.65 8.28c.3.44.8.72 1.35.72H22c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.7 12.3a1 1 0 0 1-1.42 1.4L13 13.42l-2.88 2.88a1 1 0 1 1-1.42-1.42L11.58 12 8.7 9.12a1 1 0 1 1 1.42-1.42L13 10.58l2.88-2.88a1 1 0 0 1 1.42 1.42L14.42 12l2.88 2.88z"/></svg>' : key)
                            + '</button>';
                    }).join('')}
                </div>
            </div>
            </div>`;

        document.getElementById('sub-back-btn')?.addEventListener('click', () => openSecuritySubLayout(), { once: true });
        var currentPin = '';
        function updateDots() {
            document.querySelectorAll('.cp-dot').forEach((d, i) => { d.style.background = i < currentPin.length ? '#5b21b6' : 'transparent'; });
        }
        function processPin(pin) {
            if (step === 'verify_old') {
                pin === localStorage.getItem('app_pin') ? (step = 'enter_new', renderPinScreen()) : renderPinScreen(window.t('change_pin_wrong_old'));
            } else if (step === 'enter_new') {
                newPinTemp = pin; step = 'confirm_new'; renderPinScreen();
            } else {
                if (pin === newPinTemp) { localStorage.setItem('app_pin', pin); showSuccess(); }
                else { newPinTemp = ''; step = 'enter_new'; renderPinScreen(isCreate ? window.t('create_pin_mismatch') : window.t('change_pin_mismatch')); }
            }
        }
        document.getElementById('cp-keypad')?.addEventListener('click', function(e) {
            var btn = e.target.closest('.cp-key'); if (!btn) return;
            var key = btn.dataset.key; if (!key) return;
            btn.style.background = '#ede9fe';
            setTimeout(() => { btn.style.background = '#fff'; }, 150);
            if (key === 'DEL') { currentPin = currentPin.slice(0,-1); updateDots(); return; }
            if (currentPin.length >= 6) return;
            currentPin += key; updateDots();
            if (currentPin.length === 6) {
                var p = currentPin; currentPin = ''; updateDots();
                setTimeout(() => processPin(p), 150);
            }
        });
    }

    function showSuccess() {
        var w = document.getElementById('change-pin-wrapper'); if (!w) return;
        w.innerHTML = `
            <div class="cp-success-wrap">
                <div class="cp-success-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#38a169" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <p class="cp-success-msg">${isCreate ? window.t('create_pin_success') : window.t('change_pin_success')}</p>
                <button id="cp-ok-btn" class="cp-ok-btn">${window.t('change_pin_ok')}</button>
            </div>`;
        document.getElementById('cp-ok-btn')?.addEventListener('click', () => openSecuritySubLayout());
    }

    renderPinScreen();
}

window.openSettingSecurity = openSecuritySubLayout;

})();
