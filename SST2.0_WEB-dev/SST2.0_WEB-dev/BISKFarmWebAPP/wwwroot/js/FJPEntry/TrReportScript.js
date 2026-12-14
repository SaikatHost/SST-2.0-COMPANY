/* =====================================================================
   TE Report (jQuery)
   ---------------------------------------------------------------------
   Design/UI layer. Each report opens/downloads the URL set in
   TE_REPORT_CONFIG.reports with the filters as query-string values.
   params() is the only place that knows your parameter names – rename
   the keys there to match your existing actions.
   ===================================================================== */
(function($, window) {
    'use strict';

    var CFG = $.extend(true, { reports: {}, requireLevel: 'any' }, window.TE_REPORT_CONFIG || {});
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    /* ---------- helpers ---------- */
    function toast(msg, kind) {
        if (window.iziToast) { window.iziToast[kind === 'error' ? 'error' : kind === 'success' ? 'success' : 'info']({ message: msg, position: 'topRight' }); return; }
        var $t = $('<div class="tr-toast ' + (kind || '') + '">').text(msg).appendTo('body');
        setTimeout(function() { $t.fadeOut(200, function() { $t.remove(); }); }, 3200);
    }
    function val(id) { return $('#' + id).val() || ''; }

    function filters() {
        var my = val('txtMonthYear').split('-');
        return {
            rsm: val('ddlRSM'), bm: val('ddlBM'), state: val('ddlState'), asm: val('ddlASM'), so: val('ddlSO'),
            year: +my[0] || 0, month: +my[1] || 0
        };
    }

    // Query-string parameters sent to every report – rename keys to your existing ones.
    function params(extra) {
        var f = filters();
        return $.extend({ RSM: f.rsm, BM: f.bm, State: f.state, ASM: f.asm, SO: f.so, MonthNo: f.month, YearNo: f.year }, extra || {});
    }

    function scopeText() {
        var parts = [], map = [['ddlRSM', 'RSM'], ['ddlBM', 'BM'], ['ddlASM', 'ASM'], ['ddlSO', 'SO']];
        $.each(map, function(_, m) {
            var $o = $('#' + m[0] + ' option:selected');
            if ($o.val()) parts.push(m[1] + ': ' + $.trim($o.text()));
        });
        var f = filters();
        if (f.month) parts.push(MONTHS[f.month - 1] + '-' + f.year);
        return parts;
    }
    function updateScope() {
        var p = scopeText(), hasTeam = p.length > (filters().month ? 1 : 0);
        $('#trScope').toggleClass('is-set', hasTeam).text(hasTeam ? p.join('  ·  ') : 'No team selected');
    }

    /* ---------- validation ---------- */
    function checkFilters() {
        var f = filters(), ok = true;
        $('.tr-field').removeClass('is-invalid');
        if (!f.month) { $('#txtMonthYear').closest('.tr-field').addClass('is-invalid'); toast('Select the month.', 'error'); return false; }
        var need = CFG.requireLevel;
        if (need === 'any' && !(f.rsm || f.bm || f.asm || f.so)) { ok = false; $('#ddlRSM,#ddlBM').closest('.tr-field').addClass('is-invalid'); toast('Select RSM, BM, ASM or SO.', 'error'); }
        if (need === 'RSM' && !f.rsm) { ok = false; $('#ddlRSM').closest('.tr-field').addClass('is-invalid'); toast('Select the RSM.', 'error'); }
        if (need === 'BM' && !f.bm) { ok = false; $('#ddlBM').closest('.tr-field').addClass('is-invalid'); toast('Select the BM.', 'error'); }
        return ok;
    }
    function flagCard(report, msg) {
        var $c = $('.tr-report[data-report="' + report + '"]').addClass('is-invalid');
        setTimeout(function() { $c.removeClass('is-invalid'); }, 2500);
        toast(msg, 'error');
    }

    /* ---------- run a report ---------- */
    function run(key, extra, $btn) {
        var rep = CFG.reports[key] || {};
        var qs = $.param(params(extra));
        if (!rep.url) {
            toast('Preview: would open "' + key + '" with ' + qs, 'success');
            return;
        }
        var url = rep.url + (rep.url.indexOf('?') > -1 ? '&' : '?') + qs;
        if (rep.mode === 'same') { window.location.href = url; return; }
        if (rep.mode === 'download') {
            busy($btn, true);
            // hidden iframe keeps the page in place while the file downloads
            $('<iframe style="display:none">').attr('src', url).appendTo('body')
                .on('load', function() { var $f = $(this); setTimeout(function() { $f.remove(); }, 1000); });
            setTimeout(function() { busy($btn, false); toast('Download started.', 'success'); }, 1500);
            return;
        }
        var w = window.open(url, '_blank');
        if (!w) toast('Your browser blocked the new tab. Allow pop-ups for this site.', 'error');
    }
    function busy($b, on) {
        if (!$b) return;
        $b.prop('disabled', on);
        if (on) $b.data('html', $b.html()).html('<span class="tr-spin"></span> Preparing…');
        else if ($b.data('html')) $b.html($b.data('html'));
    }

    /* ---------- buttons ---------- */
    function generateTER() {
        if (!checkFilters()) return;
        var picked = [];
        if ($('#chkTERSummary').is(':checked')) picked.push('terSummary');
        if ($('#chkFareCostKM').is(':checked')) picked.push('fareCostKM');
        if ($('#chkActualTER').is(':checked')) picked.push('actualTER');
        // nothing ticked -> the standard monthly TER (PDF)
        if (!picked.length) { standardTER($('#btnGenerate')); return; }
        $.each(picked, function(_, k) { run(k, {}, $('#btnGenerate')); });
    }

    /* ---------- standard TER: FJPEntry/get-ter-report -> PDF ---------- */
    function terQuery() {
        var f = filters(), q = { Month: f.month, Year: f.year, IsPassed: false };
        // send every selected level; the API uses the most specific (SO > ASM > BM > RSM)
        if (f.rsm) q.RsmId = f.rsm;
        if (f.bm) q.BmId = f.bm;
        if (f.asm) q.AsmId = f.asm;
        if (f.so) q.SoId = f.so;
        return q;
    }

    function apiError(xhr) {
        var j = xhr && xhr.responseJSON;
        if (j && (j.message || j.title)) return j.message || j.title;
        if (xhr && xhr.status === 404) return 'No TER data found for this employee and month.';
        return 'Could not load the TE report. Please try again.';
    }

    function standardTER($btn) {
        if (!window.pdfMake || !window.TerPdfReport) { toast('PDF library did not load. Refresh the page.', 'error'); return; }
        busy($btn, true);
        var logo = window.TerPdfReport.loadLogo(CFG.logoUrl);

        secureApiCall('FJPEntry/get-ter-report?' + $.param(terQuery()), 'GET', null, true)
            .then(function(data) {
                if (!data || !data.days || !data.days.length) { toast('No FJP entries found for this month.', 'error'); return; }
                data.fileParts = selectedNames();
                return logo.then(function(img) {
                    var doc = window.pdfMake.createPdf(window.TerPdfReport.build(data, img));
                    debugger;
                    showPdfDialog(data, doc);
                });
            })
            .catch(function(xhr) { toast(apiError(xhr), 'error'); })
            .then(function() { busy($btn, false); });
    }

    // Legacy file name used the selected BM, ASM and SO names (RSM when nothing below it is chosen)
    function selectedNames() {
        var names = [];
        $.each(['#ddlBM', '#ddlASM', '#ddlSO'], function(_, sel) {
            var $o = $(sel + ' option:selected');
            if ($o.val()) names.push($.trim($o.text()));
        });
        if (!names.length && $('#ddlRSM').val()) names.push($.trim($('#ddlRSM option:selected').text()));
        return names;
    }

    // Preview dialog: the PDF opens from the user's click, so pop-up blockers allow it.
    function showPdfDialog(data, doc) {
        var h = data.header || {}, s = data.summary || {}, t = window.TerPdfReport.totals(data);
        // ASM / SO report: show the same figures that are printed on the PDF
        if (window.TerPdfReport.isFieldLevel(data)) {
            var c = window.TerPdfReport.counts(data), ft = window.TerPdfReport.fieldTotals(data);
            s = $.extend({}, s, { hqWorkingDays: c.hq, outstationDays: c.os });
            t = $.extend({}, t, { fare: ft.fare, da: ft.da, claimed: ft.grand });
        }
        var name = window.TerPdfReport.fileName(data);
        function n(v) { return Math.round(+v || 0).toLocaleString('en-IN'); }
        function stat(label, value) { return '<div class="tr-stat"><span>' + label + '</span><b>' + value + '</b></div>'; }

        $('#trPdfDialog').remove();
        var $d = $(
            '<div class="tr-modal" id="trPdfDialog" role="dialog" aria-modal="true" aria-labelledby="trPdfTitle">' +
            '  <div class="tr-modal-box">' +
            '    <div class="tr-modal-head">' +
            '      <span class="tr-report-icon tr-ic-ter">PDF</span>' +
            '      <div><h3 id="trPdfTitle">Travel Expense Report is ready</h3><p class="tr-pdf-who"></p></div>' +
            '      <button type="button" class="tr-modal-x" data-act="close" aria-label="Close">&times;</button>' +
            '    </div>' +
            '    <div class="tr-stats">' +
            stat('Days', (data.days || []).length) +
            stat('H.Q. / Outstation', n(s.hqWorkingDays) + ' / ' + n(s.outstationDays)) +
            stat('Total fare', n(t.fare)) +
            stat('Daily allowance', n(t.da)) +
            stat('Total claimed', n(t.claimed)) +
            '    </div>' +
            '    <p class="tr-pdf-file"></p>' +
            '    <div class="tr-modal-foot">' +
            '      <button type="button" class="btn btn-outline tr-btn" data-act="print"><i class="fa-solid fa-print"></i> Print</button>' +
            '      <button type="button" class="btn btn-outline tr-btn" data-act="open"><i class="fa-solid fa-up-right-from-square"></i> Open</button>' +
            '      <button type="button" class="btn btn-primary tr-btn" data-act="download"><i class="fa-solid fa-file-arrow-down"></i> Download PDF</button>' +
            '    </div>' +
            '  </div>' +
            '</div>');
        $d.find('.tr-pdf-who').text([h.employeeName, h.designation, h.monthName].filter(Boolean).join('  ·  '));
        $d.find('.tr-pdf-file').text(name + '.pdf');

        function close() { $(document).off('keydown.trPdf'); $d.remove(); }
        $d.on('click', '[data-act]', function() {
            var act = $(this).data('act');
            if (act === 'download') { doc.download(name + '.pdf'); toast('Download started.', 'success'); }
            if (act === 'open') doc.open();
            if (act === 'print') doc.print();
            if (act === 'close') close();
        });
        $d.on('click', function(e) { if (e.target === this) close(); });
        $(document).on('keydown.trPdf', function(e) { if (e.key === 'Escape') close(); });

        $d.appendTo('#trApp');
        $d.find('[data-act="download"]').trigger('focus');
    }

    function bankTE() {
        if (!checkFilters()) return;
        var type = $('input[name="BankReportType"]:checked').val();
        if (!type) { flagCard('bank', 'Choose TE Analysis or a Bank Statement format.'); return; }
        if (type === 'TEAnalysis') {
            var rsm = $('#chkRSMLevel').is(':checked'), mgr = $('#chkManagerLevel').is(':checked');
            if (!rsm && !mgr) { flagCard('bank', 'Choose RSM Level and/or Manager Level.'); return; }
            run('teAnalysis', { RSMLevel: rsm, ManagerLevel: mgr }, $('#btnBankTE'));
        } else {
            run(type === 'BankExcel' ? 'bankExcel' : 'bankPdf', {}, $('#btnBankTE'));
        }
    }

    /* ---------- events ---------- */
    function bind() {
        $('#btnGenerate').on('click', generateTER);
        $('#btnBankTE').on('click', bankTE);
        $('#btnNewTEAnalysis').on('click', function() { if (checkFilters()) run('newTEAnalysis', {}, $(this)); });
        $('#btnISRStatement').on('click', function() { if (checkFilters()) run('isrStatement', {}, $(this)); });

        // RSM / Manager level only apply to TE Analysis
        $('input[name="BankReportType"]').on('change', function() {
            var te = this.value === 'TEAnalysis';
            $('#chkRSMLevel, #chkManagerLevel').prop('disabled', !te);
            if (!te) $('#chkRSMLevel, #chkManagerLevel').prop('checked', false);
        });

        $('#ddlRSM, #ddlBM, #ddlState, #ddlASM, #ddlSO, #txtMonthYear').on('change', function() {
            $(this).closest('.tr-field').removeClass('is-invalid');
            updateScope();
        });
    }

    /* ---------- RSM -> BM -> State -> ASM -> SO (Master/GetHierarchy) ---------- */
    // Same loading logic as Misc. Expense Entry (MiscellaneousExpensesEntryScript.js).
    var HIER = { rsm: '#ddlRSM', bm: '#ddlBM', state: '#ddlState', asm: '#ddlASM', so: '#ddlSO' };

    // Levels fixed for the logged-in user's group (USP_GROUP_CODE): pre-selected and locked.
    var FIXED_BY_GROUP = {
        RSM: ['rsm'],
        BM: ['rsm', 'bm'],
        ASM: ['rsm', 'bm', 'state', 'asm'],
        SO: ['rsm', 'bm', 'state', 'asm', 'so']
    };
    var USER_GROUP = $.trim(localStorage.getItem('USP_GROUP_CODE') || '').toUpperCase();
    var FIXED = FIXED_BY_GROUP[USER_GROUP] || [];   // admin / other groups: nothing fixed

    function isFixed(sel) {
        for (var k in HIER) if (HIER[k] === sel) return FIXED.indexOf(k) > -1;
        return false;
    }

    // Loads one level; resolves with the number of rows loaded (0 on failure).
    function loadLevel(sel, action, parentId, stateName) {
        var $s = $(sel).empty().append('<option value="">Loading…</option>').prop('disabled', true).trigger('change.select2');
        var body = {
            action: action,
            USP_USER_IDN: localStorage.getItem('USP_USER_IDN'),
            USP_USER_GROUP_CODE: localStorage.getItem('USP_GROUP_CODE')
        };
        if (parentId != null) body.parentId = parentId;
        if (stateName != null) body.state = stateName;

        var d = $.Deferred();
        secureApiCall('Master/GetHierarchy', 'POST', JSON.stringify(body), true).then(function(r) {
            var list = $.isArray(r) ? r : (r && (r.data || r.result)) || [];
            $s.empty().append('<option value=""></option>');
            $.each(list, function(_, it) { $s.append($('<option>').val(it.Id).text(it.Name)); });
            if (isFixed(sel) && list.length) {
                // Fixed for this user's group: select their own row, lock it, load the next level
                $s.val(String(list[0].Id)).prop('disabled', true).trigger('change');
            } else {
                $s.prop('disabled', false).trigger('change.select2');
            }
            d.resolve(list.length);
        }, function() {
            $s.empty().append('<option value="">Failed to load</option>').trigger('change.select2');
            d.resolve(0);
        });
        return d.promise();
    }

    function resetLevel(sel) {
        $(sel).empty().append('<option value=""></option>').prop('disabled', true).val('').trigger('change');
    }

    // parent select change -> reset child, then load it with the GetHierarchy action
    function cascade(parent, child, action, args) {
        $(parent).on('change', function() {
            resetLevel(child);
            var a = args();
            if (a) loadLevel(child, action, a.parentId, a.state);
        });
    }

    function initHierarchy() {
        if (!$.fn.select2) { toast('Select2 did not load.', 'error'); return; }
        $('.tr-select2').select2({ width: '100%', placeholder: 'Select an option' });

        function idOf(sel) { var v = $(sel).val(); return v ? parseInt(v, 10) : null; }
        cascade(HIER.rsm, HIER.bm, 'BM', function() { return idOf(HIER.rsm) && { parentId: idOf(HIER.rsm), state: null }; });
        cascade(HIER.bm, HIER.state, 'STATE', function() { return idOf(HIER.bm) && { parentId: idOf(HIER.bm), state: null }; });
        cascade(HIER.state, HIER.asm, 'ASM', function() {
            var st = $(HIER.state).val();
            return st && idOf(HIER.bm) && { parentId: idOf(HIER.bm), state: st };
        });
        cascade(HIER.asm, HIER.so, 'SO', function() { return idOf(HIER.asm) && { parentId: idOf(HIER.asm), state: null }; });

        // Start at RSM. No RSM rows -> hide RSM and start at BM.
        loadLevel(HIER.rsm, 'RSM', null, null).done(function(count) {
            if (count > 0) return;
            $('#colRSM').hide();
            loadLevel(HIER.bm, 'BM', null, null);
        });
    }

    $(function() {
        if (!$('#trApp').length) return;
        bind();
        initHierarchy();
        updateScope();
    });

})(jQuery, window);