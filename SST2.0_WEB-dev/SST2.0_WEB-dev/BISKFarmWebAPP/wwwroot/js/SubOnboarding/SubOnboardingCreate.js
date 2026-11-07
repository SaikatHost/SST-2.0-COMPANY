let stockistMastersData = [];
        var rDSExitForms=[];
$(document).ready(function () {
    loadCreateFormData();
        BtnDistributorAdd();
        BtnRoutesAdd();
        BtnRDSRouteAdd();
        $("#rdsID").hide();
        $("#divExitForm").hide();
        $('#divCount').hide();
        $("#replacementPanel").hide();
        Inputmask({alias: "email" }).mask("#emailAddress");
        Inputmask({mask: "999-999-9999" }).mask("#mobileNofPersonIncharge");
        Inputmask({mask: "AAAAA9999A",
        definitions: {
            "A": {validator: "[A-Z]", cardinality: 1, casing: "upper" },
        "9": {validator: "[0-9]", cardinality: 1 }
        }
    }).mask("#panCard");
        $('#RDSRoutedetails').hide();
        $('#SuperRoutedetails').hide();
        $('#dateOfEntry').inputmask('dd/mm/yyyy', {'placeholder': 'dd/mm/yyyy' })
        $("#subStockistDiv").hide();
        $('#district').select2({placeholder: "Select District", allowClear: true });

            showStep(1);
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
        else if ($("#contactNo2").val().replace(/\D/g, '').length > 0 && $("#contactNo2").val().replace(/\D/g, '').length != 10) { isValid = false; msg = "Secondary contact no should be 10 digits!!!"; focusEl = "#contactNo2"; }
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
        let woGST = document.getElementById('woGST').checked;
        if ($("#yearOfEstablishment").val().trim() == "") { isValid = false; msg = "Please enter Years of Establishment!!!"; focusEl = "#yearOfEstablishment"; }
        else if ($("#typeOfOwnership").val() == null || $("#typeOfOwnership").val() == "") { isValid = false; msg = "Please select Type (Proprietorship/Partnership)!!!"; focusEl = "#typeOfOwnership"; }
        else if (!woGST && $("#gst").val().trim() == "") { isValid = false; msg = "Please enter GST Reg. No. or tick W/O GST!!!"; focusEl = "#gst"; }
        else if (!woGST && $("#gst").val().trim().length != 15) { isValid = false; msg = "GST Reg. No. should be 15 characters!!!"; focusEl = "#gst"; }
        else if (!woGST && $('#upldGST')[0].files.length == 0) { isValid = false; msg = "Please upload GST papers!!!"; focusEl = "#upldGST"; }
        else if ($("#personIncharge").val().trim() == "") { isValid = false; msg = "Please enter Person Incharge!!!"; focusEl = "#personIncharge"; }
        else if ($("#panCard").val().trim() == "") { isValid = false; msg = "Please enter PAN Card!!!"; focusEl = "#panCard"; }
        else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test($("#panCard").val().trim())) { isValid = false; msg = "Please enter a valid PAN Card No (e.g. ABCDE1234F)!!!"; focusEl = "#panCard"; }
        else if ($('#upldPAN')[0].files.length == 0) { isValid = false; msg = "Please upload PAN papers!!!"; focusEl = "#upldPAN"; }
        else if ($("#mobileNofPersonIncharge").val().replace(/\D/g, '').length != 10) { isValid = false; msg = "Mobile No. of Person Incharge should be 10 digits!!!"; focusEl = "#mobileNofPersonIncharge"; }
        else if ($("#fssai").val().trim().length > 0 && $('#upldFSSAI')[0].files.length == 0) { isValid = false; msg = "Please upload FSSAI papers!!!"; focusEl = "#upldFSSAI"; }
        else if ($("#sourceOfFund").val().trim() == "") { isValid = false; msg = "Please enter Source of Finance!!!"; focusEl = "#sourceOfFund"; }
        else if ($("#bankName").val().trim() == "") { isValid = false; msg = "Please enter Bank Name!!!"; focusEl = "#bankName"; }
        else if ($("#accNo").val().trim() == "") { isValid = false; msg = "Please enter Account No!!!"; focusEl = "#accNo"; }
        else if ($('#upldBANK')[0].files.length == 0) { isValid = false; msg = "Please upload Bank papers!!!"; focusEl = "#upldBANK"; }
        else if ($("#branchName").val().trim() == "") { isValid = false; msg = "Please enter Branch Name!!!"; focusEl = "#branchName"; }
        else if ($("#ifsc").val().trim() == "") { isValid = false; msg = "Please enter IFSC!!!"; focusEl = "#ifsc"; }
        else if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test($("#ifsc").val().trim())) { isValid = false; msg = "Please enter a valid 11-character IFSC (e.g. SBIN0001234)!!!"; focusEl = "#ifsc"; }
        else if ($("#branchAddress").val().trim() == "") { isValid = false; msg = "Please enter Branch Address!!!"; focusEl = "#branchAddress"; }
        else if ($("#typeOfAC").val() == null || $("#typeOfAC").val() == "") { isValid = false; msg = "Please select Type of A/C!!!"; focusEl = "#typeOfAC"; }
        else if ($("#paymentMode").val() == null || $("#paymentMode").val() == "") { isValid = false; msg = "Please select Payment Mode!!!"; focusEl = "#paymentMode"; }
        else if ($("#transitDay").val().trim() == "") { isValid = false; msg = "Please enter Transit Day!!!"; focusEl = "#transitDay"; }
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

        document.getElementById('nextBtn').addEventListener('click', function(e) {
            e.preventDefault();
            if (validateCurrentStep(currentStep)) {
               
                if (currentStep < totalSteps) {
                    currentStep++;
                    showStep(currentStep);
                } else {
                    $("#btnSave").trigger("click");
                }
            }
     
});

        document.getElementById('prevBtn').addEventListener('click', function(e) {
            e.preventDefault();
                if (currentStep > 1) {
                        currentStep--;
                    showStep(currentStep);
                }
            });


function loadCreateFormData() {
    let soId = localStorage.getItem('UspUserid');
    let zoneState = localStorage.getItem('ZONE_STATE');


    let requestData = {
        soId: soId,
        zoneState: zoneState,
        RDS_ID: 0
    };

    secureApiCall("RDSOnboarding/GetCreateFormData", "GET", requestData)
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
                console.error("❌ API returned invalid data:", response);
            }
        })
        .catch(function (error) {
            console.error("❌ Failed to load form data:", error);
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
        function validateForm(eve){ return (eve == null || eve.length === 0); };
        $('#woGST').change(function() {
    if (this.checked) {$('#gst').val(''); $('#gst').prop('readonly', true); }
        else {$('#gst').val(''); $('#gst').prop('readonly', false); }
})
        function validateEmail(email) {
    if (email.includes("@@")==false) return false;
        else if (email.includes(".")==false) return false;
        else return true;
}

$("#btnSave").click(function (e) {
    e.preventDefault();

    if ($("#btnSave").prop("disabled")) {
        return false;
    }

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
    if ($("#contactNo2").val().replace(/\D/g, '').length > 0 && $("#contactNo2").val().replace(/\D/g, '').length != 10) { stopProcess("secondary contact no should be 10 digits!!!!!!", "#contactNo2"); return; }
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
    var sub_id = $("#subDetails").val();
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

    if (document.getElementById('woGST').checked == false && upldGST == undefined) { stopProcess("Please upload GST papers!!!!!!", "#upldGST"); return; }
    if (upldPAN == undefined) { stopProcess("Please upload PAN papers!!!!!!", "#upldPAN"); return; }
    if (upldBANK == undefined) { stopProcess("Please upload Bank papers!!!!!!", "#upldBANK"); return; }
    if (fssai.length > 0 && upldFSSAI == undefined) { stopProcess("Please upload FSSAI papers!!!!!!", "#fssai"); return; }

    formData.append('ChangeMode', 'Save');

    formData.append('subProfileId', rdsSuperId);
    formData.append('rdsSuperName', rdsSuperId);
    formData.append('sub_id', sub_id);
    formData.append('SUBCHANNELTYPE', SUBCHANNELTYPE);
    formData.append('replacementType', replacementType);
    // Replacement: pass the selected Sub Stockist (#subDetails) as replacementRDS
    if (replacementType == "2") {
        formData.append('replacementRDS', sub_id);
    }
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
    formData.append('rdApproved',  true);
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

    $("#btnSave").prop("disabled", true);
    $('#loader').show();

    callApiWithFiles("RDSOnboarding/SaveData", "POST", formData)
        .then(function (r) {
            $('#loader').hide();
            $("#btnSave").prop("disabled", false);

            if (r && r.isValid === true) {
                alert(r.successMsg || "Data Saved Successfully!");
                window.location.href = "/SubOnboarding/Index";
            } else {
                alert(r.errorMsg || "An error occurred while saving the data.");
                console.error("Backend Error:", r);
            }
        })
        .catch(function (error) {
            $('#loader').hide();
            $("#btnSave").prop("disabled", false);
            console.error("Network/Save Error:", error);
            alert("An error occurred while saving the data. Please check the console (F12).");
        });
});

        $('#nofMarketsLocalTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofMarketsLocalTown').value;
        var txtSecondNumberValue = document.getElementById('nofExTown').value;
        if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
        if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
        var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
        if (!isNaN(result)) {document.getElementById('totNofMarkets').value = result; }
});
        $('#nofExTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofMarketsLocalTown').value;
        var txtSecondNumberValue = document.getElementById('nofExTown').value;
        if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
        if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
        var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
        if (!isNaN(result)) {document.getElementById('totNofMarkets').value = result; }
});
        $('#nofRoutesLocalTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofRoutesLocalTown').value;
        var txtSecondNumberValue = document.getElementById('nofRoutesExTown').value;
        if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
        if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
        var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
        if (!isNaN(result)) {document.getElementById('totNofRoutes').value = result; }
});
        $('#nofRoutesExTown').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('nofRoutesLocalTown').value;
        var txtSecondNumberValue = document.getElementById('nofRoutesExTown').value;
        if (txtFirstNumberValue == "") txtFirstNumberValue = 0;
        if (txtSecondNumberValue == "") txtSecondNumberValue = 0;
        var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
        if (!isNaN(result)) {document.getElementById('totNofRoutes').value = result; }
});

document.addEventListener('DOMContentLoaded', function () {
    const pincodeInput = document.getElementById('pinCode');
    const districtSelect = document.getElementById('district');
    const townSelect = document.getElementById('townCode');
    const stateInput = document.getElementById('state');
    const regionInput = document.getElementById('Region');
    const reasonSelect = document.getElementById('reasonOfReplacement');
    const loader = document.getElementById('loader');

    if (pincodeInput) {
        pincodeInput.addEventListener('input', function () {
            
            const pincode = this.value.replace(/[^0-9]/g, '');
            this.value = pincode;

            if (pincode.length === 6) {
                loader.style.display = 'block';
                console.log("Checking pincode:", pincode);
                secureApiCall("RDSOnboarding/CheckDuplicatePinCode", "GET", { pinCode: pincode })
                    .then(function (response) {
                        console.log("Pincode API Response:", response);

                        if (response.isValid) {
                            const r = String(response.lastCallData).trim();
                            const reason = reasonSelect ? reasonSelect.value : "0";

                            if (reason === "0") {
                                if (r === '0') {
                                    fetchPostalAPI(pincode);
                                } else {
                                    alert('PIN Code already taken');
                                    resetLocationFields();
                                    loader.style.display = 'none';
                                }
                            } else {
                                
                                fetchPostalAPI(pincode);
                            }
                        } else {
                            console.error("API Error:", response);
                            alert(response.errorMsg || "Error checking pincode.");
                            loader.style.display = 'none';
                        }
                    })
                    .catch(function (error) {
                        console.error("Pincode API Fetch Error:", error);
                        alert("An error occurred while checking the pincode. Please check console (F12).");
                        loader.style.display = 'none';
                    });
            } else {
                resetLocationFields();
            }
        });
    }

    function fetchPostalAPI(pincode) {
        fetch(`https://api.postalpincode.in/pincode/${pincode}`)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0 && data[0].Status === "Success" && data[0].PostOffice != null) {
                    populateLocationData(data);
                } else {
                    alert("Invalid Pincode or no data found from Postal API.");
                    resetLocationFields();
                    loader.style.display = 'none';
                }
            })
            .catch(error => {
                console.error("Postal API Error:", error);
                alert("Error fetching pincode details from external API.");
                loader.style.display = 'none';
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
        loader.style.display = 'block';

        if (townSelect) townSelect.innerHTML = '<option value="0" selected>Select the Location</option>';
        if (districtSelect) districtSelect.innerHTML = '<option value="">Select District</option>';

        const postOffices = data[0].PostOffice;
        const firstPostOffice = postOffices[0];
        const districtNames = [];

        postOffices.forEach(postOffice => {
            if (townSelect) {
                const option = document.createElement('option');
                option.value = postOffice.Name;
                option.textContent = postOffice.Name;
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
                districtSelect.appendChild(option);
            }
        });

        if (districtNames.length === 1 && districtSelect) {
            districtSelect.value = districtNames[0];
        }
        if (stateInput) stateInput.value = firstPostOffice.State || '';
        if (regionInput) regionInput.value = firstPostOffice.Region || '';

        loader.style.display = 'none';
    }
});

        function change(){
          $('#loader').show();
        setTimeout(function() {
        if ($("#channeType").val()=="0"){
            $('#RDSRoutedetails').hide();
        $('#SuperRoutedetails').hide();
        BtnRoutesAdd();
        $('#loader').hide();
        $('#divCount').hide();
        } else if ($("#channeType").val()=="1"){
            $('#SuperRoutedetails').show();
        $('#divCount').show();
        $('#loader').hide();
        // Clear all route rows (keep hidden template) - no blank row; routes load from getDetails_SUB_ROUTES or via + button
        $('#tbodyRoutes').find('tr').not('#trowRoutes.d-none').remove();
        updateSubStockistCount();
        getDetails_SUB_ROUTES();
        } else {
            $('#RDSRoutedetails').hide();
        $('#SuperRoutedetails').hide();
        $('#divCount').hide();
        $('#loader').hide();
        }
        $('#loader').hide();
    },1500)
}

        $('#txtRDSBusinessLY').on('input', function (e) {
    var RDSYTD= ($('#txtRDSBusinessLY').val()/$('#txtRDSBusniessCY').val())*100;
        document.getElementById('txtRDSGrowthLYPerc').value = RDSYTD.toFixed(2);
})
        $('#txtRDSBusniessCY').on('input', function (e) {
    var RDSYTD= ($('#txtRDSBusinessLY').val()/$('#txtRDSBusniessCY').val())*100;
        document.getElementById('txtRDSGrowthLYPerc').value = RDSYTD.toFixed(2);
})

        $('#ifscinfo').click(function(){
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
            console.error("API Error:", error);
            alert("Error occurred while fetching RTM data");

        });
}


function getDetails(eve) {
    var rds_id = parseInt($('#rdsSuperName').val());

    let soId = localStorage.getItem('UspUserid') || "0";

    if (!rds_id || rds_id === 0) {
        $("#region, #start_date, #price_list_id, #depot_id, #so_head_qtr, #tax_category_list").val('');
        return;
    }

    $('#loader').show();

    secureApiCall("RDSOnboarding/GetSuperDetails", "GET", { rds_id: rds_id, soId: soId })
        .then(function (response) {

            if (response.isValid) {
                

                if (response.lastCallData && response.lastCallData.length > 0) {
                    var r = response.lastCallData[0];


                    let formattedDate = r.start_date ? r.start_date.toString().split('T')[0] : '';
                    $("#region").val(r.region || '');
                    $("#start_date").val(formattedDate);
                    $("#price_list_id").val(r.price_list_id || '');
                    $("#depot_id").val(r.depot_id || '');
                    $("#so_head_qtr").val(r.so_head_qtr || '');
                    $("#tax_category_list").val(r.tax_category_list || '');
                } else {
                 
                    $("#region, #start_date, #price_list_id, #depot_id, #so_head_qtr, #tax_category_list").val('');
                }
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


function getDetails_SUPER(eve) {
    var subChannelVal = $('#subChannelType').val();

    if (["0", "1", "2"].includes(subChannelVal)) {
        $('#channeType').val(subChannelVal).change();
    }

    // Sub channel changed: clear all route rows (keep the hidden template row used by BtnRoutesAdd)
    $('#tbodyRoutes').find('tr').not('#trowRoutes.d-none').remove();
    //debugger;
    if (typeof updateSubStockistCount === "function") {
        updateSubStockistCount();
    }

    var rds_id = $('#rdsSuperName').val();
    var ch_Type = $('#subChannelType').val();

    // No Sub Channel chosen (e.g. change fired on load / reset) -> nothing to load, no alert
    if (!ch_Type || ch_Type == "0") {
        return;
    }

    if (rds_id == "0" || !rds_id) {
        alert("Please select Super Stockist first.");
        return;
    }

    $('#loader').show();

    let soId = localStorage.getItem('UspUserid') || "0";

    var requestData = {
        soId: soId,
        rds_id: rds_id,
        ch_Type: ch_Type
    };

    secureApiCall("RDSOnboarding/GetSuperSubAllData", "GET", requestData)
        .then(response => {
            console.log("API Success:", response);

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
        })
        .catch(error => {
            console.error("API Error:", error);
            alert("Failed to load Sub Distributors. Please try again.");
        })
        .finally(() => {
            $('#loader').hide();
        });
}
   
  function hidesubStockist(val){
    var reasonOfReplacement=$('#reasonOfReplacement').val();
        if (reasonOfReplacement=='1'){
            $("#subStockistDiv").hide();
        $("#channeType").val("1").change();
        $("#replacementPanel").hide();
        $("#subchannelPanel").hide();
    } else if (reasonOfReplacement=='0'){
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
                    // Data found: first clear all route rows (keep hidden template), then load
                    $('#tbodyRoutes').find('tr').not('#trowRoutes.d-none').remove();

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
                                // '<td class="NoPrint"><button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)">X</button></td>' +
                                '</tr>';

                            $('#tbodyRoutes').append(row1);
                        }
                    });

                    if (typeof updateSubStockistCount === "function") {
                        updateSubStockistCount();
                    }
                } else {
                    console.warn("⚠️ No routes found for the selected Sub Stockist.");
                }
                $('#loader').hide();
            })
            .catch(function (error) {
                console.error("❌ API Error fetching routes:", error);
                alert("Error fetching route details. Please check console.");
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

        window.onclick = function(event) {
    if (event.target.classList.contains('custom-modal-overlay')) {
            event.target.style.display = "none";
    }
}

        document.addEventListener("DOMContentLoaded", function() {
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
    
