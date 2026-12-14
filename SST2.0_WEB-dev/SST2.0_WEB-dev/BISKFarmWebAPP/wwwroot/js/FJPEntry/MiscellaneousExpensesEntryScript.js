/* =====================================================================
   Misc. Expense Entry (jQuery)
   ---------------------------------------------------------------------
   Filters : RSM -> BM -> State -> ASM -> SO via Master/GetHierarchy.
   Types   : MISC_EXP_CONFIG.urls.getExpenseTypes ?GroupCode=RSM|BM|ASM|SO
   Entries : MISC_EXP_CONFIG.urls.getEntries ?monthNo=&yearNo=&rsmId|bmId|asmId|soId=
   Writes  : MISC_EXP_CONFIG.urls.saveExpense, POST { action: INSERT|UPDATE|DELETE|SUBMIT,
             rsmId|bmId|asmId|soId, monthNo, yearNo, acctType?, allowAmt? }
   ===================================================================== */
(function ($, window) {
    'use strict';

    var CFG = $.extend(true, { urls: {}, oneEntryPerType: true }, window.MISC_EXP_CONFIG || {});
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var HIER = { rsm: '#ddlRSM', bm: '#ddlBM', state: '#ddlState', asm: '#ddlASM', so: '#ddlSO' };

    // Levels fixed for the logged-in user's group (USP_GROUP_CODE): pre-selected and not changeable.
    // State sits between BM and ASM, so it is fixed too once ASM is fixed.
    var FIXED_BY_GROUP = {
        RSM: ['rsm'],
        BM: ['rsm', 'bm'],
        ASM: ['rsm', 'bm', 'state', 'asm'],
        SO: ['rsm', 'bm', 'state', 'asm', 'so']
    };
    var USER_GROUP = $.trim(localStorage.getItem('USP_GROUP_CODE') || '').toUpperCase();
    var FIXED = FIXED_BY_GROUP[USER_GROUP] || [];   // admin / other groups: nothing fixed
    // Unlock button is for admins only (IS_ADMIN = 1 in localStorage)
    var IS_ADMIN = /^(1|true)$/i.test($.trim(localStorage.getItem('IS_ADMIN') || ''));

    function isFixed(sel) {
        for (var k in HIER) if (HIER[k] === sel) return FIXED.indexOf(k) > -1;
        return false;
    }

    var state = { entries: [], submitted: false, loaded: false, editingId: null };

    /* ---------- helpers ---------- */
    function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
    function money(v) { return '₹' + num(v).toLocaleString('en-IN'); }
    function esc(s) { return $('<div>').text(s == null ? '' : String(s)).html(); }
    function initials(s) {
        return String(s || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
    }
    function toast(msg, kind) {
        if (window.iziToast) { window.iziToast[kind === 'error' ? 'error' : kind === 'success' ? 'success' : 'info']({ message: msg, position: 'topRight' }); return; }
        var $t = $('<div class="mx-toast ' + (kind || '') + '">').text(msg).appendTo('body');
        setTimeout(function () { $t.fadeOut(200, function () { $t.remove(); }); }, 2600);
    }
    function confirmBox(title, text, okText) {
        if (window.Swal) {
            return window.Swal.fire({ title: title, text: text, icon: 'warning', showCancelButton: true, confirmButtonText: okText || 'Yes', cancelButtonText: 'Cancel' })
                .then(function (r) { return r.isConfirmed; });
        }
        return $.Deferred().resolve(window.confirm(title + '\n' + text)).promise();
    }
    // All server calls go through secureApiCall; returns a jQuery promise.
    function api(url, method, body) {
        var d = $.Deferred();
        if (!url) { toast('This action is not connected yet.', 'error'); return d.reject().promise(); }
        secureApiCall(url, method, body == null ? null : JSON.stringify(body), true).then(d.resolve, d.reject);
        return d.promise();
    }
    function failed(res) { return res && (res.success === false || res.Success === false); }

    /* ---------- field mapping ---------- */
    // get-misc-expense row: { EMP_ID, Acct_Type, Allow_Amt, Is_Submit, ... }
    // No row id: one amount per Acct_Type per month, so Acct_Type identifies the row.
    function mapEntry(r) {
        return { id: r.Acct_Type, typeId: r.Acct_Type, type: r.Acct_Type, amount: num(r.Allow_Amt), submitted: !!r.Is_Submit };
    }
    function filters() {
        var my = ($('#txtMonthYear').val() || '').split('-');
        return {
            rsm: $(HIER.rsm).val(), bm: $(HIER.bm).val(), state: $(HIER.state).val(),
            asm: $(HIER.asm).val(), so: $(HIER.so).val(),
            year: +my[0] || 0, month: +my[1] || 0
        };
    }
    // Body for INSERT / UPDATE / DELETE / SUBMIT: only the lowest level's id is sent
    // (rsmId | bmId | asmId | soId), e.g. { action, soId, monthNo, yearNo, acctType, allowAmt }
    function actionBody(action, extra) {
        var f = filters(), emp = employee();
        var body = { action: action };
        body[emp.level.toLowerCase() + 'Id'] = Number(emp.id);
        body.monthNo = f.month;
        body.yearNo = f.year;
        return $.extend(body, extra || {});
    }
    // Lowest selected level is the employee the expenses belong to
    function employee() {
        var lvl = ['SO', 'ASM', 'BM', 'RSM'];
        for (var i = 0; i < lvl.length; i++) {
            var $o = $(HIER[lvl[i].toLowerCase()] + ' option:selected');
            if ($o.val()) return { id: $o.val(), text: $o.text(), level: lvl[i] };
        }
        return null;
    }

    /* ---------- expense types (by GroupCode = employee level) ---------- */
    var typesReq = 0, typesGroup = null;
    function loadTypes(groupCode) {
        if (groupCode === typesGroup) return;   // same level: keep the list
        typesGroup = groupCode;
        var my = ++typesReq;
        var $s = $('#ddlExpenseType').empty().append('<option value="">' + (groupCode ? 'Loading…' : 'Select') + '</option>');
        if (!groupCode) return;

        api(CFG.urls.getExpenseTypes + '?GroupCode=' + encodeURIComponent(groupCode), 'GET').done(function (list) {
            if (my !== typesReq) return;   // a newer level was picked meanwhile
            $s.empty().append('<option value="">Select</option>');
            $.each(list || [], function (_, t) { $s.append($('<option>').val(t).text(t)); });
        }).fail(function () {
            if (my !== typesReq) return;
            typesGroup = null;   // allow a retry on the next change
            $s.empty().append('<option value="">Failed to load</option>');
            toast('Could not load expense types.', 'error');
        });
    }

    /* ---------- saved entries ---------- */
    // silent = auto call (selection / month changed): skip the "select first" messages
    var loadReq = 0;
    function load(silent) {
        var my = ++loadReq;   // also cancels any request still running
        var f = filters();
        var emp = employee();
        if (!emp || !f.month) {
            $('#mxLoading').prop('hidden', true);
            if (silent !== true) toast(!emp ? 'Select RSM, BM, ASM or SO first.' : 'Select the month.', 'error');
            return;
        }

        $('#mxLoading').prop('hidden', false);
        var url = CFG.urls.getEntries + '?monthNo=' + f.month + '&yearNo=' + f.year +
            '&' + emp.level.toLowerCase() + 'Id=' + encodeURIComponent(emp.id);
        api(url, 'GET').done(function (res) {
            if (my !== loadReq) return;   // a newer selection was made meanwhile
            state.entries = $.map((res && res.rows) || [], mapEntry);
            // isSubmit = true -> month locked: entries shown read-only
            state.submitted = !!(res && res.isSubmit);
            state.loaded = true;
            $('#sumEmployee').text(emp.text + ' (' + emp.level + ')');
            $('#sumMonth').text(MONTHS[f.month - 1] + '-' + f.year);
            resetForm();
            render();
        }).fail(function () { if (my === loadReq) toast('Could not load expenses.', 'error'); })
            .always(function () { if (my === loadReq) $('#mxLoading').prop('hidden', true); });
    }

    /* ---------- rendering ---------- */
    function render() {
        var total = 0;
        var html = $.map(state.entries, function (e, i) {
            total += e.amount;
            return '<tr data-idx="' + i + '"' + (e.id === state.editingId ? ' class="is-editing"' : '') + '>' +
                '<td><div class="mx-type"><span class="mx-type-icon">' + esc(initials(e.type)) + '</span>' + esc(e.type) + '</div></td>' +
                '<td class="num">' + money(e.amount) + '</td>' +
                '<td class="act">' + (state.submitted ? '' :
                    '<div class="mx-row-actions"><button type="button" class="act-edit">Edit</button><button type="button" class="act-del">Delete</button></div>') +
                '</td></tr>';
        }).join('');

        $('#tblMiscExpense tbody').html(html || '<tr class="mx-empty"><td colspan="3">' +
            (state.loaded ? 'No expenses entered for this month yet.' : 'Choose the employee and month, then click Show.') + '</td></tr>');
        $('#tblTotal, #sumTotal').text(money(total));
        $('#sumCount').text(state.entries.length);

        var st = !state.loaded ? 'none' : state.submitted ? 'submitted' : 'draft';
        $('#mxStatus').attr('data-status', st).text(st === 'none' ? 'No month loaded' : st === 'submitted' ? 'Submitted' : 'Draft · not submitted');

        var locked = !state.loaded || state.submitted;
        $('#mxForm').find('select,input,button').prop('disabled', locked);
        $('#mxForm').toggle(!state.submitted);
        $('#mxLocked').prop('hidden', !state.submitted);
        $('#btnUnlock').prop('hidden', !(IS_ADMIN && state.submitted));
        $('#mxSubmitBox').prop('hidden', state.submitted);
        $('#btnSubmit').prop('disabled', locked || !state.entries.length);
    }

    /* ---------- form ---------- */
    function resetForm() {
        state.editingId = null;
        $('#mxForm')[0].reset();
        $('#hdnExpId').val('');
        $('#mxFormTitle').text('Add expense');
        $('#btnSave span').text('Save');
        $('#btnCancelEdit').prop('hidden', true);
        $('#mxEntryCard').removeClass('is-editing');
        $('#mxTypeHint').prop('hidden', true);
        $('#mxForm .mx-field').removeClass('is-invalid').find('.mx-err').remove();
    }

    function existingOfType(typeId) {
        return $.grep(state.entries, function (e) { return e.typeId === typeId && e.id !== state.editingId; })[0];
    }

    function startEdit(e) {
        resetForm();
        state.editingId = e.id;
        $('#hdnExpId').val(e.id);
        $('#ddlExpenseType').val(e.typeId);
        $('#txtAmount').val(e.amount).trigger('focus');
        $('#mxFormTitle').text('Edit expense');
        $('#btnSave span').text('Update');
        $('#btnCancelEdit').prop('hidden', false);
        $('#mxEntryCard').addClass('is-editing');
        render();
        // UPDATE is matched on acctType, so the type can't change while editing (only the amount)
        $('#ddlExpenseType').prop('disabled', true);
    }

    function validate() {
        var ok = true;
        $('#mxForm .mx-field').removeClass('is-invalid').find('.mx-err').remove();
        function bad($in, msg) { ok = false; $in.closest('.mx-field').addClass('is-invalid').append('<div class="mx-err">' + msg + '</div>'); }
        if (!$('#ddlExpenseType').val()) bad($('#ddlExpenseType'), 'Required');
        var amt = $('#txtAmount').val();
        if (amt === '') bad($('#txtAmount'), 'Required');
        else if (num(amt) <= 0) bad($('#txtAmount'), 'Enter an amount greater than 0');
        return ok;
    }

    // Editing a row, or a type already saved this month -> UPDATE; otherwise INSERT
    function save() {
        if (!validate()) return;
        var acctType = $('#ddlExpenseType').val();
        var isUpdate = !!state.editingId || !!existingOfType(acctType);

        var $b = $('#btnSave').prop('disabled', true);
        api(CFG.urls.saveExpense, 'POST', actionBody(isUpdate ? 'UPDATE' : 'INSERT', { acctType: acctType, allowAmt: num($('#txtAmount').val()) }))
            .done(function (res) {
                if (failed(res)) { toast(res.message || res.Message || 'Save failed.', 'error'); return; }
                toast(isUpdate ? 'Expense updated.' : 'Expense saved.', 'success');
                load();
            }).fail(function () { toast('Save failed. Please try again.', 'error'); })
            .always(function () { $b.prop('disabled', false); });
    }

    function remove(e) {
        confirmBox('Delete this expense?', e.type + ' – ' + money(e.amount), 'Yes, delete').then(function (yes) {
            if (!yes) return;
            api(CFG.urls.saveExpense, 'POST', actionBody('DELETE', { acctType: e.type }))
                .done(function (res) {
                    if (failed(res)) { toast(res.message || res.Message || 'Delete failed.', 'error'); return; }
                    toast('Expense deleted.', 'success');
                    load();
                })
                .fail(function () { toast('Delete failed.', 'error'); });
        });
    }

    function submit() {
        var total = 0; $.each(state.entries, function (_, e) { total += e.amount; });
        confirmBox('Submit ' + $('#sumMonth').text() + '?',
            state.entries.length + ' entries, total ' + money(total) + '. You will not be able to edit them after submitting.', 'Yes, submit')
            .then(function (yes) {
                if (!yes) return;
                var $b = $('#btnSubmit').prop('disabled', true);
                api(CFG.urls.saveExpense, 'POST', actionBody('SUBMIT')).done(function (res) {
                    if (failed(res)) { toast(res.message || res.Message || 'Submit failed.', 'error'); return; }
                    toast('Submitted for approval.', 'success');
                    load();
                }).fail(function () { toast('Submit failed. Please try again.', 'error'); })
                    .always(function () { $b.prop('disabled', false); });
            });
    }

    // Admin only: reopen a submitted month -> { action: "UNLOCK", rsmId|bmId|asmId|soId, monthNo, yearNo }
    function unlock() {
        if (!IS_ADMIN) return;
        confirmBox('Unlock ' + $('#sumMonth').text() + '?', 'The entries can be edited and submitted again.', 'Yes, unlock')
            .then(function (yes) {
                if (!yes) return;
                var $b = $('#btnUnlock').prop('disabled', true);
                api(CFG.urls.saveExpense, 'POST', actionBody('UNLOCK')).done(function (res) {
                    if (failed(res)) { toast(res.message || res.Message || 'Unlock failed.', 'error'); return; }
                    toast('Month unlocked.', 'success');
                    load();
                }).fail(function () { toast('Unlock failed. Please try again.', 'error'); })
                    .always(function () { $b.prop('disabled', false); });
            });
    }

    /* ---------- events ---------- */
    // Auto call get-misc-expense: debounced, because one pick resets the levels below it.
    var autoTimer = null;
    function autoLoad() {
        clearTimeout(autoTimer);
        autoTimer = setTimeout(function () { load(true); }, 300);
    }

    function bind() {
        $('#btnShow').on('click', function () { load(); });   // manual refresh
        $('#txtMonthYear').on('change', autoLoad);
        $('#btnSave').on('click', save);
        $('#btnSubmit').on('click', submit);
        $('#btnUnlock').on('click', unlock);
        $('#btnCancelEdit').on('click', function () { resetForm(); render(); });
        $('#mxForm').on('submit', function (e) { e.preventDefault(); save(); });

        $('#ddlExpenseType').on('change', function () {
            var dup = CFG.oneEntryPerType && !state.editingId ? existingOfType(this.value) : null;
            $('#mxTypeHint').prop('hidden', !dup)
                .text(dup ? 'Already saved as ' + money(dup.amount) + ' for this month – saving will update it.' : '');
        });
        $('#mxForm').on('input change', 'select,input', function () {
            $(this).closest('.mx-field').removeClass('is-invalid').find('.mx-err').remove();
        });

        $('#tblMiscExpense').on('click', '.act-edit', function () {
            startEdit(state.entries[$(this).closest('tr').data('idx')]);
        }).on('click', '.act-del', function () {
            remove(state.entries[$(this).closest('tr').data('idx')]);
        });
    }

    /* ---------- RSM -> BM -> State -> ASM -> SO (Master/GetHierarchy) ---------- */
    // Loads one level. Nothing is pre-selected: the user always picks, even when only one row comes back.
    // Resolves with the number of rows loaded (0 on failure).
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
        api('Master/GetHierarchy', 'POST', body).done(function (r) {
            var list = $.isArray(r) ? r : (r && (r.data || r.result)) || [];
            $s.empty().append('<option value=""></option>');
            $.each(list, function (_, it) { $s.append($('<option>').val(it.Id).text(it.Name)); });
            if (isFixed(sel) && list.length) {
                // Fixed for this user's group: select their own row, lock it, load the next level
                $s.val(String(list[0].Id)).prop('disabled', true).trigger('change');
            } else {
                $s.prop('disabled', false).trigger('change.select2');   // otherwise never auto-select
            }
            d.resolve(list.length);
        }).fail(function () {
            $s.empty().append('<option value="">Failed to load</option>').trigger('change.select2');
            d.resolve(0);
        });
        return d.promise();
    }

    function resetLevel(sel) {
        $(sel).empty().append('<option value=""></option>').prop('disabled', true).val('').trigger('change');
    }

    // Any change in the chain reloads the expense types for the new level,
    // clears the shown month and auto-loads get-misc-expense for the new employee.
    function levelChanged() {
        var emp = employee();
        loadTypes(emp ? emp.level : null);
        if (state.loaded) {
            state.loaded = false; state.entries = []; state.submitted = false;
            $('#sumEmployee, #sumMonth').text('—');
            resetForm();
            render();
        }
        autoLoad();
    }

    // parent select -> { child to reset/load, GetHierarchy action, parentId + state for the request }
    function cascade(parent, child, action, args) {
        $(parent).on('change', function () {
            resetLevel(child);
            levelChanged();
            var a = args();
            if (a) loadLevel(child, action, a.parentId, a.state);
        });
    }

    function initHierarchy() {
        if (!$.fn.select2) { toast('Select2 did not load.', 'error'); return; }
        $('.mx-select2').select2({ width: '100%', placeholder: 'Select an option' });

        function idOf(sel) { var v = $(sel).val(); return v ? parseInt(v, 10) : null; }
        cascade(HIER.rsm, HIER.bm, 'BM', function () { return idOf(HIER.rsm) && { parentId: idOf(HIER.rsm), state: null }; });
        cascade(HIER.bm, HIER.state, 'STATE', function () { return idOf(HIER.bm) && { parentId: idOf(HIER.bm), state: null }; });
        cascade(HIER.state, HIER.asm, 'ASM', function () {
            var st = $(HIER.state).val();
            return st && idOf(HIER.bm) && { parentId: idOf(HIER.bm), state: st };
        });
        cascade(HIER.asm, HIER.so, 'SO', function () { return idOf(HIER.asm) && { parentId: idOf(HIER.asm), state: null }; });
        $(HIER.so).on('change', levelChanged);

        // Start at RSM. No RSM rows -> hide RSM and start at BM.
        loadLevel(HIER.rsm, 'RSM', null, null).done(function (count) {
            if (count > 0) return;
            $('#colRSM').hide();
            loadLevel(HIER.bm, 'BM', null, null);
        });
    }

    /* ---------- init ---------- */
    $(function () {
        if (!$('#mxApp').length) return;
        bind();
        render();
        initHierarchy();   // expense types load once a level (RSM / BM / ASM / SO) is selected
    });

})(jQuery, window);
