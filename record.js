// ==========================================
// record.js — Log Overtime View
// ==========================================

window.views.record = function (container) {


    // ── Custom Dialog (app.js exit dialog style နဲ့တူ) ───────────────
    // type: 'confirm' → No/Yes buttons, onConfirm callback
    // type: 'alert'   → OK button only
    function showRecordDialog(opts) {
        var title     = opts.title   || '';
        var msg       = opts.msg     || '';
        var type      = opts.type    || 'confirm'; // 'confirm' | 'alert'
        var onConfirm = opts.onConfirm || function() {};
        var onCancel  = opts.onCancel  || function() {};
        var yesText   = opts.yesText || window.t('exit_dialog_yes') || 'Yes';
        var noText    = opts.noText  || window.t('exit_dialog_no')  || 'No';
        var okText    = opts.okText  || 'OK';

        var old = document.getElementById('rec-custom-dialog-overlay');
        if (old) old.remove();

        var overlay = document.createElement('div');
        overlay.id = 'rec-custom-dialog-overlay';
        overlay.style.cssText = [
            'position:fixed;top:0;left:0;width:100%;height:100%;',
            'background:rgba(0,0,0,0.4);z-index:9999;',
            'display:flex;align-items:center;justify-content:center;',
            'backdrop-filter:blur(2px);'
        ].join('');

        var btnHtml = type === 'alert'
            ? '<button id="rcd-ok" style="flex:1;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:10px;padding:10px 0;border:none;background:transparent;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;">'
              + '<div style="width:28px;height:28px;border-radius:50%;background:#00a651;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,166,81,0.25);flex-shrink:0;">'
              + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
              + '</div><span style="color:#1a202c;font-size:15px;font-weight:600;">' + okText + '</span></button>'
            : '<button id="rcd-cancel" style="flex:1;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:10px;padding:10px 0;border:none;background:transparent;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;">'
              + '<div style="width:28px;height:28px;border-radius:50%;background:#ff9800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(255,152,0,0.25);flex-shrink:0;">'
              + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
              + '</div><span style="color:#4a5568;font-size:15px;font-weight:600;">' + noText + '</span></button>'
              + '<button id="rcd-confirm" style="flex:1;display:flex;flex-direction:row;align-items:center;justify-content:flex-end;gap:10px;padding:10px 0;border:none;background:transparent;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;">'
              + '<div style="width:28px;height:28px;border-radius:50%;background:#00a651;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,166,81,0.25);flex-shrink:0;">'
              + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
              + '</div><span style="color:#1a202c;font-size:15px;font-weight:600;">' + yesText + '</span></button>';

        overlay.innerHTML =
            '<div style="background:#ffffff;width:85%;max-width:320px;min-height:220px;border-radius:0px;padding:32px 24px 16px 24px;box-shadow:0 12px 35px rgba(0,0,0,0.15);text-align:center;display:flex;flex-direction:column;justify-content:center;animation:rcdPopIn 0.2s ease-out;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;">'
            + '<div style="color:#1a202c;font-size:20px;font-weight:700;margin-bottom:14px;text-align:center;width:100%;">' + title + '</div>'
            + '<div style="color:#4a5568;font-size:15px;font-weight:400;margin-bottom:28px;line-height:1.6;text-align:center;width:100%;">' + msg + '</div>'
            + '<div style="width:100%;height:1px;background:#e2e8f0;margin-bottom:12px;"></div>'
            + '<div style="display:flex;gap:12px;width:100%;margin-top:auto;">' + btnHtml + '</div>'
            + '</div>'
            + '<style>@keyframes rcdPopIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}'
            + '#rcd-cancel:active span,#rcd-confirm:active span,#rcd-ok:active span{opacity:0.5}'
            + '#rcd-cancel:active div{background:#e68a00!important}'
            + '#rcd-confirm:active div,#rcd-ok:active div{background:#008f45!important}</style>';

        document.body.appendChild(overlay);

        var cancelBtn  = document.getElementById('rcd-cancel');
        var confirmBtn = document.getElementById('rcd-confirm');
        var okBtn      = document.getElementById('rcd-ok');

        if (cancelBtn) cancelBtn.addEventListener('click', function() { overlay.remove(); onCancel(); });
        if (confirmBtn) confirmBtn.addEventListener('click', function() { overlay.remove(); onConfirm(); });
        if (okBtn) okBtn.addEventListener('click', function() { overlay.remove(); onConfirm(); });
    }

    // ---- Helpers ----
    function getMonthName(m) {
        var names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        return names[parseInt(m) - 1] || m;
    }

    function getDaysInMonth(year, month) {
        return new Date(year, parseInt(month), 0).getDate();
    }

    function calcWage(workHr, perHr, note) {
        var wh = parseFloat(workHr) || 0;
        var ph = parseFloat(perHr)  || 0;
        var noteKey = (note || '').trim();
        if (noteKey === 'sunday_ot')           return (wh * ph * 2).toFixed(2);
        if (noteKey === 'government_holiday')  return (wh * ph * 1).toFixed(2);
        if (noteKey === 'sunday')              return '0.00'; // Sunday — ငွေမတွက်
        return (wh * ph).toFixed(2);
    }

    function calcOtTotal(otIn, otOut, otPay) {
        // OT hours = out - in (decimal), then × otPay
        if (!otIn || !otOut || !otPay) return '0.00';
        var inParts  = otIn.split(':').map(Number);
        var outParts = otOut.split(':').map(Number);
        var inMins   = inParts[0] * 60 + inParts[1];
        var outMins  = outParts[0] * 60 + outParts[1];
        if (outMins <= inMins) outMins += 24 * 60; // overnight
        var hrs = (outMins - inMins) / 60;
        return (hrs * (parseFloat(otPay) || 0)).toFixed(2);
    }

    function getStatusLabel(note) {
        // note label → badge တိုတို ပြ
        var styleMap = {
            normal_ot:          'background:#dbeafe;color:#1d4ed8;',
            weekend_ot:         'background:#ede9fe;color:#6d28d9;',
            sunday_ot:          'background:#fef9c3;color:#92400e;',
            sunday:             'background:#fee2e2;color:#b91c1c;',
            government_holiday: 'background:#dcfce7;color:#15803d;',
            holiday_ot:         'background:#d1fae5;color:#065f46;',
            night_shift:        'background:#1e293b;color:#e2e8f0;',
            other:              'background:#f1f5f9;color:#475569;'
        };
        var labelMap = {
            normal_ot:          window.t('note_normal_ot')  || 'Normal OT',
            weekend_ot:         window.t('note_weekend_ot') || 'Weekend OT',
            sunday_ot:          window.t('note_sunday_ot')  || 'Sunday OT',
            sunday:             window.t('note_sunday')     || 'Sunday',
            government_holiday: window.t('note_gov_holiday')|| 'Gov Holiday',
            holiday_ot:         window.t('note_holiday_ot') || 'Holiday OT',
            night_shift:        window.t('note_night_shift')|| 'Night Shift',
            other:              window.t('note_other')      || 'Other'
        };
        if (!note) return '<span style="color:#94a3b8;">—</span>';
        var lbl   = labelMap[note] || note;
        var style = styleMap[note] || 'background:#f1f5f9;color:#475569;';
        return '<span style="' + style + 'font-size:10px;font-weight:600;padding:2px 6px;border-radius:4px;white-space:nowrap;">' + lbl + '</span>';
    }

    // Work In time → Day / Night shift label
    function getShiftLabel(workIn) {
        if (!workIn) return '-';
        var parts = workIn.split(':').map(Number);
        var hr = parts[0];
        // 18:00 – 05:59 → Night, ကျန်တာ → Day
        var isNight = hr >= 18 || hr < 6;
        return isNight
            ? '<span style="background:#1e293b;color:#e2e8f0;font-size:10px;font-weight:600;padding:2px 6px;border-radius:4px;">🌙 ' + (window.t('shift_night') || 'Night') + '</span>'
            : '<span style="background:#fef9c3;color:#92400e;font-size:10px;font-weight:600;padding:2px 6px;border-radius:4px;">☀️ ' + (window.t('shift_day') || 'Day') + '</span>';
    }

    // ---- Persistent form state (localStorage — ไม่ล้างเมื่อ save) ----
    var FORM_KEY = 'rec_form_state';
    var RULE_KEY = 'record_rule';
    function loadFormState() {
        try { return JSON.parse(localStorage.getItem(FORM_KEY)) || {}; } catch(e) { return {}; }
    }
    function loadRecordRule() {
        try { return JSON.parse(localStorage.getItem(RULE_KEY)) || {}; } catch(e) { return {}; }
    }
    function saveFormState(state) {
        localStorage.setItem(FORM_KEY, JSON.stringify(state));
    }

    // ---- Date state ----
    var now      = new Date();
    var selYear  = String(now.getFullYear());
    var selMonth = String(now.getMonth() + 1).padStart(2, '0');
    var selDate  = String(now.getDate()).padStart(2, '0');

    // ---- Edit modal ----
    function openEditModal(rec) {
        var existing = document.getElementById('rec-edit-overlay');
        if (existing) existing.remove();

        var overlay = document.createElement('div');
        overlay.id = 'rec-edit-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.45);z-index:8000;display:flex;align-items:flex-end;justify-content:center;';

        overlay.innerHTML = `
            <div style="
                background:#fff; width:100%; max-width:480px;
                border-radius:20px 20px 0 0; padding:24px 20px 36px;
                font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;
            ">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                    <span style="font-size:16px;font-weight:700;color:#1a202c;">Edit Record</span>
                    <button id="rec-edit-close" style="background:none;border:none;font-size:22px;color:#64748b;cursor:pointer;line-height:1;">×</button>
                </div>

                <div class="rec-row-3" style="margin-bottom:14px;">
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_work_hr') || 'Work hr'}</label>
                        <input id="edit-workhour" type="number" min="0" step="0.5" class="rec-input" value="${rec.workHour || ''}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_per_hr') || 'Per hr'}</label>
                        <input id="edit-perhour" type="number" min="0" step="1" class="rec-input" value="${rec.perHour || ''}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_ot_pay_hr') || 'OT Pay/hr'}</label>
                        <input id="edit-otpay" type="number" min="0" step="0.01" class="rec-input" value="${rec.otPay || ''}">
                    </div>
                </div>

                <div class="rec-row-2" style="margin-bottom:14px;">
                    <div class="rec-field-wrap">
                        <label class="rec-label">OT In</label>
                        <input id="edit-otin" type="time" class="rec-input" value="${rec.otIn || ''}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">OT Out</label>
                        <input id="edit-otout" type="time" class="rec-input" value="${rec.otOut || ''}">
                    </div>
                </div>

                <div class="rec-field-wrap" style="margin-bottom:20px;">
                    <label class="rec-label">${window.t('rec_note') || 'Note'}</label>
                    <select id="edit-note" class="rec-input rec-select">
                        <option value="">— Select —</option>
                        ${[
                            {v:'normal_ot',        l: window.t('note_normal_ot')       || 'Normal OT'},
                            {v:'weekend_ot',       l: window.t('note_weekend_ot')      || 'Weekend OT'},
                            {v:'sunday_ot',        l: window.t('note_sunday_ot')       || 'Sunday OT'},
                            {v:'sunday',           l: window.t('note_sunday')          || 'Sunday'},
                            {v:'government_holiday',l:window.t('note_gov_holiday')     || 'Government Holiday'},
                            {v:'holiday_ot',       l: window.t('note_holiday_ot')      || 'Holiday OT'},
                            {v:'night_shift',      l: window.t('note_night_shift')     || 'Night Shift'},
                            {v:'other',            l: window.t('note_other')           || 'Other'}
                        ].map(function(opt) {
                            return '<option value="' + opt.v + '"' + (rec.note === opt.v ? ' selected' : '') + '>' + opt.l + '</option>';
                        }).join('')}
                    </select>
                </div>

                <div style="display:flex;gap:10px;">
                    <button id="rec-edit-delete" style="flex:1;padding:13px;background:#fee2e2;color:#dc2626;border:none;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;">Delete</button>
                    <button id="rec-edit-save" style="flex:2;padding:13px;background:#1a4e8f;color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) overlay.remove();
        });
        document.getElementById('rec-edit-close').addEventListener('click', function() {
            overlay.remove();
        });

        document.getElementById('rec-edit-save').addEventListener('click', function() {
            var wh    = document.getElementById('edit-workhour').value.trim();
            var ph    = document.getElementById('edit-perhour').value.trim();
            var op    = document.getElementById('edit-otpay').value.trim();
            var otin  = document.getElementById('edit-otin').value;
            var otout = document.getElementById('edit-otout').value;
            var note  = document.getElementById('edit-note').value;
            var isNoOt = note === 'government_holiday' || note === 'sunday_ot';

            var recs = window.getRecords().map(function(r) {
                if (r.id !== rec.id) return r;
                return Object.assign({}, r, {
                    workHour: wh, perHour: ph, otPay: op,
                    otIn:  isNoOt ? '' : otin,
                    otOut: isNoOt ? '' : otout,
                    note: note
                });
            });
            window.saveRecords(recs);
            overlay.remove();
            render();
            if (typeof window.patchNotifBadge === 'function') window.patchNotifBadge();
        });

        document.getElementById('rec-edit-delete').addEventListener('click', function() {
            showRecordDialog({
                type: 'confirm',
                title: window.t('rec_delete_title') || 'Delete Record',
                msg:   window.t('rec_delete_msg')   || 'Delete this record?',
                yesText: window.t('exit_dialog_yes') || 'Yes',
                noText:  window.t('exit_dialog_no')  || 'No',
                onConfirm: function() {
                    window.saveRecords(window.getRecords().filter(function(r) { return r.id !== rec.id; }));
                    overlay.remove();
                    render();
                    if (typeof window.patchNotifBadge === 'function') window.patchNotifBadge();
                }
            });
        });
    }

    // ---- Main Render ----
    function render() {
        var fs      = loadFormState();
        var rule    = loadRecordRule();
        // rule ထဲမှာ value ရှိရင် fs ကို override လုပ် (setting ကနေ set လုပ်တာ ဦးစားပေး)
        if (rule.workHour) fs.workHour = rule.workHour;
        if (rule.perHour)  fs.perHour  = rule.perHour;
        if (rule.otPay)    fs.otPay    = rule.otPay;
        // Shift Template — workIn/Out default (form state မရှိမှသာ rule ကိုသုံး)
        if (!fs.workIn  && rule.workIn)  fs.workIn  = rule.workIn;
        if (!fs.workOut && rule.workOut) fs.workOut = rule.workOut;
        var records = window.getRecords();
        var days    = getDaysInMonth(parseInt(selYear), selMonth);

        // Clamp selDate
        if (parseInt(selDate) > days) selDate = String(days).padStart(2,'0');

        var filtered = records.filter(function(r) {
            return r.month === selMonth && (r.year || selYear) === selYear;
        }).sort(function(a, b) { return parseInt(a.date) - parseInt(b.date); });

        container.innerHTML = `
            <div class="rec-page">

                <!-- Year, Month & Date -->
                <div class="rec-row-3">
                    <div class="rec-field-wrap">
                        <label class="rec-label">Year</label>
                        <select id="rec-year" class="rec-input rec-select">
                            ${[-1,0,1].map(function(offset) {
                                var y = String(parseInt(selYear) + offset);
                                return '<option value="' + y + '"' + (y === selYear ? ' selected' : '') + '>' + y + '</option>';
                            }).join('')}
                        </select>
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">Month</label>
                        <select id="rec-month" class="rec-input rec-select">
                            ${[1,2,3,4,5,6,7,8,9,10,11,12].map(function(m) {
                                var mm = String(m).padStart(2,'0');
                                return '<option value="' + mm + '"' + (mm === selMonth ? ' selected' : '') + '>' + getMonthName(mm) + '</option>';
                            }).join('')}
                        </select>
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">Date</label>
                        <select id="rec-date" class="rec-input rec-select">
                            ${Array.from({length: days}, function(_, i) {
                                var dd = String(i + 1).padStart(2, '0');
                                return '<option value="' + dd + '"' + (dd === selDate ? ' selected' : '') + '>' + dd + '</option>';
                            }).join('')}
                        </select>
                    </div>
                </div>

                <!-- Work hr / Per hr / OT Pay -->
                <div class="rec-row-3">
                    <div class="rec-field-wrap">
                        <label class="rec-label">Work hr</label>
                        <input id="rec-workhour" type="number" min="0" step="0.01"
                            class="rec-input rec-workhour-display" placeholder="0.00"
                            value="${fs.workIn && fs.workOut ? '' : (rule.workHour || '')}"
                            readonly
                            title="${window.t('rule_readonly_tip') || 'Auto: Work Out − Work In − Lunch'}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">Per hr</label>
                        <input id="rec-perhour" type="number" min="0" step="1"
                            class="rec-input" placeholder="0"
                            value="${fs.perHour || ''}"
                            readonly title="${window.t('rule_readonly_tip') || 'Set in Settings › Record Rule'}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">OT Pay/hr</label>
                        <input id="rec-otpay" type="number" min="0" step="0.01"
                            class="rec-input rec-otpay-input" placeholder="0"
                            value="${fs.otPay || ''}"
                            readonly title="${window.t('rule_readonly_tip') || 'Set in Settings › Record Rule'}">
                    </div>
                </div>

                <!-- Work In / Work Out -->
                <div class="rec-work-time-row" id="rec-work-time-section">
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_work_in') || 'Work In'}</label>
                        <input id="rec-workin" type="time" class="rec-input" value="${fs.workIn || ''}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_work_out') || 'Work Out'}</label>
                        <input id="rec-workout" type="time" class="rec-input" value="${fs.workOut || ''}">
                    </div>
                </div>

                <!-- OT In / OT Out -->
                <div class="rec-row-2" id="rec-ot-time-section" style="margin-bottom:14px;">
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_ot_in') || 'OT In'}</label>
                        <input id="rec-otin" type="time" class="rec-input" value="${fs.otIn || ''}">
                    </div>
                    <div class="rec-field-wrap">
                        <label class="rec-label">${window.t('rec_ot_out') || 'OT Out'}</label>
                        <input id="rec-otout" type="time" class="rec-input" value="${fs.otOut || ''}">
                    </div>
                </div>

                <!-- Note -->
                <div class="rec-field-wrap" style="margin-bottom:16px;">
                    <label class="rec-label">Note</label>
                    <select id="rec-note" class="rec-input rec-select rec-note-select">
                        <option value="">— Select —</option>
                        ${[
                            {v:'normal_ot',        l: window.t('note_normal_ot')       || 'Normal OT'},
                            {v:'weekend_ot',       l: window.t('note_weekend_ot')      || 'Weekend OT'},
                            {v:'sunday_ot',        l: window.t('note_sunday_ot')       || 'Sunday OT'},
                            {v:'sunday',           l: window.t('note_sunday')          || 'Sunday'},
                            {v:'government_holiday',l:window.t('note_gov_holiday')     || 'Government Holiday'},
                            {v:'holiday_ot',       l: window.t('note_holiday_ot')      || 'Holiday OT'},
                            {v:'night_shift',      l: window.t('note_night_shift')     || 'Night Shift'},
                            {v:'other',            l: window.t('note_other')           || 'Other'}
                        ].map(function(opt) {
                            return '<option value="' + opt.v + '"' + (fs.note === opt.v ? ' selected' : '') + '>' + opt.l + '</option>';
                        }).join('')}
                    </select>
                </div>

                <!-- Save -->
                <button id="rec-save-btn" class="rec-save-btn">${window.t('save') || 'Save'}</button>

                <!-- Detail Table -->
                <div class="rec-table-section">
                    <p class="rec-table-title">${window.t('rec_detail_table') || 'Detail Table'}</p>
                    <div class="rec-table-wrap">
                        <table class="rec-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Shift</th>
                                    <th>Wage</th>
                                    <th>OT</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filtered.length === 0
                                    ? '<tr><td colspan="6" class="rec-empty">' + (window.t('no_data') || 'No records') + '</td></tr>'
                                    : filtered.map(function(r) {
                                        var isSunday = r.note === 'sunday';
                                        var wage    = calcWage(r.workHour, r.perHour, r.note);
                                        var otTotal = (r.note === 'government_holiday' || r.note === 'sunday_ot' || isSunday) ? '0.00' : calcOtTotal(r.otIn, r.otOut, r.otPay);
                                        var total   = isSunday ? '-' : (parseFloat(wage) + parseFloat(otTotal)).toFixed(2);
                                        // Shift column: sunday → badge, ကျန်တာ → Day/Night
                                        var shiftCell = isSunday
                                            ? '<span class="rec-badge-sunday">' + (window.t('note_sunday') || 'Sunday') + '</span>'
                                            : getShiftLabel(r.workIn);
                                        return '<tr class="rec-tr rec-tr-tap" data-id="' + r.id + '">' +
                                            '<td>' + r.date + '</td>' +
                                            '<td>' + shiftCell + '</td>' +
                                            '<td>' + (isSunday ? '-' : wage) + '</td>' +
                                            '<td>' + (isSunday ? '-' : otTotal) + '</td>' +
                                            '<td>' + total + '</td>' +
                                            '<td>' + getStatusLabel(r.note) + '</td>' +
                                        '</tr>';
                                    }).join('')
                                }
                            </tbody>
                        </table>
                    </div>
                    <p class="rec-edit-hint">${window.t('rec_tap_edit') || 'Tap a row to edit'}</p>
                </div>

            </div>
        `;

        // Persist form on input
        function persistForm() {
            saveFormState({
                workHour: document.getElementById('rec-workhour')?.value || '',
                perHour:  document.getElementById('rec-perhour')?.value  || '',
                otPay:    document.getElementById('rec-otpay')?.value    || '',
                workIn:   document.getElementById('rec-workin')?.value   || '',
                workOut:  document.getElementById('rec-workout')?.value  || '',
                otIn:     document.getElementById('rec-otin')?.value     || '',
                otOut:    document.getElementById('rec-otout')?.value    || '',
                note:     document.getElementById('rec-note')?.value     || ''
            });
        }

        ['rec-perhour','rec-otpay','rec-workin','rec-workout','rec-otin','rec-otout','rec-note'].forEach(function(id) {
            document.getElementById(id)?.addEventListener('input',  persistForm);
            document.getElementById(id)?.addEventListener('change', persistForm);
        });

        // ── Work Hour auto-calc: (Work Out − Work In) − Lunch ─────────
        function calcAndSetWorkHour() {
            var wi  = document.getElementById('rec-workin')?.value;
            var wo  = document.getElementById('rec-workout')?.value;
            var el  = document.getElementById('rec-workhour');
            if (!el) return;
            if (!wi || !wo) { el.value = rule.workHour || ''; persistForm(); return; }
            var inM  = parseInt(wi.split(':')[0])  * 60 + parseInt(wi.split(':')[1]);
            var outM = parseInt(wo.split(':')[0])  * 60 + parseInt(wo.split(':')[1]);
            if (outM <= inM) outM += 24 * 60; // overnight
            var lunchMin = parseInt(rule.lunchMin || 0);
            var total    = Math.max(0, outM - inM - lunchMin);
            el.value = (total / 60).toFixed(2);
            persistForm();
        }
        document.getElementById('rec-workin')?.addEventListener('change',  calcAndSetWorkHour);
        document.getElementById('rec-workout')?.addEventListener('change', calcAndSetWorkHour);
        // initial calc if values already present
        if (document.getElementById('rec-workin')?.value && document.getElementById('rec-workout')?.value) {
            calcAndSetWorkHour();
        }

        // Note change → toggle OT row visibility + wage multiplier badge
        function applyNoteMode() {
            var note = document.getElementById('rec-note')?.value || '';
            var otSection = document.getElementById('rec-ot-time-section');
            var hideOt = note === 'government_holiday' || note === 'sunday_ot' || note === 'sunday';
            if (otSection) {
                otSection.classList.toggle('rec-ot-row-hidden', hideOt);
            }
        }
        applyNoteMode(); // initial apply on render
        document.getElementById('rec-note')?.addEventListener('change', function() {
            persistForm();
            applyNoteMode();
        });

        // Month change
        document.getElementById('rec-month')?.addEventListener('change', function() {
            selMonth = this.value;
            render();
        });

        // Year change
        document.getElementById('rec-year')?.addEventListener('change', function() {
            selYear = this.value;
            render();
        });

        // Date change
        document.getElementById('rec-date')?.addEventListener('change', function() {
            selDate = this.value;
            // Holiday auto-detect
            if (rule.holidayDetect !== false) {
                var THAI_HOLIDAYS_2026 = [
                    '2026-01-01','2026-02-05','2026-04-06','2026-04-13','2026-04-14',
                    '2026-04-15','2026-05-01','2026-05-04','2026-06-03','2026-07-28',
                    '2026-08-12','2026-10-13','2026-10-23','2026-12-05','2026-12-10','2026-12-31'
                ];
                var key = selYear + '-' + selMonth + '-' + String(selDate).padStart(2,'0');
                var noteEl = document.getElementById('rec-note');
                if (noteEl && THAI_HOLIDAYS_2026.indexOf(key) !== -1 && !noteEl.value) {
                    noteEl.value = 'government_holiday';
                    persistForm();
                    applyNoteMode();
                }
            }
        });

        // Save — form data stays
        document.getElementById('rec-save-btn')?.addEventListener('click', function() {
            var wh    = document.getElementById('rec-workhour')?.value.trim();
            var ph    = document.getElementById('rec-perhour')?.value.trim();
            var op    = document.getElementById('rec-otpay')?.value.trim();
            var wi    = document.getElementById('rec-workin')?.value  || '';
            var wo    = document.getElementById('rec-workout')?.value || '';
            var otin  = document.getElementById('rec-otin')?.value;
            var otout = document.getElementById('rec-otout')?.value;
            var note  = document.getElementById('rec-note')?.value || '';

            if (!wh || !ph) {
                showRecordDialog({
                    type: 'alert',
                    title: window.t('rec_alert_title') || 'Required',
                    msg:   window.t('rec_alert_fill')  || 'Please fill Work hr and Per hr.',
                    okText: 'OK'
                });
                return;
            }

            function doSave() {
                var noOt = note === 'government_holiday' || note === 'sunday_ot' || note === 'sunday';
                window.getRecords().push && window.saveRecords(
                    window.getRecords().concat([{
                        id:       Date.now(),
                        year:     selYear,
                        month:    selMonth,
                        date:     selDate,
                        workHour: wh,
                        perHour:  ph,
                        otPay:    op || '0',
                        workIn:   wi,
                        workOut:  wo,
                        otIn:     noOt ? '' : otin,
                        otOut:    noOt ? '' : otout,
                        note:     note
                    }])
                );
                render();
                if (typeof window.patchNotifBadge === 'function') window.patchNotifBadge();
            }

            // Duplicate date warning
            if (rule.dupWarn !== false) {
                var dupExists = window.getRecords().some(function(r) {
                    return r.date === selDate && r.month === selMonth && (r.year || selYear) === selYear;
                });
                if (dupExists) {
                    showRecordDialog({
                        type: 'confirm',
                        title: window.t('rec_dup_title') || 'Duplicate Date',
                        msg:   window.t('rec_dup_msg')   || 'A record for this date already exists. Save anyway?',
                        yesText: window.t('exit_dialog_yes') || 'Yes',
                        noText:  window.t('exit_dialog_no')  || 'No',
                        onConfirm: function() {
                            if (note === 'sunday_ot') { checkSunday(); } else { doSave(); }
                        }
                    });
                    return;
                }
            }

            // Sunday OT — date က Sunday မဟုတ်ရင် warning ပြမယ်
            if (note === 'sunday_ot') {
                var checkDate = new Date(parseInt(selYear), parseInt(selMonth) - 1, parseInt(selDate));
                if (checkDate.getDay() !== 0) {
                    showRecordDialog({
                        type: 'confirm',
                        title: window.t('rec_sunday_warn_title') || 'Not a Sunday',
                        msg:   window.t('rec_sunday_warn')       || 'Selected date is not a Sunday. Continue anyway?',
                        yesText: window.t('exit_dialog_yes') || 'Yes',
                        noText:  window.t('exit_dialog_no')  || 'No',
                        onConfirm: function() { doSave(); }
                    });
                    return;
                }
            }

            doSave();
        });

        // Row tap → edit
        document.querySelectorAll('.rec-tr-tap').forEach(function(tr) {
            tr.addEventListener('click', function() {
                var id  = parseInt(tr.dataset.id);
                var rec = window.getRecords().find(function(r) { return r.id === id; });
                if (rec) openEditModal(rec);
            });
        });
    }

    render();
};
