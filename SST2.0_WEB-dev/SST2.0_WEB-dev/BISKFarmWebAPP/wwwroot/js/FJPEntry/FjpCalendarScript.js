/* =====================================================================
   FJP Planner – calendar-based FJP Entry Form (jQuery)
   ---------------------------------------------------------------------
   Design/UI layer only. It does NOT calculate fares or D.A and does not
   invent backend calls:
     • All server calls go through FJP_CONFIG.urls (set in the .cshtml).
     • A null URL = sample data (design preview).
     • Your existing dropdown-loading code (BM → State → ASM → SO, town /
       RDS / SO name lists) keeps running against the same select IDs.
     • mapRecord() and toSaveRow() are the only two places that know
       your field names – adjust them to match your existing ViewModel.
   ===================================================================== */
(function ($, window) {
    'use strict';

    var CFG = $.extend(true, { urls: {}, allowMultiplePerDay: true }, window.FJP_CONFIG || {});

    /* ---------- Plan types and the fields each one shows ---------- */
    var TRANSIT_FIELDS = ['transitFrom', 'transitTo', 'transitNightHalt'];
    var PLAN_TYPES = {
        primary: { label: 'Primary Closing', css: 'primary', bg: 'bg-primary-t', fields: ['fromTown', 'closingTown', 'nightHalt'] },
        mrm:     { label: 'MRM',             css: 'mrm',     bg: 'bg-mrm',       fields: ['fromTown', 'closingTown', 'nightHalt'] },
        mmrm:    { label: 'MMRM',            css: 'mmrm',    bg: 'bg-mmrm',      fields: ['fromTown', 'closingTown', 'nightHalt'] },
        market:  { label: 'Market Work',     css: 'market',  bg: 'bg-market',    fields: ['fromTown', 'soName', 'rdsName', 'subTown', 'nightHalt', 'contactPerson', 'contactNo', 'damDestDate'] },   // subTown: only for a Super RDS
        leave:   { label: 'Leave',           css: 'leave',   bg: 'bg-leave',     fields: ['leaveType'], noTADA: true },
        transit: { label: 'Transit',         css: 'transit', bg: 'bg-transit',   fields: TRANSIT_FIELDS },   // only for old "Transit"-only records; can't be picked
        newarea: { label: 'New Area Explore',css: 'newarea', bg: 'bg-newarea',   fields: ['fromTown', 'newTown'] }   // New Town (free text) = To Town
    };
    // Transit is not a plan type on its own: it is added to any plan with the "Add Transit" checkbox
    var TYPE_ORDER = ['primary', 'mrm', 'mmrm', 'market', 'leave', 'newarea'];
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    /* ---------- State ---------- */
    var state = {
        year: 0, month: 0,         // month is 1–12
        records: [],               // mapped rows for the month
        byDate: {},                // 'yyyy-mm-dd' -> [rows]
        selected: null,            // 'yyyy-mm-dd'
        pending: [],               // rows added with "Add to list" but not saved
        editingId: null,
        lastTADA: null
    };

    /* =================================================================
       Helpers
       ================================================================= */
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
    function money(v) { return '₹' + num(v).toLocaleString('en-IN'); }
    function esc(s) { return $('<div>').text(s == null ? '' : String(s)).html(); }
    function dash(s) { return (s == null || s === '' || s === '-') ? '—' : esc(s); }

    // Accepts "11/2/2026 12:00:00 AM", "2026-11-02T00:00:00", "/Date(…)/", Date
    function parseDate(v) {
        if (!v) return null;
        if (v instanceof Date) return v;
        var s = String(v), m;
        if ((m = /\/Date\((\d+)\)\//.exec(s))) return new Date(+m[1]);
        if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return new Date(+m[1], +m[2] - 1, +m[3]);
        if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s))) return new Date(+m[3], +m[1] - 1, +m[2]);   // M/D/YYYY
        if ((m = /^(\d{1,2})-(\d{1,2})-(\d{4})/.exec(s))) return new Date(+m[3], +m[2] - 1, +m[1]);     // DD-MM-YYYY
        var d = new Date(s); return isNaN(d) ? null : d;
    }

    // case-insensitive property pick: pick(row, 'FromTown', 'From_Town')
    // API date ('2026-11-05T00:00:00', '11/05/2026 ...') -> 'yyyy-mm-dd'; empty / 1900 / 0001 -> ''
    function dateOnly(v) {
        v = $.trim(v == null ? '' : String(v));
        if (!v) return '';
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v), d;
        if (m) d = { y: +m[1], mo: m[2], da: m[3] };
        else {
            var x = new Date(v);
            if (isNaN(x.getTime())) return '';
            d = { y: x.getFullYear(), mo: ('0' + (x.getMonth() + 1)).slice(-2), da: ('0' + x.getDate()).slice(-2) };
        }
        return d.y <= 1900 ? '' : d.y + '-' + d.mo + '-' + d.da;
    }
    function fmtDMY(k) { var p = String(k).split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : k; }

    function pick(o) {
        if (!o) return '';
        var lower = {};
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) lower[k.toLowerCase()] = o[k];
        for (var i = 1; i < arguments.length; i++) {
            var v = lower[String(arguments[i]).toLowerCase()];
            if (v !== undefined && v !== null) return v;
        }
        return '';
    }

    function typeOf(particular) {
        var p = String(particular || '').toLowerCase();
        // base plan first: "Market Work+Transit" -> market, "Transit+New Area Explore" -> newarea
        if (p.indexOf('leave') === 0) return 'leave';
        if (p.indexOf('mmrm') > -1) return 'mmrm';
        if (p.indexOf('mrm') > -1) return 'mrm';
        if (p.indexOf('primary') > -1 || p.indexOf('closing') > -1) return 'primary';
        if (p.indexOf('new area') > -1 || p.indexOf('explore') > -1) return 'newarea';
        if (p.indexOf('market') > -1) return 'market';
        if (p.indexOf('transit') > -1) return 'transit';
        return 'other';
    }
    function typeInfo(t) { return PLAN_TYPES[t] || { label: 'Other', css: 'other', bg: 'bg-other' }; }

    function toast(msg, kind) {
        if (window.iziToast) {
            var fn = kind === 'error' ? 'error' : kind === 'success' ? 'success' : 'info';
            window.iziToast[fn]({ message: msg, position: 'topRight' });
            return;
        }
        var $t = $('<div class="fjp-toast ' + (kind || '') + '">').text(msg).appendTo('body');
        setTimeout(function () { $t.fadeOut(200, function () { $t.remove(); }); }, 2600);
    }

    function confirmBox(title, text, okText) {
        if (window.Swal) {
            return window.Swal.fire({ title: title, text: text, icon: 'warning', showCancelButton: true, confirmButtonText: okText || 'Yes, delete', cancelButtonText: 'Cancel' })
                .then(function (r) { return r.isConfirmed; });
        }
        return $.Deferred().resolve(window.confirm(title + '\n' + text)).promise();
    }

    function busy($btn, on) {
        if (!$btn || !$btn.length) return;
        $btn.prop('disabled', on).toggleClass('loading', on);
    }

    /* =================================================================
       Data mapping – the only places that know backend field names
       ================================================================= */
    // Field names cover both the API (FJPEntry/get-fjp-month-plans: snake_case, e.g. from_town,
    // night_hlt_town, tot_fare) and the PascalCase names used by the sample data.
    function mapRecord(r) {
        var particular = pick(r, 'particular', 'PlanType', 'Particulars');
        var date = parseDate(pick(r, 'date', 'FJPDate', 'PlanDate'));
        var routeCode = $.trim(pick(r, 'route_code', 'RouteCode'));
        var os = $.trim(String(pick(r, 'os') || '').replace(/\u0000/g, ''));   // API sends "\u0000" for no value
        // The fjp table has no id column: emp + date + particular + RDS + route identifies a row.
        var id = pick(r, 'FJPId', 'Id', 'FJP_ID', 'FJPDetailId') ||
            [pick(r, 'emp_id'), date ? key(date) : '', particular, pick(r, 'rds_id'), routeCode].join('|');
        return {
            id:            id,
            date:          date,
            particular:    particular,
            type:          typeOf(particular),
            hasTransit:    /transit/i.test(particular),
            isSubmit:      (function (s) { return s === true || s === 1 || String(s) === '1' || String(s).toLowerCase() === 'true'; })(pick(r, 'is_submit', 'IsSubmit')),
            empId:         pick(r, 'emp_id', 'EmpId'),
            empCode:       pick(r, 'emp_code', 'EmpCode'),
            fromTown:      pick(r, 'from_town', 'FromTown'),
            toTown:        pick(r, 'to_town', 'ToTown'),
            nightHalt:     pick(r, 'night_hlt_town', 'NightHalt', 'NightHaltTown'),
            soId:          num(pick(r, 'so_id', 'SOId')),
            soName:        pick(r, 'so_name', 'SOName'),
            rdsId:         num(pick(r, 'rds_id', 'RDSId')),
            rdsName:       pick(r, 'rds_name', 'RDSName', 'RDSSuperName'),
            routeCode:     routeCode,
            routeName:     pick(r, 'route_name', 'RouteName'),
            contactPerson: pick(r, 'cont_person', 'ContactPerson'),
            contactNo:     pick(r, 'cont_no', 'ContactNo'),
            damDestDate:   dateOnly(pick(r, 'dam_des_date', 'ddate', 'DamDesDate')),   // 'yyyy-mm-dd' or ''
            distance:      num(pick(r, 'dist', 'Distance')),
            os:            os || 'N',
            osFlag:        os.toUpperCase(),          // exactly as sent: 'Y' = Out Station, 'N' = Head Quarter, '' = not set
            townType:      pick(r, 'town_type', 'TownType'),
            autoFare:      num(pick(r, 'auto_fare', 'AutoFare')),
            busFare:       num(pick(r, 'bus_fare', 'BusFare')),
            taxiFare:      num(pick(r, 'taxi_fare', 'TaxiFare')),
            trainFare:     num(pick(r, 'train_fare', 'TrainFare')),
            otherFare:     num(pick(r, 'other_fare', 'OtherFare')),
            airFare:       num(pick(r, 'air_fare', 'AirFare')),
            totalFare:     num(pick(r, 'tot_fare', 'TotalFare')),
            fareType:      pick(r, 'fare_type', 'FareType'),
            daAmount:      num(pick(r, 'da_amt', 'DAAmt', 'DAAmount')),
            raw: r
        };
    }

    /* ---------- Save: POST FJPEntry/save-fjp ----------
       Body = { bmId | asmId | soId | isrId (only the lowest level selected), monthNo, yearNo,
                homeTownName, homeTown, excludeRoutes, rows[] }  (SaveFjpRequest / FjpRowDto) */
    function intOrNull(v) { var n = parseInt(v, 10); return isNaN(n) ? null : n; }

    function toSaveRow(r) {
        var mkt = r.type === 'market';
        return {
            fjp_date:       r.dateKey,
            particular:     r.particular,
            from_town:      r.fromTown || '',
            to_town:        r.toTown || '',
            rds_id:         mkt ? intOrNull(r.rdsId) : null,
            rds_name:       mkt ? (r.rdsName || '') : '',
            cont_person:    mkt ? (r.contactPerson || '') : '',
            cont_no:        mkt ? (r.contactNo || '') : '',
            route_code:     r.routeCode || '',
            route_name:     r.routeName || '',
            so_id:          mkt ? intOrNull(r.soId) : null,
            so_name:        mkt ? (r.soName || '') : '',
            night_hlt_town: r.nightHalt || '',
            dam_des_date:   mkt && r.damDestDate ? r.damDestDate : null,
            dist:           num(r.distance),
            os:             r.os || 'N',
            town_type:      r.townType || '',
            auto_fare:      num(r.autoFare),
            bus_fare:       num(r.busFare),
            train_fare:     num(r.trainFare),
            taxi_fare:      num(r.taxiFare),
            other_fare:     num(r.otherFare),
            air_fare:       num(r.airFare),
            tot_fare:       num(r.totalFare),
            fare_type:      r.fareType || '',
            da_amt:         num(r.daAmount)
        };
    }

    function buildSaveRequest(rows) {
        var f = getFilters(), h = state.header || {}, body = {};
        if (f.isr)      body.isrId = intOrNull(f.isr);
        else if (f.so)  body.soId  = intOrNull(f.so);
        else if (f.asm) body.asmId = intOrNull(f.asm);
        else if (f.bm)  body.bmId  = intOrNull(f.bm);
        body.monthNo = f.month;
        body.yearNo = f.year;
        body.homeTownName = String(pick(h, 'HomeTown_Name') || '');
        body.homeTown = String(pick(h, 'Home_Town') || '').toUpperCase();
        body.excludeRoutes = null;
        body.rows = $.map(rows, toSaveRow);
        return body;
    }

    function apiPost(url, body) {
        var d = $.Deferred();
        secureApiCall(url, 'POST', JSON.stringify(body), true).then(d.resolve, d.reject);
        return d.promise();
    }

    /* =================================================================
       Server calls (fall back to sample data when URL is null)
       ================================================================= */
    function getFilters() {
        return {
            bm: $('#ddlBM').val(), state: $('#ddlState').val(), asm: $('#ddlASM').val(), so: $('#ddlSO').val(),
            isr: $('#chkISR').is(':checked') ? ($('#ddlISR').val() || null) : null,
            month: +$('#ddlMonth').val(), year: +$('#ddlYear').val(),
            allSO: $('#chkFJPAllSO').is(':checked'), exception: $('input[name="FJPException"]:checked').val() || ''
        };
    }

    function ajax(url, data, method) {
        return $.ajax({ url: url, type: method || 'POST', data: data, dataType: 'json' });
    }

    // Same rule as the old page: the FJP shown is for the lowest level selected
    // (ISR, else SO, else ASM, else BM). Only that one id is sent.
    function ownerQuery(f) {
        if (f.isr) return 'isrID=' + encodeURIComponent(f.isr);
        if (f.so)  return 'soID=' + encodeURIComponent(f.so);
        if (f.asm) return 'asmID=' + encodeURIComponent(f.asm);
        if (f.bm)  return 'bmID=' + encodeURIComponent(f.bm);
        return null;
    }

    // secureApiCall (site.js) returns a native Promise; turn it into a jQuery promise.
    function apiGet(url) {
        var d = $.Deferred();
        secureApiCall(url, 'GET', null, true).then(d.resolve, d.reject);
        return d.promise();
    }

    // Header info that comes with the month: bike allowance, HQ, FJP period
    function renderMonthInfo(res) {
        var bike = (res && (res.bikeAllowance || res.BikeAllowance)) || null;
        var period = (res && (res.period || res.Period)) || null;

        if (bike) {
            var hq = pick(bike, 'HeadQtr');
            if (hq) $('#lblHQTown').text(hq);
            var appr = pick(bike, 'BikeApprove');
            var ok = appr === true || appr === 1 || appr === '1';
            $('#lblBikeAllowance').text(ok ? 'Approved' : 'Not Allowed').toggleClass('ok', ok);
            $('#lblBikeNote').prop('hidden', !ok);
        }

        if (period && pick(period, 'PeriodFrom')) {
            var pf = parseDate(pick(period, 'PeriodFrom')), pt = parseDate(pick(period, 'PeriodTo'));
            var fmt = function (d) { return d ? pad(d.getDate()) + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : '—'; };
            $('#lblFJPPeriod').text(fmt(pf) + ' – ' + fmt(pt));
        } else {
            $('#lblFJPPeriod').text('—');
        }
        // period.IsSubmit = 0 -> FJP still open: Delete buttons + "Submit FJP" are shown
        var sub = period ? pick(period, 'IsSubmit') : '';
        setMonthOpen(!!period && pick(period, 'PeriodFrom') !== '' && !(sub === true || sub === 1 || String(sub) === '1' || String(sub).toLowerCase() === 'true'));
    }

    function setMonthOpen(open) {
        state.monthOpen = !!open;
        // IsSubmit = 0 -> show, IsSubmit = 1 -> hide (inline display too, because .btn styles override [hidden])
        $('#btnSubmitFJP').prop('hidden', !state.monthOpen).css('display', state.monthOpen ? '' : 'none');
    }

    function resetMonthInfo() {
        $('#lblBikeAllowance').text('—').removeClass('ok');
        $('#lblBikeNote').prop('hidden', true);
        $('#lblFJPPeriod').text('—');
        setMonthOpen(false);
    }

    /* ---------- Towns for From / Closing / Night Halt (FJPEntry/get-head-qtr) ----------
       Same as the old page: option text = RDS_NAME, option value = RDS_TOWN. */
    var TOWN_SELECTS = ['ddlFromTown', 'ddlClosingTown', 'ddlNightHalt', 'ddlTransitFrom', 'ddlTransitTo', 'ddlTransitNightHalt'];

    function initTownSelects() {
        if (!$.fn.select2) return;
        var $parent = $('#fjpDrawer .fjp-drawer-panel');
        $.each(TOWN_SELECTS, function (_, id) {
            $('#' + id).select2({ width: '100%', placeholder: 'Select', allowClear: true, dropdownParent: $parent });
        });
    }

    /* ---------- SO Name (Market Work) = same list as the hierarchy SO dropdown (#ddlSO) ---------- */
    function syncSONames() {
        var $src = $('#ddlSO'), $dst = $('#ddlSOName');
        if (!$src.length || !$dst.length) return;
        var keep = $dst.val();
        var opts = ['<option value=""></option>'];
        $src.find('option').each(function () {
            if (!this.value) return;                          // skip blank / "Loading…" / "Failed to load"
            opts.push('<option value="' + esc(this.value) + '">' + esc($(this).text()) + '</option>');
        });
        $dst.html(opts.join(''));
        // keep the current pick, else default to the SO chosen in the filters
        var pickVal = keep && $dst.find('option[value="' + keep + '"]').length ? keep : ($src.val() || '');
        $dst.val(pickVal).trigger('change.select2');
        if ((pickVal || '') !== (keep || '')) loadRDS(pickVal || null);   // SO changed -> its RDS list
    }

    function initSONameSelect() {
        if ($.fn.select2) {
            $('#ddlSOName').select2({ width: '100%', placeholder: 'Select', allowClear: true, dropdownParent: $('#fjpDrawer .fjp-drawer-panel') });
        }
        var src = document.getElementById('ddlSO');
        if (src && window.MutationObserver) {
            // HierarchyDropdowns rebuilds #ddlSO's options asynchronously -> copy them whenever they change
            new MutationObserver(syncSONames).observe(src, { childList: true });
        }
        $('#ddlSO').on('change', syncSONames);
        syncSONames();
    }

    /* ---------- RDS Name (Market Work): FJPEntry/get-rds-super-byso?soId= ----------
       value = RDS_ID, text = RDS_DISPLAY ("name - id"), data-name = RDS_NAME (saved as rds_name).
       No SO picked -> called without soId. */
    var rdsSeq = 0, rdsCache = {};

    function fillRDS(list, keep) {
        var opts = ['<option value=""></option>'];
        $.each(list || [], function (_, x) {
            var id = pick(x, 'RDS_ID'), name = $.trim(pick(x, 'RDS_NAME'));
            if (id === '' || id == null) return;
            var text = pick(x, 'RDS_DISPLAY') || (name + ' - ' + id);
            var sup = String(pick(x, 'Super_Tag')).toUpperCase() === 'Y';
            opts.push('<option value="' + esc(id) + '" data-name="' + esc(name) + '" data-super="' + (sup ? 'Y' : 'N') + '">' + esc(text) + '</option>');
        });
        var $s = $('#ddlRDSName').html(opts.join(''));
        $s.val(keep && $s.find('option[value="' + keep + '"]').length ? keep : '').trigger('change.select2');
        if (!keep) toggleSubTown(false);                    // new RDS list -> no Super picked yet
    }

    function loadRDS(soId, keep) {
        var superOnly = !!getFilters().isr;                        // ISR FJP -> only Super RDS
        var seq = ++rdsSeq, k = (soId || '') + (superOnly ? '|super' : '');
        if (!CFG.urls.getRDSBySO) return $.Deferred().resolve().promise();
        if (rdsCache[k]) { fillRDS(rdsCache[k], keep); return $.Deferred().resolve().promise(); }

        $('#ddlRDSName').html('<option value="">Loading…</option>').trigger('change.select2');
        var qs = [];
        if (soId) qs.push('soId=' + encodeURIComponent(soId));
        if (superOnly) qs.push('superOnly=true');
        var url = CFG.urls.getRDSBySO + (qs.length ? '?' + qs.join('&') : '');
        return apiGet(url).done(function (res) {
            var list = $.isArray(res) ? res : (res && (res.data || res.Data)) || [];
            rdsCache[k] = list;
            if (seq === rdsSeq) fillRDS(list, keep);
        }).fail(function () {
            if (seq === rdsSeq) fillRDS([], null);
        });
    }

    // RDS name as saved in the fjp table (without the " - id" suffix)
    function selRDSName() {
        var $o = $('#ddlRDSName option:selected');
        return $o.val() ? ($o.data('name') || $o.text()) : '';
    }

    /* ---------- Sub Town for a Super RDS: FJPEntry/get-super-sub-town-by-super?rdsId= ----------
       Shown only when the selected RDS has Super_Tag = 'Y'. The sub town becomes the To Town
       (same as ddlsub on the old page). value = RDS_IDSUB, text / data-town = RDS_TOWNSUB. */
    var subSeq = 0;

    function isSuperRDS() { return $('#ddlRDSName option:selected').data('super') === 'Y'; }

    function toggleSubTown(show) {
        $('#fjpFields .fjp-field[data-field="subTown"]').prop('hidden', !show)
            .removeClass('is-invalid').find('.fjp-err').remove().end()
            .find('select').prop('disabled', !show);
        if (!show) $('#ddlSubTown').html('<option value=""></option>').val('').trigger('change.select2');
    }

    function fillSubTowns(list, keepTown) {
        var seen = {}, opts = ['<option value=""></option>'];
        $.each(list || [], function (_, x) {
            var town = $.trim(pick(x, 'RDS_TOWNSUB')), id = pick(x, 'RDS_IDSUB');
            if (!town || seen[town.toUpperCase()]) return;          // same town listed twice -> show once
            seen[town.toUpperCase()] = 1;
            opts.push('<option value="' + esc(id) + '" data-town="' + esc(town) + '">' + esc(town) + '</option>');
        });
        var $s = $('#ddlSubTown').html(opts.join(''));
        var t = $.trim(keepTown || '').toUpperCase();
        var $o = t ? $s.find('option').filter(function () { return String($(this).data('town') || '').toUpperCase() === t; }).first() : $();
        $s.val($o.length ? $o.val() : '').trigger('change.select2');
    }

    // Called when RDS Name changes (or after an edit pre-selects one)
    function onRDSChanged(keepTown) {
        var seq = ++subSeq;
        if (currentType() !== 'market' || !isSuperRDS() || !CFG.urls.getSuperSubTowns) {
            toggleSubTown(false);
            return $.Deferred().resolve().promise();
        }
        toggleSubTown(true);
        $('#ddlSubTown').html('<option value="">Loading…</option>').trigger('change.select2');
        return apiGet(CFG.urls.getSuperSubTowns + '?rdsId=' + encodeURIComponent($('#ddlRDSName').val()))
            .done(function (res) {
                if (seq !== subSeq) return;
                fillSubTowns($.isArray(res) ? res : (res && (res.data || res.Data)) || [], keepTown);
            })
            .fail(function () { if (seq === subSeq) fillSubTowns([], null); });
    }

    function selSubTown() {
        var $o = $('#ddlSubTown option:selected');
        return $o.val() ? String($o.data('town') || $o.text()) : '';
    }

    function initRDSSelect() {
        if ($.fn.select2) {
            var $parent = $('#fjpDrawer .fjp-drawer-panel');
            $('#ddlRDSName').select2({ width: '100%', placeholder: 'Select', allowClear: true, dropdownParent: $parent });
            $('#ddlSubTown').select2({ width: '100%', placeholder: 'Select sub town', allowClear: true, dropdownParent: $parent });
        }
        $('#ddlSOName').on('change', function () { loadRDS($(this).val() || null); });
        $('#ddlRDSName').on('change', function () { onRDSChanged(null); loadLastContact(); });
    }

    /* ---------- Leave Type: FJPEntry/get-leave-type-list?userId= ----------
       Called when the Leave type is clicked. userId = lowest level selected in the filters:
       SO -> soId, else ASM -> asmId, else BM -> bmId. */
    var leaveSeq = 0, LEAVE_DEFAULT = ['CL', 'PL', 'OD', 'ODA', 'Holiday'];

    function fillLeaveTypes(list, keep) {
        var $s = $('#ddlLeaveType'), seen = {}, opts = ['<option value="">Select</option>'];
        keep = $.trim(keep == null ? $s.val() : keep);
        $.each(list, function (_, v) {
            v = $.trim(v);
            if (!v || seen[v.toUpperCase()]) return;
            seen[v.toUpperCase()] = 1;
            opts.push('<option value="' + esc(v) + '">' + esc(v) + '</option>');
        });
        if (keep && !seen[keep.toUpperCase()]) opts.push('<option value="' + esc(keep) + '">' + esc(keep) + '</option>');   // saved type no longer offered
        $s.html(opts.join(''));
        $s.val(keep || '');
    }

    function loadLeaveTypes(keep) {
        var seq = ++leaveSeq, f = getFilters();
        var userId = f.so || f.asm || f.bm;
        if (!CFG.urls.getLeaveTypes || !userId) { fillLeaveTypes(LEAVE_DEFAULT, keep); return $.Deferred().resolve().promise(); }
        $('#ddlLeaveType').html('<option value="">Loading…</option>');
        return apiGet(CFG.urls.getLeaveTypes + '?userId=' + encodeURIComponent(userId)).done(function (res) {
            if (seq !== leaveSeq) return;
            var list = $.isArray(res) ? res : (res && (res.data || res.Data)) || [];
            fillLeaveTypes(list.length ? $.map(list, function (x) { return String(pick(x, 'LEAVE_TYPE')); }) : LEAVE_DEFAULT, keep);
        }).fail(function () { if (seq === leaveSeq) fillLeaveTypes(LEAVE_DEFAULT, keep); });
    }

    /* ---------- Contact Person / No: last FJP contact for the RDS ----------
       FJPEntry/get-last-fjp-contact-by-rds?rdsId=&soId= (SO selected) | &asmId= (ASM selected) | rdsId only (BM)
       Same as the old page (emp_code SO / ASM / BM). Runs only when the user picks an RDS. */
    var contactSeq = 0;

    function loadLastContact() {
        var seq = ++contactSeq, rdsId = $('#ddlRDSName').val();
        if (!CFG.urls.getLastContact || !rdsId || !/^\d+$/.test(rdsId)) return;
        var f = getFilters(), url = CFG.urls.getLastContact + '?rdsId=' + encodeURIComponent(rdsId);
        if (f.so) url += '&soId=' + encodeURIComponent(f.so);
        else if (f.asm) url += '&asmId=' + encodeURIComponent(f.asm);
        apiGet(url).done(function (res) {
            if (seq !== contactSeq || $('#ddlRDSName').val() !== rdsId) return;
            $('#txtContactPerson').val($.trim(pick(res || {}, 'cont_person') || ''));
            $('#txtContactNo').val($.trim(pick(res || {}, 'cont_no') || ''));
        });
    }

    // Select SO Name by SO id (value), falling back to the saved text
    function setSOName(r) {
        var $s = $('#ddlSOName'), id = r.soId ? String(r.soId) : '';
        if (id && !$s.find('option[value="' + id + '"]').length && r.soName) {
            $s.append($('<option>').val(id).text(r.soName));  // SO no longer in the list: keep the saved one visible
        }
        if (id) $s.val(id); else setByText('ddlSOName', r.soName);
        $s.trigger('change.select2');
    }

    function fillTowns(list) {
        var seen = {}, opts = ['<option value=""></option>'];
        $.each(list || [], function (_, t) {
            var name = $.trim(pick(t, 'RDS_NAME')), town = $.trim(pick(t, 'RDS_TOWN'));
            if (!town) return;
            var k = (name + '|' + town).toLowerCase();
            if (seen[k]) return;
            seen[k] = 1;
            opts.push('<option value="' + esc(town) + '">' + esc(name || town) + '</option>');
        });
        var html = opts.join('');
        $.each(TOWN_SELECTS, function (_, id) { $('#' + id).html(html).val('').trigger('change.select2'); });
    }

    // Selects the first option whose value (town) matches, ignoring case
    function setTown(id, town) {
        var $s = $('#' + id), t = $.trim(town || '').toLowerCase();
        if (!t) { $s.val('').trigger('change.select2'); return; }
        var $o = $s.find('option').filter(function () { return $.trim(this.value).toLowerCase() === t; }).first();
        if (!$o.length) $o = $('<option>').val(town).text(town).appendTo($s);   // saved town not in today's list
        $s.val($o.val()).trigger('change.select2');
    }

    function renderHeader(h) {
        if (!h) return;
        var hq = pick(h, 'Head_Qtr');
        if (hq) $('#lblHQTown').text(hq);
        var home = String(pick(h, 'Home_Town') || '').toUpperCase(), homeName = pick(h, 'HomeTown_Name');
        $('#lblHomeTown').text(home === 'Y' ? ('Y' + (homeName ? ' · ' + homeName : '')) : (home || '—'));
    }

    var hqSeq = 0;
    function loadHeadQtr(f) {
        var seq = ++hqSeq;
        var stateName = f.state ? $.trim($('#ddlState option:selected').text()) : '';
        state.header = null;
        if (!CFG.urls.getHeadQtr || !stateName) { fillTowns([]); return; }

        var q = 'State=' + encodeURIComponent(stateName) + '&MonthNo=' + f.month + '&YearNo=' + f.year;
        if (f.bm)  q += '&BM_ID=' + encodeURIComponent(f.bm);
        if (f.asm) q += '&ASM_ID=' + encodeURIComponent(f.asm);
        if (f.so)  q += '&SO_ID=' + encodeURIComponent(f.so);

        apiGet(CFG.urls.getHeadQtr + '?' + q).done(function (res) {
            if (seq !== hqSeq) return;                       // selection changed meanwhile
            state.header = (res && (res.header || res.Header)) || null;   // HomeTown_Name / SO_Relocation for TA & DA
            renderHeader(state.header);
            fillTowns(res && (res.towns || res.Towns));
        }).fail(function () {
            if (seq === hqSeq) fillTowns([]);
        });
    }

    /* ---------- Lock: FJP period not defined -> no plans can be added ---------- */
    var NO_PERIOD_MSG = 'FJP period is not defined for the selected month and year.';

    function setLock(msg) {
        state.lockMsg = msg || null;
        var locked = !!state.lockMsg;
        $('#fjpApp, #fjpDrawer').toggleClass('is-locked', locked);
        $('#fjpLockBanner').prop('hidden', !locked).find('span').text(state.lockMsg || '');
        $('#btnAddPlan, #btnAddList, #btnSavePlan').prop('disabled', locked);
        if (locked) { state.pending = []; $('#fjpPlanForm').prop('hidden', true); }
    }

    function isLocked() {
        if (state.lockMsg) { toast(state.lockMsg, 'error'); return true; }
        return false;
    }

    var loadSeq = 0;
    function loadMonth() {
        var f = getFilters();
        var seq = ++loadSeq;
        state.year = f.year; state.month = f.month;

        var req;
        if (CFG.urls.getMonthPlans) {
            loadHeadQtr(f);
            var owner = ownerQuery(f);
            if (!owner) {                                    // nothing selected yet: empty calendar
                setLock(null);
                state.records = []; indexRecords(); resetMonthInfo(); renderAll();
                return $.Deferred().resolve().promise();
            }
            req = apiGet(CFG.urls.getMonthPlans + '?MonthNo=' + f.month + '&YearNo=' + f.year + '&' + owner);
        } else {
            req = Sample.month(f.year, f.month);
        }

        $('#fjpCalLoading').prop('hidden', false);
        return req.done(function (res) {
            if (seq !== loadSeq) return;                     // a newer load started meanwhile
            var rows = $.isArray(res) ? res
                : (res && (res.plans || res.Plans || res.data || res.Data || res.list || res.List)) || [];
            state.records = $.map(rows, mapRecord).filter(function (r) { return r.date; });
            indexRecords();
            if (CFG.urls.getMonthPlans) {
                renderMonthInfo(res);
                // No FJP period for this month -> lock adding (API message, or our default text)
                var period = res && !$.isArray(res) ? (res.period || res.Period) : null;
                var apiMsg = res && !$.isArray(res) ? pick(res, 'message') : '';
                var noPeriod = !period || !pick(period, 'PeriodFrom') || /period is not defined/i.test(apiMsg);
                setLock(noPeriod ? (apiMsg || NO_PERIOD_MSG) : null);
                if (noPeriod) toast(state.lockMsg, 'error');
            }
            renderAll();
        }).fail(function (xhr) {
            if (seq !== loadSeq) return;
            var msg = (xhr && xhr.responseJSON && (xhr.responseJSON.message || xhr.responseJSON.Message)) ||
                (xhr && typeof xhr.responseText === 'string' && /period is not defined/i.test(xhr.responseText) ? NO_PERIOD_MSG : '') ||
                'Could not load FJP records. Please try again.';
            setLock(/period is not defined/i.test(msg) ? msg : null);
            state.records = []; indexRecords(); resetMonthInfo(); renderAll();
            toast(msg, 'error');
        }).always(function () {
            if (seq === loadSeq) $('#fjpCalLoading').prop('hidden', true);
        });
    }

    function indexRecords() {
        state.byDate = {};
        $.each(state.records, function (_, r) {
            var k = key(r.date);
            (state.byDate[k] = state.byDate[k] || []).push(r);
        });
    }

    /* =================================================================
       Rendering – calendar, stats, legend, month list
       ================================================================= */
    function renderAll() {
        $('#fjpCalTitle').text(MONTHS[state.month - 1] + ' ' + state.year);
        renderCalendar();
        renderStats();
        renderList();
        if (state.selected && isOpen()) renderDay();
    }

    function renderLegend() {
        var html = $.map(TYPE_ORDER, function (t) {
            var i = PLAN_TYPES[t];
            return '<span class="fjp-legend-item"><span class="fjp-dot" style="background:var(--t-' + i.css + ')"></span>' + i.label + '</span>';
        }).join('');
        $('#fjpLegend').html(html);
    }

    function renderCalendar() {
        var first = new Date(state.year, state.month - 1, 1);
        var offset = (first.getDay() + 6) % 7;                // Monday first
        var start = new Date(state.year, state.month - 1, 1 - offset);
        var daysInMonth = new Date(state.year, state.month, 0).getDate();
        var cells = Math.ceil((offset + daysInMonth) / 7) * 7;
        var todayKey = key(new Date());
        var html = [];

        for (var i = 0; i < cells; i++) {
            var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
            var k = key(d);
            var inMonth = d.getMonth() === state.month - 1;
            var plans = inMonth ? (state.byDate[k] || []) : [];
            var cls = ['fjp-day'];
            if (!inMonth) cls.push('is-other');
            if (k === todayKey) cls.push('is-today');
            if (d.getDay() === 0) cls.push('is-sunday');
            if (k === state.selected) cls.push('is-selected');
            if (!plans.length) cls.push('is-empty');
            if (plans.length && plans.every(function (p) { return p.type === 'leave'; })) cls.push('is-leave');

            var body = '';
            if (inMonth) {
                var shown = plans.slice(0, 2);
                body += $.map(shown, function (p) {
                    var t = typeInfo(p.type);
                    var where = p.type === 'leave' ? p.particular.replace(/^leave-?/i, '') : (p.toTown || p.nightHalt || '');
                    return '<div class="fjp-pill t-' + t.css + ' ' + t.bg + '"><b>' + esc(p.type === 'leave' ? 'Leave' : t.label) + '</b>' +
                           (where ? '<span>· ' + esc(where) + '</span>' : '') + '</div>';
                }).join('');
                if (plans.length > 2) body += '<div class="fjp-more">+' + (plans.length - 2) + ' more</div>';

                var dots = $.map(plans, function (p) { return '<span class="fjp-dot" style="background:var(--t-' + typeInfo(p.type).css + ')"></span>'; }).join('');
                var dist = 0, fare = 0;
                $.each(plans, function (_, p) { dist += p.distance; fare += p.totalFare; });
                body += '<div class="fjp-day-foot">' +
                        '<span>' + (plans.length && dist ? dist + ' km · ' + money(fare) : '') + '</span>' +
                        '<span class="fjp-day-add"><i class="fa-solid fa-plus"></i> Add</span></div>';
                var top = '<div class="fjp-day-top"><span class="fjp-day-num">' + d.getDate() + '</span>' +
                          (plans.length ? '<span class="fjp-count" title="' + plans.length + ' plan(s)">' + plans.length + '</span>' : '') +
                          '<span class="fjp-dots">' + dots + '</span></div>';
                html.push('<div class="' + cls.join(' ') + '" data-date="' + k + '" tabindex="0" role="button" aria-label="' +
                          d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + plans.length + ' plans">' + top + body + '</div>');
            } else {
                html.push('<div class="' + cls.join(' ') + '"><div class="fjp-day-top"><span class="fjp-day-num">' + d.getDate() + '</span></div></div>');
            }
        }
        $('#fjpCalGrid').html(html.join(''));
    }

    function totals(rows) {
        var t = { plans: rows.length, distance: 0, fare: 0, da: 0 };
        $.each(rows, function (_, r) { t.distance += r.distance; t.fare += r.totalFare; t.da += r.daAmount; });
        return t;
    }

    function renderStats() {
        var t = totals(state.records), leave = 0, days = 0, work = 0, hq = 0, os = 0;
        // Counted per day. A day with any os='Y' plan is Out Station; otherwise any os='N' plan makes it Head Quarter.
        $.each(state.byDate, function (_, rows) {
            days++;
            if (rows.every(function (r) { return r.type === 'leave'; })) { leave++; return; }
            work++;
            if (rows.some(function (r) { return r.osFlag === 'Y'; })) os++;
            else if (rows.some(function (r) { return r.osFlag === 'N'; })) hq++;
        });
        $('#statDays').text(days);
        $('#statWorkDays').text(work);
        $('#statHQ').text(hq);
        $('#statOS').text(os);
        $('#statPlans').text(t.plans);
        $('#statLeave').text(leave);
        $('#statDistance').text(t.distance.toLocaleString('en-IN') + ' km');
        $('#statFare').text(money(t.fare));
        $('#statDA').text(money(t.da));
    }

    function renderList() {
        var rows = state.records.slice().sort(function (a, b) { return a.date - b.date; });
        var html = $.map(rows, function (r) {
            return '<tr><td>' + r.date.toLocaleDateString('en-GB') + '</td><td>' + dash(r.particular) + '</td><td>' + dash(r.fromTown) +
                '</td><td>' + dash(r.toTown) + '</td><td>' + dash(r.nightHalt) + '</td><td>' + dash(r.rdsName) + '</td><td>' + dash(r.contactPerson) +
                '</td><td>' + dash(r.contactNo) + '</td><td>' + dash(r.soName) + '</td><td>' + dash(r.routeName) + '</td><td class="num">' + r.distance +
                '</td><td>' + esc(r.os) + '</td><td>' + dash(r.townType) + '</td><td class="num">' + r.autoFare + '</td><td class="num">' + r.busFare +
                '</td><td class="num">' + r.taxiFare + '</td><td class="num">' + r.trainFare + '</td><td class="num">' + r.otherFare +
                '</td><td class="num">' + r.totalFare + '</td><td>' + dash(r.fareType) + '</td><td class="num">' + r.daAmount + '</td></tr>';
        }).join('');
        var t = totals(rows);
        var $tbl = $('#tblFJPMonth');
        $tbl.find('tbody').html(html || '<tr><td colspan="21" class="text-center">No FJP records for this month.</td></tr>');
        $tbl.find('tfoot').remove();
        if (rows.length) {
            $tbl.append('<tfoot><tr><td colspan="10">Total</td><td class="num">' + t.distance + '</td><td colspan="7"></td><td class="num">' +
                t.fare + '</td><td></td><td class="num">' + t.da + '</td></tr></tfoot>');
        }
    }

    /* =================================================================
       Day drawer
       ================================================================= */
    function isOpen() { return $('#fjpDrawer').hasClass('open'); }

    function openDay(k) {
        state.selected = k;
        state.pending = [];
        resetForm();
        renderDay();
        $('#fjpCalGrid .fjp-day').removeClass('is-selected').filter('[data-date="' + k + '"]').addClass('is-selected');
        $('#fjpDrawer').addClass('open').attr('aria-hidden', 'false');
        $('body').css('overflow', 'hidden');
        // open the form straight away on an empty day (not when the month is locked)
        if (!state.lockMsg && !(state.byDate[k] || []).length) showForm();
        $(document).trigger('fjp:date-selected', [k]);
    }

    function closeDay() {
        $('#fjpDrawer').removeClass('open').attr('aria-hidden', 'true');
        $('body').css('overflow', '');
        $('#fjpCalGrid .fjp-day').removeClass('is-selected');
        state.selected = null;
    }

    function shiftDay(delta) {
        var d = fromKey(state.selected);
        d.setDate(d.getDate() + delta);
        if (d.getMonth() + 1 !== state.month || d.getFullYear() !== state.year) {
            setMonth(d.getFullYear(), d.getMonth() + 1).done(function () { openDay(key(d)); });
        } else {
            openDay(key(d));
        }
    }

    function renderDay() {
        var d = fromKey(state.selected);
        var rows = state.byDate[state.selected] || [];
        var t = totals(rows);

        $('#fjpDrawerWeekday').text(WEEKDAYS[d.getDay()]);
        $('#fjpDrawerDate').text(d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear());
        $('#hdnFJPDate').val(state.selected);
        $('#dayPlans').text(t.plans);
        $('#dayDistance').text(t.distance + ' km');
        $('#dayFare').text(money(t.fare));
        $('#dayDA').text(money(t.da));

        $('#fjpDayPlans').html(rows.length
            ? $.map(rows, function (r, i) { return planCard(r, i, false); }).join('')
            : '<div class="fjp-empty"><i class="fa-regular fa-calendar-plus"></i> No plan saved for this date yet.</div>');

        $('#btnAddPlan').toggle(CFG.allowMultiplePerDay || !rows.length);
        renderPending();
    }

    function planCard(r, idx, pending) {
        var t = typeInfo(r.type);
        var isLeave = r.type === 'leave';
        var html = '<div class="fjp-plan t-' + t.css + (pending ? ' is-pending' : '') + (r.id && r.id === state.editingId ? ' is-editing' : '') + '" data-idx="' + idx + '">' +
            '<div class="fjp-plan-head"><span class="fjp-type-tag ' + t.bg + '">' + esc(t.label) + '</span>' +
            '<span class="fjp-plan-title">' + dash(r.particular) + '</span><div class="fjp-plan-actions">' +
            (pending
                ? '<button type="button" class="act-del act-remove-pending" title="Remove">&#215;</button>'
                : (state.monthOpen && !r.isSubmit                                  // Edit / Delete only while IsSubmit = 0
                    ? '<button type="button" class="act-edit" title="Edit">Edit</button>' +
                      '<button type="button" class="act-del" title="Delete">Delete</button>'
                    : '')) +
            '</div></div>';

        if (!isLeave) {
            html += '<div class="fjp-route">' + dash(r.fromTown) + ' <span class="arr">&rarr;</span> ' + dash(r.toTown) +
                    (r.nightHalt ? ' <span class="nh"><i class="fa-solid fa-bed"></i> Night halt: ' + esc(r.nightHalt) + '</span>' : '') + '</div>' +
                '<div class="fjp-kv">' +
                    '<div class="span-2"><span>RDS / Super</span><b>' + dash(r.rdsName) + '</b></div>' +
                    '<div><span>Route</span><b>' + dash(r.routeName) + '</b></div>' +
                    '<div class="span-2"><span>SO Name</span><b>' + dash(r.soName) + '</b></div>' +
                    '<div><span>Town type</span><b>' + dash(r.townType) + '</b></div>' +
                    '<div><span>Contact person</span><b>' + dash(r.contactPerson) + '</b></div>' +
                    '<div><span>Contact no.</span><b>' + dash(r.contactNo) + '</b></div>' +
                    (r.type === 'market' ? '<div><span>Dam. Dest. Date</span><b>' + dash(r.damDestDate ? fmtDMY(r.damDestDate) : '') + '</b></div>' : '') +
                    '<div><span>OS (Y/N)</span><b>' + dash(r.os) + '</b></div>' +
                '</div>';
        }
        html += '<div class="fjp-fares">' +
            fare('Dist', r.distance) + fare('Auto', r.autoFare) + fare('Bus', r.busFare) + fare('Taxi', r.taxiFare) +
            fare('Train', r.trainFare) + fare('Other', r.otherFare) +
            (r.airFare ? fare('Air', r.airFare) : '') +
            fare('Total fare', r.totalFare, true) + '<div><span>Fare type</span><b>' + dash(r.fareType) + '</b></div>' +
            fare('D.A', r.daAmount, true) + '</div></div>';
        return html;
    }
    function fare(lbl, v, hl) { return '<div' + (hl ? ' class="hl"' : '') + '><span>' + lbl + '</span><b>' + num(v) + '</b></div>'; }

    function renderPending() {
        $('#fjpPendingWrap').prop('hidden', !state.pending.length);
        $('#fjpPending').html($.map(state.pending, function (r, i) { return planCard(r, i, true); }).join(''));
    }

    /* =================================================================
       Entry form
       ================================================================= */
    function renderTypePicker() {
        $('#fjpTypePicker').html($.map(TYPE_ORDER, function (t) {
            var i = PLAN_TYPES[t];
            return '<label class="fjp-type-chip t-' + i.css + '"><input type="radio" name="PlanType" value="' + t + '"/>' +
                   '<span class="fjp-dot" style="background:var(--t-' + i.css + ')"></span><span class="fjp-chip-txt">' + i.label + '</span></label>';
        }).join(''));
    }

    function showForm() {
        if (isLocked()) return;
        $('#fjpPlanForm').prop('hidden', false);
        setTimeout(function () {
            var el = document.getElementById('fjpPlanForm');
            if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
    }

    function resetForm() {
        var form = document.getElementById('fjpPlanForm');
        if (form) form.reset();
        $.each(TOWN_SELECTS, function (_, id) { $('#' + id).val('').trigger('change.select2'); });   // reset() doesn't redraw Select2
        $('#ddlSOName').val($('#ddlSO').val() || '').trigger('change.select2');                    // default = SO chosen in filters
        loadRDS($('#ddlSOName').val() || null);                                                     // RDS list for that SO (or all, if none)
        state.editingId = null;
        state.lastTADA = null;
        $('#hdnFJPId').val('');
        $('#fjpFormTitle').text('New plan');
        $('#btnSavePlan span').text('Save');
        $('#btnAddList').show();
        $('#fjpTypePicker .fjp-type-chip').removeClass('active');
        $('#fjpPlanForm .fjp-field').removeClass('is-invalid').find('.fjp-err').remove();
        applyType(null);
        fillTADA({});
        $('#fjpPlanForm').prop('hidden', true);
    }

    function currentType() { return $('input[name="PlanType"]:checked').val() || null; }
    function withTransit() { return !!currentType() && $('#chkTransit').is(':checked'); }

    function applyType(t) {
        var info = PLAN_TYPES[t];
        var tr = !!info && $('#chkTransit').is(':checked');
        var fields = info ? info.fields.concat(tr ? TRANSIT_FIELDS : []) : [];
        $('#fjpTypePicker .fjp-type-chip').removeClass('active').has('input[value="' + t + '"]').addClass('active');
        $('#fjpTypeHint').toggle(!info);
        $('#fjpTransitToggle').prop('hidden', !info);
        $('#fjpFields').prop('hidden', !info);
        $('#fjpFields .fjp-field').each(function () {
            var show = fields.indexOf($(this).data('field')) > -1;
            $(this).prop('hidden', !show).find('select,input').prop('disabled', !show);
        });
        // Sub Town is listed for Market Work but only shown for a Super RDS
        if (t === 'market') onRDSChanged(selSubTown()); else toggleSubTown(false);
        // Leave has no TA/DA of its own, but Leave + Transit has the transit fare
        $('#fjpTADA').prop('hidden', !info || (!!info.noTADA && !tr));
        $(document).trigger('fjp:plan-type-changed', [t]);   // hook for existing dropdown loaders
    }

    function fillTADA(v) {
        v = v || {};
        $('#tdFromTown').text(v.fromTown || '—');
        $('#tdToTown').text(v.toTown || '—');
        $('#tdNightTown').text(v.nightHalt || '—');
        $('#tdHeadQtr').text(v.headQtr || '—');
        $('#tdBmApproved').text(v.bmApproved === true || v.bmApproved === 1 || v.bmApproved === '1' ? 'Yes'
            : (v.bmApproved === false || v.bmApproved === 0 || v.bmApproved === '0') ? 'No' : '—');
        $('#tdMessage').text(v.message || '').prop('hidden', !v.message);
        $('#tdDesignation').text(v.designation || '—');
        $('#tdDistance').text(num(v.distance));
        $('#ddlOS').val(v.os || 'N');                 // hidden value saved with the plan
        $('#tdOS').text(v.os || 'N');                 // read-only display (comes from the API's HQ_OS)
        $('#tdTownType').text(v.townType || '—');
        $('#tdAutoFare').text(num(v.autoFare));
        $('#tdBusFare').text(num(v.busFare));
        $('#tdTaxiFare').text(num(v.taxiFare));
        $('#tdTrainFare').text(num(v.trainFare));
        $('#tdOtherFare').text(num(v.otherFare));
        $('#txtAirFare').val(num(v.airFare));
        $('#tdTotalFare').text(num(v.totalFare));
        $('#tdTransitFare').text(num(v.transitFare));
        $('#tdTransitFareBox').prop('hidden', !num(v.transitFare));
        $('#tdFareType').text(v.fareType || '—');
        $('#tdDA').text(num(v.daAmount));
    }

    function selText(id) { var $o = $('#' + id + ' option:selected'); return $o.val() ? $o.text() : ''; }

    function validate() {
        var ok = true, t = currentType();
        $('#fjpPlanForm .fjp-field').removeClass('is-invalid').find('.fjp-err').remove();
        if (!t) { toast('Please select a plan type.', 'error'); return false; }
        $('#fjpFields .fjp-field:not([hidden])').each(function () {
            var $in = $(this).find('select,input');
            var v = $.trim($in.val() || '');
            var bad = ($in.prop('required') && !v) || ($in.attr('pattern') && v && !new RegExp('^' + $in.attr('pattern') + '$').test(v));
            if (bad) {
                ok = false;
                $(this).addClass('is-invalid').append('<div class="fjp-err">' + ($in.prop('required') && !v ? 'Required' : 'Invalid value') + '</div>');
            }
        });
        if (!ok) toast('Please fill the highlighted fields.', 'error');
        return ok;
    }

    // Reads the form into a row object (display + payload)
    function readForm() {
        var t = currentType(), info = PLAN_TYPES[t], tada = state.lastTADA || {};
        var leave = $.trim(selText('ddlLeaveType').replace(/\+\s*transit/gi, ''));   // never carry "+Transit" inside the leave type
        var tr = withTransit();
        // Leave + Transit has no towns of its own -> the transit towns are saved (as on the old page)
        var useTransitTowns = t === 'transit' || (t === 'leave' && tr);
        var toTown = useTransitTowns ? ($('#ddlTransitTo').val() || '')
                   : t === 'market' ? (selSubTown() || selRDSName().split(',')[1] || '')   // Super: sub town, else "Name, Town, State" -> Town
                   : t === 'newarea' ? $('#txtNewTown').val()
                   : t === 'leave' ? ''
                   : ($('#ddlClosingTown').val() || '');          // value = RDS_TOWN (text is the RDS name)
        // particular, same as the old page: "Market Work+Transit", "Leave-CL+Transit", "Transit+New Area Explore"
        var particular = t === 'leave' ? 'Leave-' + leave : info.label;
        if (tr && t !== 'transit') particular = t === 'newarea' ? 'Transit+' + info.label : particular + '+Transit';
        return {
            id: state.editingId,
            dateKey: state.selected,
            date: fromKey(state.selected),
            type: t,
            hasTransit: tr,
            particular: particular,
            fromTown: useTransitTowns ? ($('#ddlTransitFrom').val() || '') : t === 'leave' ? '' : ($('#ddlFromTown').val() || ''),
            toTown: $.trim(toTown),
            closingTown: $('#ddlClosingTown').val(),
            soId: $('#ddlSOName').val() || '',
            soName: selText('ddlSOName'),
            rdsId: $('#ddlRDSName').val() || '',
            subTown: selSubTown(),
            subTownId: $('#ddlSubTown').val() || '',
            rdsName: selRDSName(),
            marketName: selText('ddlMarketName'),
            nightHalt: useTransitTowns ? ($('#ddlTransitNightHalt').val() || '') : (t === 'newarea' || t === 'leave') ? '' : ($('#ddlNightHalt').val() || ''),
            newTown: t === 'newarea' ? $.trim($('#txtNewTown').val()) : '',
            transitFrom: $('#ddlTransitFrom').val(), transitTo: $('#ddlTransitTo').val(), transitNightHalt: $('#ddlTransitNightHalt').val(),
            leaveType: $('#ddlLeaveType').val(),
            contactPerson: $('#txtContactPerson').val(),
            contactNo: $('#txtContactNo').val(),
            damDestDate: t === 'market' ? ($('#txtDamDestDate').val() || '') : '',
            routeCode: tada.routeCode || '',
            routeName: tada.routeName || '',
            os: $('#ddlOS').val(),
            townType: tada.townType || '',
            distance: num(tada.distance), autoFare: num(tada.autoFare), busFare: num(tada.busFare), taxiFare: num(tada.taxiFare),
            trainFare: num(tada.trainFare), otherFare: num(tada.otherFare), airFare: num($('#txtAirFare').val()),
            totalFare: num(tada.totalFare), transitFare: num(tada.transitFare), fareType: tada.fareType || '', daAmount: num(tada.daAmount)
        };
    }

    function editPlan(r) {
        resetForm();
        state.editingId = r.id;
        $('#hdnFJPId').val(r.id);
        $('#fjpFormTitle').text('Edit plan · ' + r.particular);
        $('#btnSavePlan span').text('Update');
        $('#btnAddList').hide();
        $('input[name="PlanType"][value="' + r.type + '"]').prop('checked', true);
        $('#chkTransit').prop('checked', !!r.hasTransit && r.type !== 'transit');
        applyType(r.type);
        // Select values by visible text (your dropdowns may hold IDs as values)
        // From / Closing / Night Halt hold the town as value (text = RDS name)
        setTown('ddlFromTown', r.fromTown); setTown('ddlNightHalt', r.nightHalt); setTown('ddlClosingTown', r.toTown);
        setSOName(r);
        // load that SO's RDS list, then select the saved RDS by id
        var rdsKeep = r.rdsId ? String(r.rdsId) : '';
        loadRDS($('#ddlSOName').val() || null, rdsKeep).always(function () {
            var $s = $('#ddlRDSName');
            if (rdsKeep && !$s.find('option[value="' + rdsKeep + '"]').length && r.rdsName) {
                $s.append($('<option>').val(rdsKeep).attr('data-name', r.rdsName).text(r.rdsName + ' - ' + rdsKeep));   // RDS no longer in the list
                $s.val(rdsKeep).trigger('change.select2');
            } else if (!rdsKeep) {
                setByText('ddlRDSName', r.rdsName);
            }
            if (r.type === 'market') onRDSChanged(r.toTown);  // Super RDS -> load sub towns and select the saved To Town
        });
        // Only one set of towns is saved per row, so the transit dropdowns are pre-filled from them
        if (r.hasTransit) { setTown('ddlTransitFrom', r.fromTown); setTown('ddlTransitTo', r.toTown); setTown('ddlTransitNightHalt', r.nightHalt); }
        if (r.type === 'leave') loadLeaveTypes($.trim(String(r.particular).replace(/^leave-?/i, '').replace(/\+\s*transit/gi, '')));   // "Leave-W/O+Transit" -> "W/O"
        $('#txtContactPerson').val(r.contactPerson);
        $('#txtContactNo').val(r.contactNo);
        $('#txtDamDestDate').val(r.damDestDate || '');
        $('#txtNewTown').val(r.type === 'newarea' ? (r.toTown || '') : '');
        state.lastTADA = r;
        fillTADA(r);
        renderDay();
        showForm();
        $(document).trigger('fjp:edit-plan', [r]);   // hook: load dependent dropdowns, then re-select
    }
    function setByText(id, text) {
        if (!text) return;
        var $s = $('#' + id), $o = $s.find('option').filter(function () { return $.trim($(this).text()) === $.trim(text); });
        if ($o.length) $s.val($o.first().val());
    }

    /* ---------- Actions ---------- */
    // Only the lowest selected level is sent: ISR_ID, else SO_ID, else ASM_ID, else BM_ID
    function ownerIdParam(f) {
        if (f.isr) return 'ISR_ID=' + encodeURIComponent(f.isr);
        if (f.so)  return 'SO_ID=' + encodeURIComponent(f.so);
        if (f.asm) return 'ASM_ID=' + encodeURIComponent(f.asm);
        if (f.bm)  return 'BM_ID=' + encodeURIComponent(f.bm);
        return null;
    }

    // FJPEntry/get-da-ta-bm-asm-so-isr response -> TA/DA values
    function mapTADA(res) {
        var r = (res && (res.data || res.Data)) || res || {};
        var fares = {
            autoFare:  num(pick(r, 'Journey_Auto')),
            busFare:   num(pick(r, 'Journey_Bus')),
            taxiFare:  num(pick(r, 'Journey_Taxi')),
            trainFare: num(pick(r, 'Journey_Train')),
            otherFare: num(pick(r, 'Journey_Others')),
            airFare:   num(pick(r, 'Journey_Air'))
        };
        var total = pick(r, 'Journey_Total');
        var bm = r.BmApproved !== undefined ? r.BmApproved : r.bmApproved;
        return $.extend(fares, {
            fromTown:    pick(r, 'FromTown'),
            toTown:      pick(r, 'ToTown'),
            nightHalt:   pick(r, 'NightTown'),
            headQtr:     pick(r, 'HeadQtr') || pick(state.header, 'Head_Qtr'),
            bmApproved:  bm == null ? null : bm,
            fcId:        pick(r, 'FC_ID'),
            designation: pick(r, 'DesigCode') || pick(state.header, 'Desig_Code'),
            distance:    num(pick(r, 'Dist_Km')),
            os:          String(pick(r, 'HQ_OS') || 'N').toUpperCase() === 'Y' ? 'Y' : 'N',
            townType:    pick(r, 'TownType'),
            totalFare:   total !== '' ? num(total)
                         : fares.autoFare + fares.busFare + fares.taxiFare + fares.trainFare + fares.otherFare + fares.airFare,
            fareType:    pick(r, 'FareType'),
            daAmount:    num(pick(r, 'DA_Amt')),
            message:     pick(r, 'Message')
        });
    }

    // One call to get-da-ta-bm-asm-so-isr for a From / To / Night Halt set
    function tadaCall(from, to, night, rdsId, owner) {
        var h = state.header || {};
        var q = 'FromTown=' + encodeURIComponent(from || '') +
                '&ToTown=' + encodeURIComponent(to || '') +
                '&NightTown=' + encodeURIComponent(night || '') +
                '&' + owner;
        if (rdsId && /^\d+$/.test(rdsId)) q += '&RDS_ID=' + rdsId;
        if (pick(h, 'HomeTown_Name')) q += '&HomeTownName=' + encodeURIComponent(pick(h, 'HomeTown_Name'));
        if (pick(h, 'SO_Relocation')) q += '&SO_Relocation=' + encodeURIComponent(pick(h, 'SO_Relocation'));
        return apiGet(CFG.urls.getTADA + '?' + q).then(mapTADA);
    }

    var FARE_KEYS = ['autoFare', 'busFare', 'taxiFare', 'trainFare', 'otherFare', 'airFare'];

    // Plan + Transit: the transit fare is ADDED to the plan's fares; D.A, OS, distance etc. stay as per the plan.
    // Leave + Transit (no plan TA/DA): fares from the transit leg, D.A = 0.
    function addTransitFare(base, tv) {
        var v = base ? $.extend({}, base) : $.extend({}, tv, { daAmount: 0 });
        if (base) {
            $.each(FARE_KEYS, function (_, k) { v[k] = num(base[k]) + num(tv[k]); });
            v.totalFare = num(base.totalFare) + num(tv.totalFare);
        }
        v.transitFare = num(tv.totalFare);
        if (tv.message && tv.message !== v.message) v.message = (v.message ? v.message + ' | ' : '') + 'Transit: ' + tv.message;
        return v;
    }

    function getTADA() {
        if (!validate()) return;
        var t = currentType(), tr = withTransit();
        if (PLAN_TYPES[t].noTADA && !tr) return;
        var form = readForm();
        var req;

        if (CFG.urls.getTADA) {
            var owner = ownerIdParam(getFilters());
            if (!owner) { toast('Select BM, ASM, SO or ISR first.', 'error'); return; }
            var hasBase = !PLAN_TYPES[t].noTADA;
            var baseReq = hasBase
                ? tadaCall(form.fromTown, form.toTown, form.nightHalt, t === 'market' ? $('#ddlRDSName').val() : '', owner)
                : $.Deferred().resolve(null).promise();
            var trReq = tr
                ? tadaCall($('#ddlTransitFrom').val(), $('#ddlTransitTo').val(), $('#ddlTransitNightHalt').val(), '', owner)
                : $.Deferred().resolve(null).promise();
            req = $.when(baseReq, trReq).then(function (base, tv) { return tv ? addTransitFare(base, tv) : base; });
        } else {
            req = Sample.tada(form).then(function (res) { return $.extend(mapRecord(res), { designation: pick(res, 'Designation') }); });
        }

        var $b = $('#btnGetTADA'); busy($b, true);
        $.when(req).done(function (v) {
            v = v || {};
            var air = num($('#txtAirFare').val());
            if (air && !v.transitFare) v.airFare = air;
            state.lastTADA = v;
            $('#fjpTADA').prop('hidden', false);
            fillTADA(v);
        }).fail(function (xhr) {
            var msg = (xhr && xhr.responseJSON && (xhr.responseJSON.message || xhr.responseJSON.Message)) || 'Could not get TA & DA.';
            toast(msg, 'error');
        }).always(function () { busy($b, false); });
    }

    function addToList() {
        if (isLocked() || !validate()) return;
        if (!CFG.allowMultiplePerDay && ((state.byDate[state.selected] || []).length + state.pending.length) >= 1) {
            toast('Only one plan is allowed per day.', 'error'); return;
        }
        state.pending.push(readForm());
        renderPending();
        var keepType = currentType();
        resetForm();
        showForm();
        $('input[name="PlanType"][value="' + keepType + '"]').prop('checked', true);
        applyType(keepType);
        toast('Added to list. Click Save to store it.', 'success');
    }

    function save() {
        if (isLocked()) return;
        var isUpdate = !!state.editingId;
        var rows = state.pending.slice();
        // A filled-in form that wasn't "added to list" is saved as well
        if (currentType()) {
            if (!validate()) return;
            rows.push(readForm());
        }
        if (!rows.length) { toast('Nothing to save. Select a plan type first.', 'error'); return; }

        var f = getFilters();
        if (CFG.urls.savePlans && !(f.isr || f.so || f.asm || f.bm)) { toast('Select BM, ASM, SO or ISR first.', 'error'); return; }

        var $b = $('#btnSavePlan'); busy($b, true);
        // save-fjp replaces the plan for each date sent (old page: delete by date, then insert), so it also handles an edit
        var url = (isUpdate && CFG.urls.updatePlan) || CFG.urls.savePlans;
        var req = url ? apiPost(url, buildSaveRequest(rows)) : Sample.save(rows, isUpdate);

        $.when(req).done(function (res) {
            if (res && (res.success === false || res.Success === false)) {
                toast(res.message || res.Message || 'Save failed.', 'error'); return;
            }
            toast((res && (res.message || res.Message)) || (isUpdate ? 'Plan updated.' : 'Plan saved.'), 'success');
            state.pending = [];
            var k = state.selected;
            resetForm();
            loadMonth().done(function () { state.selected = k; renderDay(); });
        }).fail(function (xhr) {
            var j = xhr && xhr.responseJSON;
            toast((j && (j.message || j.Message)) || 'Save failed. Please try again.', 'error');
        }).always(function () { busy($b, false); });
    }

    // "Submit FJP" for the month (shown only while period.IsSubmit = 0)
    function submitMonth() {
        if (!state.monthOpen) return;
        if (!CFG.urls.submitMonth) { toast('Submit API is not configured yet.', 'error'); return; }
        if (!state.records.length) { toast('No FJP saved for this month.', 'error'); return; }
        var req = buildSaveRequest([]);
        var body = { bmId: req.bmId, asmId: req.asmId, soId: req.soId, isrId: req.isrId, monthNo: req.monthNo, yearNo: req.yearNo };
        if (!(body.bmId || body.asmId || body.soId || body.isrId)) { toast('Select BM, ASM, SO or ISR first.', 'error'); return; }
        confirmBox('Submit FJP?', 'After submitting, plans for ' + MONTHS[state.month - 1] + ' ' + state.year + ' can no longer be deleted.', 'Yes, submit').then(function (yes) {
            if (!yes) return;
            var $b = $('#btnSubmitFJP'); busy($b, true);
            apiPost(CFG.urls.submitMonth, body).done(function (res) {
                if (res && (res.success === false || res.Success === false)) { toast(res.message || res.Message || 'Submit failed.', 'error'); return; }
                toast((res && (res.message || res.Message)) || 'FJP submitted.', 'success');
                loadMonth();
            }).fail(function (xhr) {
                var j = xhr && xhr.responseJSON;
                toast((j && (j.message || j.Message)) || 'Submit failed.', 'error');
            }).always(function () { busy($b, false); });
        });
    }

    // DELETE FJPEntry/delete-fjp-day-plan?fjpDate=&monthNo=&yearNo=&bmId|asmId|soId|isrId= (only the lowest level selected)
    // The API removes the whole day's plan for that employee.
    function deleteUrl(r) {
        var f = getFilters(), owner = f.isr ? 'isrId=' + encodeURIComponent(f.isr)
                                    : f.so  ? 'soId='  + encodeURIComponent(f.so)
                                    : f.asm ? 'asmId=' + encodeURIComponent(f.asm)
                                    : f.bm  ? 'bmId='  + encodeURIComponent(f.bm) : null;
        if (!owner) return null;
        // month / year of the plan row itself (the FJP period can fall in a different month than the filter)
        var m = intOrNull(pick(r.raw, 'month_no', 'MonthNo')) || (r.date.getMonth() + 1);
        var y = intOrNull(pick(r.raw, 'year_no', 'YearNo')) || r.date.getFullYear();
        return CFG.urls.deletePlan + '?fjpDate=' + encodeURIComponent(key(r.date)) + '&monthNo=' + m + '&yearNo=' + y + '&' + owner;
    }

    function apiDelete(url) {
        var d = $.Deferred();
        secureApiCall(url, 'DELETE', null, true).then(d.resolve, d.reject);
        return d.promise();
    }

    function remove(r) {
        if (!state.monthOpen) return;   // IsSubmit = 1 -> no delete
        var url = CFG.urls.deletePlan ? deleteUrl(r) : '';
        if (CFG.urls.deletePlan && !url) { toast('Select BM, ASM, SO or ISR first.', 'error'); return; }
        confirmBox('Delete this day plan?', 'The plan for ' + r.date.toLocaleDateString('en-GB') + ' (' + r.particular + ') will be removed.').then(function (yes) {
            if (!yes) return;
            var req = url ? apiDelete(url) : Sample.remove(r);
            $.when(req).done(function (res) {
                if (res && (res.success === false || res.Success === false)) { toast(res.message || res.Message || 'Delete failed.', 'error'); return; }
                toast((res && (res.message || res.Message)) || 'Plan deleted.', 'success');
                var k = state.selected;
                loadMonth().done(function () { state.selected = k; renderDay(); });
            }).fail(function (xhr) {
                var j = xhr && xhr.responseJSON;
                toast((j && (j.message || j.Message)) || 'Delete failed.', 'error');
            });
        });
    }

    /* ---------- Month navigation (keeps Month/Year dropdowns in sync) ---------- */
    function setMonth(y, m) {
        if (!$('#ddlYear option[value="' + y + '"]').length) $('#ddlYear').append('<option value="' + y + '">' + y + '</option>');
        $('#ddlYear').val(y);
        $('#ddlMonth').val(m);
        return loadMonth();
    }
    function moveMonth(delta) {
        var d = new Date(state.year, state.month - 1 + delta, 1);
        setMonth(d.getFullYear(), d.getMonth() + 1);
    }

    /* =================================================================
       Events
       ================================================================= */
    function bind() {
        $('#btnShow').on('click', loadMonth);
        $('#btnPrevMonth').on('click', function () { moveMonth(-1); });
        $('#btnNextMonth').on('click', function () { moveMonth(1); });
        $('#btnToday').on('click', function () { var n = new Date(); setMonth(n.getFullYear(), n.getMonth() + 1); });

        $('#fjpCalGrid').on('click', '.fjp-day[data-date]', function () { openDay($(this).data('date')); })
            .on('keydown', '.fjp-day[data-date]', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDay($(this).data('date')); }
            });

        $('#fjpDrawer').on('click', '[data-close="drawer"]', closeDay);
        $(document).on('keydown', function (e) { if (e.key === 'Escape' && isOpen()) closeDay(); });
        $('#btnPrevDay').on('click', function () { shiftDay(-1); });
        $('#btnNextDay').on('click', function () { shiftDay(1); });

        $('#btnAddPlan').on('click', function () { resetForm(); showForm(); });
        $('#btnCancelPlan').on('click', function () { resetForm(); renderDay(); });
        $('#fjpTypePicker').on('change', 'input[name="PlanType"]', function () {
            applyType(this.value); state.lastTADA = null; fillTADA({});
            if (this.value === 'leave') loadLeaveTypes('');   // Leave clicked -> fresh list for the selected BM / ASM / SO
        });
        // "Add Transit" on top of the chosen plan -> show the transit towns; fares must be fetched again
        $('#chkTransit').on('change', function () { applyType(currentType()); state.lastTADA = null; fillTADA({}); });
        $('#btnGetTADA').on('click', getTADA);
        $('#btnAddList').on('click', addToList);
        $('#btnSavePlan').on('click', save);

        $('#fjpDayPlans').on('click', '.act-edit', function () {
            editPlan((state.byDate[state.selected] || [])[$(this).closest('.fjp-plan').data('idx')]);
        }).on('click', '.act-del', function () {
            remove((state.byDate[state.selected] || [])[$(this).closest('.fjp-plan').data('idx')]);
        });
        $('#fjpPending').on('click', '.act-remove-pending', function () {
            state.pending.splice($(this).closest('.fjp-plan').data('idx'), 1);
            renderPending();
        });

        // clear field error as the user fixes it
        $('#fjpPlanForm').on('change input', 'select,input', function () {
            $(this).closest('.fjp-field').removeClass('is-invalid').find('.fjp-err').remove();
        });

        $('.fjp-toggle-btn').on('click', function () {
            var v = $(this).data('view');
            $('.fjp-toggle-btn').removeClass('active'); $(this).addClass('active');
            $('#fjpCalendarView').prop('hidden', v !== 'calendar');
            $('#fjpListView').prop('hidden', v !== 'list');
        });

        // Print: prints the month list (print CSS hides the calendar and drawer).
        $('#btnPrint').on('click', function () { window.print(); });
        $('#btnSubmitFJP').on('click', submitMonth);
    }

    /* =================================================================
       Sample data (used only while FJP_CONFIG.urls are null)
       ================================================================= */
    var Sample = (function () {
        var rows = null;
        function seed(y, m) {
            var mm = m + '/';
            function r(d, part, from, to, nh, rds, so, route, dist, town, auto, other, total, da) {
                return { FJPId: y + '' + m + d + part.length, Date: mm + d + '/' + y + ' 12:00:00 AM', Particular: part, FromTown: from, ToTown: to, NightHalt: nh,
                    RDSName: rds, SOName: so, RouteName: route, Distance: dist, OS: 'N', TownType: town, AutoFare: auto, BusFare: 0, TaxiFare: 0,
                    TrainFare: 0, OtherFare: other, TotalFare: total, FareType: '', DAAmt: da };
            }
            return [
                r(1, 'Leave-W/O', '', '', '', '', '', '', 0, '-', 0, 0, 0, 0),
                r(2, 'Market Work', 'Garia', 'Kasibati', 'Garia', 'Maity Enterprise,Kasibati,West bengal', 'MRINMOY CHATTERJEE,DIAMOND HARBOUR - 100003158', 'SERPUR', 23, '', 0, 63, 63, 375),
                r(3, 'Market Work', 'Garia', 'Harberia', 'Garia', 'Maa Tara Enterprise,Hatberia,West Bengal', 'TAPAS KUMAR MONDAL,BUDGE BUDGE - 100039246', 'CHATTA 1', 40, '', 100, 0, 100, 375),
                r(4, 'Market Work', 'Garia', 'TALDI', 'Garia', 'Chaitali Bhandar,Taldi,West Bengal', 'TANMAY MONDAL,CANNING - 100090361', 'GHUTIARY SARIF', 36, '', 0, 99, 99, 375),
                r(5, 'Market Work', 'Garia', 'Budge Budge', 'Garia', 'Agarwal Agency,Budge Budge,West Bengal', 'TAPAS KUMAR MONDAL,BUDGE BUDGE - 100039246', 'SHYAMPUR', 30, '', 100, 10, 110, 375),
                r(6, 'MRM', 'Garia', 'Kolkata', 'Garia', '', '', '', 12, '', 0, 100, 100, 375),
                r(7, 'MRM', 'Garia', 'Kolkata', 'Garia', '', '', '', 12, '', 0, 100, 100, 375),
                r(8, 'Leave-W/O', '', '', '', '', '', '', 0, '-', 0, 0, 0, 0),
                r(9, 'Leave-PL', '', '', '', '', '', '', 0, '-', 0, 0, 0, 0),
                r(10, 'Market Work', 'Garia', 'Budge Budge', 'Garia', 'Agarwal Agency,Budge Budge,West Bengal', 'TAPAS KUMAR MONDAL,BUDGE BUDGE - 100039246', 'NUNGHI STN. ROAD', 30, '', 100, 10, 110, 375),
                r(11, 'Leave-Holiday', '', '', '', '', '', '', 0, '-', 0, 0, 0, 0),
                r(12, 'Primary Closing', 'Garia', 'Kolkata', 'Garia', '', '', '', 14, '', 0, 100, 100, 375),
                r(12, 'Market Work', 'Garia', 'Sonarpur', 'Garia', 'Abhaya Trading Centre,Sonarpur,West Bengal', 'SUMIT YADAV,GARIA - 100045512', 'RAJPUR', 9, '', 40, 0, 40, 0),
                r(13, 'Transit', 'Garia', 'Fatepur', 'Fatepur', '', '', '', 0, '', 0, 0, 0, 375),
                r(14, 'New Area Explore', 'Garia', 'Baruipur', 'Garia', '', '', '', 18, '', 60, 0, 60, 375),
                r(16, 'MMRM', 'Garia', 'Kolkata', 'Garia', '', '', '', 12, '', 0, 100, 100, 375),
                r(17, 'Market Work', 'Garia', 'Kasibati', 'Garia', 'Maity Enterprise,Kasibati,West bengal', 'MRINMOY CHATTERJEE,DIAMOND HARBOUR - 100003158', 'SERPUR', 23, '', 0, 63, 63, 375),
                r(18, 'Market Work', 'Garia', 'TALDI', 'Garia', 'Chaitali Bhandar,Taldi,West Bengal', 'TANMAY MONDAL,CANNING - 100090361', 'GHUTIARY SARIF', 36, '', 0, 99, 99, 375),
                r(22, 'Leave-W/O', '', '', '', '', '', '', 0, '-', 0, 0, 0, 0)
            ];
        }
        function later(v) { var d = $.Deferred(); setTimeout(function () { d.resolve(v); }, 250); return d.promise(); }
        return {
            month: function (y, m) {
                if (!rows || rows._k !== y + '-' + m) { rows = (y === 2026 && m === 11) ? seed(y, m) : []; rows._k = y + '-' + m; }
                return later(rows.slice());
            },
            tada: function (f) {
                // Demo values only – your real Get TA & DA endpoint returns the actual figures.
                return later({ Designation: 'ASM', Distance: 0, OS: f.os, TownType: '', AutoFare: 0, BusFare: 0, TaxiFare: 0, TrainFare: 0, OtherFare: 0, TotalFare: 0, FareType: '', DAAmt: 295 });
            },
            save: function (list, isUpdate) {
                $.each(list, function (_, f) {
                    var o = { FJPId: f.id || ('n' + Date.now() + Math.random()), Date: f.dateKey, Particular: f.particular, FromTown: f.fromTown, ToTown: f.toTown,
                        NightHalt: f.nightHalt, RDSName: f.rdsName, ContactPerson: f.contactPerson, ContactNo: f.contactNo, SOName: f.soName, RouteName: f.routeName,
                        Distance: f.distance, OS: f.os, TownType: f.townType, AutoFare: f.autoFare, BusFare: f.busFare, TaxiFare: f.taxiFare, TrainFare: f.trainFare,
                        OtherFare: f.otherFare, AirFare: f.airFare, TotalFare: f.totalFare, FareType: f.fareType, DAAmt: f.daAmount };
                    if (isUpdate) { for (var i = 0; i < rows.length; i++) if (rows[i].FJPId == f.id) rows[i] = o; }
                    else rows.push(o);
                });
                return later({ success: true });
            },
            remove: function (r) { rows = $.grep(rows, function (x) { return x.FJPId != r.id; }).concat([]); rows._k = state.year + '-' + state.month; return later({ success: true }); },
            fillDropdowns: function () {
                function fill(id, items) {
                    var $s = $('#' + id); if ($s.find('option').length > 1) return;
                    $.each(items, function (i, t) { $s.append('<option value="' + (i + 1) + '">' + t + '</option>'); });
                }
                // BM / State / ASM / SO are loaded for real by HierarchyDropdowns (see initHierarchy).
                var towns = ['Garia', 'Kolkata', 'Sonarpur', 'Baruipur', 'Budge Budge', 'Fatepur', 'Kasibati'];
                $.each(['ddlFromTown', 'ddlClosingTown', 'ddlNightHalt', 'ddlTransitFrom', 'ddlTransitTo', 'ddlTransitNightHalt'], function (_, id) { fill(id, towns); });
                fill('ddlMarketName', ['Baruipur Bazar', 'Garia Station Market']);
                $('#lblHQTown').text('GARIA'); $('#lblHomeTown').text('Y · FATEPUR');
                $('#lblBikeAllowance').text('Approved').addClass('ok'); $('#lblBikeNote').prop('hidden', false);
            }
        };
    })();

    /* =================================================================
       Hierarchy dropdowns (BM -> State -> ASM -> SO) + ISR
       Same Select2 cascade as Fare Chart:
         Markup: Views/Shared/_HierarchyDropdowns.cshtml
         Logic : wwwroot/js/Shared/HierarchyDropdowns.js
       ISR list: GET FareChartMaster/get-active-isr-si-by-asm?asmId=&action=ISR -> [{ ID, NAME }]
       ================================================================= */
    var ISR_LIST_API = 'FareChartMaster/get-active-isr-si-by-asm';
    var isrReq = 0;

    function isISR() { return $('#chkISR').is(':checked'); }

    function setISROptions(list) {
        var $d = $('#ddlISR').empty().append('<option value=""></option>');
        $.each(list || [], function (_, x) { $d.append($('<option>').val(x.ID).text(x.NAME)); });
        $d.val('').prop('disabled', !(list && list.length)).trigger('change.select2');
    }

    function loadISR() {
        var req = ++isrReq;
        setISROptions([]);
        if (!isISR() || typeof window.secureApiCall !== 'function') return;
        var asm = HierarchyDropdowns.get().asm;
        if (!asm) return;                                   // ISR list needs an ASM

        secureApiCall(ISR_LIST_API + '?asmId=' + encodeURIComponent(asm) + '&action=ISR', 'GET')
            .then(function (r) {
                if (req !== isrReq) return;                 // ASM changed meanwhile
                var list = (Array.isArray(r) ? r : (r && r.data) || []).slice()
                    .sort(function (a, b) { return String(a.NAME).localeCompare(String(b.NAME)); });
                setISROptions(list);
                if (!list.length && window.iziToast) iziToast.info({ title: '', message: 'No active ISR for this ASM', position: 'topRight' });
            })
            .catch(function () { if (req === isrReq) setISROptions([]); });
    }

    function initHierarchy() {
        if (typeof window.HierarchyDropdowns === 'undefined' || !$.fn.select2) return;

        // Any level change reloads the month for the lowest level selected.
        // Debounced: one pick can cascade (single-option levels auto-select).
        var timer = null;
        function scheduleLoad() {
            clearTimeout(timer);
            timer = setTimeout(function () { if (CFG.urls.getMonthPlans) loadMonth(); }, 300);
        }
        function levelChanged() { $('#lblHQTown').text('—'); resetMonthInfo(); loadISR(); scheduleLoad(); }

        HierarchyDropdowns.init({
            onBMChange: levelChanged,
            onStateChange: levelChanged,
            onASMChange: levelChanged,
            onSOChange: function (soId, $opt) {
                $('#lblHQTown').text(($opt && $opt.data('hq')) || '—');
                resetMonthInfo();
                scheduleLoad();
            }
        });

        $('#ddlISR').select2({ placeholder: 'Select ISR', allowClear: true, width: '100%' });
        $('#ddlISR').on('change', function () {
            scheduleLoad();
            loadRDS($('#ddlSOName').val() || null);   // ISR picked / cleared -> Super-only RDS list on / off
        });

        $('#chkISR').on('change', function () {
            $('#isrCol').prop('hidden', !this.checked);
            if (this.checked && !HierarchyDropdowns.get().asm && window.iziToast)
                iziToast.warning({ title: '', message: 'Select an ASM to load ISRs', position: 'topRight' });
            loadISR();
            scheduleLoad();
            loadRDS($('#ddlSOName').val() || null);
        });
    }

    /* =================================================================
       Init
       ================================================================= */
    $(function () {
        if (!$('#fjpApp').length) return;
        initHierarchy();
        initTownSelects();
        initRDSSelect();
        initSONameSelect();
        renderLegend();
        renderTypePicker();
        bind();
        if (!CFG.urls.getMonthPlans) Sample.fillDropdowns();
        loadMonth();
    });

    // Small public surface so existing scripts can refresh the calendar after their own actions.
    window.FJPCalendar = { reload: loadMonth, openDay: openDay, closeDay: closeDay, mapRecord: mapRecord, planTypes: PLAN_TYPES };

})(jQuery, window);