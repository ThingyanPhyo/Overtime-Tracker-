// ==========================================
// setting-export.js — Export Data
// ==========================================
(function() {

function applyDarkHeadNav()  { window._settingHelpers?.applyDarkHeadNav(); }
function removeDarkHeadNav() { window._settingHelpers?.removeDarkHeadNav(); }
function replaceBackBtnSvg() { window._settingHelpers?.replaceBackBtnSvg(); }

function openExportSubLayout() {
    if (typeof window.openSubLayout !== 'function') return;

    window.openSubLayout(window.t('export_title'), function() {
        return `
            <div class="sub-body export-sub-wrap">
                <div class="export-card" id="export-pdf-btn">
                    <div class="export-card-icon export-icon-pdf">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                    </div>
                    <div class="export-card-text">
                        <span class="export-card-title">${window.t('export_pdf_title')}</span>
                        <span class="export-card-sub">${window.t('export_pdf_sub')}</span>
                    </div>
                    <span class="export-coming-soon">${window.t('export_coming_soon')}</span>
                </div>

                <div class="export-card" id="export-excel-btn">
                    <div class="export-card-icon export-icon-excel">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                            <line x1="3" y1="9" x2="21" y2="9"></line>
                            <line x1="3" y1="15" x2="21" y2="15"></line>
                            <line x1="9" y1="9" x2="9" y2="21"></line>
                            <line x1="15" y1="9" x2="15" y2="21"></line>
                        </svg>
                    </div>
                    <div class="export-card-text">
                        <span class="export-card-title">${window.t('export_excel_title')}</span>
                        <span class="export-card-sub">${window.t('export_excel_sub')}</span>
                    </div>
                    <span class="export-coming-soon">${window.t('export_coming_soon')}</span>
                </div>

                <p class="export-note">${window.t('export_note')}</p>
            </div>`;
    });

    replaceBackBtnSvg();
    applyDarkHeadNav();
    const backBtn = document.getElementById('sub-back-btn')
        || document.querySelector('.sub-layout .back-btn')
        || document.querySelector('.head-nav .back-btn');
    backBtn?.addEventListener('click', removeDarkHeadNav, { once: true });
}

window.openSettingExport = openExportSubLayout;

})();
