let stockistMastersData = [];
var rDSExitForms = [];
$(document).ready(function () {
   
    const urlParams = new URLSearchParams(window.location.search);
    const profileId = urlParams.get('id');

    

    

    try {
       // loadCreateFormData();
        BtnDistributorAdd();
        // BtnRoutesAdd();
        BtnRDSRouteAdd();
        $("#rdsID").hide();
        $("#divExitForm").hide();
        $('#divCount').hide();
        $("#replacementPanel").hide();

        Inputmask({ alias: "email" }).mask("#emailAddress");
        Inputmask({ mask: "999-999-9999" }).mask("#contactNo2");
        Inputmask({ mask: "999-999-9999" }).mask("#mobileNofPersonIncharge");
        Inputmask({ mask: "999-999-9999" }).mask("#contactNo1");
        Inputmask({
            mask: "AAAAA9999A",
            definitions: {
                "A": { validator: "[A-Z]", cardinality: 1, casing: "upper" },
                "9": { validator: "[0-9]", cardinality: 1 }
            }
        }).mask("#panCard");

        $('#RDSRoutedetails').hide();
        $('#SuperRoutedetails').hide();
        $('#dateOfEntry').inputmask('dd/mm/yyyy', { 'placeholder': 'dd/mm/yyyy' });
        $("#subStockistDiv").hide();
        $('#district').select2({ placeholder: "Select District", allowClear: true });

        showStep(1);
    } catch (err) {
    }

    if (profileId && profileId !== "0" && profileId !== "null" && profileId.trim() !== "") {
        $('#loader').show();

        secureApiCall(`RDSOnboarding/GetProfileById/${profileId}`, "GET", {})
            .then(function (response) {
                $('#loader').hide();
                if (response && response.isValid && response.lastCallData) {
                    populateUpdateData(response.lastCallData);
                } else {
                    alert(response.errorMsg || "Data not found for this ID!");
                }
            })
            .catch(function (error) {
                $('#loader').hide();
            });
    } else {
    }
});

let currentStep = 1;
const totalSteps = 8;
const stepTitles = [
    "Super Stockist Selection",
    "Entry Section",
    "Market Analysis",
    "Current Infrastructure Details",
    "Current Business Details",
    "Business Proposal & Routes",
    "Statutory & Commercial Requirement",
    "Terms & Conditions"
];
const stepPercentages = [13, 25, 38, 50, 63, 75, 88, 100];
function validateCurrentStep(step) {
    let isValid = true;
    let msg = "";
    let focusEl = null;

    if (step === 1) {
        if ($("#rdsSuperName").val() == 0 || $("#rdsSuperName").val() == "") {
            isValid = false; msg = "Please select Super Name!!!"; focusEl = "#rdsSuperName";
        }
        else if ($("#reasonOfReplacement").val() == 0) {
            isValid = false; msg = "Please select replacement Type!!!"; focusEl = "#reasonOfReplacement";
        }
        else if ($("#reasonOfReplacement").val() == 2 && ($("#subDetails").val() == "0" || $("#subDetails").val() == "")) {
            isValid = false; msg = "Please select replacement Sub against Super!!!"; focusEl = "#subDetails";
        }
    }
    else if (step === 2) {
        if ($("#nameOfProp1").val().trim() == "") { isValid = false; msg = "Please enter Proprietor Name!!!"; focusEl = "#nameOfProp1"; }
        else if ($("#residenceAddress1").val().trim() == "") { isValid = false; msg = "Please enter Residence Address!!!"; focusEl = "#residenceAddress1"; }
        else if ($("#contactNo1").val().replace(/\D/g, '').length != 10) { isValid = false; msg = "Primary contact no should be 10 digits!!!"; focusEl = "#contactNo1"; }
        else if ($("#pinCode").val().length != 6) { isValid = false; msg = "Please enter a valid 6-digit PIN Code!!!"; focusEl = "#pinCode"; }
        else if ($("#town").val() == "" || $("#town").val() == "0") { isValid = false; msg = "Please select a town!!!"; focusEl = "#town"; }
        else if ($("#channeType").val() == "" || $("#channeType").val() == "0") { isValid = false; msg = "Please select channel!!!"; focusEl = "#channeType"; }
    }
    else if (step === 3) {
        if ($("#populationOfTown").val().trim() == "") { isValid = false; msg = "Please enter population of town!!!"; focusEl = "#populationOfTown"; }
        else if ($("#expectedMonthlyBusiness").val().trim() == "") { isValid = false; msg = "Please enter expected monthly business!!!"; focusEl = "#expectedMonthlyBusiness"; }
    }
    else if (step === 4) {
        if ($("#godownAddress").val().trim() == "") { isValid = false; msg = "Please enter godown Address!!!"; focusEl = "#godownAddress"; }
        else if ($("#areaOfGodown").val().trim() == "") { isValid = false; msg = "Please enter area Of Godown!!!"; focusEl = "#areaOfGodown"; }
    }
    else if (step === 5) {
        let hasDist = false;
        $('#tblDistributors > tbody > tr').each(function (ind, val) {
            if (ind > 0 && $(val).find("input[name='distributorForCompany']").val().trim().length > 1) hasDist = true;
        });
        if (!hasDist) { isValid = false; msg = "Please enter at least one Business Detail (Distributor)!!!"; focusEl = "#tblDistributors"; }
    }
    else if (step === 6) {
        if ($("#channeType").val() == "1") {
            let hasRoute = false;
            $('#tblSubStockist > tbody > tr').not('#trowRoutes.d-none').each(function (ind, val) {
                if ($(val).find("input[name='nameOfRouteSubStockist']").val().trim().length > 1) hasRoute = true;
            });
            if (!hasRoute) { isValid = false; msg = "Minimum 1 route is required for Sub D channel!!!"; focusEl = "#tblSubStockist"; }
        }
    }
    else if (step === 7) {
        const hasExistingPAN = document.getElementById('serverPath_PAN')?.value || '';
        const hasExistingBANK = document.getElementById('serverPath_BANK')?.value || '';
        const hasExistingGST = document.getElementById('serverPath_GST')?.value || '';

        if ($("#panCard").val().trim() == "") {
            isValid = false; msg = "Please enter PAN Card!!!"; focusEl = "#panCard";
        }
        else if ($('#upldPAN')[0].files.length == 0 && hasExistingPAN === '') {
            isValid = false; msg = "Please upload PAN papers!!!"; focusEl = "#upldPAN";
        }
        else if ($('#upldBANK')[0].files.length == 0 && hasExistingBANK === '') {
            isValid = false; msg = "Please upload Bank papers!!!"; focusEl = "#upldBANK";
        }
        else if (document.getElementById('woGST').checked == false && $('#upldGST')[0].files.length == 0 && hasExistingGST === '') {
            isValid = false; msg = "Please upload GST papers!!!"; focusEl = "#upldGST";
        }
    }

    if (!isValid) {
        alert(msg);
        if (focusEl) {
            $(focusEl).focus();
            $(focusEl).css("border", "2px solid red");
            setTimeout(() => $(focusEl).css("border", ""), 3000);
        }
    }
    return isValid;
}
function showStep(step) {
    document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
    const currentStepEl = document.getElementById(`step-${step}`);
    if (currentStepEl) currentStepEl.classList.add('active');

    document.querySelector('.current-step-num').textContent = step;
    document.querySelector('.step-title').textContent = stepTitles[step - 1];
    document.querySelector('.progress-percent').textContent = stepPercentages[step - 1];
    document.querySelector('.preogress-bar .progress').style.width = stepPercentages[step - 1] + '%';

    const prevBtn = document.getElementById('prevBtn');
    prevBtn.style.display = (step === 1) ? 'none' : 'inline-block';

    const nextBtn = document.getElementById('nextBtn');

    if (step === totalSteps) {
        nextBtn.style.display = 'none';
    } else {
        nextBtn.style.display = 'inline-block';
        nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
        nextBtn.classList.remove('btn-success');
        nextBtn.classList.add('btn-primary');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// true when the profile is approved (rdApproved) -> whole form is view-only
var isFormReadOnly = false;

// Profile returned by GetProfileById (set in populateUpdateData)
var currentProfileData = null;

// Make every field in the form read-only; step navigation (Prev/Next) and print keep working
function makeFormReadOnly() {
    isFormReadOnly = true;
    var $form = $('#materialForm');

    // Approval section (Accept/Reject, remarks, Approve submit) stays usable
    var approvalControls = '#rdApprovedYes, #rdApprovedNo, #txtRemarks';

    $form.find('input, textarea').not('[type=checkbox], [type=radio], [type=file], [type=button], [type=submit]').not(approvalControls).prop('readonly', true);
    $form.find('select, input[type=checkbox], input[type=radio], input[type=file]').not(approvalControls).prop('disabled', true);

    // Hide action buttons: row add (+), row delete (X), Submit
    $form.find('button').not('#prevBtn, #nextBtn, #btnApprove, .btn-tool').hide();
    $('#btnSave').prop('disabled', true).hide();
    $('#ifscinfo').hide();
}

document.getElementById('nextBtn').addEventListener('click', function (e) {
    e.preventDefault();
    if (isFormReadOnly || validateCurrentStep(currentStep)) {

        if (currentStep < totalSteps) {
            currentStep++;
            showStep(currentStep);
        } else if (!isFormReadOnly) {
            $("#btnSave").trigger("click");
        }
    }

});

document.getElementById('prevBtn').addEventListener('click', function (e) {
    e.preventDefault();
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
});


// Loads dropdowns for the profile's SO; selectedRdsId / selectedTown are selected once options exist
function loadCreateFormData(soId, selectedRdsId, selectedTown) {
    //  let soId = localStorage.getItem('UspUserid');
     let zoneState = localStorage.getItem('ZONE_STATE');
     //let zoneState = "";


    let requestData = {
        soId: soId,
        zoneState: zoneState,
        RDS_ID: 0
    };

    return secureApiCall("RDSOnboarding/GetCreateFormData", "GET", requestData)
        .then(function (response) {
            if (response.isValid && response.lastCallData) {
                var data = response.lastCallData;

                stockistMastersData = data.stockistSys_Masters || [];

                var $rdsSelect = $("#rdsSuperName");
                $rdsSelect.empty().append('<option value="0" selected>--Select--</option>');
                if (stockistMastersData.length > 0) {
                    $.each(stockistMastersData, function (i, item) {
                        $rdsSelect.append(new Option(item.rds_name, item.rds_id));
                    });
                }
                // Select the saved Super Stockist now that the options are loaded
                if (selectedRdsId) {
                    // Saved Super not in this SO's list -> add it so it can still be selected
                    if ($rdsSelect.find('option[value="' + selectedRdsId + '"]').length === 0) {
                        console.warn("Saved Super Stockist " + selectedRdsId + " not in GetCreateFormData list for soId " + soId);
                        $rdsSelect.append(new Option(String(selectedRdsId), selectedRdsId));
                    }
                    $rdsSelect.val(String(selectedRdsId));
                }
                $rdsSelect.trigger('change');
                var $townSelect = $("#town");


                if ($townSelect.hasClass("select2-hidden-accessible")) {
                    $townSelect.select2('destroy');
                }

                $townSelect.empty().append('<option value="0">Select the Census Town</option>');

                if (data.census_Towns && data.census_Towns.length > 0) {
                    $.each(data.census_Towns, function (i, item) {
                        $townSelect.append(new Option(item.town_name, item.town_name));
                    });
                }

                $townSelect.select2({
                    placeholder: "Select the Census Town",
                    width: "100%",
                    allowClear: true
                });

                if (selectedTown) {
                    $townSelect.val(String(selectedTown));
                }
                $townSelect.trigger('change');

                var $replacementSelect = $("#replacementSub");
                if ($replacementSelect.length > 0 && data.rsdvMs && data.rsdvMs.length > 0) {
                    $replacementSelect.empty().append('<option value="0" selected>Select Super</option>');
                    $.each(data.rsdvMs, function (i, item) {
                        if (item.super_Tag === "Y") {
                            $replacementSelect.append(new Option(item.rsd_Name + ' (' + item.rsd_Id + ')', item.rsd_Id));
                        }
                    });
                    $replacementSelect.trigger('change');
                }
            } else {
            }
        })
        .catch(function (error) {

            $("#rdsSuperName").html('<option value="0">Error loading data</option>');
        });
}
function BtnDistributorAdd() {
    var v = $('#trowDistributor').clone().appendTo('#tbodyDistributor');
    $(v).find("input").val('');
    $(v).removeClass("d-none");
    $(v).find("th").first().html($('#tbodyDistributor tr').length - 1);
    updateSubStockistCount();
}
function BtnRDSRouteAdd() {
    var v = $('#trowRDSRoutes').clone().prependTo('#tbodyRDSRoutes');
    $(v).find("input").val('');
    $(v).find("input").removeAttr('readonly');
    $(v).find("input").prop('readonly', false);
    $(v).find("#routeType").prop('readonly', true);
    $(v).find("#ROUTE_ID").prop('readonly', true);
    $(v).find("#RDS_ID").prop('readonly', true);
    $(v).find("#SUB_ID").prop('readonly', true);
    $(v).removeClass("d-none");
    $(v).find("th").first().html($('#tbodyRDSRoutes tr').length - 1);
    updateSubStockistCount();
}
function BtnRoutesAdd() {
    // Clone only the hidden template; drop its id so the new row is not treated as the template
    var v = $('#tbodyRoutes tr#trowRoutes.d-none').first().clone().removeAttr('id').prependTo('#tbodyRoutes');
    $(v).find("input").val('');
    $(v).find("input").removeAttr('readonly');
    $(v).find("input").prop('readonly', false);
    $(v).find("#routeType").prop('readonly', true);
    $(v).find("#ROUTE_ID").prop('readonly', true);
    $(v).find("#RDS_ID").prop('readonly', true);
    $(v).find("#SUB_ID").prop('readonly', true);
    // Manually added route: type is always "New", whole row shown in red
    $(v).find("input[name='routeType']").val('New').prop('readonly', true);
    $(v).css('background-color', '#ff6b6b').children('td, th').css('background-color', '#ff6b6b');
    $(v).removeClass("d-none");
    $(v).find("th").first().html($('#tbodyRoutes tr').length - 1);
    updateSubStockistCount();
}
function BtnDel(v) {
    $(v).parent().parent().remove();
    updateSubStockistCount();
    $("#TBody").find("tr").each(function (index) {
        $(this).find("th").first().html(index);
    });
}
function validateForm(eve) { return (eve == null || eve.length === 0); };
$('#woGST').change(function () {
    if (this.checked) { $('#gst').val(''); $('#gst').prop('readonly', true); }
    else { $('#gst').val(''); $('#gst').prop('readonly', false); }
})
function validateEmail(email) {
    if (email.includes("@@") == false) return false;
    else if (email.includes(".") == false) return false;
    else return true;
}

// Accept / Reject radio: remarks box only for Reject
function showHide(eve) {
    if ($('#rdApprovedNo').is(':checked')) {
        $('#divremarks').show();
    } else {
        $('#txtRemarks').val('');
        $('#divremarks').hide();
    }
}
$(function () { showHide(); });

// Approve / Reject the Sub Super profile
$("#btnApprove").click(function (e) {
    e.preventDefault();

    var subProfileId = parseInt(new URLSearchParams(window.location.search).get('id')) || 0;
    var approved = $('#rdApprovedYes').is(':checked') ? 1 : ($('#rdApprovedNo').is(':checked') ? 0 : null);
    var remarks = ($('#txtRemarks').val() || '').trim();

    if (!subProfileId) { alert("Profile id not found!!!"); return; }
    if (approved === null) { alert("Please select Accept or Reject!!!"); return; }
    if (approved === 0 && remarks == "") { alert("Please enter Remarks of Rejection!!!"); $('#txtRemarks').focus(); return; }
    if (!confirm(approved === 1 ? "Are you sure you want to Accept?" : "Are you sure you want to Reject?")) return;

    var userId = parseInt(localStorage.getItem('UspUserid')) || 0;
    var usId = localStorage.getItem('UserId') || "";
  
    var requestData = {
        USP_USER_ID: usId,
        USP_USER_IDN: userId,
        _approved: approved,
        USP_GROUP_CODE: localStorage.getItem('UspUseridUserCode') || "SO",
        _remarks: remarks,
        _id: subProfileId,
        _approveAmount: 0,
        _channel_Type: String($('#channeType').val() || "")
    };

    $("#btnApprove").prop("disabled", true);

    // API binds [FromBody] -> send JSON
    secureApiCall("RDSOnboarding/ApproveRejectSubSuperProfile", "POST", JSON.stringify(requestData))
        .then(function (r) {
            if (r && r.success) {
                alert(approved === 1 ? "Accepted successfully!" : "Rejected successfully!");
                window.location.href = "/SubOnboarding/Index";
            } else {
                alert((r && r.message) || "Save failed.");
                $("#btnApprove").prop("disabled", false);
            }
        })
        .catch(function () {
            $("#btnApprove").prop("disabled", false);
        });
});

$("#btnSave").click(function (e) {
    e.preventDefault();

    if (isFormReadOnly || $("#btnSave").prop("disabled")) {
        return false;
    }

    $("#btnSave").prop("disabled", true);
    $('#loader').show();

    let finalSoId = localStorage.getItem('UspUserid') || "0";
    let finalUserGroupCode = localStorage.getItem('UserCode') || localStorage.getItem('UspUseridUserCode') || "SO";

    if ($("#rdsSuperName").val() == 0) { stopProcess("Please select Super Name!!!", "#rdsSuperName"); return; }
    if ($("#reasonOfReplacement").val() == 0) { stopProcess("Please select replacement Type!!!", "#reasonOfReplacement"); return; }
    if ($("#reasonOfReplacement").val() == 1) {
        if (validateForm($("#principalCo").val()) == true) { stopProcess("Please enter Principal Company Name!!!", "#principalCo"); return; }
    }
    else if ($("#reasonOfReplacement").val() == 2) {
        if ($("#subDetails").val() == "0") { alert("Please select replacement Super!!!"); stopProcess("Please select replacement Super!!!", "#subDetails"); return; }
        if ($("#subDetails").val() == "") { alert("Please select replacement Sub against Super!!!"); stopProcess("Please select replacement Sub against Super!!!!!!", "#subDetails"); return; }
    }
    if (validateForm($("#nameOfProp1").val()) == true) { stopProcess("Please enter first Propreiter/Partner/Director name!!!", "#nameOfProp1"); return; }
    if (validateForm($("#residenceAddress1").val()) == true) { stopProcess("Please enter first Residence Address!!!", "#residenceAddress1"); return; }
    if ($("#contactNo1").val().replace(/\D/g, '').length != 10) { stopProcess("primary contact no should be 10 digits!!!!!!", "#contactNo1"); return; }
    if ($("#pinCode").val().length != 6) { stopProcess("Please enter a valid PIN Code!!!!!!", "#pinCode"); return; }
    var town12 = ($("#town").val() || "").trim();
    if (town12 == "" || town12 == "0") { stopProcess("Please select a town on PIN Code!!!", "#town"); return; }
    if (validateForm($("#channeType").val()) == true) { stopProcess("Please select channel!!!!!!", "#channeType"); return; }

    var distributorsList = [];
    $('#tblDistributors > tbody > tr').each(function (ind, val) {
        if (ind > 0) {
            var distributors = {
                "distributorForCompany": $(val).find("input[name='distributorForCompany']").val(),
                "dateOfAppointment": $(val).find("input[name='dateOfAppointment']").val(),
                "currentAvgMonthlyBusiness": $(val).find("input[name='currentAvgMonthlyBusiness']").val(),
                "paymentTerm": $(val).find("input[name='paymentTerm']").val(),
                "nofRoutes": $(val).find("input[name='nofRoutes']").val(),
                "nofOutlets": $(val).find("input[name='nofOutlets']").val()
            };
            if ($(val).find("input[name='distributorForCompany']").val().length > 1) { distributorsList.push(distributors); }
        }
    });

    var SubStockist = [];
    if ($("#channeType").val() == "1") {
        $('#tblSubStockist > tbody > tr').not('#trowRoutes.d-none').each(function (ind, val) {
            if ($(val).find("input[name='nameOfRouteSubStockist']").length) {
                var subStockist = {
                    "RDS_ID": $(val).find("input[name='RDS_ID']").val(),
                    "SUB_ID": $(val).find("input[name='SUB_ID']").val(),
                    "ROUTE_ID": $(val).find("input[name='ROUTE_ID']").val(),
                    "nameOfRouteSubStockist": $(val).find("input[name='nameOfRouteSubStockist']").val(),
                    "freqOfVisit": $(val).find("select[name='freqOfVisit']").val(),
                    "distanceFromRDS": $(val).find("input[name='distanceFromRDS']").val(),
                    "expectedBusiness": $(val).find("input[name='expectedBusiness']").val(),
                    "outlets": $(val).find("input[name='outlets']").val(),
                    "routeType": $(val).find("input[name='routeType']").val(),
                };
                if ($(val).find("input[name='nameOfRouteSubStockist']").val().length > 1) { SubStockist.push(subStockist); }
            }
        });
        if (SubStockist.length < 1) { stopProcess("Minimum 1 route should require for Sub D channel!!!!!!", "#channeType"); return; }
    }

    if (validateForm($("#populationOfTown").val()) == true) { stopProcess("Please enter population of town!!!!!!", "#populationOfTown"); return; }
    if (validateForm($("#expectedMonthlyBusiness").val()) == true) { stopProcess("Please enter expected monthly business!!!!!!", "#expectedMonthlyBusiness"); return; }
    if (validateForm($("#godownAddress").val()) == true) { stopProcess("Please enter godown Address!!!!!!", "#godownAddress"); return; }
    if (validateForm($("#areaOfGodown").val()) == true) { stopProcess("Please enter area Of Godown!!!!!!", "#areaOfGodown"); return; }
    if (validateForm($("#unitDetails").val()) == true) { stopProcess("Please enter unit Details!!!!!!", "#unitDetails"); return; }
    if ($("#scheduleDayOfPrimaryInvoicing").val() == 0) { stopProcess("Please enter schedule day of primary invoicing!!!!!!", "#scheduleDayOfPrimaryInvoicing"); return; }
    if (validateForm($("#townClass").val()) == true) { stopProcess("Please enter Polutation of Town!!!!!!", "#townClass"); return; }

    var principleCompanyName = $("#principalCo").val();
    var rdsSuperId = $("#rdsSuperName").val();
    var sub_id = $("#subDetails").val() || "0";
    var replacementType = $("#reasonOfReplacement").val();
    var SUBCHANNELTYPE = $("#subChannelType").val();
    var depot_id = $("#depot_id").val();
    var start_date = $("#start_date").val();
    var region = $("#region").val();
    var price_list_id = $("#price_list_id").val();
    var tax_category_list = $("#tax_category_list").val();
    var so_head_qtr = $("#so_head_qtr").val();
    var nameOfProp1 = $("#nameOfProp1").val();
    var nameOfProp2 = $("#nameOfProp2").val();
    var residenceAddress1 = $("#residenceAddress1").val();
    var residenceAddress2 = $("#residenceAddress2").val();
    var contactNo1 = $("#contactNo1").val().replace(/\D/g, '');
    var contactNo2 = $("#contactNo2").val().replace(/\D/g, '');
    var emailAddress = $("#emailAddress").val();
    var closingDayId = $("#closingDayId").val();
    var officeAddress = $("#officeAddress").val();
    var pinCode = $("#pinCode").val();
    var town = $("#town").val();
    var district = $("#district").val();
    var state = $("#state").val();
    var townCode = $("#townCode").val();
    var soHeadQuartertype = $("#soHeadQuartertype").val();
    var soName = $("#soName").val();
    var populationOfTown = $("#populationOfTown").val();
    var totNofMarkets = $("#totNofMarkets").val();
    var totNofRoutes = $("#totNofRoutes").val();
    var nofMarketsLocalTown = $("#nofMarketsLocalTown").val();
    var nofExTown = $("#nofExTown").val();
    var nofRoutesLocalTown = $("#nofRoutesLocalTown").val();
    var nofRoutesExTown = $("#nofRoutesExTown").val();
    var godownAddress = $("#godownAddress").val();
    var nofDeliveryUnit = $("#nofDeliveryUnit").val();
    var secondaryOrderBillingSytem = $("#secondaryOrderBillingSytem").val();
    var areaOfGodown = $("#areaOfGodown").val();
    var unitDetailsMechanical = $("#unitDetailsMechanical").val();
    var unitDetailsManual = $("#unitDetailsManual").val();
    var dms = $("#dms").val();
    var nonDms = $("#nonDms").val();
    var scheduleDayOfPrimaryInvoicing = $("#scheduleDayOfPrimaryInvoicing").val();
    var expectedNofInvoices = $("#expectedNofInvoices").val();
    var valuePerOrder = $("#valuePerOrder").val();
    var cbbPerOrder = $("#cbbPerOrder").val();
    var areaOfOp = $("#areaOfOp").val();
    var inventoryNormPlan = $("#inventoryNormPlan").val();
    var marketCreditPlan = $("#marketCreditPlan").val();
    var townClass = $("#townClass").val();
    var rdIvst = $('input[name="rdIvst"]:checked').val() == "1";
    var nofDSIRSPlanned = $("#nofDSIRSPlanned").val();
    var distanceFromSuper = $("#distanceFromSuper").val();
    var nofMandays = $("#nofMandays").val();
    var asmComment = $("#asmComment").val();
    var bmFeedback = $("#bmFeedback").val();
    var yearOfEstablishment = $("#yearOfEstablishment").val();
    var woGST = $('input[id="woGST"]:checked').val() == "1" ? 1 : 0;
    var gst = $("#gst").val();
    var panCard = $("#panCard").val();
    var fssai = $("#fssai").val();
    var bankName = $("#bankName").val();
    var branchName = $("#branchName").val();
    var accNo = $("#accNo").val();
    var ifsc = $("#ifsc").val();
    var branchAddress = $("#branchAddress").val();
    var typeOfAC = $("#typeOfAC").val();
    var paymentMode = $("#paymentMode").val();
    var transitDay = $("#transitDay").val();
    var typeOfOwnership = $("#typeOfOwnership").val();
    var personIncharge = $("#personIncharge").val();
    var mobileNofPersonIncharge = $("#mobileNofPersonIncharge").val().replace(/\D/g, '');
    var sourceOfFund = $("#sourceOfFund").val();
    var recommendedBy = $("#recommendedBy").val();
    var approvedBy = $("#approvedBy").val();
    var acceptedBy = $("#acceptedBy").val();
    var dateOfEntry = $("#dateOfEntry").val();
    var channel_Type = $("#channeType").val();
    var unitDetails = $('#unitDetails').val();

    var formData = new FormData();
    var upldGST = $('#upldGST')[0].files[0];
    var upldPAN = $('#upldPAN')[0].files[0];
    var upldBANK = $('#upldBANK')[0].files[0];
    var upldFSSAI = $('#upldFSSAI')[0].files[0];

    const hasExistingGST = document.getElementById('serverPath_GST')?.value || '';
    const hasExistingPAN = document.getElementById('serverPath_PAN')?.value || '';
    const hasExistingBANK = document.getElementById('serverPath_BANK')?.value || '';
    const hasExistingFSSAI = document.getElementById('serverPath_FSSAI')?.value || '';

    if (document.getElementById('woGST').checked == false && !upldGST && hasExistingGST === '') { stopProcess("Please upload GST papers!!!!!!", "#upldGST"); return; }
    if (!upldPAN && hasExistingPAN === '') { stopProcess("Please upload PAN papers!!!!!!", "#upldPAN"); return; }
    if (!upldBANK && hasExistingBANK === '') { stopProcess("Please upload Bank papers!!!!!!", "#upldBANK"); return; }
    if (fssai.length > 0 && !upldFSSAI && hasExistingFSSAI === '') { stopProcess("Please upload FSSAI papers!!!!!!", "#upldFSSAI"); return; }

    const currentProfileId = new URLSearchParams(window.location.search).get('id');
    let isUpdateMode = (currentProfileId && currentProfileId !== "0" && currentProfileId !== "null");

    // ChangeMode Auto Check
    formData.append('ChangeMode', isUpdateMode ? 'Update' : 'Save');
    formData.append('subProfileId', currentProfileId || 0);
    formData.append('rdsSuperName', rdsSuperId);
    formData.append('sub_id', sub_id ? sub_id : "0");
    formData.append('SUBCHANNELTYPE', SUBCHANNELTYPE);
    formData.append('replacementType', replacementType);
    formData.append('depot_id', depot_id);
    formData.append('start_date', start_date);
    formData.append('region', region);
    formData.append('price_list_id', price_list_id);
    formData.append('tax_category_list', tax_category_list);
    formData.append('so_head_qtr', so_head_qtr);
    formData.append('principalCo', principleCompanyName);
    formData.append('nameOfProp1', nameOfProp1);
    formData.append('nameOfProp2', nameOfProp2);
    formData.append('residenceAddress1', residenceAddress1);
    formData.append('residenceAddress2', residenceAddress2);
    formData.append('contactNo1', contactNo1);
    formData.append('contactNo2', contactNo2);
    formData.append('emailAddress', emailAddress);
    formData.append('closingDayId', closingDayId);
    formData.append('officeAddress', officeAddress);
    formData.append('pinCode', pinCode);
    formData.append('town', town);
    formData.append('district', district);
    formData.append('state', state);
    formData.append('townCode', townCode);
    formData.append('soHeadQuartertype', soHeadQuartertype);
    formData.append('soName', soName);
    formData.append('populationOfTown', populationOfTown);
    formData.append('expectedMonthlyBusiness', $("#expectedMonthlyBusiness").val());
    formData.append('nofMarketsLocalTown', nofMarketsLocalTown);
    formData.append('nofExTown', nofExTown);
    formData.append('nofRoutesLocalTown', nofRoutesLocalTown);
    formData.append('nofRoutesExTown', nofRoutesExTown);
    formData.append('totNofMarkets', totNofMarkets);
    formData.append('totNofRoutes', totNofRoutes);
    formData.append('godownAddress', godownAddress);
    formData.append('nofDeliveryUnit', nofDeliveryUnit);
    formData.append('secondaryOrderBillingSytem', secondaryOrderBillingSytem);
    formData.append('areaOfGodown', areaOfGodown);
    formData.append('unitDetailsMechanical', unitDetailsMechanical);
    formData.append('unitDetailsManual', unitDetailsManual);
    formData.append('dms', dms);
    formData.append('nonDms', nonDms);
    formData.append('scheduleDayOfPrimaryInvoicing', scheduleDayOfPrimaryInvoicing);
    formData.append('expectedNofInvoices', expectedNofInvoices);
    formData.append('valuePerOrder', valuePerOrder);
    formData.append('cbbPerOrder', cbbPerOrder);
    formData.append('areaOfOp', areaOfOp);
    formData.append('inventoryNormPlan', inventoryNormPlan);
    formData.append('marketCreditPlan', marketCreditPlan);
    formData.append('rdIvst', rdIvst);
    formData.append('nofDSIRSPlanned', nofDSIRSPlanned);
    formData.append('distanceFromSuper', distanceFromSuper);
    formData.append('nofMandays', nofMandays);
    formData.append('asmComment', asmComment);
    formData.append('bmFeedback', bmFeedback);
    formData.append('yearOfEstablishment', yearOfEstablishment);
    formData.append('gst', gst);
    formData.append('woGST', woGST);
    formData.append('panCard', panCard);
    formData.append('fssai', fssai);
    formData.append('bankName', bankName);
    formData.append('branchName', branchName);
    formData.append('accNo', accNo);
    formData.append('ifsc', ifsc);
    formData.append('branchAddress', branchAddress);
    formData.append('typeOfAC', typeOfAC);
    formData.append('paymentMode', paymentMode);
    formData.append('transitDay', transitDay);
    formData.append('typeOfOwnership', typeOfOwnership);
    formData.append('personIncharge', personIncharge);
    formData.append('mobileNofPersonIncharge', mobileNofPersonIncharge);
    formData.append('sourceOfFund', sourceOfFund);
    formData.append('recommendedBy', recommendedBy);
    formData.append('approvedBy', approvedBy);
    formData.append('acceptedBy', acceptedBy);
    formData.append('dateOfEntry', dateOfEntry);
    formData.append('unitDetails', unitDetails);
    formData.append('rdApproved',true);
    formData.append('channel_Type', channel_Type);

    formData.append('soId', finalSoId);
    formData.append('userGroupCode', finalUserGroupCode);

    formData.append('upldGST', upldGST);
    formData.append('upldPAN', upldPAN);
    formData.append('upldBANK', upldBANK);
    formData.append('upldFSSAI', upldFSSAI);
    formData.append('townClass', townClass);

    distributorsList.forEach((item, index) => {
        formData.append(`distributorsList[${index}].distributorForCompany`, item.distributorForCompany);
        formData.append(`distributorsList[${index}].dateOfAppointment`, item.dateOfAppointment);
        formData.append(`distributorsList[${index}].currentAvgMonthlyBusiness`, item.currentAvgMonthlyBusiness);
        formData.append(`distributorsList[${index}].paymentTerm`, item.paymentTerm);
        formData.append(`distributorsList[${index}].nofRoutes`, item.nofRoutes);
        formData.append(`distributorsList[${index}].nofOutlets`, item.nofOutlets);
    });

    SubStockist.forEach((item, index) => {
        formData.append(`SubStockist[${index}].RDS_ID`, item.RDS_ID);
        formData.append(`SubStockist[${index}].SUB_ID`, item.SUB_ID);
        formData.append(`SubStockist[${index}].ROUTE_ID`, item.ROUTE_ID);
        formData.append(`SubStockist[${index}].nameOfRouteSubStockist`, item.nameOfRouteSubStockist);
        formData.append(`SubStockist[${index}].freqOfVisit`, item.freqOfVisit);
        formData.append(`SubStockist[${index}].distanceFromRDS`, item.distanceFromRDS);
        formData.append(`SubStockist[${index}].expectedBusiness`, item.expectedBusiness);
        formData.append(`SubStockist[${index}].outlets`, item.outlets);
        formData.append(`SubStockist[${index}].routeType`, item.routeType);
    });

    let targetEndpoint = isUpdateMode ? "RDSOnboarding/UpdateData" : "RDSOnboarding/SaveData";

    callApiWithFiles(targetEndpoint, "POST", formData)
        .then(function (r) {
            $('#loader').hide();
            $("#btnSave").prop("disabled", false);

            if (r && r.isValid === true) {
                alert(r.successMsg || (isUpdateMode ? "Data Updated Successfully!" : "Data Saved Successfully!"));
                window.location.href = "/SubOnboarding/Index";
            } else {
                alert(r.errorMsg || "An error occurred while processing the request.");
            }
        })
        .catch(function (error) {
            $('#loader').hide();
            $("#btnSave").prop("disabled", false);
            console.error("Network Error:", error);
            alert("An error occurred while saving/updating the data.");
        });
});


$('#nofMarketsLocalTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofMarketsLocalTown').value;
    var txtSecondNumberValue = document.getElementById('nofExTown').value;
    if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) { document.getElementById('totNofMarkets').value = result; }
});
$('#nofExTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofMarketsLocalTown').value;
    var txtSecondNumberValue = document.getElementById('nofExTown').value;
    if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) { document.getElementById('totNofMarkets').value = result; }
});
$('#nofRoutesLocalTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofRoutesLocalTown').value;
    var txtSecondNumberValue = document.getElementById('nofRoutesExTown').value;
    if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) { document.getElementById('totNofRoutes').value = result; }
});
$('#nofRoutesExTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofRoutesLocalTown').value;
    var txtSecondNumberValue = document.getElementById('nofRoutesExTown').value;
    if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) { document.getElementById('totNofRoutes').value = result; }
});

document.addEventListener('DOMContentLoaded', function () {
    const pincodeInput = document.getElementById('pinCode');
    const districtSelect = document.getElementById('district');
    const townSelect = document.getElementById('townCode');
    const stateInput = document.getElementById('state');
    const regionInput = document.getElementById('Region');
    const reasonSelect = document.getElementById('reasonOfReplacement');
    const loader = document.getElementById('loader');

    let selectedTownValue = townSelect ? (townSelect.getAttribute('data-value') || townSelect.value) : '';
    let selectedDistrictValue = districtSelect ? (districtSelect.getAttribute('data-value') || districtSelect.value) : '';
    let isInitialLoad = true; 

    function processPincode(pincode, isUserTyping = false) {
        if (pincode && pincode.length === 6) {
            if (loader) loader.style.display = 'block';

            if (isUserTyping) {
                secureApiCall("RDSOnboarding/CheckDuplicatePinCode", "GET", { pinCode: pincode })
                    .then(function (response) {
                        if (response.isValid) {
                            const r = String(response.lastCallData).trim();
                            const reason = reasonSelect ? String(reasonSelect.value) : "0";

                            if (reason === "0" && r !== '0') {
                                alert('PIN Code already taken');
                            }
                            fetchPostalAPI(pincode);
                        } else {
                            if (loader) loader.style.display = 'none';
                        }
                    })
                    .catch(function (error) {
                        console.error("Pincode API Error:", error);
                        if (loader) loader.style.display = 'none';
                    });
            } else {
                fetchPostalAPI(pincode);
            }
        } else {
            resetLocationFields();
        }
    }

    if (pincodeInput) {
        pincodeInput.addEventListener('input', function () {
            isInitialLoad = false;
            selectedTownValue = '';
            selectedDistrictValue = '';
            const pincode = this.value.replace(/[^0-9]/g, '');
            this.value = pincode;
            processPincode(pincode, true);
        });

        
        const checkExistingValue = setInterval(function () {
            const currentPincode = pincodeInput.value.replace(/[^0-9]/g, '');
            if (currentPincode.length === 6 && isInitialLoad) {
                if (townSelect && townSelect.value && townSelect.value !== "0") {
                    selectedTownValue = townSelect.value;
                }
                if (districtSelect && districtSelect.value) {
                    selectedDistrictValue = districtSelect.value;
                }
                processPincode(currentPincode, false);
                clearInterval(checkExistingValue);
            }
        }, 500);

        setTimeout(() => clearInterval(checkExistingValue), 5000);

        // Called when the saved profile is bound: load Location/District by pincode, then select saved values
        window.loadLocationByPincode = function (pincode, savedTown, savedDistrict) {
            isInitialLoad = false;
            clearInterval(checkExistingValue);
            selectedTownValue = savedTown ? String(savedTown) : '';
            selectedDistrictValue = savedDistrict ? String(savedDistrict) : '';
            pincode = String(pincode || '').replace(/[^0-9]/g, '');
            pincodeInput.value = pincode;
            processPincode(pincode, false);
        };
    }

    function fetchPostalAPI(pincode) {
        fetch(`https://api.postalpincode.in/pincode/${pincode}`)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0 && data[0].Status === "Success" && data[0].PostOffice != null) {
                    populateLocationData(data);
                } else {
                    resetLocationFields();
                    if (loader) loader.style.display = 'none';
                }
            })
            .catch(error => {
                console.error("Postal API Error:", error);
                if (loader) loader.style.display = 'none';
            });
    }

    function resetLocationFields() {
        if (districtSelect) {
            districtSelect.innerHTML = '<option value="">Select District</option>';
            districtSelect.value = '';
        }
        if (stateInput) stateInput.value = '';
        if (regionInput) regionInput.value = '';
        if (townSelect) {
            townSelect.innerHTML = '<option value="0" selected>Select the Location</option>';
            townSelect.value = '0';
        }
    }

    function populateLocationData(data) {
        if (townSelect) townSelect.innerHTML = '<option value="0">Select the Location</option>';
        if (districtSelect) districtSelect.innerHTML = '<option value="">Select District</option>';

        const postOffices = data[0].PostOffice;
        const firstPostOffice = postOffices[0];
        const districtNames = [];

        postOffices.forEach(postOffice => {
            if (townSelect) {
                const option = document.createElement('option');
                option.value = postOffice.Name;
                option.textContent = postOffice.Name;

                if (selectedTownValue && (selectedTownValue.toLowerCase() === postOffice.Name.toLowerCase())) {
                    option.selected = true;
                }
                townSelect.appendChild(option);
            }

            if (postOffice.District && !districtNames.includes(postOffice.District)) {
                districtNames.push(postOffice.District);
            }
        });

        districtNames.forEach(distName => {
            if (districtSelect) {
                const option = document.createElement('option');
                option.value = distName;
                option.textContent = distName;

                if (selectedDistrictValue && (selectedDistrictValue.toLowerCase() === distName.toLowerCase())) {
                    option.selected = true;
                }
                districtSelect.appendChild(option);
            }
        });

        if (selectedTownValue && townSelect) {
            $(townSelect).val(selectedTownValue).trigger('change');
        }
        if (selectedDistrictValue && districtSelect) {
            $(districtSelect).val(selectedDistrictValue).trigger('change');
        } else if (districtNames.length === 1 && districtSelect && !selectedDistrictValue) {
            districtSelect.value = districtNames[0];
        }

        if (stateInput) stateInput.value = firstPostOffice.State || '';
        if (regionInput) regionInput.value = firstPostOffice.Region || '';

        if (loader) loader.style.display = 'none';
    }
});

function change() {
    $('#loader').show();
    setTimeout(function () {
        if ($("#channeType").val() == "0") {
            $('#RDSRoutedetails').hide();
            $('#SuperRoutedetails').hide();
            BtnRoutesAdd();
            $('#loader').hide();
            $('#divCount').hide();
        } else if ($("#channeType").val() == "1") {
            $('#SuperRoutedetails').show();
            $('#divCount').show();
            $('#loader').hide();
            //getDetails_SUB_ROUTES();
            // BtnRoutesAdd();
        } else {
            $('#RDSRoutedetails').hide();
            $('#SuperRoutedetails').hide();
            $('#divCount').hide();
            $('#loader').hide();
        }
        $('#loader').hide();
    }, 1500)
}

$('#txtRDSBusinessLY').on('input', function (e) {
    var RDSYTD = ($('#txtRDSBusinessLY').val() / $('#txtRDSBusniessCY').val()) * 100;
    document.getElementById('txtRDSGrowthLYPerc').value = RDSYTD.toFixed(2);
})
$('#txtRDSBusniessCY').on('input', function (e) {
    var RDSYTD = ($('#txtRDSBusinessLY').val() / $('#txtRDSBusniessCY').val()) * 100;
    document.getElementById('txtRDSGrowthLYPerc').value = RDSYTD.toFixed(2);
})

$('#ifscinfo').click(function () {
    setTimeout(function () {
        var ifsc = $('#ifsc').val();
        $.ajax({
            type: "GET",
            url: "https://ifsc.razorpay.com/" + ifsc,
            success: function (r) {
                $('#loader').show();
                $('#lblADDRESS').text(r.ADDRESS);
                $('#lblBANK').text(r.BANK);
                $('#lblBANKCODE').text(r.BANKCODE);
                $('#lblBRANCH').text(r.BRANCH);
                $('#lblCENTRE').text(r.CENTRE);
                $('#lblCITY').text(r.CITY);
                $('#lblCONTACT').text(r.CONTACT);
                $('#lblDISTRICT').text(r.DISTRICT);
                $('#lblIFSC').text(r.IFSC);
                $('#lblIMPS').text(r.IMPS);
                $('#lblISO3166').text(r.ISO3166);
                $('#lblMICR').text(r.MICR);
                $('#lblNEFT').text(r.NEFT);
                $('#lblRTGS').text(r.RTGS);
                $('#lblSWIFT').text(r.SWIFT);
                $('#lblUPI').text(r.UPI);
                $('#loader').hide();
            },
            error: function (response) {
                alert(response.responseText);
                $('#loader').hide();
            }
        });
    }, 1000);
})

$('#populationOfTown').on('change', function () {
    townClassification();
});

function townClassification() {

    var rtm_param = {
        VIEW_TYPE: 'B',
        POPULATION: parseInt($('#populationOfTown').val()) || 0,
        REGION: $('#Region').val() || "DELHI",
        SALESMAN_TYPE: 'ISR',
        RDS_ID: 0,
        SO_ID: null,
        USP_USER_IDN: localStorage.getItem('UspUserid') || "12345",
        USP_GROUP_CODE: localStorage.getItem('UspUseridUserCode') || "SO"
    };

    $('#loader').show();

    secureApiCall("SubsidyManagement/getRTMData", "POST", JSON.stringify(rtm_param))
        .then(response => {

            $('#loader').hide();

            if (response.isValid && response.lastCallData && response.lastCallData.length > 0) {

                var data = response.lastCallData[0];

                $('#townClass').val(data.towN_CLASSIFICATION || "");

            } else {
                alert("No data found");
            }

        })
        .catch(error => {

            $('#loader').hide();
            alert("Error occurred while fetching RTM data");

        });
}


function getDetails(eve) {
    var rds_id = parseInt($('#rdsSuperName').val());

    // Use the profile's SO (an approver's own id would return no Super details)
    let soId = (currentProfileData && currentProfileData.soId) || localStorage.getItem('UspUserid') || "0";

    // Saved values apply only while the selected Super is the profile's saved Super
    var saved = (currentProfileData && String(currentProfileData.rdsSuperProfileId) === String(rds_id)) ? currentProfileData : null;
    var savedDate = saved && saved.start_date ? saved.start_date.toString().split('T')[0] : '';

    if (!rds_id || rds_id === 0) {
        // Super list not loaded yet (only "--Select--") -> keep the saved values, don't clear
        if ($('#rdsSuperName option').length <= 1) return;
        $("#region, #start_date, #price_list_id, #depot_id, #so_head_qtr, #tax_category_list").val('');
        return;
    }

    $('#loader').show();

    secureApiCall("RDSOnboarding/GetSuperDetails", "GET", { rds_id: rds_id, soId: soId })
        .then(function (response) {

            if (response.isValid) {

                // API value first; if blank, fall back to the profile's saved value
                var r = (response.lastCallData && response.lastCallData.length > 0) ? response.lastCallData[0] : {};
                let formattedDate = r.start_date ? r.start_date.toString().split('T')[0] : savedDate;

                $("#region").val(r.region || (saved && saved.region) || '');
                $("#start_date").val(formattedDate || '');
                $("#price_list_id").val(r.price_list_id || (saved && saved.price_list_id) || '');
                $("#depot_id").val(r.depot_id || (saved && saved.depot_id) || '');
                $("#so_head_qtr").val(r.so_head_qtr || (saved && saved.so_head_qtr) || '');
                $("#tax_category_list").val(r.tax_category_list || (saved && saved.tax_category_list) || '');
            } else {

            }
            $('#loader').hide();
        })
        .catch(function (error) {

            $('#loader').hide();
        });
}
function printDiv(divId) {
    const printContents = document.getElementById(divId).innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
}


// true while the saved profile is being bound, so the inline onchange handlers of
// #subChannelType / #subDetails don't fire (they would reset channel and clear saved routes)
var suppressSubChangeHandlers = false;

// Load #subDetails for a Super + Sub channel; resolves after the dropdown is filled
function loadSubDetailsDropdown(rds_id, ch_Type) {
    let soId = localStorage.getItem('UspUserid') || "0";

    return secureApiCall("RDSOnboarding/GetSuperSubAllData", "GET", { soId: soId, rds_id: rds_id, ch_Type: ch_Type })
        .then(response => {
            if (response && response.isValid) {
                var ddl = $("#subDetails");
                ddl.empty();
                ddl.append($("<option></option>").val("").html("-- Select a Sub Distributor --"));

                var dataList = response.lastCallData;
                if (dataList && dataList.length > 0) {
                    $.each(dataList, function (i, item) {
                        var id = item.rdS_IDSUB || item.rds_idsub || item.rdsIdSub;
                        var name = item.rdS_NAMESUB || item.rds_name_sub || item.rdsNameSub;

                        ddl.append($("<option></option>").val(id).html(name));
                    });
                }
            } else {
                alert(response.errorMsg || 'Failed to load Sub Distributors.');
            }
            return response;
        });
}

// Update page: Replacement -> select saved Sub Channel, load Sub Stockists, then select saved Sub Stockist
function bindReplacementSubDetails(data) {
    var subChannel = data.subchanneltype || data.SUBCHANNELTYPE || data.subChannelType;
    var subId = data.replacementRDS || data.sub_id;
    // Super dropdown may still be loading -> fall back to the saved Super id
    var rds_id = $('#rdsSuperName').val();
    if (!rds_id || rds_id == "0") rds_id = data.rdsSuperProfileId;

    if (!subChannel || subChannel == "0" || !rds_id || rds_id == "0") return;

    suppressSubChangeHandlers = true;
    $('#subChannelType').val(String(subChannel)).trigger('change');
    suppressSubChangeHandlers = false;

    $('#loader').show();
    loadSubDetailsDropdown(rds_id, subChannel)
        .then(function () {
            if (subId) {
                suppressSubChangeHandlers = true;
                $('#subDetails').val(String(subId)).trigger('change');
                suppressSubChangeHandlers = false;

                // Same as Create: channel follows the Sub Channel (shows the route panel for Sub D)
                $('#channeType').val(String(subChannel)).trigger('change');

                // Sub Stockist selected -> load its routes
                getDetails_SUB_ROUTES();
            }
        })
        .catch(function () {
            alert("Failed to load Sub Distributors. Please try again.");
        })
        .finally(function () {
            $('#loader').hide();
        });
}

function getDetails_SUPER(eve) {

    debugger;
    if (suppressSubChangeHandlers) return;

    var subChannelVal = $('#subChannelType').val();

    if (["0", "1", "2"].includes(subChannelVal)) {
        $('#channeType').val(subChannelVal).change();
    }

    // if (typeof BtnRoutesAdd === "function") {
    //     BtnRoutesAdd();
    // }

    var rds_id = $('#rdsSuperName').val();
    var ch_Type = $('#subChannelType').val();

    // Super dropdown still loading (or saved Super missing) -> use the loaded profile's Super
    if ((!rds_id || rds_id == "0") && currentProfileData && currentProfileData.rdsSuperProfileId) {
        rds_id = String(currentProfileData.rdsSuperProfileId);
    }

    if (rds_id == "0" || !rds_id) {
        alert("Please select Super Stockist first.");
        return;
    }

    $('#loader').show();

    loadSubDetailsDropdown(rds_id, ch_Type)
        .catch(error => {
            alert("Failed to load Sub Distributors. Please try again.");
        })
        .finally(() => {
            $('#loader').hide();
        });
}

function hidesubStockist(val) {
    var reasonOfReplacement = $('#reasonOfReplacement').val();
    if (reasonOfReplacement == '1') {
        $("#subStockistDiv").hide();
        $("#channeType").val("1").change();
        $("#replacementPanel").hide();
        $("#subchannelPanel").hide();
    } else if (reasonOfReplacement == '0') {
        $("#subStockistDiv").hide();
        $("#channeType").val("0").change();
        $("#replacementPanel").hide();
        $("#subchannelPanel").hide();
    } else {
        $("#subStockistDiv").show();
        $("#channeType").val("2").change();
        $("#replacementPanel").show();
        $("#subchannelPanel").show();
    }
}

function getDetails_SUB_ROUTES() {
    if (suppressSubChangeHandlers) return;

    if ($("#reasonOfReplacement").val() == "2") {
        var rds_id = parseInt($("#rdsSuperName").val());
        var sub_id = parseInt($('#subDetails').val());

        let soId = localStorage.getItem('UspUserid') || "0";

        if (!rds_id || !sub_id) {
            console.warn("⚠️ rds_id or sub_id is missing for route details.");
            return;
        }

        $('#loader').show();

        // API binds [FromForm] -> send multipart/form-data
        var routeFormData = new FormData();
        routeFormData.append('rds_id', rds_id);   // #rdsSuperName
        routeFormData.append('sub_id', sub_id);   // #subDetails
        routeFormData.append('soId', soId);       // localStorage UspUserid

        callApiWithFiles("RDSOnboarding/GetSuperSubAllDataRoute", "POST", routeFormData)
            .then(function (response) {
                if (response.isValid && response.lastCallData && response.lastCallData.length > 0) {
                    // Data found: remove previous "Existing" rows and blank rows (keep hidden template and
                    // user-added routes), so reloading never duplicates rows
                    $('#tbodyRoutes').find('tr').not('#trowRoutes.d-none').filter(function () {
                        var routeType = ($(this).find("input[name='routeType']").val() || '').trim();
                        var routeName = ($(this).find("input[name='nameOfRouteSubStockist']").val() || '').trim();
                        return routeType === 'Existing' || routeName === '';
                    }).remove();

                    $.each(response.lastCallData, function (index, product) {
                        if ($("#channeType").val() == "1") {
                            let expectedBusinessField = '';
                            if (Number(product.expected_business) == 0) {
                                expectedBusinessField = '<td><input type="number" class="form-control" value="' + product.expected_business + '" name="expectedBusiness" placeholder="Expected Business"></td>';
                            } else {
                                expectedBusinessField = '<td><input type="number" readonly class="form-control" value="' + product.expected_business + '" name="expectedBusiness" placeholder="Expected Business"></td>';
                            }

                            var row1 = '<tr class="clsDistributor">' +
                                '<td><input type="text" class="form-control" value="' + product.rds_id + '" name="RDS_ID" readonly></td>' +
                                '<td><input type="text" class="form-control" value="' + product.rds_idsub + '" name="SUB_ID" readonly></td>' +
                                '<td><input type="text" class="form-control" value="' + product.route_id + '" name="ROUTE_ID" readonly></td>' +
                                '<td><input type="text" readonly class="form-control" value="' + product.route_name + '" name="nameOfRouteSubStockist"></td>' +
                                '<td><select name="freqOfVisit" class="form-control">' +
                                '<option value="0" ' + (product.freq_of_visit == 0 ? 'selected' : '') + '>Select</option>' +
                                '<option value="1" ' + (product.freq_of_visit == 1 ? 'selected' : '') + '>Daily</option>' +
                                '<option value="2" ' + (product.freq_of_visit == 2 ? 'selected' : '') + '>Alternative Day</option>' +
                                '<option value="3" ' + (product.freq_of_visit == 3 ? 'selected' : '') + '>Weekly</option>' +
                                '<option value="4" ' + (product.freq_of_visit == 4 ? 'selected' : '') + '>Bi-Weekly</option>' +
                                '<option value="5" ' + (product.freq_of_visit == 5 ? 'selected' : '') + '>Fortnightly</option>' +
                                '<option value="6" ' + (product.freq_of_visit == 6 ? 'selected' : '') + '>Monthly</option>' +
                                '<option value="7" ' + (product.freq_of_visit == 7 ? 'selected' : '') + '>Bi-Monthly</option>' +
                                '</select></td>' +
                                '<td><input type="text" class="form-control" value="' + product.distance_from_rds + '" name="distanceFromRDS"></td>' +
                                expectedBusinessField +
                                '<td><input type="number" readonly class="form-control" value="' + product.no_of_outlets + '" name="outlets"></td>' +
                                '<td><input type="text" readonly class="form-control" value="Existing" name="routeType"></td>' +
                                //'<td class="NoPrint"><button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)">X</button></td>' +
                                '</tr>';

                            $('#tbodyRoutes').append(row1);
                        }
                    });

                    if (typeof updateSubStockistCount === "function") {
                        updateSubStockistCount();
                    }
                    // Approved profile: keep newly loaded route rows read-only too
                    if (isFormReadOnly) makeFormReadOnly();
                } else {
                }
                $('#loader').hide();
            })
            .catch(function (error) {
                
                $('#loader').hide();
            });
    }
}
function updateSubStockistCount() {
    var $rows = $('#tblSubStockist tbody tr').not('.d-none');
    var count = $('#tblSubStockist tbody tr').not('.d-none').length;
    $('#subStockistCountLabel').text('Total Sub Stockist Rows: ' + count);
    var sumBusiness = 0;
    var sumOutlets = 0;
    $rows.each(function () {
        var business = parseFloat($(this).find("input[name='expectedBusiness']").val()) || 0;
        var outlets = parseInt($(this).find("input[name='outlets']").val()) || 0;
        sumBusiness += business;
        sumOutlets += outlets;
    });
    $('#subStockistSums').html('Expected Business Total: ' + sumBusiness + ' &nbsp; | &nbsp; # Outlets Total: ' + sumOutlets);
}


function populateUpdateData(data) {
    currentProfileData = data;

    debugger;
    // First: load dropdowns for this profile's SO, then select the saved Super Stockist + Census Town
    if (data.soId) {
        loadCreateFormData(data.soId, data.rdsSuperProfileId, data.town);
    }

    if (data.img_PAN) {
        document.getElementById('serverPath_PAN').value = data.img_PAN;
        document.getElementById('btnViewPAN').style.display = 'inline-block';
    }
    if (data.img_GST) {
        document.getElementById('serverPath_GST').value = data.img_GST;
        document.getElementById('btnViewGST').style.display = 'inline-block';
    }
    if (data.img_BANK) {
        document.getElementById('serverPath_BANK').value = data.img_BANK;
        document.getElementById('btnViewBANK').style.display = 'inline-block';
    }
    if (data.img_FSSAI) {
        document.getElementById('serverPath_FSSAI').value = data.img_FSSAI;
        document.getElementById('btnViewFSSAI').style.display = 'inline-block';
    }

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? dateStr : d.toISOString().split('T')[0];
    };

    if (data.seC_USER_ENTRY_STATUS === true) {
        $('#bmApprovalStatus').val('Accepted');
    } else if (data.seC_USER_ENTRY_STATUS === false) {
        $('#bmApprovalStatus').val('Rejected');
    } else {
        $('#bmApprovalStatus').val('BM Not Attended');
    }
    $('#bmApprovalReason').val(data.seC_USER_REMARKS || '');

    if (data.thrD_USER_ENTRY_STATUS === true) {
        $('#rsmApprovalStatus').val('Accepted');
    } else if (data.thrD_USER_ENTRY_STATUS === false) {
        $('#rsmApprovalStatus').val('Rejected');
    } else {
        $('#rsmApprovalStatus').val('RSM Not Attended');
    }
    $('#rsmApprovalReason').val(data.thrD_USER_REMARKS || '');

    // #rdsSuperName is selected inside loadCreateFormData (after its options load)
    if (!data.soId) {
        $('#rdsSuperName').val(data.rdsSuperProfileId).trigger('change');
    }



    $('#principalCo').val(data.principalCo);
    $('#dateOfEntry').val(formatDate(data.dateOfEntry));
    $('#nameOfProp1').val(data.nameOfProp1);
    $('#nameOfProp2').val(data.nameOfProp2);
    $('#residenceAddress1').val(data.residenceAddress1);
    $('#residenceAddress2').val(data.residenceAddress2);
    $('#contactNo1').val(data.contactNo1);
    $('#contactNo2').val(data.contactNo2);
    $('#emailAddress').val(data.emailAddress);
    $('#closingDayId').val(data.closingDayId).trigger('change');
    $('#officeAddress').val(data.officeAddress);
    // Load Location + District from the pincode first, then select the saved values
    if (typeof window.loadLocationByPincode === "function") {
        window.loadLocationByPincode(data.pinCode, data.townCode, data.district);
    } else {
        $("#pinCode").val(data.pinCode);
    }
    $('#state').val(data.state);
    $('#Region').val(data.region); 
    $('#town').val(data.town).trigger('change');
    $('#distanceFromSuper').val(data.distanceFromSuper);
    // SO HQ Type: always ISR (value 4)
    $('#soHeadQuartertype').val('4').trigger('change');
    $('#channeType').val(data.channel_Type).trigger('change');
        
    $('#populationOfTown').val(data.populationOfTown);
    $('#townClass').val(data.townClass);
    $('#expectedMonthlyBusiness').val(data.expectedMonthlyBusiness);
    $('#nofMarketsLocalTown').val(data.nofMarketsLocalTown);
    $('#nofExTown').val(data.nofExTown);
    $('#totNofMarkets').val(data.totNofMarkets);
    $('#nofRoutesLocalTown').val(data.nofRoutesLocalTown);
    $('#nofRoutesExTown').val(data.nofRoutesExTown);
    $('#totNofRoutes').val(data.totNofRoutes);

    $('#godownAddress').val(data.godownAddress);
    $('#areaOfGodown').val(data.areaOfGodown);
    $('#nofDeliveryUnit').val(data.nofDeliveryUnit);
    $('#unitDetails').val(data.unitDetails);
    $('#secondaryOrderBillingSytem').val(data.secondaryOrderBillingSytem).trigger('change');

    $('#scheduleDayOfPrimaryInvoicing').val(data.scheduleDayOfPrimaryInvoicing).trigger('change');
    $('#expectedNofInvoices').val(data.expectedNofInvoices);
    $('#valuePerOrder').val(data.valuePerOrder);
    $('#cbbPerOrder').val(data.cbbPerOrder);
    $('#areaOfOp').val(data.areaOfOp);
    $('#inventoryNormPlan').val(data.inventoryNormPlan);
    $('#marketCreditPlan').val(data.marketCreditPlan);

    if (data.rdIvst === true || data.rdIvst === "True" || data.rdIvst === 1) {
        $('input[name="rdIvst"][value="1"]').prop('checked', true);
    } else {
        $('input[name="rdIvst"][value="0"]').prop('checked', true);
    }

    $('#nofDSIRSPlanned').val(data.nofDSIRSPlanned);
    $('#nofMandays').val(data.nofMandays);
    $('#asmComment').val(data.asmComment);
    $('#bmFeedback').val(data.bmFeedback);

    $('#yearOfEstablishment').val(data.yearOfEstablishment);
    $('#typeOfOwnership').val(data.typeOfOwnership).trigger('change');
    $('#gst').val(data.gst);
    if (data.woGST == 1 || data.woGST === true) {
        $('#woGST').prop('checked', true);
        $('#gst').prop('readonly', true);
    }
    $('#personIncharge').val(data.personIncharge);
    $('#panCard').val(data.panCard);
    $('#mobileNofPersonIncharge').val(data.mobileNofPersonIncharge);
    $('#fssai').val(data.fssai);
    $('#sourceOfFund').val(data.sourceOfFund);
    $('#bankName').val(data.bankName);
    $('#accNo').val(data.accNo);
    $('#branchName').val(data.branchName);
    $('#ifsc').val(data.ifsc);
    $('#branchAddress').val(data.branchAddress);
    $('#typeOfAC').val(data.typeOfAC).trigger('change');
    $('#paymentMode').val(data.paymentMode).trigger('change');
    $('#transitDay').val(data.transitDay);

    $('#tbodyDistributor').find('tr').not('#trowDistributor').remove();
    if (data.distributorsList && data.distributorsList.length > 0) {
        data.distributorsList.forEach(function (dist) {
            let row = `<tr class="clsDistributor">
                <td><input type="text" class="form-control" name="distributorForCompany" value="${dist.distributorForCompany || ''}"></td>
                <td><input type="date" class="form-control" name="dateOfAppointment" value="${formatDate(dist.dateOfAppointment)}"></td>
                <td><input type="number" step="0.1" class="form-control" name="currentAvgMonthlyBusiness" value="${dist.currentAvgMonthlyBusiness || ''}"></td>
                <td><input type="text" class="form-control" name="paymentTerm" value="${dist.paymentTerm || ''}"></td>
                <td><input type="number" class="form-control" name="nofRoutes" value="${dist.nofRoutes || ''}"></td>
                <td><input type="number" class="form-control" name="nofOutlets" value="${dist.nofOutlets || ''}"></td>
                <td class="NoPrint"><button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)">X</button></td>
            </tr>`;
            $('#tbodyDistributor').append(row);
        });
    }

    $('#tbodyRoutes').find('tr').not('#trowRoutes').remove();

    if (data.subStockist && data.subStockist.length > 0) {
        data.subStockist.forEach(function (route) {
            let $row = $('#trowRoutes').clone();
            $row.removeAttr('id');
            $row.removeClass('d-none');

            $row.find("input[name='RDS_ID']").val(route.rdS_ID || '');
            $row.find("input[name='SUB_ID']").val(route.suB_ID || '');
            $row.find("input[name='ROUTE_ID']").val(route.routE_ID || '');
            $row.find("input[name='nameOfRouteSubStockist']").val(route.nameOfRouteSubStockist || '');
            $row.find("select[name='freqOfVisit']").val(route.freqOfVisit || 0);
            $row.find("input[name='distanceFromRDS']").val(route.distanceFromRDS || '');
            $row.find("input[name='expectedBusiness']").val(route.expectedBusiness || '');
            $row.find("input[name='outlets']").val(route.outlets || '');
            $row.find("input[name='routeType']").val(route.routeType || 'New');

            // Saved "New" route: whole row in red, same as a row added with +
            if (String(route.routeType || 'New').trim().toLowerCase() === 'new') {
                $row.css('background-color', '#ff6b6b').children('td, th').css('background-color', '#ff6b6b');
            }

            $('#tbodyRoutes').append($row);
        });
    }

    if (typeof updateSubStockistCount === "function") {
        updateSubStockistCount();
    }

    $('.select2').trigger('change');
    if (typeof updateSubStockistCount === "function") {
        updateSubStockistCount();
    }

    setTimeout(function() {
        $('#reasonOfReplacement').val(data.replacementType).trigger('change');
        if (data.replacementType == 2) {
            bindReplacementSubDetails(data);
        }
        $('#start_date').val(formatDate(data.start_date));
        $('#region').val(data.region);
        $('#depot_id').val(data.depot_id);
        $('#price_list_id').val(data.price_list_id);
        $('#tax_category_list').val(data.tax_category_list);
        $('#so_head_qtr').val(data.so_head_qtr);

       
        // Approved profile -> view only
        if (localStorage.getItem("UspUseridUserCode") == "MDM") {
            makeFormReadOnly();
        } else if (localStorage.getItem("UspUseridUserCode") == "RSM" && (data.seC_USER_ENTRY_STATUS == true && data.thrD_USER_ENTRY_STATUS  == null)) {
            makeFormReadOnly();
            $('#rejAppTab').removeClass('d-none');   // Approve/Reject only for RSM
        } else if (localStorage.getItem("UspUseridUserCode") == "BM" && (data.seC_USER_ENTRY_STATUS == null) ) {
            makeFormReadOnly();
            $('#rejAppTab').removeClass('d-none');   // Approve/Reject only for BM
        } else if (localStorage.getItem("UspUseridUserCode") == "SO") {
            if (data.rdApproved === true) {
                makeFormReadOnly();
            }

        } else {
            makeFormReadOnly();
        }
    }, 600);

}



function stopProcess(message, focusField) {
    if (message) alert(message);
    if (focusField) $(focusField).focus();
    $('#loader').hide();
    $("#btnSave").prop("disabled", false);
    return false;
}

function openCustomModal(modalId) {
    document.getElementById(modalId).style.display = "flex";
}

function closeCustomModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

window.onclick = function (event) {
    if (event.target.classList.contains('custom-modal-overlay')) {
        event.target.style.display = "none";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const ifscInfo = document.getElementById("ifscinfo");
    if (ifscInfo) {
        ifscInfo.addEventListener("click", function () {
            openCustomModal("modalifsc");
        });
    }
    const censusInfo = document.getElementById("censusinfo");
    if (censusInfo) {
        censusInfo.addEventListener("click", function () {
            openCustomModal("modalCensus");
        });
    }

    const today = new Date().toISOString().split('T')[0];
    document.getElementById("dateOfEntry").value = today;
});

const localFileUrls = {};

function enableViewButton(docType) {
    const fileInput = document.getElementById(`upld${docType}`);
    const viewBtn = document.getElementById(`btnView${docType}`);

    if (fileInput?.files?.[0]) {
        if (localFileUrls[docType]) {
            URL.revokeObjectURL(localFileUrls[docType]);
        }

        localFileUrls[docType] = URL.createObjectURL(fileInput.files[0]);
        viewBtn.style.display = 'inline-block';
        viewBtn.setAttribute('data-file', localFileUrls[docType]);
    } else {
        viewBtn.style.display = 'none';
        viewBtn.removeAttribute('data-file');
    }
}

function viewDocument(docType) {
    const hiddenInput = document.getElementById(`serverPath_${docType}`);
    let urlToOpen = '';

    if (localFileUrls[docType]) {
        urlToOpen = localFileUrls[docType];
    } else if (
        hiddenInput &&
        hiddenInput.value &&
        hiddenInput.value.trim() !== '' &&
        hiddenInput.value.trim() !== 'null'
    ) {
        const serverPath = hiddenInput.value.trim();

        if (serverPath.startsWith('http://') || serverPath.startsWith('https://')) {
            urlToOpen = serverPath;
        } else {
            const baseUrl = API_BASE_URLUploadedFiles.endsWith('/')
                ? API_BASE_URLUploadedFiles
                : API_BASE_URLUploadedFiles + '/';

            urlToOpen = baseUrl + (serverPath.startsWith('/') ? serverPath.substring(1) : serverPath);
        }
    }

    if (urlToOpen && urlToOpen !== 'null' && urlToOpen !== 'undefined') {
        window.open(urlToOpen, '_blank');
    } else {
        alert('No document available to view.');
    }
}
