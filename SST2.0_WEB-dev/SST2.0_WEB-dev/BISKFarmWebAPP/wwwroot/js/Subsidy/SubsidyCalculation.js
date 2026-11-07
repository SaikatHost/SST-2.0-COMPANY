///////////////////////////////////////////////////////////////////////////////////////////////////
// Subsidy Management Proposal calculations
//
// This is the same calculation engine as wwwroot/js/Onboarding/RDSBusinessProposalCalculation.js -
// Views/Subsidy/Create.cshtml uses the exact same field ids (salesGenRetail, cvNormGR, giVal,
// netMarginPercent, etc.), so every derived (readonly) field here is computed the same way, from the
// same source Excel workbook formulas. All calculation is centralized in recalculateAll(), which runs
// whenever any editable field in the #business form changes, so every downstream field always stays
// consistent (a per-field-handler approach can leave dependent fields stale when a field two steps
// down the dependency chain changes - see the per-field handlers already in Create.cshtml, which this
// is meant to replace).
//
// Percentage convention: fields labelled "%" in the UI (marginPercent, netMarginPercent, roiCalculation,
// roiPlanPercent, ourShareOfBusiness, unitShareAutomated/Manual, marketDiscCatGenRetail/KeyOutlet/
// Wholesale/Other) store the human percentage number (e.g. "6" for 6%). Any formula that multiplies
// such a field against a non-percentage quantity divides by 100.
///////////////////////////////////////////////////////////////////////////////////////////////////

function num(id) {
    var el = document.getElementById(id);
    if (!el) return 0;
    var v = parseFloat(el.value);
    return isNaN(v) ? 0 : v;
}

function setVal(id, value, decimals) {
    var el = document.getElementById(id);
    if (!el) return;
    if (value === null || value === undefined || isNaN(value) || !isFinite(value)) {
        el.value = 0;
        return;
    }
    if (decimals === null) {
        el.value = value;
    } else {
        el.value = Number(value).toFixed(decimals === undefined ? 2 : decimals);
    }
}

function safeDiv(a, b) {
    return b ? a / b : 0;
}

function clamp(v, min, max) {
    if (isNaN(v)) return min;
    return Math.min(Math.max(v, min), max);
}

function recalculateAll() {

    // ---- Part A: Distributor Management Factor -----------------------------------------------
    var salesGenRetail = num('salesGenRetail');
    var salesKeyOutlet = num('salesKeyOutlet');
    var salesWholesale = num('salesWholesale');
    var salesOther = num('salesOther');
    var salesTot = salesGenRetail + salesKeyOutlet + salesWholesale + salesOther;
    setVal('salesTot', salesTot);
    var tmsOut = salesTot;
    setVal('tmsOut', tmsOut);

    // Stock Day Norm -> Stock Value Norm (Excel G14 = G12/30*G13)
    var stockDayNormTotal = num('stockDayNormTotal');
    var stockValueNormTotal = salesTot / 30 * stockDayNormTotal;
    setVal('stockValueNormTotal', stockValueNormTotal);
    var siVal = stockValueNormTotal;
    setVal('siVal', siVal);

    // Outlets by disc. category (Excel G16 = SUM(C16:F16))
    var outletsGR = num('outletsGR'), outletsKO = num('outletsKO'), outletsW = num('outletsW'), outletsO = num('outletsO');
    setVal('outletsTot', outletsGR + outletsKO + outletsW + outletsO);

    // Credit Day Norm -> Credit Value Norm (Excel C18=C12/30*C17, D18=D12/30*D17, E18/F18 same pattern)
    var cdNormGR = num('cdNormGR'), cdNormKO = num('cdNormKO'), cdNormW = num('cdNormW'), cdNormO = num('cdNormO');
    var cvNormGR = salesGenRetail / 30 * cdNormGR;
    var cvNormKO = salesKeyOutlet / 30 * cdNormKO;
    var cvNormW = salesWholesale / 30 * cdNormW;
    var cvNormO = salesOther / 30 * cdNormO;
    setVal('cvNormGR', cvNormGR);
    setVal('cvNormKO', cvNormKO);
    setVal('cvNormW', cvNormW);
    setVal('cvNormO', cvNormO);
    var cvNormTot = cvNormGR + cvNormKO + cvNormW + cvNormO;
    setVal('cvNormTot', cvNormTot);
    var moVal = cvNormTot;
    setVal('moVal', moVal);
    // Credit Day Norm total is back-calculated from the value total (Excel G17 = G18*30/G12)
    setVal('cdNormTot', safeDiv(cvNormTot * 30, salesTot));

    // Sales of other companies / firm's total turnover (Excel G21 = SUM(G12,D21:F21))
    var com1Tot = num('com1Tot'), com2Tot = num('com2Tot'), othersTot = num('othersTot');
    var comTot = com1Tot + com2Tot + othersTot + salesTot;
    setVal('comTot', comTot);

    // Condition 1: Our Share of Business (Excel C29 = G12/G21, stored here as a human percentage)
    var ourShareOfBusiness = safeDiv(salesTot, comTot) * 100;
    setVal('ourShareOfBusiness', ourShareOfBusiness);

    // ---- Order Route Plan ----------------------------------------------------------------------
    var routesWeekly = num('routesWeekly'), routesFortNight = num('routesFortNight');
    setVal('routesTot', routesWeekly + routesFortNight, 0);
    var outletsWeekly = num('outletsWeekly'), outletsFortNight = num('outletsFortNight');
    setVal('outletsTotal', outletsWeekly + outletsFortNight, 0);

    // Excel: C26=(C24*4)/24 (weekly), D26=(D24*2)/24 (fortnightly)
    var salesWeekly = routesWeekly * 4 / 24;
    var salesFortNight = routesFortNight * 2 / 24;
    setVal('salesWeekly', salesWeekly, 0);
    setVal('salesFortNight', salesFortNight, 2);
    // Excel G26 = ROUNDUP(SUM(C26:F26),0) - the one place the workbook explicitly rounds
    var salesTotal = Math.ceil(salesWeekly + salesFortNight);
    setVal('salesTotal', salesTotal, 0);

    // ---- Condition 2: Infrastructure and Redistribution Cost ------------------------------------
    // Excel C32 = C26/2 (Number of Units Required - half the WEEKLY salesman count only, no rounding)
    var nofUnits = salesWeekly;
    setVal('nofUnits', nofUnits, 0);

    // nofAutomated: minimum 0, maximum = nofUnits (the units currently available). Keep the input's
    // own min/max attributes in sync with nofUnits (native spinner/validation) AND hard-clamp the
    // value itself on every recalculation - including while the user is still typing - since HTML's
    // min/max attributes alone don't stop someone from typing a larger number directly into the box.
    // Only touch the field when the clamped result actually differs from what's currently in it, so
    // we don't fight normal typing / reset the cursor for no reason.
    var nofAutomatedEl = document.getElementById('nofAutomated');
    if (nofAutomatedEl) { nofAutomatedEl.min = 0; nofAutomatedEl.max = nofUnits; }
    var nofAutomated = clamp(num('nofAutomated'), 0, nofUnits);
    if (nofAutomatedEl && nofAutomatedEl.value !== String(nofAutomated)) nofAutomatedEl.value = nofAutomated;
    var nofManual = nofUnits - nofAutomated;
    setVal('nofManual', nofManual, 0);

    var nofExclusiveEl = document.getElementById('nofExclusive');
    if (nofExclusiveEl) { nofExclusiveEl.min = 0; nofExclusiveEl.max = nofUnits; }
    var nofExclusive = clamp(num('nofExclusive'), 0, nofUnits);
    if (nofExclusiveEl && nofExclusiveEl.value !== String(nofExclusive)) nofExclusiveEl.value = nofExclusive;
    var nofShared = nofUnits - nofExclusive;
    setVal('nofShared', nofShared, 0);

    var unitShareAutomatedEl = document.getElementById('unitShareAutomated');
    var unitShareAutomated = clamp(num('unitShareAutomated'), 0, 100);
    if (unitShareAutomatedEl && document.activeElement !== unitShareAutomatedEl) unitShareAutomatedEl.value = unitShareAutomated;
    var unitShareManual = 100 - unitShareAutomated;
    setVal('unitShareManual', unitShareManual, 0);

    // Excel B39 = SUM(B36:B38)*B35, C39 = SUM(C36:C38)*C35
    var driverAutomated = num('driverAutomated'), helperAutomated = num('helperAutomated'), unitRunningCostAutomated = num('unitRunningCostAutomated');
    var totRedAuto = (driverAutomated + helperAutomated + unitRunningCostAutomated) * (unitShareAutomated / 100);
    setVal('totRedAuto', totRedAuto);

    var driverManual = num('driverManual'), helperManual = num('helperManual'), unitRunningCostManual = num('unitRunningCostManual');
    var totRedManual = (driverManual + helperManual + unitRunningCostManual) * (unitShareManual / 100);
    setVal('totRedManual', totRedManual);

    // Excel D39 = (B39*E32)+(C39*G32)
    var totUnit = (totRedAuto * nofAutomated) + (totRedManual * nofManual);
    setVal('totUnit', totUnit);

    // Salesman Expense (Excel D41 = SUM(B41:C41)*C26)
    var salesmanSalary = num('salesmanSalary'), salesmanTA = num('salesmanTA');
    var dsCost = (salesmanSalary + salesmanTA) * salesWeekly;
    setVal('dsCost', dsCost);

    // ---- Condition 3: Indirect Expenditure -------------------------------------------------------
    var godownAmount = num('godownAmount'), computerAmount = num('computerAmount'), officeAmount = num('officeAmount'),
        overheadAmount = num('overheadAmount'), accountingAmount = num('accountingAmount'), sundryAmount = num('sundryAmount');
    var totExpenditure = godownAmount + computerAmount + officeAmount + overheadAmount + accountingAmount + sundryAmount;
    setVal('totExpenditure', totExpenditure);
    // Excel C50 = B50*C29 (C29 is the raw fraction; ourShareOfBusiness here is the human-percent version)
    var indirectCost = totExpenditure * ourShareOfBusiness / 100;
    setVal('indirectCost', indirectCost);

    // ---- Investment Calculations -------------------------------------------------------------------
    var siDays = safeDiv(siVal * 30, tmsOut);
    setVal('siDays', siDays);
    var moDays = safeDiv(moVal * 30, tmsOut);
    setVal('moDays', moDays);
    var claimsVal = num('claimsVal');
    var claimsDays = safeDiv(claimsVal * 30, tmsOut);
    setVal('claimsDays', claimsDays);

    var siNorm = num('siNorm'), moNorm = num('moNorm');

    // Excel E59 = SUM(E55:E57) - Gross Investment VALUE includes Claims
    var giVal = siVal + moVal + claimsVal;
    setVal('giVal', giVal);
    // Excel F59 = SUM(F55:F56) and G59 = SUM(G55:G56) - Gross Investment DAYS/NORM EXCLUDE Claims
    var giDays = siDays + moDays;
    setVal('giDays', giDays);
    var giNorm = siNorm + moNorm;
    setVal('giNorm', giNorm);

    var comCreditVal = num('comCreditVal');
    var niVal = giVal - comCreditVal;
    setVal('niVal', niVal);
    var arVal = safeDiv(tmsOut * 12, niVal);
    setVal('arVal', arVal);

    // ---- Part B: Net Margin Calculations -------------------------------------------------------------
    var marginPercent = num('marginPercent');
    var giOut = marginPercent / 100 * tmsOut;
    setVal('giOut', giOut);

    // Excel E76 = (C12*C15)+(D12*D15)+(E12*E15)+(F12*F15). marketDiscCatGenRetail/KeyOutlet/Wholesale/
    // Other are human percentages here, so divide by 100 to reproduce the same effective fraction.
    var marketDiscCatGenRetail = num('marketDiscCatGenRetail'), marketDiscCatKeyOutlet = num('marketDiscCatKeyOutlet'),
        marketDiscCatWholesale = num('marketDiscCatWholesale'), marketDiscCatOther = num('marketDiscCatOther');
    var tmDiscount = (salesGenRetail * marketDiscCatGenRetail / 100) + (salesKeyOutlet * marketDiscCatKeyOutlet / 100) +
        (salesWholesale * marketDiscCatWholesale / 100) + (salesOther * marketDiscCatOther / 100);
    setVal('tmDiscount', tmDiscount);

    // Excel E78 = E74-E76 -> Gross Earnings = Gross Margin (giOut) - Total Market Discount (tmDiscount)
    var geOut = giOut - tmDiscount;
    setVal('geOut', geOut);

    var reExpense = totUnit;
    setVal('reExpense', reExpense);
    var salesmanExpense = dsCost;
    setVal('salesmanExpense', salesmanExpense);
    var indirectExpense = indirectCost;
    setVal('indirectExpense', indirectExpense);

    var grossExpenditure = reExpense + salesmanExpense + indirectExpense;
    setVal('grossExpenditure', grossExpenditure);

    var netMargin = geOut - grossExpenditure;
    setVal('netMargin', netMargin);
    var netMarginPercent = safeDiv(netMargin, tmsOut) * 100;
    setVal('netMarginPercent', netMarginPercent);

    // Excel E91 = E65*E90 (E90 raw fraction); netMarginPercent already carries the *100, so this is
    // arVal * netMarginPercent (the /100 and *100 cancel out - see file header note on convention).
    var roiCalculation = arVal * netMarginPercent;
    setVal('roiCalculation', roiCalculation);

    var roiPlanPercent = num('roiPlanPercent');
    // Excel E93 = ((E92-E91)*E63)/12 with E92/E91 raw fractions => ((roiPlanPercent-roiCalculation)*niVal)/1200
    var rdsSubsidyEstimated = ((roiPlanPercent - roiCalculation) * niVal) / 1200;
    var rdsSubsidyEstimatedEl = document.getElementById('rdsSubsidyEstimated');
    if (rdsSubsidyEstimatedEl && document.activeElement !== rdsSubsidyEstimatedEl) {
        setVal('rdsSubsidyEstimated', Math.ceil(rdsSubsidyEstimated), 0);
    }

    calcSubsidyPerc();
}

// Not in the Excel workbook - a web-app-only convenience metric (Subsidy % to sales, flags > 7%).
function calcSubsidyPerc() {
    var tmsOut = document.getElementById('tmsOut').value;
    var rdsSubsidyProposed = document.getElementById('rdsSubsidyProposed').value;

    var subsidyPerc = (rdsSubsidyProposed / tmsOut) * 100;
    if (isNaN(subsidyPerc) || !isFinite(subsidyPerc)) subsidyPerc = 0;

    document.getElementById('subsidyPerc').value = Math.round(subsidyPerc);

    if (Math.round(subsidyPerc) > 7) {
        $('#subsidyPerc').css("color", "red");
        $("#subsidyPerc").css("borderColor", "red");
    }
    else {
        $('#subsidyPerc').css("color", "");
        $("#subsidyPerc").css("borderColor", "");
    }
}

// Single delegated listener drives every derived field on this form, the same way
// RDSBusinessProposalCalculation.js drives Views/Onboarding/RDSBusinessProposal.cshtml - one
// recalculateAll() run per change, so every downstream field always stays in sync.
$(document).on('input change', '#business input, #business select', function () {
    recalculateAll();
});

$(document).ready(function () {
    recalculateAll();
});
