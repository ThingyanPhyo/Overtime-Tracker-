// ==========================================
// setting-application.js — Language + Holiday + Data entry
// ==========================================
(function() {

function applyDarkHeadNav()  { window._settingHelpers?.applyDarkHeadNav(); }
function removeDarkHeadNav() { window._settingHelpers?.removeDarkHeadNav(); }
function replaceBackBtnSvg() { window._settingHelpers?.replaceBackBtnSvg(); }

function openLanguageSubLayout() {
    if (typeof window.openSubLayout !== 'function') return;
    const isEn = window.currentLang === 'en';
    const isTh = window.currentLang === 'th';

    window.openSubLayout(window.t('lang_menu_item'), () => `
        <div class="list-wrapper setting-list-wrapper">
            <div class="lang-row">
                <span class="menu-row-label">${window.t('lang_select_lbl')}</span>
                <div class="lang-btn-group">
                    <span id="click-btn-th" class="lang-btn ${isTh ? 'lang-btn-active' : ''}">ไทย</span>
                    <span class="lang-btn-divider">|</span>
                    <span id="click-btn-en" class="lang-btn ${isEn ? 'lang-btn-active' : ''}">Eng</span>
                </div>
            </div>
            <div class="menu-row setting-menu-row" id="open-holiday-from-lang">
                <div class="menu-row-left">
                    <div class="menu-row-text-wrap">
                        <span class="menu-row-label">${window.t('menu_holiday')}</span>
                        <span class="menu-row-sub">${window.t('menu_holiday_sub')}</span>
                    </div>
                </div>
                <span class="arrow-right">›</span>
            </div>
            <div class="menu-row setting-menu-row" id="open-data-from-lang">
                <div class="menu-row-left">
                    <div class="menu-row-text-wrap">
                        <span class="menu-row-label">${window.t('data_section_title') || 'Data Management'}</span>
                        <span class="menu-row-sub">${window.t('data_menu_sub') || 'Backup · Restore · Reset'}</span>
                    </div>
                </div>
                <span class="arrow-right">›</span>
            </div>
        </div>`);

    replaceBackBtnSvg();

    const changeLang = (lang) => {
        localStorage.setItem('ot_tracker_lang', lang);
        window.currentLang = lang;
        if (typeof window.renderI18nLabels === 'function') window.renderI18nLabels();
        const titleEl = document.getElementById('sub-layout-title') || document.querySelector('.sub-layout .head-title');
        if (titleEl) titleEl.textContent = window.t('lang_menu_item');
        if (window._settingHelpers?.renderMainSetting) window._settingHelpers.renderMainSetting();
        openLanguageSubLayout();
    };

    document.getElementById('click-btn-th')?.addEventListener('click', () => changeLang('th'));
    document.getElementById('click-btn-en')?.addEventListener('click', () => changeLang('en'));
    document.getElementById('open-holiday-from-lang')?.addEventListener('click', () => window.openHolidaySubLayout?.());
    document.getElementById('open-data-from-lang')?.addEventListener('click',    () => window.openSettingData?.());
}

window.openHolidaySubLayout = function() {
    if (typeof window.openSubLayout !== 'function') return;
    const HOLIDAYS = [
        { date:'2026-01-01', en:"New Year's Day",            th:'วันขึ้นปีใหม่' },
        { date:'2026-02-05', en:'Makha Bucha Day',            th:'วันมาฆบูชา' },
        { date:'2026-04-06', en:'Chakri Memorial Day',        th:'วันจักรี' },
        { date:'2026-04-13', en:'Songkran Festival',          th:'วันสงกรานต์' },
        { date:'2026-04-14', en:'Songkran Festival',          th:'วันสงกรานต์' },
        { date:'2026-04-15', en:'Songkran Festival',          th:'วันสงกรานต์' },
        { date:'2026-05-01', en:'National Labour Day',        th:'วันแรงงานแห่งชาติ' },
        { date:'2026-05-04', en:'Coronation Day',             th:'วันฉัตรมงคล' },
        { date:'2026-06-03', en:"H.M. Queen Suthida's Birthday", th:'วันเฉลิมพระชนมพรรษาสมเด็จพระราชินี' },
        { date:'2026-07-28', en:"H.M. the King's Birthday",  th:'วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว' },
        { date:'2026-08-12', en:"H.M. Queen Mother's Birthday / Mother's Day", th:'วันแม่แห่งชาติ' },
        { date:'2026-10-13', en:'H.M. King Bhumibol Memorial Day', th:'วันนวมินทรมหาราช' },
        { date:'2026-10-23', en:'Chulalongkorn Day',          th:'วันปิยมหาราช' },
        { date:'2026-12-05', en:"H.M. King Bhumibol's Birthday / Father's Day", th:'วันพ่อแห่งชาติ' },
        { date:'2026-12-10', en:'Constitution Day',           th:'วันรัฐธรรมนูญ' },
        { date:'2026-12-31', en:"New Year's Eve",             th:'วันสิ้นปี' },
    ];
    const isEn = window.currentLang === 'en';
    const dayEN = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const dayTH = ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
    const monEN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monTH = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

    window.openSubLayout(window.t('holiday_title'), function() {
        const rows = HOLIDAYS.map(h => {
            const d = new Date(h.date);
            const ds = isEn ? dayEN[d.getDay()]+' '+d.getDate()+' '+monEN[d.getMonth()]
                             : dayTH[d.getDay()]+' '+d.getDate()+' '+monTH[d.getMonth()];
            const col = d.getDay()===0 ? '#e53e3e' : d.getDay()===6 ? '#3182ce' : '#4a5568';
            return `<div class="holiday-row">
                <div class="holiday-date-badge" style="color:${col};">${ds}</div>
                <div class="holiday-name">${isEn ? h.en : h.th}</div>
            </div>`;
        }).join('');
        return `<div class="sub-body holiday-sub-wrap">
            <div class="holiday-year-bar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a4e8f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>${window.t('holiday_year')} 2026</span>
                <span class="holiday-total-badge">${HOLIDAYS.length} ${window.t('holiday_days')}</span>
            </div>
            <div class="holiday-list">${rows}</div>
        </div>`;
    });

    replaceBackBtnSvg();
    applyDarkHeadNav();
    const backBtn = document.getElementById('sub-back-btn')
        || document.querySelector('.sub-layout .back-btn')
        || document.querySelector('.head-nav .back-btn');
    backBtn?.addEventListener('click', () => { removeDarkHeadNav(); openLanguageSubLayout(); }, { once: true });
};

window.openSettingApplication = openLanguageSubLayout;

})();
