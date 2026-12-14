/* =====================================================================
   TE Report – Travel Expense Report PDF (pdfmake)
   ---------------------------------------------------------------------
   Builds the monthly TER PDF (same layout as the legacy Crystal report
   Rpt_TER_new_BM / Rpt_TER_new_12) from the response of
   GET FJPEntry/get-ter-report.

   window.TerPdfReport.build(data, logoDataUrl) -> pdfmake document
   window.TerPdfReport.fileName(data)            -> "TE Report_NAME_11_2026"
   window.TerPdfReport.loadLogo(url)             -> Promise<dataUrl|null>
   ===================================================================== */
(function(window) {
    'use strict';

    var INK = '#111827', MUTED = '#4b5563', LINE = '#9ca3af', HEAD_BG = '#fef9c3', LEAVE_BG = '#f3f4f6', TOTAL_BG = '#fde68a';

    /* ---------- formatting ---------- */
    function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
    function int(v) { return Math.round(num(v)).toLocaleString('en-IN'); }
    function dec(v) { return num(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function txt(v) { return v == null ? '' : String(v).trim(); }

    // "2026-11-01T00:00:00" -> "01/11/2026" (string split: no timezone shift)
    function date(v) {
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
        return m ? m[3] + '/' + m[2] + '/' + m[1] : txt(v);
    }

    // The API sends totalDistance = null; the legacy report doubled the
    // one-way distance for market days ('N') and kept it as-is otherwise.
    function totalDistance(d) {
        if (d.totalDistance != null) return num(d.totalDistance);
        return String(d.isOutstation).toUpperCase() === 'N' ? num(d.oneWayDistance) * 2 : num(d.oneWayDistance);
    }

    function isLeave(d) { return /^leave/i.test(txt(d.townCovered)); }

    /* ---------- table ---------- */
    function th(text, opts) {
        var c = { text: text, style: 'th' };
        for (var k in opts || {}) c[k] = opts[k];
        return c;
    }

    function headerRows() {
        var r2 = { rowSpan: 2 };
        var row1 = [
            th('Date', r2), th('Town Covered', r2), th('Market Covered as per FJP', r2), th('Market Covered as per Punch', r2),
            th('Prod. Calls', r2), th('Sec. Sale Last Month', r2), th('Sec. Sale Current Month', r2),
            th('Travel From (Town)', r2), th('Travel To (Town)', r2), th('Night Halt Town', r2),
            th('One Way Dist. (Km)', r2), th('Total Dist. (Km)', r2),
            th('Fare Break-Up', { colSpan: 5 }), {}, {}, {}, {},
            th('Total Fare', r2), th('Daily Allowance', r2), th('Tel. / Misc. Exp.', r2)
        ];
        var row2 = [{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            th('Auto'), th('Bus'), th('S/Taxi'), th('Train'), th('Air'),
            {}, {}, {}];
        return [row1, row2];
    }

    function bodyRow(d, idx, monthlyMisc) {
        var fill = isLeave(d) ? LEAVE_BG : null;
        function c(text, align) { var o = { text: text, style: 'td', alignment: align || 'left' }; if (fill) o.fillColor = fill; return o; }
        function n(text) { return c(text, 'right'); }
        return [
            c(date(d.reportDate), 'center'),
            c(txt(d.townCovered)),
            c(txt(d.marketAsPerFjp)),
            c(txt(d.marketAsPerPunch)),
            n(int(d.productiveCalls)),
            n(dec(d.lastMonthSale)),
            n(dec(d.currentMonthSale)),
            c(txt(d.travelFrom)),
            c(txt(d.travelTo)),
            c(txt(d.nightHaltTown)),
            n(int(d.oneWayDistance)),
            n(int(totalDistance(d))),
            n(int(d.fareAuto)),
            n(int(d.fareBus)),
            n(int(d.fareTaxi)),
            n(int(d.fareTrain)),
            n(int(d.fareAir)),
            n(int(d.totalFare)),
            n(int(d.daAmount)),
            // the monthly telephone / misc amount is shown once, on the first day
            n(idx === 0 ? int(monthlyMisc) : '')
        ];
    }

    function totalsRow(t) {
        function n(v) { return { text: v, style: 'tdTotal', alignment: 'right', fillColor: TOTAL_BG }; }
        return [
            { text: 'Total', style: 'tdTotal', alignment: 'right', colSpan: 10, fillColor: TOTAL_BG }, {}, {}, {}, {}, {}, {}, {}, {}, {},
            n(int(t.oneWay)), n(int(t.total)),
            n(int(t.auto)), n(int(t.bus)), n(int(t.taxi)), n(int(t.train)), n(int(t.air)),
            n(int(t.fare)), n(int(t.da)), n(int(t.misc))
        ];
    }

    var gridLayout = {
        hLineWidth: function() { return 0.4; },
        vLineWidth: function() { return 0.4; },
        hLineColor: function() { return LINE; },
        vLineColor: function() { return LINE; },
        paddingLeft: function() { return 2; },
        paddingRight: function() { return 2; },
        paddingTop: function() { return 1; },
        paddingBottom: function() { return 0.6; }
    };

    /* ---------- totals ---------- */
    function totals(data) {
        var days = data.days || [], s = data.summary || {}, h = data.header || {};
        var t = { oneWay: 0, total: 0, auto: 0, bus: 0, taxi: 0, train: 0, air: 0, fare: 0, da: 0 };
        days.forEach(function(d) {
            t.oneWay += num(d.oneWayDistance); t.total += totalDistance(d);
            t.auto += num(d.fareAuto); t.bus += num(d.fareBus); t.taxi += num(d.fareTaxi);
            t.train += num(d.fareTrain); t.air += num(d.fareAir);
            t.fare += num(d.totalFare); t.da += num(d.daAmount);
        });
        // prefer the server's figures when it sends them
        if (s.totalOneWayDistance) t.oneWay = num(s.totalOneWayDistance);
        if (s.totalDistance) t.total = num(s.totalDistance);
        if (s.totalFare) t.fare = num(s.totalFare);
        if (s.totalDa) t.da = num(s.totalDa);
        t.misc = s.telephoneMisc != null ? num(s.telephoneMisc) : num(h.monthlyMiscAllowance);
        t.costPerKm = num(s.fareCostPerKm) || (t.total ? t.fare / t.total : 0);
        t.claimed = s.totalAmountClaimed != null ? num(s.totalAmountClaimed) : 0;
        return t;
    }

    /* ---------- footer blocks ---------- */
    function miscTable(data, t) {
        var s = data.summary || {}, m = data.misc || {};
        function pick(a, b) { return a != null ? a : b; }
        var rows = [
            ['Relocation Allowance', pick(s.relocationAllowance, m.relocationAllowance)],
            ['Printing Stationary & Courier', pick(s.printingAllowance, m.printingAllowance)],
            ['Conveyance Allowance', pick(s.conveyanceAllowance, m.conveyanceAllowance)],
            ['Incentive Allowance', pick(s.incentiveAllowance, m.incentiveAllowance)],
            ['Meeting Charges', pick(s.meetingCharges, m.meetingCharges)],
            ['Special Allowance', pick(s.specialAllowance, m.specialAllowance)]
        ].map(function(r) {
            return [{ text: r[0], style: 'td' }, { text: int(r[1]), style: 'td', alignment: 'right' }];
        });
        rows.push([{ text: 'Fare Cost per KM.', style: 'tdTotal' }, { text: dec(t.costPerKm), style: 'tdTotal', alignment: 'right' }]);
        rows.push([
            { text: 'Total Amount Claimed :', style: 'tdTotal', fillColor: TOTAL_BG },
            { text: int(t.claimed), style: 'tdTotal', alignment: 'right', fillColor: TOTAL_BG }
        ]);
        return { table: { widths: ['*', 60], body: rows }, layout: gridLayout };
    }

    function countLine(label, value) {
        return { columns: [{ text: label, width: 110, style: 'label' }, { text: String(num(value)), style: 'value' }], margin: [0, 0, 0, 1] };
    }

    /* =================================================================
       ASM / SO layout (legacy Crystal Rpt_TER_new_12 / Rpt_TER_new_passed)
       ================================================================= */
    var FIELD_WIDTHS = [36, 46, 32, 30, 30, 30, 24, "*", "*", "*", 24, 26, 24, 20, 20, 22, 22, 20, 22, 26, 26, 30, 32];

    function isOs(d) { return txt(d.isOutstation).toUpperCase() === 'Y'; }
    function ext(a, b) { for (var k in b || {}) a[k] = b[k]; return a; }

    // Difference % between mobile order booking and DWR delivery.
    // Legacy: 0 when nothing delivered; -100 when delivered but not booked; rounded half away from zero.
    function diffPct(order, delivery) {
        order = num(order); delivery = num(delivery);
        if (!delivery) return 0;
        var p = (order - delivery) / delivery * 100;
        return p < 0 ? -Math.round(-p) : Math.round(p);
    }

    // Leave day: "Leave-..." in Town Covered, or a leave type on the attendance
    // (e.g. CL taken on a planned "Market Work" day) - legacy counts both as leave.
    function isLeaveDay(d) { return isLeave(d) || !!txt(d.leaveType); }

    // NHT HLT MATCH: day-end punch inside the night-halt town (blank when there is no punch)
    function nhtMatch(d) {
        var loc = txt(d.dayEndLocation).toLowerCase(), nht = txt(d.nightHaltTown).toLowerCase();
        if (!loc) return '';
        return nht && loc.indexOf(nht) > -1 ? 'Y' : 'N';
    }

    // Bike column (legacy Crystal formula, ASM / SO):
    //   if bike_approve then
    //       if {@dist} > 140 then auto + bus + other + taxi + train + air
    //       else {@dist} * bike_rate_per
    //   else 0
    // {@dist} = the Total Distance column (one-way x 2 on market days).
    function bikeAmount(d, rate) {
        debugger;
        if (!d.bikeApprove) return 0;
        var dist = totalDistance(d);
        if (dist > 140) {
            return num(d.fareAuto) + num(d.fareBus) + num(d.fareOther) +
                   num(d.fareTaxi) + num(d.fareTrain) + num(d.fareAir);
        }
        return dist * num(rate);
    }

    // Total Fare column (ASM / SO, claimed version):
    //   if bike_approve and {@dist} <= 140                         -> {@bike_fare}
    //   else if amt2 = 0                                           -> 0
    //   else if dest_from = nht_hlt_town (nht not blank)
    //           and dest_from <> to_town                           -> 2 x sum of fares
    //   else if (is_present or rem has "Transit")
    //           and rem has Market Work / Primary Closing / MMRM / MRM / Transit / New area explore
    //           and rds_town = nht_hlt_town                        -> sum of fares
    //   else                                                       -> amt2
    // Field mapping (DataTable1 -> API):
    //   rem -> remarks, rds_town -> rdsTown, dest_from -> travelFrom, nht_hlt_town -> nightHaltTown,
    //   is_present -> isPresent (falls back to "not a leave day"), amt2 -> amt2 (falls back to totalFare),
    //   {@bike_fare} -> {@dist} x bike rate (same as the Bike column when {@dist} <= 140).
    // Crystal {DataTable1.is_present}: uses the API's isPresent when sent,
    // otherwise "not a leave day" (no Leave-... and no leave type on the attendance).
    function isPresent(d) { return d.isPresent != null ? !!d.isPresent : !isLeaveDay(d); }

    // DA column (legacy Crystal formula, ASM / SO, claimed version):
    //   if is_present then
    //       if town_type = 'Y' and os_da > 0 and amt1 > 0 -> os_da
    //       else if town_type = 'Y' and os_da = 0        -> 0
    //       else                                         -> amt1
    //   else 0
    // Field mapping: town_type -> isOutstation (FJP.os), os_da -> osDa (SP x_os_da), amt1 -> daAmount (FJP.da_amt)
    function daAmount(d) {
        if (!isPresent(d)) return 0;
        var os = isOs(d), osDa = num(d.osDa), amt1 = num(d.daAmount);
        if (os && osDa > 0 && amt1 > 0) return osDa;
        if (os && osDa === 0) return 0;
        return amt1;
    }

    var FARE_WORK_TYPES =['Market Work', 'Primary Closing', 'MMRM', 'MRM', 'Transit', 'New area explore'];

    function sameTown(a, b) { return txt(a).toLowerCase() === txt(b).toLowerCase(); }

    function fareSum(d) {
        return num(d.fareAuto) + num(d.fareBus) + num(d.fareOther) +
               num(d.fareTaxi) + num(d.fareTrain) + num(d.fareAir);
    }

    function totalFareAmount(d, rate) {
        var dist = totalDistance(d);
        if (d.bikeApprove && dist <= 140) return dist * num(rate);          // {@bike_fare}

        var rem = txt(d.remarks);
        var present = isPresent(d);
        var amt2 = d.amt2 != null ? num(d.amt2) : num(d.totalFare);
        var nht = txt(d.nightHaltTown);
        // return trip: started from the night-halt town and went to another town -> fare x 2
        // API sent no fare for the day (e.g. "NO PUNCH") -> nothing to claim
        if (amt2 === 0) return 0;

        var fromIsNht = nht !== '' && sameTown(d.travelFrom, nht) && !sameTown(d.travelFrom, d.travelTo);
        // checked first: it must win over the rds_town = nht_hlt_town rule
        // (e.g. Midnapore -> KHARAGPUR, NHT Midnapore, RDS Midnapore -> 2 x 90 = 180)
        if (fromIsNht) return 2 * fareSum(d);

        if (present || rem.indexOf('Transit') > -1) {
            var workDay = FARE_WORK_TYPES.some(function(w) { return rem.indexOf(w) > -1; });
            if (workDay && sameTown(d.rdsTown, nht)) return fareSum(d);
        }
        return amt2;
    }

    // H.Q. / outstation / leave days and average productive calls
    function counts(data) {
        var c = { hq: 0, os: 0, leave: 0, calls: 0, callDays: 0 };
        (data.days || []).forEach(function(d) {
            if (isLeaveDay(d)) c.leave++;
            else if (isOs(d)) c.os++;
            else c.hq++;
            if (num(d.productiveCalls) > 0) { c.calls += num(d.productiveCalls); c.callDays++; }
        });
        c.avgCalls = c.callDays ? Math.round(c.calls / c.callDays) : 0;
        return c;
    }

    function fieldTotals(data) {
        var h = data.header || {}, s = data.summary || {}, m = data.misc || {}, passed = !!h.isPassed;
        var t = { order: 0, delivery: 0, oneWay: 0, total: 0, auto: 0, bus: 0, taxi: 0, train: 0, bike: 0, others: 0, fare: 0, da: 0 };
        (data.days || []).forEach(function(d) {
            t.order += num(d.orderValue); t.delivery += num(d.currentMonthSale);
            t.oneWay += num(d.oneWayDistance); t.total += totalDistance(d);
            t.auto += num(d.fareAuto); t.bus += num(d.fareBus); t.taxi += num(d.fareTaxi); t.train += num(d.fareTrain);
            t.bike += bikeAmount(d, h.bikeRatePerKm);
            t.others += num(d.fareOther) + num(d.fareAir);
            t.fare += passed ? num(d.actualFare) : totalFareAmount(d, h.bikeRatePerKm);
            t.da += passed ? num(d.actualDa) : daAmount(d);
        });
        t.tel = s.telephoneMisc != null ? num(s.telephoneMisc) : num(h.monthlyMiscAllowance);

        // claimed amounts, or the passed ("act…") amounts for the passed version
        function pick(name) { return num(m[passed ? 'act' + name : name.charAt(0).toLowerCase() + name.slice(1)]); }
        t.miscRows = [
            ['Relocation Allowance', pick('RelocationAllowance')],
            ['Printing Stationary & Courior', pick('PrintingAllowance')],
            ['Conveyance Allowance', pick('ConveyanceAllowance')],
            ['Incentive Allowance', pick('IncentiveAllowance')],
            ['Meeting Charges', pick('MeetingCharges')],
            ['Samplig Charges', pick('SamplingCharges')],
            ['Special Allowance', pick('SpecialAllowance')],
            ['HQ Bike Allowance', pick('HqBikeAllowance')]
        ];
        t.misc = t.miscRows.reduce(function(a, r) { return a + r[1]; }, 0);
        t.grand = t.fare + t.da + t.tel + t.misc;
        t.costPerKm = t.total ? t.fare / t.total : 0;
        return t;
    }

    /* ---------- ASM / SO design ---------- */
    var BRAND = '#7a1f1f', BRAND_SOFT = '#f6ecec', CREAM = '#fcf8f3', GRID = '#d9c9c9',
        LEAVE_TXT = '#6b7280', LEAVE_FILL = '#f2f2f2', GOOD = '#15803d', BAD = '#b91c1c';

    var fieldGrid = {
        hLineWidth: function(i, node) { return i === 0 || i === node.table.body.length ? 0.8 : 0.4; },
        vLineWidth: function(i, node) { return i === 0 || i === node.table.widths.length ? 0.8 : 0.4; },
        hLineColor: function(i, node) { return i === 0 || i === node.table.body.length ? BRAND : GRID; },
        vLineColor: function(i, node) { return i === 0 || i === node.table.widths.length ? BRAND : GRID; },
        paddingLeft: function() { return 2; },
        paddingRight: function() { return 2; },
        paddingTop: function() { return 0.9; },
        paddingBottom: function() { return 0.5; }
    };

    function fieldHeader() {
        function g(text, span) { return th(text, { colSpan: span, style: 'thGroup' }); }
        function h(text) { return th(text, { rowSpan: 2, style: 'thGroup' }); }
        function s(text) { return th(text, { style: 'thSub' }); }
        var row1 = [
            h('Date'), h('Town Covered'), h('Market Covered as per DWR'),
            g('Sales (Rs. Lakh)', 4), {}, {}, {},
            g('Travel', 6), {}, {}, {}, {}, {},
            g('Fare Break-Up', 6), {}, {}, {}, {}, {},
            g('Claim', 3), {}, {},
            h('If any Leave')
        ];
        var row2 = [{}, {}, {},
            s('Productive Calls (Mobile)'), s('Order Booking (Mobile)'), s('Delivery as per DWR'), s('Diff. %'),
            s('From (Town)'), s('To (Town)'), s('Night Halt Town (FJP)'), s('NHT Halt Match'), s('One Way (Km)'), s('Total (Km)'),
            s('Auto'), s('Bus'), s('S/Taxi'), s('Train'), s('Bike'), s('Others'),
            s('Total Fare'), s('DA'), s('Telephone'),
            {}];
        return [row1, row2];
    }

    function fieldRow(d, idx, h, t) {
        var passed = !!h.isPassed, leave = isLeave(d);
        var fill = leave ? LEAVE_FILL : (idx % 2 ? CREAM : null);
        function c(text, o) {
            var x = { text: text, style: 'td', alignment: 'center' };
            if (leave) x.color = LEAVE_TXT;
            if (fill) x.fillColor = fill;
            return ext(x, o);
        }
        function n(text, o) { return c(text, ext({ alignment: 'right' }, o)); }
        var bike = bikeAmount(d, h.bikeRatePerKm);
        var diff = diffPct(d.orderValue, d.currentMonthSale), match = nhtMatch(d);
        return [
            c(date(d.reportDate)),
            c(txt(d.townCovered), { bold: !leave, alignment: 'left' }),
            c(txt(d.dssMarketName) || '0'),
            // legacy prints 0 / 0.00 / 0 on leave days too (no blanks)
            n(int(d.productiveCalls)),
            n(dec(d.orderValue)),
            n(dec(d.currentMonthSale)),
            n(String(diff), { color: !diff ? undefined : (diff < 0 ? BAD : GOOD), bold: !!diff }),
            c(txt(d.travelFrom)),
            c(txt(d.travelTo)),
            c(txt(d.nightHaltTown)),
            c(match, { bold: true, color: match === 'Y' ? GOOD : match === 'N' ? BAD : undefined }),
            n(int(d.oneWayDistance)),
            n(int(totalDistance(d))),
            n(int(d.fareAuto)), n(int(d.fareBus)), n(int(d.fareTaxi)), n(int(d.fareTrain)),
            n(bike ? int(bike) : ''),
            n(int(num(d.fareOther) + num(d.fareAir))),
            n(int(passed ? d.actualFare : totalFareAmount(d, h.bikeRatePerKm)), { bold: true }),
            n(int(passed ? d.actualDa : daAmount(d)), { bold: true }),
            // the monthly telephone amount is shown once, on the first day
            n(idx === 0 ? int(t.tel) : '', { bold: true }),
            c(txt(d.leaveType), { bold: true, color: d.leaveType ? BRAND : undefined })
        ];
    }

    function fieldTotalsRow(t) {
        function b(v, align) { return { text: v, style: 'tdTotal', alignment: align || 'right', fillColor: BRAND_SOFT }; }
        return [
            b('Total', 'left'), b(''), b(''),
            b(''), b(dec(t.order)), b(dec(t.delivery)), b(int(diffPct(t.order, t.delivery))),
            b(''), b(''), b(''), b(''),
            b(int(t.oneWay)), b(int(t.total)),
            b(int(t.auto)), b(int(t.bus)), b(int(t.taxi)), b(int(t.train)), b(t.bike ? int(t.bike) : ''), b(int(t.others)),
            b(int(t.fare)), b(int(t.da)), b(int(t.tel)),
            b('')
        ];
    }

    // small titled card: [label, value] rows; options.total marks the last row as the total
    function card(title, rows, options) {
        options = options || {};
        var body = [[{ text: title, style: 'cardTitle', colSpan: 2, fillColor: BRAND }, {}]];
        rows.forEach(function(r, i) {
            var last = options.total && i === rows.length - 1;
            body.push([
                { text: r[0], style: last ? 'cardTotal' : 'cardLabel', fillColor: last ? BRAND_SOFT : (i % 2 ? CREAM : null) },
                { text: r[1], style: last ? 'cardTotal' : 'cardValue', alignment: 'right', fillColor: last ? BRAND_SOFT : (i % 2 ? CREAM : null) }
            ]);
        });
        return { table: { widths: ['*', options.valueWidth || 50], body: body }, layout: fieldGrid };
    }

    function signatureLine(label, width) {
        return {
            stack: [
                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: width || 150, y2: 0, lineWidth: 0.6, lineColor: MUTED }] },
                { text: label, style: 'sign', margin: [0, 2, 0, 0] }
            ]
        };
    }

    function buildField(data, logo) {
        var h = data.header || {}, days = data.days || [];
        var t = fieldTotals(data), c = counts(data);
        var rate = num(h.bikeRatePerKm) || 2.75;
        var name = txt(h.employeeName) + (h.empId ? ' - ' + h.empId : '');
        var month = txt(h.monthName).replace('-', ' ');

        var body = fieldHeader();
        days.forEach(function(d, i) { body.push(fieldRow(d, i, h, t)); });
        body.push(fieldTotalsRow(t));

        // employee details card: label / value pairs, three per row
        function lbl(s) { return { text: s, style: 'infoLabel' }; }
        function val(s) { return { text: txt(s) || '-', style: 'infoValue' }; }
        var infoCard = {
            table: {
                widths: [62, '*', 62, '*', 62, '*'],
                body: [
                    [lbl('NAME'), val(name), lbl('DESIGNATION'), val(h.designation), lbl('PAYROLL ID'), val(h.payrollId)],
                    [lbl('HEAD QUARTER'), val(h.headQuarter), lbl('HOME TOWN'), val(h.homeTown), lbl('MONTH'), val(month)]
                ]
            },
            layout: {
                hLineWidth: function(i, node) { return i === 0 || i === node.table.body.length ? 0.6 : 0; },
                vLineWidth: function(i, node) { return i === 0 || i === node.table.widths.length ? 0.6 : 0; },
                hLineColor: function() { return GRID; }, vLineColor: function() { return GRID; },
                fillColor: function() { return CREAM; },
                paddingLeft: function() { return 5; }, paddingRight: function() { return 5; },
                paddingTop: function() { return 1.8; }, paddingBottom: function() { return 1.5; }
            },
            margin: [0, 0, 0, 5]
        };

        function note(s) { return { text: s, margin: [0, 0, 0, 1] }; }
        function indent(s) { return { text: s, margin: [16, 0, 0, 1] }; }

        return {
            pageSize: 'A4',
            pageOrientation: 'landscape',
            pageMargins: [20, 16, 20, 22],
            info: { title: fileName(data), author: 'BISKFARM', subject: 'Travel Expense Report' },
            defaultStyle: { fontSize: 6.2, color: INK },

            footer: function(page, pages) {
                return {
                    columns: [
                        { text: 'BISKFARM  ·  Travel Expense Report  ·  ' + name + '  ·  ' + month, style: 'foot' },
                        { text: 'Generated ' + new Date().toLocaleString('en-IN') + '   |   Page ' + page + ' of ' + pages, style: 'foot', alignment: 'right' }
                    ],
                    margin: [20, 6, 20, 0]
                };
            },

            content: [
                // brand band: logo | title | month badge
                {
                    columns: [
                        logo ? { image: logo, fit: [38, 38], width: 46 } : { text: '', width: 46 },
                        {
                            stack: [
                                { text: 'BISKFARM', style: 'brandName' },
                                { text: 'TRAVEL EXPENSE REPORT', style: 'brandSub' }
                            ],
                            margin: [6, 6, 0, 0]
                        },
                        {
                            width: 150,
                            table: {
                                widths: ['*'],
                                body: [
                                    [{ text: month.toUpperCase(), style: 'badgeMain', fillColor: BRAND }],
                                    [{ text: (h.isPassed ? 'PASSED TER' : 'CLAIMED TER') + '  ·  ' + txt(h.empType || h.designation), style: 'badgeSub', fillColor: BRAND_SOFT }]
                                ]
                            },
                            layout: 'noBorders',
                            margin: [0, 5, 0, 0]
                        }
                    ]
                },
                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 802, y2: 0, lineWidth: 1.4, lineColor: BRAND }], margin: [0, 3, 0, 4] },

                infoCard,

                // day-wise table
                { table: { headerRows: 2, dontBreakRows: true, widths: FIELD_WIDTHS, body: body }, layout: fieldGrid },

                // summary: attendance + signatures | misc. expenses | claim summary | notes
                {
                    columns: [
                        {
                            width: 165,
                            stack: [
                                card('Attendance', [
                                    ['H.Q. working days', String(c.hq)],
                                    ['Outstation days', String(c.os)],
                                    ['Leave', String(c.leave)],
                                    ['Avg. productive calls', String(c.avgCalls)]
                                ], { valueWidth: 40 }),
                                { text: 'Signature of Maker : ' + name, style: 'sign', margin: [0, 8, 0, 18] },
                                {
                                    columns: [signatureLine('Checked By', 75), signatureLine('Approved By', 75)],
                                    columnGap: 12
                                }
                            ]
                        },
                        {
                            width: 175,
                            stack: [card('Break-up of Misc. Expenses',
                                t.miscRows.map(function(m) { return [m[0], int(m[1])]; })
                                    .concat([['Total Misc.', int(t.misc)]]), { total: true })]
                        },
                        {
                            width: 160,
                            stack: [card('Claim Summary', [
                                ['Total Fare', int(t.fare)],
                                ['Daily Allowance', int(t.da)],
                                ['Telephone', int(t.tel)],
                                ['Misc. Expenses', int(t.misc)],
                                ['Fare cost per KM', dec(t.costPerKm)],
                                ['Total Amount', 'Rs. ' + int(t.grand)]
                            ], { total: true, valueWidth: 60 })]
                        },
                        {
                            width: '*',
                            style: 'notes',
                            stack: [
                                { text: 'NOTES', style: 'notesTitle', margin: [0, 0, 0, 2] },
                                note('(A) : SOs expected spend 12 days in HQ, ASM must spend 10 days in HQ.'),
                                note('(B) : All enclose Hotel Bills should have Telephone Number and address of the Hotel.'),
                                indent("SO's TER & Hotel bills to be signed and approved by ASM."),
                                indent("ASM's TER & Hotel bills to be signed and approved by BM."),
                                note('(C) : Expenses claimed for Relocation allowance, Stationary and Couriors, Incentives, Meeting charges sould be mentioned in Miscellaneous column in TER and all supporting bills should be attached by entring details in seperate sheet.'),
                                note('(D) : Outstation allowance >100 KM or 2 Hrs. (as per approved list).'),
                                note('(E) : Please avoid outstation night stay, before yours weekly days off.'),
                                note('(F) : For all Travel expenses above 100/-, the ticket or Money Receipt must be attached.'),
                                note('(G) : Employees till the grade of Sr. ASM will be entitled to get the Bike Allowance of Rs. ' + dec(rate) +
                                     ' per KM. The calculation of KM will be calculated from HQ town/RDS Town.'),
                                note('(H) : In a day employee can travel a maximum 70 KM one way distance (EX-Town) from HQ Town/RDS Town to another Town/RDS/Sub RDS.'),
                                note('(I) : In case of JSO/SO/SSO/ASE working for more than 20 days in the HQ town will be entitled for Rs. 1000 as bike allowance.')
                            ]
                        }
                    ],
                    columnGap: 10,
                    margin: [0, 6, 0, 0],
                    unbreakable: true
                }
            ],

            styles: {
                brandName: { fontSize: 15, bold: true, color: BRAND, characterSpacing: 1 },
                brandSub: { fontSize: 8.5, bold: true, color: MUTED, characterSpacing: 2 },
                badgeMain: { fontSize: 10, bold: true, color: '#ffffff', alignment: 'center', margin: [0, 2, 0, 1] },
                badgeSub: { fontSize: 6.5, bold: true, color: BRAND, alignment: 'center' },
                infoLabel: { fontSize: 5.8, bold: true, color: MUTED, characterSpacing: 0.4 },
                infoValue: { fontSize: 7.2, bold: true, color: INK },
                thGroup: { fontSize: 6, bold: true, alignment: 'center', color: '#ffffff', fillColor: BRAND },
                thSub: { fontSize: 5.4, bold: true, alignment: 'center', color: BRAND, fillColor: BRAND_SOFT },
                td: { fontSize: 6.1 },
                tdTotal: { fontSize: 6.4, bold: true, color: BRAND },
                cardTitle: { fontSize: 6.8, bold: true, color: '#ffffff', alignment: 'center' },
                cardLabel: { fontSize: 6.3, color: INK },
                cardValue: { fontSize: 6.4, bold: true, color: INK },
                cardTotal: { fontSize: 7, bold: true, color: BRAND },
                sign: { fontSize: 6.6, bold: true, color: MUTED },
                notesTitle: { fontSize: 6.4, bold: true, color: BRAND, characterSpacing: 1 },
                notes: { fontSize: 5.7, color: MUTED },
                foot: { fontSize: 5.8, color: '#9ca3af' }
            }
        };
    }

    // ASM / SO -> field layout (this file's buildField); RSM / BM -> manager layout
    function isFieldLevel(data) {
        var type = txt((data.header || {}).empType).toUpperCase();
        return type === 'ASM' || type === 'SO';
    }

    function build(data, logo) {
        return isFieldLevel(data) ? buildField(data, logo) : buildManager(data, logo);
    }

    /* ---------- document (RSM / BM) ---------- */
    function buildManager(data, logo) {
        var h = data.header || {}, s = data.summary || {}, days = data.days || [];
        var t = totals(data);
        var monthlyMisc = h.monthlyMiscAllowance != null ? h.monthlyMiscAllowance : t.misc;

        var body = headerRows();
        days.forEach(function(d, i) { body.push(bodyRow(d, i, monthlyMisc)); });
        body.push(totalsRow(t));

        var brand = logo
            ? { image: logo, fit: [90, 30], width: 120 }
            : { text: 'BISKFARM', style: 'brand', width: 120 };

        function info(label, value) {
            return { text: [{ text: label + ' : ', style: 'label' }, { text: txt(value), style: 'value' }], margin: [0, 0, 0, 2] };
        }

        return {
            pageSize: 'A4',
            pageOrientation: 'landscape',
            pageMargins: [18, 14, 18, 22],
            info: { title: fileName(data), author: 'BISKFARM', subject: 'Travel Expense Report' },
            defaultStyle: { fontSize: 6.5, color: INK },

            footer: function(page, pages) {
                return {
                    columns: [
                        { text: 'Generated on ' + new Date().toLocaleString('en-IN'), style: 'foot' },
                        { text: 'Page ' + page + ' of ' + pages, style: 'foot', alignment: 'right' }
                    ],
                    margin: [18, 6, 18, 0]
                };
            },

            content: [
                // title bar: logo | report title | spacer (same width as logo, keeps the title centred)
                {
                    columns: [
                        brand,
                        { stack: [{ text: 'BISKFARM', style: 'brand' }, { text: 'TRAVEL EXPENSE REPORT', style: 'title' }], alignment: 'center' },
                        { text: '', width: 120 }
                    ]
                },
                { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 806, y2: 0, lineWidth: 1.2, lineColor: '#facc15' }], margin: [0, 4, 0, 4] },

                // employee details
                {
                    columns: [
                        { stack: [info('Name', h.employeeName), info('Designation', h.designation)] },
                        { stack: [info('Payroll ID', h.payrollId), info('Head Quarter', h.headQuarter)] },
                        { stack: [info('Month', h.monthName), info('Home Town', h.homeTown)] }
                    ],
                    margin: [0, 0, 0, 4]
                },

                // day-wise table
                {
                    table: {
                        headerRows: 2,
                        dontBreakRows: true,
                        widths: [36, '*', '*', '*', 22, 28, 28, 44, 50, 50, 26, 26, 24, 20, 28, 24, 20, 30, 28, 30],
                        body: body
                    },
                    layout: gridLayout
                },

                // counts / signatures / allowances
                {
                    columns: [
                        {
                            width: '*',
                            stack: [
                                countLine('No. of H.Q. working Days :', s.hqWorkingDays),
                                countLine('No. of Outstation Days :', s.outstationDays),
                                countLine('No. of Leave :', s.leaveDays),
                                {
                                    columns: [
                                        { text: 'Approved By : ____________________', style: 'label' },
                                        { text: 'Checked By : ____________________', style: 'label' },
                                        { text: 'Signature of Maker : ' + txt(h.employeeName), style: 'label' }
                                    ],
                                    margin: [0, 16, 12, 0]
                                }
                            ]
                        },
                        { width: 200, stack: [miscTable(data, t)] }
                    ],
                    margin: [0, 5, 0, 0],
                    unbreakable: true
                },

                {
                    columns: [
                        { stack: ['N.B. (A) : Outstation allowances applicable for distances beyond 100 km', '        (B) : Market work would mean a minimum of 20 productive calls'] },
                        { stack: ['Hotel Bills are compulsory, irrespective of the amount.', 'Train / Air tickets must be provided with TER.'] }
                    ],
                    style: 'note',
                    margin: [0, 4, 0, 0]
                }
            ],

            styles: {
                brand: { fontSize: 12, bold: true, color: INK },
                title: { fontSize: 10, bold: true, color: MUTED, margin: [0, 2, 0, 0] },
                label: { fontSize: 7.5, bold: true, color: MUTED },
                value: { fontSize: 7.5, color: INK },
                th: { fontSize: 5.8, bold: true, alignment: 'center', fillColor: HEAD_BG, color: INK },
                td: { fontSize: 6.3 },
                tdTotal: { fontSize: 6.5, bold: true },
                note: { fontSize: 6.5, color: MUTED },
                foot: { fontSize: 6, color: '#94a3b8' }
            }
        };
    }

    // Legacy file name: "TE Report_<BM>_<ASM>_<SO>_<month>_<year>" (selected levels, codes removed).
    // data.fileParts (set by the page) holds those names; falls back to the employee name.
    function fileName(data) {
        var h = data.header || {};
        var parts = (data.fileParts && data.fileParts.length) ? data.fileParts : [txt(h.employeeName)];
        var names = parts.map(function(p) {
            return txt(p).replace(/\s*[-(]\s*[A-Za-z]*\d+\)?\s*$/, '').replace(/[\/\\,:*?"<>|]/g, '_');
        }).filter(Boolean);
        return 'TE Report_' + names.join('_') + '_' + h.monthNo + '_' + h.yearNo;
    }

    var logoCache = {};
    function loadLogo(url) {
        if (!url) return Promise.resolve(null);
        if (logoCache[url]) return logoCache[url];
        logoCache[url] = fetch(url)
            .then(function(r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
            .then(function(b) {
                return new Promise(function(res) {
                    var fr = new FileReader();
                    fr.onload = function() { res(fr.result); };
                    fr.onerror = function() { res(null); };
                    fr.readAsDataURL(b);
                });
            })
            .catch(function() { delete logoCache[url]; return null; });   // falls back to the text brand
        return logoCache[url];
    }

    window.TerPdfReport = { build: build, fileName: fileName, loadLogo: loadLogo, totals: totals, counts: counts, isFieldLevel: isFieldLevel, fieldTotals: fieldTotals };

})(window);
