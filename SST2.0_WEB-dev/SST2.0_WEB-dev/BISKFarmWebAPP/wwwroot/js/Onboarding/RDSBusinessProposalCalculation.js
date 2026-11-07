///////////////////////////////////////////////////////////////////////////////////////////////////

$(document).ready(function () {
    //$("#txtRemarks").hide();
    //$("#txtRemarks").val('');
    //$("#authCheck").hide();
    //$('#dateOfEntry').inputmask('dd/mm/yyyy', { 'placeholder': 'dd/mm/yyyy' })
    $('#tmsOut').on('change', function (e) {
        calcSubsidyPerc();
    })

    $('#rdsSubsidyProposed').on('change', function (e) {
        calcSubsidyPerc();
    })

});


//        $("#btnSave").click(function () {

//            $('#loader').show();
//             setTimeout(function() {
//                 $('#loader').show();
//            if (!$("#appointmentPlanId").val()){
//                alert("Please fill all the fields");
//                $("#appointmentPlanId").focus()
//                        $('#loader').hide();
//                        return;
//            }
//            else if (!$("#dateOfEntry").val()) {
//                alert("Please fill all the fields");
//                $("#dateOfEntry").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#nameOfRDSSuperStockist").val()) {
//                alert("Please fill all the fields");
//                $("#nameOfRDSSuperStockist").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#appointmentPlanId").val()) {
//                alert("Please fill all the fields");
//                $("#appointmentPlanId").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#town").val()) {
//                alert("Please fill all the fields");
//                $("#town").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#district").val()) {
//                alert("Please fill all the fields");
//                $("#district").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#state").val()) {
//                alert("Please fill all the fields");
//                $("#state").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#salesGenRetail").val()) {
//                alert("Please fill all the fields");
//                $("#salesGenRetail").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#salesKeyOutlet").val()) {
//                alert("Please fill all the fields");
//                $("#salesKeyOutlet").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#salesWholesale").val()) {
//                alert("Please fill all the fields");
//                $("#salesWholesale").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#salesOther").val()) {
//                alert("Please fill all the fields");
//                $("#salesOther").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#stockDayNormTotal").val()) {
//                alert("Please fill all the fields");
//                $("#stockDayNormTotal").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#marketDiscCatGenRetail").val()) {
//                alert("Please fill all the fields");
//                $("#marketDiscCatGenRetail").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#marketDiscCatKeyOutlet").val()) {
//                alert("Please fill all the fields");
//                $("#marketDiscCatKeyOutlet").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#marketDiscCatWholesale").val()) {
//                alert("Please fill all the fields");
//                $("#marketDiscCatWholesale").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#marketDiscCatOther").val()) {
//                alert("Please fill all the fields");
//                $("#marketDiscCatOther").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#outletsGR").val()) {
//                alert("Please fill all the fields");
//                $("#outletsGR").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#outletsKO").val()) {
//                alert("Please fill all the fields");
//                $("#outletsKO").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#outletsW").val()) {
//                alert("Please fill all the fields");
//                $("#outletsW").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#outletsO").val()) {
//                alert("Please fill all the fields");
//                $("#outletsO").focus()
//                        $('#loader').hide();
//                        return;
//            }
//            else if (!$("#cdNormGR").val()) {
//                alert("Please fill all the fields");
//                $("#cdNormGR").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cdNormKO").val()) {
//                alert("Please fill all the fields");
//                $("#cdNormKO").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cdNormW").val()) {
//                alert("Please fill all the fields");
//                $("#cdNormW").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cdNormKO").val()) {
//                alert("Please fill all the fields");
//                $("#cdNormKO").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cdNormO").val()) {
//                alert("Please fill all the fields");
//                $("#cdNormO").focus()
//                        $('#loader').hide();
//                        return;
//            }
//            else if (!$("#cvNormGR").val()) {
//                alert("Please fill all the fields");
//                $("#cvNormGR").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cvNormKO").val()) {
//                alert("Please fill all the fields");
//                $("#cvNormKO").focus()
//$('#loader').hide();
//                return;
//            }
//            else if (!$("#cvNormW").val()) {
//                alert("Please fill all the fields");
//                $("#cvNormW").focus()
//                $('#loader').hide();
//                return;
//            }
//            else if (!$("#cvNormO").val()) {
//                alert("Please fill all the fields");
//                $("#cvNormO").focus()
//                $('#loader').hide();
//                return;
//            }
//                    else if ($("#netMarginPercent").val()==0) {
//                        alert("Please fill all the fields");
//                        $("#netMarginPercent").focus()
//                        $('#loader').hide();
//                        return;
//                    }
//            // else if (!$("#approved").val()) {
//            //     alert("Please fill all the fields");
//            //     $("#approved").focus()
//            // }
//            // else if (!$("#accepted").val()) {
//            //     alert("Please fill all the fields");
//            //     $("#accepted").focus()
//            // }
//            // else if (!$("#recommended").val()) {
//            //     alert("Please fill all the fields");
//            //     $("#recommended").focus()
//            // }
//            else if (!$("#rdsSubsidyApproved").val()) {
//                alert("Please fill all the fields");
//                $("#rdsSubsidyApproved").focus()
//                $('#loader').hide();
//                return;
//            }
//            else {
//                $.ajax({
//                    type: "POST",
//                    url: '/RDSBusinessProposal/GetDataUpdate',
//                    data: $("#business").serialize()
//                })
//                    .done(function (response) {
//                        alert(response);
//                                if (response == "Sucess") {
//                            $('#business')[0].reset();
//                            $('#loader').hide();
//                            window.location.href = "/RDSuperProfile";//"RDSuperProfile";
//                        }

//                    })
//                    .fail(function (XMLHttpRequest, textStatus, errorThrown) {
//                        alert("fail");
//                        $('#loader').hide();
//                    });
//            }
//            $('#loader').hide();
//            })
//            $('#loader').hide();




//        });

// $("#btnSave").click(function () {

//     // if (!$("#principalCo").val())
//     // {
//     //     alert("Please");
//     // }




//     $.ajax({
//         type: "POST",
//         url: '/RDSBusinessProposal/GetData',
//         data: $("#business").serialize()
//     })
//     success: function (r) {
//         alert(r);
//         $('#business')[0].reset();

//     },
//     error: function (response) {
//         alert(response.responseText);
//     }


// });

//function showHide(eve){
//    if(eve.id=="rdApprovedNo"){
//        $("#txtRemarks").show();
//        $("#txtRemarks").val('');
//    }
//    else
//    {
//        $("#txtRemarks").hide();
//        $("#txtRemarks").val('');
//    }
//}

///////////////////////////////////////////////////////////////////////////////////////////////////
// RDS Business Proposal calculations
//
// Every derived (readonly) field below is computed from the source Excel workbook
// "Copy of RDS Business Proposal Form - Biskfarm.xlsx" formulas. All calculation is centralized in
// recalculateAll(), which runs whenever any editable field in steps 2-6 changes, so every downstream
// field always stays consistent (the previous per-field-handler approach could leave dependent fields
// stale when a field two steps down the dependency chain changed).
//
// Percentage convention: fields labelled "%" in the UI (marginPercent, netMarginPercent, roiCalculation,
// roiPlanPercent, ourShareOfBusiness, unitShareAutomated/Manual, marketDiscCatGenRetail/KeyOutlet/
// Wholesale/Other) store the human percentage number (e.g. "6" for 6%), matching how the form already
// treated ourShareOfBusiness and unitShareAutomated/Manual. Any formula that multiplies such a field
// against a non-percentage quantity divides by 100. (marketDiscCatGenRetail/KeyOutlet/Wholesale/Other
// are confirmed percentage cells in the workbook - built-in number format 9 = "0%" - even though their
// raw Excel formula doesn't show an explicit /100; that's because Excel's own cell already stores the
// converted fraction, so its formula never needs to divide. Our plain number inputs have no such
// auto-conversion, so we divide here to reproduce the same effective fraction from a human-typed "50".)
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

function callSalesGenRetailHandler() {
    recalculateAll();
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
    // NOTE: Excel's own G18 total cell literally reads "=SUM(C12)" - a copy/paste bug that just
    // re-references the Sales/General-Retail cell. The clearly-intended formula (matching the
    // SUM(C12:F12)/SUM(C16:F16) pattern used everywhere else in this table) is the sum of the four
    // Credit Value Norm cells, which is what's implemented here.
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

    // Excel E76 = (C12*C15)+(D12*D15)+(E12*E15)+(F12*F15). C15:F15 use built-in number format 9 ("0%")
    // in the workbook - i.e. they ARE percentage cells (typing "50" in Excel stores 0.5, which the
    // formula then uses directly). Our plain number inputs have no such auto-conversion, so a human
    // typing "50" here stays literally 50 - divide by 100 to reproduce the same effective fraction
    // Excel's formula operates on.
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

// Single delegated listener drives every derived field in steps 2-6, replacing the old per-field
// handlers (which each only recomputed part of the dependency chain and could leave other derived
// fields stale).
$(document).on('input change', '.form-custom-2 input, .form-custom-3 input, .form-custom-4 input, .form-custom-5 input, .form-custom-6 input, .form-custom-6 select', function () {
    recalculateAll();
});

$(document).ready(function () {
    recalculateAll();
});

//$("#btnApprove").click(function () {
//    var approved;
//    var remarks;
//    var approveAmount;

//    //if ($('input[name="rdApprovedYes"]:checked').val()=="1"){
//    if (document.getElementById('rdApprovedYes').checked == true){
//        approved=1;
//    }
//    else if (document.getElementById('rdApprovedNo').checked == true){
//        approved=0;
//    }

//    remarks=document.getElementById('txtRemarks').value;
//    approveAmount=document.getElementById('rdsSubsidyApproved').value;

//    if (approved==null){
//        alert("Please select Approve or Reject");
//        return;
//    }

//    if (approved==false && remarks==""){
//       alert("Please enter resaon of rejection.");
//        return;
//    }

//    var ID = '';

//    var Data={
//        _approved:approved,
//        _remarks:remarks,
//        _id:ID,
//        _approveAmount:approveAmount
//    }



//    $.ajax({
//            type: "POST",
//            url: "/RDSBusinessProposal/ApproveRejectData",  //"/RDSBusinessProposal/ApproveRejectData",
//            data: Data,
//            success: function (r) {
//                alert(r);
//                //$('#materialForm')[0].reset();
//                window.location.href = '/RDSuperProfile';

//            },
//            error: function (response) {
//                alert(response.responseText);
//            }
//        });



//});

// $('#chkBusniessROI').change(function(){
//    if (document.getElementById("chkBusniessROI").checked==true){
//        $("#authCheck").show();
//    }
//    else{
//        $("#authCheck").hide();
//    }
// })

// $('#RTMinfo').click(function(){

//    var rtm_param=[];

//    var salesman_type='';

//     if ($('#channel_Type').val()==1)
//     {
//         salesman_type='ISR';
//     }
//     else
//     {
//         salesman_type='DS';
//     }

//    rtm_param={
//        VIEW_TYPE:'A',
//        POPULATION:$('#town_Population').val(),
//        REGION:$('#Region').val(),
//        SALESMAN_TYPE:salesman_type,
//        RDS_ID:$('#rds_id').val(),
//        SO_ID:null
//    }
//    $('#loader').show();
//    setTimeout(function() {
//        $.ajax({
//            type: "POST",
//            url: "/SubsidyManagementSys/getRTMData/",
//            data: rtm_param,//obj,
//            //contentType: false,
//            //processData: false,
//            success: function (r) {
//                if (r.length>0){
//                    $('#tableBody').empty();
//                // Populate table rows
//                $.each(r, function (index, item) {
//                    $('#tableBody').append(`
//                        <tr>
//                            <td>${item.region}</td>
//                            <td>${item.zonE_STATE}</td>
//                            <td>${item.towN_CLASSIFICATION}</td>
//                            <td>${item.poP_GROUP}</td>
//                            <td>${item.salesmaN_SALARY}</td>
//                            <td>${item.salesmaN_DA}</td>
//                            <td>${item.salesmaN_TYPE}</td>
//                        </tr>
//                    `);
//                });
//                $('#loader').hide();
//                }
//                else{
//                    alert(r);
//                    $('#loader').hide();
//                }
//            },
//            error: function (response) {
//                alert(response.responseText);
//                $('#loader').hide();
//            }
//        });
//        }, 1500);
//});

function printDiv(divId) {
    const printContents = document.getElementById(divId).innerHTML;
    const originalContents = document.body.innerHTML;

    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents; // Restore original body
}
