const RDSFormErrorMessages = {
    principalCo: "Please enter Principal Company Name.",
    rdsSuperName: "Please enter Name of RDS / Super Stockist.",
    dateOfEntry: "Please select a Date.",
    nameOfProp1: "Please enter Name of Proprietor/Partner/Director 1.",
    residenceAddress1: "Please enter Residence Address 1.",
    contactNo1: "Please enter Contact Number 1.",
    emailAddress: "Please enter Email Address.",
    closingDayId: "Please select a Closing Day.",
    officeAddress: "Please enter Office Address.",
    pinCode: "Please enter a valid 6-digit Pincode.",
    townCode: "Please select a Location.",
    district: "Please enter District.",
    state: "Please enter State.",
    region: "Please enter Region.",
    town: "Please select a Census Town.",
    soHeadQuarterId: "Please select SO Head Quarter.",
    channel_Type: "Please select RDS/Super Channel Type.",
    reasonForAppointment: "Please select a reason for appointment.",
    populationOfTown: "Please enter the population of the town.",
    townClass: "Town classification is required.",
    expectedMonthlyBusiness: "Expected monthly business is required.",
    godownAddress: "Please enter the Godown Address.",
    areaOfGodown: "Please enter the Area of Godown Space.",
    nofDeliveryUnit: "Please enter the Number of Delivery Units.",
    unitDetails: "Please provide Unit Details (e.g. 1, 2, etc.).",
    secondaryOrderBillingSytem: "Please select a Secondary Order Billing System.",
    dms: "Please enter the Distributor Management System.",
    scheduleDayOfPrimaryInvoicing: "Please select a Primary Invoicing Day.",
    expectedNofInvoices: "Please enter the Expected Primary Invoices (per month).",
    valuePerOrder: "Please enter the Value per Order.",
    cbbPerOrder: "Please enter the CBB per Order.",
    inventoryNormPlan: "Please enter the Inventory Norm Plan (in days).",
    marketCreditPlan: "Please enter the Market Credit Plan (in days).",
    areaOfOp: "Please provide the Area of Operation.",
    nofDSIRSPlanned: "Please enter the number of DS/ISR Planned.",
    nofMandays: "Please enter the Mandays per Month.",
    yearOfEstablishment: "Please enter Years of Establishment.",
    typeOfOwnership: "Please select Proprietorship Type.",
    gst: "Please enter GST Registration Number.",
    upldGST: "Please upload GST document.",
    personIncharge: "Please enter Person in Charge.",
    panCard: "Please enter PAN Card Number.",
    upldPAN: "Please upload PAN Card document.",
    mobileNofPersonIncharge: "Please enter Mobile Number of Person in Charge.",
    fssai: "Please enter FSSAI Registration Number.",
    upldfssaiRegNo: "Please upload FSSAI document.",
    sourceOfFund: "Please enter Source of Finance.",
    bankName: "Please enter Bank Name.",
    upldDOC: "Please upload Stamp Signed Profile Copy.",
    accNo: "Please enter Account Number.",
    upldBankNo: "Please upload Bank Account document.",
    branchName: "Please enter Branch Name.",
    ifsc: "Please enter IFSC Code.",
    branchAddress: "Please enter Branch Address.",
    typeOfAC: "Please select Account Type.",
    paymentMode: "Please select Payment Mode.",
    transitDay: "Please enter Transit Day.",
};

const RDSFormstepMessages = {
    1: { title: "", message: "Company & Contact Information has been saved successfully." },
    2: { title: "", message: "Territory & Market Analysis has been saved successfully." },
    3: { title: "", message: "Current Infrastructure Details have been saved successfully." },
    4: { title: "", message: "Current Business Details has been saved successfully." },
    5: { title: "", message: "Business Proposal has been saved successfully." },
    6: { title: "", message: "Statutory & Commercial Requirements has been saved successfully." },
    7: { title: "Completed!", message: "Congratulations! You have successfully completed the onboarding process." },
};

function UpdateApproveRejectRdsSuperProfile(btntype) {
    var url = "RDSOnboarding/UpdateApproveRejectRdsSuperProfile";
    let Approved = false;
    let msgalert = "";
    let ApproverLevel = 2;
    if (btntype == "reject") {
        msgalert = "Rejected successfully";
    } else if (btntype == "approve") {
        msgalert = "Approved successfully";
        Approved = true;
    }
    if (localStorage.getItem("UspUseridUserCode") == "VP") {
        ApproverLevel = 1;
    }
    var ApproveRejectdata = {
        USP_USER_ID: localStorage.getItem("UspUseridUserCode"),
        USP_USER_IDN: localStorage.getItem("UspUserid"),
        APPROVED: Approved,
        REMARKS: $("#remarks").val(),
        ID: $("#rdsSuperProfileId").val() === "" ? 0 : parseInt($("#rdsSuperProfileId").val()),
        APPROVER_LEVEL: ApproverLevel,
        channel_Type: parseInt($("#channel_Type").val()) || 0,
    };
    secureApiCall(url, "POST", JSON.stringify(ApproveRejectdata))
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) {
                Swal.fire({
                    title: msgalert,
                    showCancelButton: false,
                    confirmButtonText: `OK`,
                }).then((result) => {
                    if (result.isConfirmed) {
                        window.location.href = "/Onboarding/Index";
                    }
                });
            } else {
                alert(response.errorMsg || "Something went wrong");
            }
        })
        .catch((error) => {
            console.error("API Error:", error);
        });
}

//#region Edit Form
function populateBusinessDetails(detailsList, disabled = "") {
    $(".comapny_lists").empty();
    if (!detailsList || detailsList.length === 0) {
        $(".no-distributor-text").show();
        return;
    }
    detailsList.forEach(function (detail, index) {
        var i = index + 1;
        var companyForm = `
        <div class="company_each">
            <div class="row g-3">
                <div class="col-auto me-auto"><h5>Company ${i}</h5></div>
                <div class="col-auto">
                    <button type="button" class="btn btn-close btn-remove-distributor" ${disabled}><i class="fa fa-close"></i></button>
                </div>
            </div>
            <div class="row g-3">
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Company Name</label>
                         <input type="hidden" class="form-control" id="rdsBusinessDetailsId" name="rdsBusinessDetailsId" value="${detail.rdsBusinessDetailsId || 0}" >
                        <input type="text" class="form-control" name="distributorForCompany" value="${detail.distributorForCompany || ""}" placeholder="Company Name" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Date of Appointment</label>
                        <input type="date" class="form-control" name="dateOfAppointment" value="${formatDateForInput(detail.dateOfAppointment) || ""}" placeholder="Date of Appointment" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Current Avg Business (₹)</label>
                        <input type="number" class="form-control" name="currentAvgMonthlyBusiness" value="${detail.currentAvgMonthlyBusiness || ""}" placeholder="Current Avg Business" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Payment Term</label>
                        <input type="text" class="form-control" name="paymentTerm" value="${detail.paymentTerm || ""}" placeholder="Payment Term" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Routes/Subs</label>
                        <input type="number" class="form-control" name="nofRoutes" value="${detail.nofRoutes || ""}" placeholder="Routes/Subs" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Outlets</label>
                        <input type="number" class="form-control" name="nofOutlets" value="${detail.nofOutlets || ""}" placeholder="Number of Outlets" ${disabled}>
                    </div>
                </div>
            </div>
        </div>`;
        $(".comapny_lists").append(companyForm);
    });
    $(".no-distributor-text").hide();
}

function bindrouteSubStockistList(routeSubStockistList, disabled = "") {
    $("#tbodyRDSRoutes").empty();
    routeSubStockistList.forEach(function (item, index) {
        const expectedBusinessValue = item.expectedBusiness || "";
        const isReadOnly = parseFloat(expectedBusinessValue) !== 0 ? "readonly" : "";
        var newRow = `
        <tr class="clsDistributor">
            <td><input type="text" class="form-control" name="rds_id" placeholder="RDS ID" value="${item.RDS_ID || ""}" readonly></td>
            <td><input type="text" class="form-control" name="ROUTE_ID" placeholder="ROUTE ID" value="${item.ROUTE_ID || ""}" readonly></td>
            <td><input type="text" class="form-control" name="nameOfRouteSubStockist" placeholder="Name of Routes" value="${item.nameOfRouteSubStockist || ""}" ${disabled}></td>
            <td>
                <select name="freqOfVisit" class="form-control" ${disabled}>
                    <option value="0" ${item.freqOfVisit == 0 ? "selected" : ""}>Select</option>
                    <option value="1" ${item.freqOfVisit == 1 ? "selected" : ""}>Daily</option>
                    <option value="2" ${item.freqOfVisit == 2 ? "selected" : ""}>Alternative Day</option>
                    <option value="3" ${item.freqOfVisit == 3 ? "selected" : ""}>Weekly</option>
                    <option value="4" ${item.freqOfVisit == 4 ? "selected" : ""}>Bi-Weekly</option>
                    <option value="5" ${item.freqOfVisit == 5 ? "selected" : ""}>Fortnightly</option>
                    <option value="6" ${item.freqOfVisit == 6 ? "selected" : ""}>Monthly</option>
                    <option value="7" ${item.freqOfVisit == 7 ? "selected" : ""}>Bi-Monthly</option>
                </select>
            </td>
            <td><input type="text" class="form-control" name="distanceFromRDS" placeholder="Distance from RDS" value="${item.distanceFromRDS || ""}" ${disabled}></td>
            <td><input type="number" class="form-control expectedBusiness" name="expectedBusiness" placeholder="Expected Business" value="${item.expectedBusiness || ""}" ${isReadOnly} ${disabled}></td>
            <td><input type="number" class="form-control outlets" name="outlets" placeholder="# Outlets" value="${item.outlets || ""}" ${disabled}></td>
            <td><input type="text" class="form-control" name="routeType" placeholder="Route Type" value="${item.routeType || "Existing"}" readonly></td>
            <td class="NoPrint">
                <button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)" ${disabled}>X</button>
            </td>
        </tr>`;
        $("#tbodyRDSRoutes").append(newRow);
    });

    if (routeSubStockistList.length === 0) {
        var emptyRow = `
        <tr class="clsDistributor">
            <td><input type="text" class="form-control" name="rds_id" placeholder="RDS ID" readonly></td>
            <td><input type="text" class="form-control" name="ROUTE_ID" placeholder="ROUTE ID" readonly></td>
            <td><input type="text" class="form-control" name="nameOfRouteSubStockist" placeholder="Name of Routes" ${disabled}></td>
            <td>
                <select name="freqOfVisit" class="form-control" ${disabled}>
                    <option value="0" selected>Select</option>
                    <option value="1">Daily</option>
                    <option value="2">Alternative Day</option>
                    <option value="3">Weekly</option>
                    <option value="4">Bi-Weekly</option>
                    <option value="5">Fortnightly</option>
                    <option value="6">Monthly</option>
                    <option value="7">Bi-Monthly</option>
                </select>
            </td>
            <td><input type="text" class="form-control" name="distanceFromRDS" placeholder="Distance from RDS" ${disabled}></td>
            <td><input type="number" class="form-control expectedBusiness" name="expectedBusiness" placeholder="Expected Business" ${disabled}></td>
            <td><input type="number" class="form-control outlets" name="outlets" placeholder="# Outlets" ${disabled}></td>
            <td><input type="text" class="form-control" value="New" name="routeType" placeholder="Route Type" readonly></td>
            <td class="NoPrint">
                <button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)" ${disabled}>X</button>
            </td>
        </tr>`;
        $("#tbodyRDSRoutes").append(emptyRow);
    }
    updateRouteCounts();
}

let ApprovalStatusBM = "";
let ApprovalStatusHOS = "";

function getCurrentStep(step) {
    const targetStep = step && step > 0 ? step : 1;
    window.currentStep = targetStep;
    if (typeof window.showStep === "function") {
        window.showStep(targetStep);
    }
}

function editFormRDSSuperProfileData() {
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get("rdsSuperProfileId");
    if (rdsSuperProfileId > 0) {
        let data = { rdsSuperProfileId: rdsSuperProfileId };
        secureApiCall("RDSOnboarding/getRDSSuperProfileByrdsSuperProfileId", "GET", data)
            .then((response) => {
                console.log("API Success:", response);
                if (response.isValid) {
                    const dataForm_1 = response.lastCallData.rDSSuperProfileForm_1;
                    for (let key in dataForm_1) {
                        const $el = $("#" + key);
                        if (key == "dateOfEntry") {
                            const dateOfEntry = formatDateForInput(dataForm_1[key]);
                            if ($el.length) $el.val(dateOfEntry);
                        } else {
                            if ($el.length) $el.val(dataForm_1[key]);
                        }
                    }
                
                    if (dataForm_1.pinCode) bindDependentInputByPincode(dataForm_1.pinCode, dataForm_1.townCode);
                    getAllCensusTown(dataForm_1.town);
                    loginSoid = dataForm_1.soId;
                    loginUserCode = dataForm_1.userCode;
                    getSOHeadQuarterListBySO_ID(loginSoid, dataForm_1.soHeadQuarterId);

                    const dataForm_2 = response.lastCallData.rDSSuperProfileForm_2;
                    for (let key in dataForm_2) { const $el = $("#" + key); if ($el.length) $el.val(dataForm_2[key]); }
                    updateTotNofRoutes();
                    updateTotNofMarkets();
                    getReplacementRDSListBySO_ID(loginSoid, dataForm_2.replacementRDSId);

                    const dataForm_3 = response.lastCallData.rDSSuperProfileForm_3;
                    for (let key in dataForm_3) { const $el = $("#" + key); if ($el.length) $el.val(dataForm_3[key]); }

                    const dataForm_5 = response.lastCallData.rDSSuperProfileForm_5;
                    for (let key in dataForm_5) { const $el = $("#" + key); if ($el.length) $el.val(dataForm_5[key]); }

                    var selectedValuescheduleDayOfPrimaryInvoicing = response.lastCallData.rDSSuperProfileForm_5.scheduleDayOfPrimaryInvoicing;
                    if (selectedValuescheduleDayOfPrimaryInvoicing) {
                        const selectedValuescheduleDayOfPrimaryInvoicingArray = selectedValuescheduleDayOfPrimaryInvoicing.split(",").map((v) => v.trim());
                        $("#scheduleDayOfPrimaryInvoicing").multipleSelect("setSelects", selectedValuescheduleDayOfPrimaryInvoicingArray);
                    }

                    const dataForm_6 = response.lastCallData.rDSSuperProfileForm_6;
                    for (let key in dataForm_6) { const $el = $("#" + key); if ($el.length) $el.val(dataForm_6[key]); }

                    const filesMap = { GST: dataForm_6.imagePath_GST, PAN: dataForm_6.imagePath_PAN, FSSAI: dataForm_6.imagePath_FSSAI, BANK: dataForm_6.imagePath_BANK, DOC: dataForm_6.imagePath_DOC };
                    $.each(filesMap, function (key, value) {
                        if (value && value.trim() !== "") {
                            let url = API_BASE_URLUploadedFiles + value;
                            $("#v_" + key).attr("data-file", url);
                        } else { $("#v_" + key).hide(); }
                    });

                    if (dataForm_1.seC_USER_ENTRY_STATUS == 1 && dataForm_1.seC_USER_GROUP_CODE == "BM") { $("#bmApprovalStatus").val("approved"); ApprovalStatusBM = "approved"; }
                    else if (dataForm_1.seC_USER_ENTRY_STATUS == 0 && dataForm_1.seC_USER_GROUP_CODE == "BM") { $("#bmApprovalStatus").val("Rejected"); }
                    else { $("#bmApprovalStatus").val("waiting for approval or rejection"); }
                    $("#bmRemarks").val(dataForm_1.seC_USER_REMARKS);

                    if (dataForm_1.thrD_USER_ENTRY_STATUS == 1 && dataForm_1.thrD_USER_GROUP_CODE == "VP") { $("#hosApprovalStatus").val("approved"); ApprovalStatusHOS = "approved"; }
                    else if (dataForm_1.thrD_USER_ENTRY_STATUS == 0 && dataForm_1.thrD_USER_GROUP_CODE == "VP") { $("#hosApprovalStatus").val("Rejected"); }
                    else { $("#hosApprovalStatus").val("waiting for approval or rejection"); }
                    $("#hosRemarks").val(dataForm_1.thrD_USER_REMARKS);
                       debugger;
                  
                    if (localStorage.getItem("UspUseridUserCode") == "BM" || localStorage.getItem("UspUseridUserCode") == "VP") {
                        $(".section-custom.section-progress.mb-4").hide();
                        $(".btn-next-step").hide();
                        $(".btn-save-draft").hide();

                        populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, "disabled");
                        bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList, "disabled");


                        if (localStorage.getItem("UspUseridUserCode") == "VP") {
                            //makeFormsReadOnly();
                            makeFormsReadOnly(dataForm_1.isFormSubmited);
                            if (ApprovalStatusHOS == "approved" || ApprovalStatusBM == "approved") $("#approveRejectSection").hide();
                            if (dataForm_1.isFormSubmited == 1 && dataForm_1.rdApproved === true && dataForm_1.seC_USER_ENTRY_STATUS == 1 && dataForm_1.thrD_USER_ENTRY_STATUS == null) {
                                $("#approveRejectSection").show();
                            } else {
                                $("#approveRejectSection").hide();
                            }
                            // if (ApprovalStatusHOS == "approved" || (dataForm_1.seC_USER_GROUP_CODE == "BM" && dataForm_1.seC_USER_ENTRY_STATUS == 0))
                            // { $("#approveRejectSection").hide(); }
                            // else {
                            //     $(".rdsBussinessProposalHOSApprovalHistory").hide();
                            //     if (dataForm_1.isFormSubmited == 0) $("#approveRejectSection").hide();
                            // }
                        }
                        else if (localStorage.getItem("UspUseridUserCode") == "BM") {

                            makeFormsReadOnly(dataForm_1.isFormSubmited);
                            if (ApprovalStatusHOS == "approved" || ApprovalStatusBM == "approved") $("#approveRejectSection").hide();
                            if (dataForm_1.seC_USER_ENTRY_STATUS == 0 || dataForm_1.seC_USER_ENTRY_STATUS == null || dataForm_1.isFormSubmited == 0) {
                                $(".rdsBussinessProposalApprovalHistory").hide();
                                $("#bmFeedback").prop("disabled", false);
                                if (dataForm_1.isFormSubmited == 0) $("#approveRejectSection").hide();
                            } else { $("#bmFeedback").prop("disabled", true); }
                            if (dataForm_1.isFormSubmited == 1 && dataForm_1.rdApproved === true && dataForm_1.seC_USER_ENTRY_STATUS == null) {
                                $("#approveRejectSection").show();
                            } else {
                                $("#approveRejectSection").hide();
                            }
                        }
                    } else if (localStorage.getItem("UspUseridUserCode") == "SO") {
                        if (dataForm_1.thrD_USER_ENTRY_STATUS == 1) {
                            makeFormsReadOnly();
                            $("#approveRejectSection").hide();
                            populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, "disabled");
                            bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList, "disabled");
                        } else {
                            if (dataForm_1.seC_USER_ENTRY_STATUS == 0 || dataForm_1.seC_USER_ENTRY_STATUS == null) $(".rdsBussinessProposalApprovalHistory").hide();
                            populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, "");
                            bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList);
                            getCurrentStep(response.lastCallData.currentStep);
                        }
                    } else {
                        makeFormsReadOnly();
                        $("#approveRejectSection").hide();
                        populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, "disabled");
                        bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList, "disabled");

                    }

                    const currentUserGroupCode = localStorage.getItem("UspUseridUserCode");


                    
                  
                    if (dataForm_1.isFormSubmited != 1) {
                        $("#btnSubmitForm").show();
                        $(".btn-save-draft").show();
                    }else if (currentUserGroupCode == "SO" && dataForm_1.rdApproved === false) {
                            $("#btnSubmitForm").show();
                            $(".btn-save-draft").show();

                        } else {
                            $("#btnSubmitForm").hide();
                            $(".btn-save-draft").hide();
                        }



                } else { alert(response.errorMsg || "Something went wrong"); }
            })
            .catch((error) => { console.error("API Error:", error); });
    }
}
//#endregion

//#region RDS exist Form POP UP
let hasUserChangedReplacementRDS = false;
function getRDSSuperExitFormByRdsIdPopUP() {
    $("#replacementRDSId").on("change", function () {
        let RDSId = parseInt($(this).val());
        const selectedReason = parseInt($("#reasonForAppointment").val());
        if (!hasUserChangedReplacementRDS) { hasUserChangedReplacementRDS = true; return; }
        if (RDSId > 0 && selectedReason == 1) getRDSSuperExitFormByRdsId(RDSId);
    });
}

function getRDSSuperExitFormByRdsId(rdsID) {
    let data = { rdsID: rdsID };
    secureApiCall("RDSOnboarding/getRDSSuperExitFormByRdsId", "GET", data)
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) {
                const d = response.lastCallData;
                $("#txtRDSID").val(d.rdS_ID ?? "");
                $("#txtExistingRDSName").val(d.rdS_NAME ?? "");
                $("#txtContactPersonName").val(d.rdS_CONT_PERSON ?? "");
                $("#txtContactNo").val(d.rdS_CONT_NO ?? "");
                $("#txtExistingRDSTown").val(d.citY_NAME ?? "");
                $("#txtMonthYear").val(d.montH_YEAR ?? "");
                if (d.appointmenT_DATE) $("#txtRDSAppointmentDate").val(d.appointmenT_DATE.split("T")[0]); else $("#txtRDSAppointmentDate").val("");
                if (d.lasT_INV_DATE) $("#txtRDSLlastInvoiceDate").val(d.lasT_INV_DATE.split("T")[0]); else $("#txtRDSLlastInvoiceDate").val("");
                $("#txtRDSBusinessLY").val(d.ytdbusinessly ?? 0);
                $("#txtRDSBusniessCY").val(d.ytdbusniesscy ?? 0);
                $("#txtNoRoute").val(d.nO_OF_ROUTE ?? 0);
                $("#txtNoDS").val(d.nO_OF_DS ?? 0);
                $("#txNoOutlet").val(d.nO_OF_OUTLET ?? 0);
                $("#txtAvgBusiness").val(d.totalAvgMonthlyBusinessYTD ?? 0);
                $("#txtRDSInventory").val(d.rdsInventoryAsOnDate ?? 0);
                $("#txtRDSDamageValue").val(d.rdsDamageValue ?? 0);
                $("#txtAvgBusinessTown").val(d.avgBusinessOfTown ?? 0);
                $("#txtnatureOfReplacement").val(d.natureOfReplacement ?? "");
                $("#txtReasonOfReplacement").val(d.reasonOfReplacement ?? "");
                if (d.nocReceived == "1" || d.nocReceived === 1) $("#rdRdsNOCYes").prop("checked", true); else $("#rdRdsNOCNo").prop("checked", true);
                $("#txtCurrentSubsidy").val(d.currentSubsidy ?? 0);
                $("#modalRDSExitForm").addClass("active");
            } else { alert(response.errorMsg || "Something went wrong"); }
        })
        .catch((error) => { console.error("API Error:", error); });
}

function getRDSSuperExitFormByrdsSuperProfileId(rdsSuperProfileId) {
    if ($("#txtExistingRDSName").val() != "") return true;
    let data = { rdsSuperProfileId: rdsSuperProfileId };
    secureApiCall("RDSOnboarding/getRDSSuperExitFormByrdsSuperProfileId", "GET", data)
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) {
                const d = response.lastCallData;
                if (response.lastCallData == null) $("#viewRDSExistForm").hide(); else $("#viewRDSExistForm").show();
                $("#txtRDSID").val(d.rdS_ID ?? "");
                $("#txtExistingRDSName").val(d.rdS_NAME ?? "");
                $("#txtContactPersonName").val(d.rdS_CONT_PERSON ?? "");
                $("#txtContactNo").val(d.rdS_CONT_NO ?? "");
                $("#txtExistingRDSTown").val(d.citY_NAME ?? "");
                $("#txtMonthYear").val(d.montH_YEAR ?? "");
                if (d.appointmenT_DATE) $("#txtRDSAppointmentDate").val(d.appointmenT_DATE.split("T")[0]); else $("#txtRDSAppointmentDate").val("");
                if (d.lasT_INV_DATE) $("#txtRDSLlastInvoiceDate").val(d.lasT_INV_DATE.split("T")[0]); else $("#txtRDSLlastInvoiceDate").val("");
                $("#txtRDSBusinessLY").val(d.ytdbusinessly ?? 0);
                $("#txtRDSBusniessCY").val(d.ytdbusniesscy ?? 0);
                $("#txtNoRoute").val(d.nO_OF_ROUTE ?? 0);
                $("#txtNoDS").val(d.nO_OF_DS ?? 0);
                $("#txNoOutlet").val(d.nO_OF_OUTLET ?? 0);
                $("#txtAvgBusiness").val(d.totalAvgMonthlyBusinessYTD ?? 0);
                $("#txtRDSInventory").val(d.rdsInventoryAsOnDate ?? 0);
                $("#txtRDSDamageValue").val(d.rdsDamageValue ?? 0);
                $("#txtAvgBusinessTown").val(d.avgBusinessOfTown ?? 0);
                $("#txtnatureOfReplacement").val(d.natureOfReplacement ?? "");
                $("#txtReasonOfReplacement").val(d.reasonOfReplacement ?? "");
                if (d.nocReceived == "1" || d.nocReceived === 1) $("#rdRdsNOCYes").prop("checked", true); else $("#rdRdsNOCNo").prop("checked", true);
                $("#txtCurrentSubsidy").val(d.currentSubsidy ?? 0);
            } else { $("#viewRDSExistForm").hide(); alert(response.errorMsg || "Something went wrong"); }
        })
        .catch((error) => { console.error("API Error:", error); });
}

function populateDropdownForRDSSuperProfile(data, id, firstoption, selectedValue = "") {
    const $dropdown = $("#" + id);
    $dropdown.empty();
    if (id !== "replacementRDSId") $dropdown.append('<option value="">' + firstoption + "</option>");
    if (id === "replacementRDSId") {
        const selectedReason = $("#reasonForAppointment").val();
        if (selectedReason === "1" || selectedReason === "5") $("#replacementRDSWrapper").show();
        else { $("#replacementRDSWrapper").hide(); return; }
        data.forEach((item) => {
            const value = item.rdS_ID.toString();
            const text = item.rdS_NAME + " (" + item.rdS_ID + ")";
            $dropdown.append(`<option value="${value}">${text}</option>`);
        });
        $dropdown.multipleSelect("destroy");
        if (selectedReason === "1") {
            $dropdown.multipleSelect({ single: true, filter: true, placeholder: firstoption, width: "100%" });
            if (selectedValue) $dropdown.multipleSelect("setSelects", [selectedValue.toString()]);
        } else if (selectedReason === "5") {
            $dropdown.multipleSelect({ filter: true, selectAll: true, placeholder: firstoption, width: "100%" });
            if (selectedValue) {
                const selectedArray = selectedValue.split(",").map((v) => v.trim());
                $dropdown.multipleSelect("setSelects", selectedArray);
            }
        }
    } else {
        data.forEach((item) => {
            const value = item.ddReturnValue || item.ddReturnText;
            const text = item.ddReturnText;
            const selected = selectedValue && selectedValue.toString() === value.toString() ? "selected" : "";
            $dropdown.append(`<option value="${value}" ${selected}>${text}</option>`);
        });
        if (id === "town") {
            $dropdown.multipleSelect("destroy");
            $dropdown.multipleSelect({ single: true, filter: true, width: "100%" });
            if (selectedValue) $dropdown.multipleSelect("setSelects", [selectedValue.toString()]);
        } else {
            if (selectedValue) $dropdown.val(selectedValue.toString());
        }
    }
}

// totNofRoutes is readonly — always derived, never typed directly.
function updateTotNofRoutes() {
    const localTown = parseFloat($("#nofMarketsLocalTown").val()) || 0;
    const exTown = parseFloat($("#nofExTown").val()) || 0;
    $("#totNofRoutes").val(localTown + exTown);
}

// totNofMarkets is readonly — always derived, never typed directly.
function updateTotNofMarkets() {
    const localTownRoutes = parseFloat($("#nofRoutesLocalTown").val()) || 0;
    const exTownRoutes = parseFloat($("#nofRoutesExTown").val()) || 0;
    $("#totNofMarkets").val(localTownRoutes + exTownRoutes);
}

function getAllCensusTown(town) {
    // Scope the census town list to the logged-in user's zone state, stored in
    // localStorage at login (see Login/login-auth.js: localStorage.setItem('ZONE_STATE', ...)).
    // e.g. RDSOnboarding/getAllCensusTown?state=WB%20METRO
    const state = (localStorage.getItem("ZONE_STATE") || "").trim();

    if (!state && town) {
        // No zone state to scope the lookup by, but we already have the saved
        // town from getRDSSuperProfileByrdsSuperProfileId — no need to fetch the full list.
        populateDropdownForRDSSuperProfile([{ ddReturnValue: town, ddReturnText: town }], "town", "Select Census Town", town);
        return;
    }

    let url = "RDSOnboarding/getAllCensusTown";
    if (state) url += "?state=" + encodeURIComponent(state);

    secureApiCall(url, "GET")
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) populateDropdownForRDSSuperProfile(response.lastCallData, "town", "Select Census Town", town);
            else alert(response.errorMsg || "Something went wrong");
        })
        .catch((error) => { console.error("API Error:", error); });
}

function getSOHeadQuarterListBySO_ID(SO_ID, soHeadQuarterId) {
    // SO_ID = "10006"
    var url = "RDSOnboarding/getSOHeadQuarterListBySO_ID?SO_ID=" + SO_ID;
    console.log(SO_ID, '-', soHeadQuarterId);
    secureApiCall(url, "POST")
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) populateDropdownForRDSSuperProfile(response.lastCallData, "soHeadQuarterId", "Select SO Head Quarter", soHeadQuarterId);
            else alert(response.errorMsg || "Something went wrong");
        })
        .catch((error) => { console.error("API Error:", error); });
}


function getReplacementRDSListBySO_ID(SO_ID, replacementRDSId) {
    let data = { SO_ID: SO_ID };
    secureApiCall("RDSOnboarding/getRDSListBySO_ID", "POST", JSON.stringify(data))
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) populateDropdownForRDSSuperProfile(response.lastCallData, "replacementRDSId", "Select RDS", replacementRDSId);
            else alert(response.errorMsg || "Something went wrong");
        })
        .catch((error) => { console.error("API Error:", error); });
}

function getRDSRouteSubStockistListBySO_IDAndRDS_ID(SOID, RDSID) {
    let data = { SO_ID: SOID, RDS_ID: RDSID };
    secureApiCall("RDSOnboarding/getRDSRouteSubStockistListBySO_IDAndRDS_ID", "POST", JSON.stringify(data))
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) {
                if (localStorage.getItem("UspUseridUserCode") == "BM" || localStorage.getItem("UspUseridUserCode") == "VP") bindrouteSubStockistList(response.lastCallData, "disabled");
                else bindrouteSubStockistList(response.lastCallData, "");
            } else alert(response.errorMsg || "Something went wrong");
        })
        .catch((error) => { console.error("API Error:", error); });
}

$("#populationOfTown").on("focusout", function () { getTownClassificationBySO_IDAndSalesmanType(); });

function getTownClassificationBySO_IDAndSalesmanType() {
    const population = parseInt($("#populationOfTown").val());
    const channelType = $("#channel_Type").val();
    const soId = loginSoid;
    const errorSpan = $("#channel_Type").siblings(".error-message");
    if (channelType === "0") {
        errorSpan.text("Please select RDS/Super Channel Type.").show();
        $("#channel_Type").addClass("is-invalid");
        return;
    } else {
        errorSpan.text("").hide();
        $("#channel_Type").removeClass("is-invalid");
    }
    let salesmanType = "DS";
    if (channelType === "3") salesmanType = "ISR";
    const data = { population: population, salesmaN_TYPE: salesmanType, sO_ID: parseInt(soId) };
    secureApiCall("RDSOnboarding/getTownClassificationBySO_IDAndSalesmanType", "POST", JSON.stringify(data))
        .then((response) => {
            if (response.isValid && response.lastCallData && response.lastCallData.towN_CLASSIFICATION) {
                const classification = response.lastCallData.towN_CLASSIFICATION;
                const salesmaN_SALARY = response.lastCallData.salesmaN_SALARY;
                const poP_GROUP = response.lastCallData.poP_GROUP;
                console.log("Town Classification:", classification);
                $("#townClass").val(classification);
                $("#townClass").next(".error-message").hide();
                $("#POP_GROUP").val(poP_GROUP);
                $("#SALESMAN_SALARY").val(salesmaN_SALARY);
            } else alert(response.errorMsg || "Could not get town classification.");
        })
        .catch((error) => { console.error("API Error:", error); });
}
//#endregion

//#region  Pincode Changes
function bindDependentInputByPincode(pincode, location, savedDistrict = "") {
    const url = `https://api.postalpincode.in/pincode/${pincode}?format=json`;
    $.get(url, function (response) {
        if (response && response.length > 0 && response[0].Status === "Success") {
            const postOffices = response[0].PostOffice;
            let townOptions = '<option value="">Select Location</option>';
            postOffices.forEach(function (office) {
                const isSelected = office.Name === location ? "selected" : "";
                townOptions += `<option value="${office.Name}" ${isSelected}>${office.Name}</option>`;
            });
            $("#townCode").html(townOptions);

            const districts = [...new Set(postOffices.map((office) => office.District))];
            let districtOptions = '<option value="">Select District</option>';
            districts.forEach(function (district) {
                districtOptions += `<option value="${district}">${district}</option>`;
            });
            $("#district").html(districtOptions);

            if (postOffices.length > 0) {
                const matchedOffice = postOffices.find((po) => po.Name === location) || postOffices[0];
                const districtToSelect = savedDistrict && districts.includes(savedDistrict) ? savedDistrict : matchedOffice.District;
                $("#district").val(districtToSelect);
                $("#state").val(matchedOffice.State);
                $("#region").val(matchedOffice.Region);
                $("#district").next(".error-message").hide();
                $("#state").next(".error-message").hide();
                $("#region").next(".error-message").hide();
            }
        } else alert("Invalid Pincode or no data found.");
    });
}

function pincodeDataFetchAndBind() {
    $("#pinCode").on("focusout", function () {
        const pincode = $(this).val().trim();
        if (/^[0-9]{6}$/.test(pincode)) bindDependentInputByPincode(pincode, "");
        else { $("#townCode").html(""); $("#district").html('<option value="">Select District</option>'); $("#state").val(""); $("#region").val(""); }
    });
    $("#townCode").on("change", function () {
        const selectedTown = $(this).val();
        const pincode = $("#pinCode").val();
        if (pincode && selectedTown) {
            const url = `https://api.postalpincode.in/pincode/${pincode}?format=json`;
            $.get(url, function (response) {
                if (response && response.length > 0 && response[0].Status === "Success") {
                    const office = response[0].PostOffice.find((po) => po.Name === selectedTown);
                    if (office) { $("#district").val(office.District); $("#state").val(office.State); $("#region").val(office.Region); }
                }
            });
        }
    });
    $("#district").on("change", function () {
        const selectedDistrict = $(this).val();
        const pincode = $("#pinCode").val();
        if (pincode && selectedDistrict) {
            const url = `https://api.postalpincode.in/pincode/${pincode}?format=json`;
            $.get(url, function (response) {
                if (response && response.length > 0 && response[0].Status === "Success") {
                    const office = response[0].PostOffice.find((po) => po.District === selectedDistrict);
                    if (office) { $("#state").val(office.State); $("#region").val(office.Region); }
                }
            });
        }
    });
}
//#endregion

function dateSetup() {
    const today = new Date().toISOString().split("T")[0];
    $("#dateOfEntry").val(today).attr("readonly", true);
}

function channelTypeBasedDetails() {
    $("#channel_Type").on("change", function () {
        const selectedValue = $(this).val();
        if (selectedValue === "1") {
            $("#routeHeader").text("SUPER STOCKIST ROUTE DETAILS");
            $("#thRdsId").text("Super ID");
            $("#thRouteId").text("ROUTE ID");
            $("#thRouteName").text("Name of Sub Stockist town");
        } else {
            $("#routeHeader").text("RDS Route Details ");
            $("#thRdsId").text("RDS ID");
            $("#thRouteId").text("ROUTE ID");
            $("#thRouteName").text("Name of RDS Route");
        }
    });
}

function reasonForAppointmentBasedRDSDropdowns() {
    $("#reasonForAppointment").on("change", function () { getReplacementRDSListBySO_ID(loginSoid); });
}

function makeFormsReadOnly(isformsubmitted = 0) {
    const forms = [".form-custom", ".form-custom-2", ".form-custom-3", ".form-custom-4", ".form-custom-5", ".form-custom-6", ".form-custom-7"];
    let currentIndex = 0;
    forms.forEach((f, idx) => {
        

        const $form = $(f);
        $form.find(".form-nav-buttons").hide();
        const $nav = $("#approvalDivButtons").clone(true).show();
        $form.append($nav);
        $form.find(":input, table").not($nav.find(":input")).prop("disabled", true);
        $form.find("select[multiple]").each(function () { $(this).multipleSelect(); $(this).multipleSelect("disable"); });
        $form.find("td[contenteditable]").attr("contenteditable", false);
        if (idx === forms.length - 1) {
            const $remarksSection = $("#approveRejectSection").clone(true).show();
            $nav.before($remarksSection);
            $remarksSection.find("#remarks, #approveBtn, #rejectBtn").prop("disabled", false);
        }
    });
    function showForm(index) {
        $(forms.join(",")).hide();
        $(forms[index]).show();
        $(forms[index]).find("#prevBtn").prop("disabled", index === 0);
        $(forms[index]).find("#nextBtn").prop("disabled", index === forms.length - 1);
    }
    $(document).on("click", "#nextBtn", function () {
        if (currentIndex < forms.length - 1) {
            if (currentIndex == 3 && !$(".form-custom-5 :submit").prop("disabled"))
            { showForm(4); currentIndex = 5; }
            else { currentIndex++; showForm(currentIndex); }
        }
    });
    $(document).on("click", "#prevBtn", function () {
        if (currentIndex > 0) {
            if (currentIndex == 4 && !$(".form-custom-5 :submit").prop("disabled")) { showForm(2); currentIndex = 2; }
            else {
                currentIndex--;
                if (currentIndex == 0) {
                    $(forms.join(",")).hide();
                    $(forms[0]).show();
                    $(forms[0]).find("#prevBtn").prop("disabled", true);
                    $(forms[0]).find("#nextBtn").prop("disabled", false);
                    $(".progress").css("width", "14%");
                    $(".step-number").text("1");
                    $(".step-title-text").text("Company & Contact Information");
                    $(".form-section-title").text("Company & Contact Information");
                    $(".step-progress-text").text("14%");
                    $(".form-custom-2").hide();
                    $(".form-custom").show();
                } else showForm(currentIndex);
            }
        }
    });
    showForm(currentIndex);
}

var loginSoid = 0;
var loginUserCode = "";
let IsEditForm = false;
let UspUseridForLoginUser = "";

$(document).ready(function () {
    dateSetup();
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get("rdsSuperProfileId");

    window.loginSoid = parseInt(localStorage.getItem("UspUserid")) || 0;
    window.loginUserCode = localStorage.getItem("UspUseridUserCode") || "SO";
    UspUseridForLoginUser = localStorage.getItem("UspUserid");

    function validateField(input) {
        var val = input.val(); var id = input.attr("id"); var type = input.attr("type"); var name = input.attr("name");
        var required = input.data("required") === true || input.attr("data-required") === "true";
        var error = "";
        if (required && (!val || val === "0")) error = RDSFormErrorMessages[name] || "This field is required.";
        else if (type === "email" || name === "emailAddress") { if (val && !/^\S+@\S+\.\S+$/.test(val)) error = "Please enter a valid email address."; }
        else if (name && name.indexOf("contactNo1") !== -1) { if (val && !/^[0-9]{10}$/.test(val)) error = "Please enter a valid 10-digit contact number."; }
        else if (name && name.indexOf("contactNo2") !== -1) { if (val && !/^[0-9]{10}$/.test(val)) error = "Please enter a valid 10-digit contact number."; }
        else if (name === "pinCode") { if (val && !/^[0-9]{6}$/.test(val)) error = "Please enter a valid 6-digit pincode."; }
        else if (name === "principalCo") { if (val && val.length < 3) error = "Please enter a valid company name."; }
        else if (name === "rdsSuperName") { if (val && val.length < 3) error = "Please enter a valid RDS name."; }
        var errorSpan;
        if (input.is("select") && input.closest(".custom-multiple-select-container").length) errorSpan = input.closest(".custom-multiple-select-container").next(".error-message");
        else errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }

    function validateField2(input) {
        const val = input.val(); const name = input.attr("name"); const type = input.attr("type");
        const required = input.data("required") === true || input.attr("data-required") === "true";
        let error = "";
        if (required && !val) error = RDSFormErrorMessages[name] || "This field is required.";
        else if (type === "email" || name === "emailAddress") { if (val && !/^\S+@\S+\.\S+$/.test(val)) error = "Please enter a valid email address."; }
        else if (name && name.indexOf("contactNo1") !== -1) { if (val && !/^[0-9]{10}$/.test(val)) error = "Please enter a valid 10-digit contact number."; }
        else if (name === "pinCode") { if (val && !/^[0-9]{6}$/.test(val)) error = "Please enter a valid 6-digit pincode."; }
        const errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }

    function validateField3(input) {
        const val = input.val(); const name = input.attr("name");
        const required = input.data("required") === true || input.attr("data-required") === "true";
        let error = "";
        if (required && !val) error = RDSFormErrorMessages[name] || "This field is required.";
        else if (name === "godownAddress" && val && val.length < 1) error = "Please enter a valid godown address.";
        else if (name === "areaOfGodown" && val && val.length < 1) error = "Please enter a valid area of godown space.";
        else if (name === "nofDeliveryUnit" && val && val.length < 1) error = "Please enter a valid number of delivery units.";
        else if (name === "unitDetails" && val && val.length < 1) error = "Please enter a valid unit detail.";
        else if (name === "dms" && val && val.length < 1) error = "Please enter a valid distributor management system.";
        else if (name === "secondaryOrderBillingSytem" && val && val.length < 1) error = "Please enter a valid secondary order billing system.";
        var errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }

    function validateField5(input) {
        const val = input.val(); const name = input.attr("name");
        const required = input.data("required") === true || input.attr("data-required") === "true";
        let error = "";
        if (required && !val) error = RDSFormErrorMessages[name] || "This field is required.";
        else if (name === "scheduleDayOfPrimaryInvoicing" && val && val.length < 1) error = "Please enter a valid primary invoicing day.";
        else if (name === "expectedNofInvoices" && val && val.length < 1) error = "Please enter a valid expected primary invoices.";
        else if (name === "valuePerOrder" && val && val.length < 1) error = "Please enter a valid value per order.";
        else if (name === "cbbPerOrder" && val && val.length < 1) error = "Please enter a valid cbb per order.";
        else if (name === "inventoryNormPlan" && val && val.length < 1) error = "Please enter a valid inventory norm plan.";
        else if (name === "marketCreditPlan" && val && val.length < 1) error = "Please enter a valid market credit plan.";
        else if (name === "areaOfOp" && val && val.length < 1) error = "Please enter a valid area of operation.";
        else if (name === "rdIvst" && val && val.length < 1) error = "Please enter a valid investment proposed.";
        else if (name === "rdsSubsidyReq" && val && val.length < 1) error = "Please enter a valid rds subsidy required.";
        else if (name === "nofDSIRSPlanned" && val && val.length < 1) error = "Please enter a valid ds/isr planned.";
        else if (name === "nofMandays" && val && val.length < 1) error = "Please enter a valid mandays per month.";
        else if (name === "asmComment" && val && val.length < 1) error = "Please enter a valid asm comment.";
        else if (name === "bmFeedback" && val && val.length < 1) error = "Please enter a valid bm feedback.";
        var errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }

    function validateField6(input) {
        const val = input.val(); const name = input.attr("name");
        const required = input.data("required") === true || input.attr("data-required") === "true";
        let error = "";
        if (required && !val) error = RDSFormErrorMessages[name] || "This field is required.";
        else if (name === "typeOfOwnership" && val && val.length < 1) error = "Please enter a valid company type.";
        else if (name === "personIncharge" && val && val.length < 1) error = "Please enter a valid person in charge.";
        else if (name === "gst" && val && val.length < 1) error = "GST registration number is required.";
        else if (name === "mobileNofPersonIncharge") {
            const mobileRegex = /^[0-9]{10}$/;
            if (!val || val.trim() === "") error = "Mobile number is required.";
            else if (!mobileRegex.test(val)) error = "Please enter a valid 10-digit mobile number.";
        }
        else if (name === "fssai" && val && val.length < 1) error = "Please enter a valid fssai registration number.";
        else if (name === "sourceOfFund" && val && val.length < 1) error = "Please enter a valid source of finance.";
        else if (name === "bankName" && val && val.length < 1) error = "Please enter a valid bank name.";
        else if (name === "accNo" && val && val.length < 1) error = "Please enter a valid account number.";
        else if (name === "branchName" && val && val.length < 1) error = "Please enter a valid branch name.";
        else if (name === "ifsc" && val && val.length < 1) error = "Please enter a valid ifsc code.";
        else if (name === "branchAddress" && val && val.length < 1) error = "Please enter a valid branch address.";
        else if (name === "typeOfAC" && val && val.length < 1) error = "Please enter a valid account type.";
        else if (name === "panCard") {
            const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
            if (!val || val.trim() === "") error = "PAN card number is required.";
            else if (!panRegex.test(val.toUpperCase())) error = "Please enter a valid PAN card number (e.g., ABCDE1234F).";
        }
        let errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }

    function validateField7(input) {
        const val = input.val(); const name = input.attr("name"); const type = input.attr("type");
        const required = input.data("required") === true || input.attr("data-required") === "true";
        let error = "";
        if (type === "checkbox") { if (required && !input.is(":checked")) error = "This checkbox is required."; }
        else if (required && (!val || val.trim() === "")) error = "This field is required.";
        const errorSpan = input.next(".error-message");
        if (error) { errorSpan.text(error).show(); input.addClass("is-invalid"); return false; }
        else { errorSpan.text("").hide(); input.removeClass("is-invalid"); return true; }
    }


    if (rdsSuperProfileId > 0) {
        IsEditForm = true;
        editFormRDSSuperProfileData();
        if (localStorage.getItem("UspUseridUserCode") == "BM" || localStorage.getItem("UspUseridUserCode") == "VP") {
            $(document).on("click", "#approveBtn", function () {
                Swal.fire({ title: "You are going to approve this RDS Super profile  !", showCancelButton: true, confirmButtonText: `OK` }).then((result) => { if (result.isConfirmed) UpdateApproveRejectRdsSuperProfile("approve"); });
            });
            $(document).on("click", "#rejectBtn", function () {
                
                Swal.fire({ title: "You are going to reject this RDS Super profile  !", showCancelButton: true, confirmButtonText: `OK` }).then((result) => { if (result.isConfirmed) UpdateApproveRejectRdsSuperProfile("reject"); });
            });
            $(".terms-and-conditions input[type='checkbox']").prop("checked", true).prop("disabled", true);
            getRDSSuperExitFormByrdsSuperProfileId(rdsSuperProfileId);
            $("#viewRDSExistForm").on("click", function () {
                $("#formRDSExitDetails :input").prop("readonly", true);
                $("#formRDSExitDetails select, #formRDSExitDetails :checkbox, #formRDSExitDetails :radio").prop("disabled", true);
                $("#modalRDSExitForm").addClass("active");
                $("#btnExitFormSave").hide();
            });
        } else $("#viewRDSExistForm").hide();

        $(document).on("click", ".viewDocument", function (e) {
            let filePath = $(this).data("file");
            if (filePath == undefined || filePath == "") return true;
            let ext = filePath.split(".").pop().toLowerCase();
            let $content = $("#fileViewerContent");
            $content.empty();
            if (["pdf"].includes(ext)) $content.html(`<iframe src="${filePath}" style="width:100%;height:500px;border:none;"></iframe>`);
            else if (["jpg", "jpeg", "png"].includes(ext)) $content.html(`<img src="${filePath}" style="max-width:100%;max-height:500px;" />`);
            else if (["xls", "xlsx"].includes(ext)) {
                fetch(filePath).then((res) => res.arrayBuffer()).then((data) => {
                    let workbook = XLSX.read(data, { type: "array" });
                    let html = XLSX.utils.sheet_to_html(workbook.Sheets[workbook.SheetNames[0]]);
                    $content.html(html);
                }).catch(() => $content.html("<p>Unable to load Excel file.</p>"));
            } else $content.html("<p>Unsupported file type.</p>");
            $("#modalviewDocuments").addClass("active");
            $("#fileViewerModal").show();
        });

        $("#closeModal, #fileViewerModal").on("click", function (e) {
            $("#modalviewDocuments").removeClass("active");
            $("#fileViewerModal").hide();
            $("#fileViewerContent").empty();
        });
    } else {
        $(".viewDocument").hide();
        if (localStorage.getItem("UspUseridUserCode") == "SO") {
            loginSoid = parseInt(localStorage.getItem("UspUserid")) || 0;
            loginUserCode = localStorage.getItem("UspUseridUserCode");
        }
        getAllCensusTown();
        getSOHeadQuarterListBySO_ID(loginSoid);
        $("#btnSubmitForm").show();
        $(".btn-save-draft").show();
    }

    pincodeDataFetchAndBind();
    channelTypeBasedDetails();
    getRDSSuperExitFormByRdsIdPopUP();
    reasonForAppointmentBasedRDSDropdowns();

    // totNofRoutes is readonly — auto-derived as the sum of Local Town + Ex-Town.
    $("#nofMarketsLocalTown, #nofExTown").on("input", updateTotNofRoutes);
    updateTotNofRoutes();

    // totNofMarkets is readonly — auto-derived as the sum of Local Town Routes + Ex-Town Routes.
    $("#nofRoutesLocalTown, #nofRoutesExTown").on("input", updateTotNofMarkets);
    updateTotNofMarkets();

    $("#scheduleDayOfPrimaryInvoicing").multipleSelect({ placeholder: `<i class="fa fa-search"></i> Search options...`, filter: true, selectAll: true });
    $("#populationOfTown").on("focusout", function () { if ($("#populationOfTown").val() != "") getTownClassificationBySO_IDAndSalesmanType(); else $("#townClass").val(""); });

    $(".RDSExitclose").on("click", function () { $("#modalRDSExitForm").removeClass("active"); });
    $(".btnExitFormPrint").on("click", function () { printDiv("modalRDSExitForm"); });

    function printDiv(divId) {
        var form = document.getElementById(divId);
        let rows = [];
        form.querySelectorAll(".form-group").forEach((group) => {
            const label = group.querySelector("label")?.innerText.trim() || "";
            let value = "";
            const input = group.querySelector("input, textarea, select");
            if (input) {
                if (input.tagName === "INPUT") {
                    if (input.type === "radio") {
                        const radios = group.querySelectorAll(`input[name='${input.name}']`);
                        radios.forEach((radio) => { if (radio.checked) value = radio.nextElementSibling?.innerText || radio.value; });
                    } else if (input.type === "checkbox") value = input.checked ? "Yes" : "No";
                    else value = input.value || "";
                } else if (input.tagName === "TEXTAREA") value = input.value || "";
                else if (input.tagName === "SELECT") value = input.options[input.selectedIndex]?.text || "";
            }
            rows.push(`<tr><th>${label}</th><td>${value}</td></tr>`);
        });
        const nocYes = form.querySelector("#rdRdsNOCYes");
        const nocNo = form.querySelector("#rdRdsNOCNo");
        if (nocYes || nocNo) {
            const nocValue = nocYes?.checked ? "Yes" : nocNo?.checked ? "No" : "";
            rows.push(`<tr><th>NOC Received</th><td>${nocValue}</td></tr>`);
        }
        var printWindow = window.open("", "", "height=800,width=1200");
        printWindow.document.write("<html><head><title>RDS Exit Details</title>");
        printWindow.document.write(`
        <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { text-align: center; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 8px; vertical-align: top; }
            th { background: #f5f5f5; text-align: left; width: 40%; }
            td { width: 60%; }
        </style>
    `);
        printWindow.document.write("</head><body>");
        printWindow.document.write("<h2>RDS Exit Details</h2>");
        printWindow.document.write("<table>" + rows.join("") + "</table>");
        printWindow.document.write("</body></html>");
        printWindow.document.close();
        printWindow.onload = function () { printWindow.focus(); printWindow.print(); printWindow.close(); };
    }

    $("#btnExitFormSave").on("click", function () {
        let requestData = getRDSSuperExitFormData();
        secureApiCall("RDSOnboarding/SaveExitFormData", "POST", JSON.stringify(requestData))
            .then((response) => {
                console.log("API Success:", response);
                if (response.isValid) {
                    $("#modalRDSExitForm").removeClass("active");
                    Swal.fire({ title: "Existing RDS details saved successfully !", showCancelButton: false, confirmButtonText: `OK` });
                } else alert(response.errorMsg || "Something went wrong");
            })
            .catch((error) => { console.error("API Error:", error); });
    });

    const form = $(".form-custom");
    if (form.length) {
        form.find("input, textarea, select").each(function () {
            if ($(this).is("select") && $(this).closest(".custom-multiple-select-container").length) {
                if (!$(this).closest(".custom-multiple-select-container").next(".error-message").length) $(this).closest(".custom-multiple-select-container").after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            } else {
                if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });
        form.find("input, textarea, select").on("blur change", function () { validateField($(this)); });
    }

    var form2 = $(".form-custom-2");
    if (form2.length) {
        form2.find("input, textarea, select").each(function () { if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>'); });
        form2.find("input, textarea, select").on("blur change", function () { validateField2($(this)); });
    }

    var form3 = $(".form-custom-3");
    if (form3.length) {
        form3.find("input, textarea, select").each(function () { if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>'); });
        form3.find("input, textarea, select").on("blur change", function () { validateField3($(this)); });
    }

    var form5 = $(".form-custom-5");
    if (form5.length) {
        form5.find("input, textarea, select").each(function () { if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>'); });
        form5.find("input, textarea, select").on("blur change", function () { validateField5($(this)); });
    }

    const form6 = $(".form-custom-6");
    if (form6.length) {
        form6.find("input, textarea, select").each(function () { if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>'); });
        form6.find("input, textarea, select").on("blur change", function () { validateField6($(this)); });
    }

    const form7 = $(".form-custom-7");
    if (form7.length) {
        form7.find("input, textarea, select").each(function () { if (!$(this).next(".error-message").length) $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>'); });
        form7.find("input, textarea, select").on("blur change", function () { validateField7($(this)); });

        $("#btnSubmitForm").on("click", function (e) {
            e.preventDefault();

            let isValid = true;


            $(".form-custom").find("input, textarea, select").each(function () {
                if (!validateField($(this))) {
                    isValid = false;
                    console.log("❌ Validation failed for:", $(this).attr("name"));
                }
            });
            $(".form-custom-2").find("input, textarea, select").each(function () {
                if (!validateField2($(this))) {
                    isValid = false;
                }
            });
            $(".form-custom-3").find("input, textarea, select").each(function () {
                if (!validateField3($(this))) {
                    isValid = false;
                }
            });
            $(".form-custom-5").find("input, textarea, select").each(function () {
                if (!validateField5($(this))) {
                    isValid = false;
                }
            });
            $(".form-custom-6").find("input, textarea, select").each(function () {
                if (!validateField6($(this))) {
                    isValid = false;
                }
            });
            $(".form-custom-7").find("input, textarea, select").each(function () {
                if (!validateField7($(this))) {
                    isValid = false;
                }
            });

            if (!isValid) {
                const firstError = $(".is-invalid").first();
                if (firstError.length) {
                    $("html, body").animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
                return;
            }


            const requestData = getDefaultRequestData(7);
            requestData.formStatus = 1;

            var formData1 = {};
            $(".form-custom").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData1[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData1[name] = el.val();
                    else formData1[name] = el.val();
                }
            });
            requestData.rDSSuperProfileForm_1 = formData1;
            requestData.rDSSuperProfileForm_1.closingDayId = parseInt($("#closingDayId").val()) || 0;
            requestData.rDSSuperProfileForm_1.channel_Type = parseInt($("#channel_Type").val()) || 0;
            requestData.rDSSuperProfileForm_1.soHeadQuarterId = parseInt($("#soHeadQuarterId").val()) || 0;
            requestData.rDSSuperProfileForm_1.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val()) || 0;
            requestData.rDSSuperProfileForm_1.townCode = $("#townCode").val() === "" ? "" : $("#townCode").val();
            requestData.rDSSuperProfileForm_1.town = $("#town").val() === "" ? "" : $("#town").val();
            requestData.rDSSuperProfileForm_1.UserCode = loginUserCode;
            requestData.rDSSuperProfileForm_1.soId = loginSoid.toString();
            requestData.rDSSuperProfileForm_1.seC_USER_ENTRY_STATUS = true;

            var formData2 = {};
            $(".form-custom-2").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData2[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData2[name] = el.val();
                    else formData2[name] = el.val();
                }
            });
            requestData.rDSSuperProfileForm_2 = formData2;

            requestData.rDSSuperProfileForm_2.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val()) || 0;
            requestData.rDSSuperProfileForm_2.reasonForAppointment = parseInt($("#reasonForAppointment").val()) || 0;
            requestData.rDSSuperProfileForm_2.expectedMonthlyBusiness = parseFloat($("#expectedMonthlyBusiness").val()) || 0.0;
            requestData.rDSSuperProfileForm_2.nofMarketsLocalTown = $("#nofMarketsLocalTown").val() === "" ? 0 : parseInt($("#nofMarketsLocalTown").val());
            requestData.rDSSuperProfileForm_2.nofExTown = $("#nofExTown").val() === "" ? 0 : parseInt($("#nofExTown").val());
            requestData.rDSSuperProfileForm_2.nofRoutesLocalTown = $("#nofRoutesLocalTown").val() === "" ? 0 : parseInt($("#nofRoutesLocalTown").val());
            requestData.rDSSuperProfileForm_2.nofRoutesExTown = $("#nofRoutesExTown").val() === "" ? 0 : parseInt($("#nofRoutesExTown").val());

            if ($("#replacementRDSId").length && $("#replacementRDSId").is(":visible")) {
                requestData.rDSSuperProfileForm_2.replacementRDSId = $("#replacementRDSId").multipleSelect("getSelects").join(",");
            } else {
                requestData.rDSSuperProfileForm_2.replacementRDSId = "";
            }

            requestData.rDSSuperProfileForm_2.POP_GROUP = $("#POP_GROUP").val();
            requestData.rDSSuperProfileForm_2.SALESMAN_SALARY = $("#SALESMAN_SALARY").val() === "" ? 0 : parseInt($("#SALESMAN_SALARY").val());

            var formData3 = {};
            $(".form-custom-3").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData3[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData3[name] = el.val();
                    else formData3[name] = el.val();
                }
            });
            requestData.rDSSuperProfileForm_3 = formData3;
            requestData.rDSSuperProfileForm_3.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val() || 0);
            requestData.rDSSuperProfileForm_3.secondaryOrderBillingSytem = $("#secondaryOrderBillingSytem").val() === "" ? 0 : parseInt($("#secondaryOrderBillingSytem").val());
            requestData.rDSSuperProfileForm_3.nofDeliveryUnit = $("#nofDeliveryUnit").val() === "" ? 0 : parseInt($("#nofDeliveryUnit").val());
            requestData.rDSSuperProfileForm_3.unitDetails = $("#unitDetails").val() === "" ? 0 : parseInt($("#unitDetails").val());

            requestData.rDS_SuperProfile_CurrentBusinessDetailsList = getDistributorCompanies();

            var formData5 = {};
            $(".form-custom-5").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData5[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData5[name] = el.val();
                    else formData5[name] = el.val();
                }
            });
            requestData.rDSSuperProfileForm_5 = formData5;
            requestData.rDSSuperProfileForm_5.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val() || 0);
            requestData.rDS_SuperProfile_RouteSubStockistList = getRDSRouteFormData();
            requestData.rDSSuperProfileForm_5.expectedNofInvoices = parseInt($("#expectedNofInvoices").val()) || 0;
            requestData.rDSSuperProfileForm_5.valuePerOrder = parseFloat($("#valuePerOrder").val()) || 0.0;
            requestData.rDSSuperProfileForm_5.cbbPerOrder = $("#cbbPerOrder").val() === "" ? 0.0 : parseFloat($("#cbbPerOrder").val());
            requestData.rDSSuperProfileForm_5.inventoryNormPlan = $("#inventoryNormPlan").val() === "" ? 0 : parseInt($("#inventoryNormPlan").val());

            const selectedValuerdIvst = $('input[name="rdIvst"]:checked').val();
            requestData.rDSSuperProfileForm_5.rdIvst = (selectedValuerdIvst === "yes");

            requestData.rDSSuperProfileForm_5.scheduleDayOfPrimaryInvoicing = $("#scheduleDayOfPrimaryInvoicing").val() ? $("#scheduleDayOfPrimaryInvoicing").val().toString() : "";

            const selectedValuerdsSubsidyReq = $('input[name="rdsSubsidyReq"]:checked').val();
            requestData.rDSSuperProfileForm_5.rdsSubsidyReq = (selectedValuerdsSubsidyReq === "yes");

            requestData.rDSSuperProfileForm_5.nofDSIRSPlanned = $("#nofDSIRSPlanned").val() === "" ? 0 : parseInt($("#nofDSIRSPlanned").val());
            requestData.rDSSuperProfileForm_5.nofMandays = $("#nofMandays").val() === "" ? 0 : parseInt($("#nofMandays").val());
            requestData.rDSSuperProfileForm_5.marketCreditPlan = $("#marketCreditPlan").val() === "" ? 0 : parseInt($("#marketCreditPlan").val());

            var formData6 = {};
            $(".form-custom-6").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData6[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData6[name] = el.val();
                    else formData6[name] = el.val();
                }
            });
            requestData.rDSSuperProfileForm_6 = formData6;
            requestData.rDSSuperProfileForm_6.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val() || 0);
            requestData.rDSSuperProfileForm_6.typeOfOwnership = parseInt($("#typeOfOwnership").val() || 0);
            requestData.rDSSuperProfileForm_6.typeOfAC = parseInt($("#typeOfAC").val() || 0);
            requestData.rDSSuperProfileForm_6.paymentMode = parseInt($("#paymentMode").val() || 0);
            requestData.rDSSuperProfileForm_6.yearOfEstablishment = $("#yearOfEstablishment").val() === "" ? 0 : parseInt($("#yearOfEstablishment").val());
            requestData.rDSSuperProfileForm_6.transitDay = $("#transitDay").val() === "" ? 0 : parseInt($("#transitDay").val());

            var formData7 = {};
            $(".form-custom-7").find("input, textarea, select").each(function () {
                var el = $(this); var name = el.attr("name");
                if (name) {
                    if (el.is(":checkbox")) formData7[name] = el.is(":checked");
                    else if (el.is("select[multiple]")) formData7[name] = el.val();
                    else formData7[name] = (el.val()) ? el.val() : 0;
                }
            });
            requestData.rDSSuperProfileForm_7 = formData7;
            const profileIdValue = $("#rdsSuperProfileId").val();
            requestData.rDSSuperProfileForm_7.rdsSuperProfileId = (profileIdValue && !isNaN(parseInt(profileIdValue))) ? parseInt(profileIdValue) : 0;
            requestData.rDSSuperProfileForm_7.signature = $("#signature").val() || "";

            callSaveRDSSuperProfileAPI(requestData);
        });
    }
  
    let currentStep = 1;
    const totalSteps = 7;

    function showStep(step) {
        $(".form-custom, .form-custom-2, .form-custom-3, .form-custom-4, .form-custom-5, .form-custom-6, .form-custom-7").hide();

        if (step === 1) {
            $(".form-custom").fadeIn(300);
        } else {
            $(`.form-custom-${step}`).fadeIn(300);
        }

        const percentages = [14, 28, 42, 57, 71, 85, 100];
        const currentPercent = percentages[step - 1];

        $('.progress').css('width', currentPercent + '%');
        $('.step-number').text(step);
        $('.step-progress-text').text(currentPercent + '%');

        const stepTitles = [
            "Company & Contact Information",
            "Application for RDS / Super Stockist",
            "Current Infrastructure Details",
            "Current Distributor Companies",
            "Business Proposal",
            "Statutory and Commercial Requirement",
            "Terms and Conditions & Submit"
        ];
        $('.step-title-text').text(stepTitles[step - 1]);

        if (step === 1) {
            $('.btn-prev-step').hide();
        } else {
            $('.btn-prev-step').show();
        }

        $('html, body').animate({ scrollTop: $(".section-progress").offset().top - 50 }, 300);
    }
    window.showStep = showStep;

    function validateCurrentStep(step) {
        let isValid = true;
        let firstErrorInput = null;

        if (step === 1) {
            $(".form-custom").find("input, textarea, select").each(function () {
                if (!validateField($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 2) {
            $(".form-custom-2").find("input, textarea, select").each(function () {
                if (!validateField2($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 3) {
            $(".form-custom-3").find("input, textarea, select").each(function () {
                if (!validateField3($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 4) {
            isValid = true;
        } else if (step === 5) {
            $(".form-custom-5").find("input, textarea, select").each(function () {
                if (!validateField5($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 6) {
            $(".form-custom-6").find("input, textarea, select").each(function () {
                if (!validateField6($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 7) {
            $(".form-custom-7").find("input, textarea, select").each(function () {
                if (!validateField7($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        }

        if (!isValid && firstErrorInput) {
            $('html, body').animate({ scrollTop: firstErrorInput.offset().top - 100 }, 400);
            firstErrorInput.focus();
        }

        return isValid;
    }

    $(document).on("click", ".btn-next-step", function () {
        if (validateCurrentStep(window.currentStep)) {
            if (window.currentStep < totalSteps) {
                window.currentStep++;
                showStep(window.currentStep);
            }
        }
    });

    $(document).on("click", ".btn-prev-step", function () {
        if (window.currentStep > 1) {
            window.currentStep--;
            showStep(window.currentStep);
        }
    });

    function validateCurrentStep(step) {
        let isValid = true;
        let firstErrorInput = null;

        if (step === 1) {
            $(".form-custom").find("input, textarea, select").each(function () {
                if (!validateField($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 2) {
            $(".form-custom-2").find("input, textarea, select").each(function () {
                if (!validateField2($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 3) {
            $(".form-custom-3").find("input, textarea, select").each(function () {
                if (!validateField3($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 4) {
            isValid = true;
        } else if (step === 5) {
            $(".form-custom-5").find("input, textarea, select").each(function () {
                if (!validateField5($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 6) {
            $(".form-custom-6").find("input, textarea, select").each(function () {
                if (!validateField6($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        } else if (step === 7) {
            $(".form-custom-7").find("input, textarea, select").each(function () {
                if (!validateField7($(this))) { isValid = false; if (!firstErrorInput) firstErrorInput = $(this); }
            });
        }

        if (!isValid && firstErrorInput) {
            $('html, body').animate({ scrollTop: firstErrorInput.offset().top - 100 }, 400);
            firstErrorInput.focus();
        }

        return isValid;
    }

    $(document).on("click", ".btn-next-step", function () {
        if (validateCurrentStep(currentStep)) {
            if (currentStep < totalSteps) {
                currentStep++;
                showStep(currentStep);
            }
        }
    });

    $(document).on("click", ".btn-prev-step", function () {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
        }
    });

    $(document).on("click", ".btn-save-draft", function () {
        const requestData = getDefaultRequestData(currentStep);

        function cleanFormData($container) {
            let formData = {};
            $container.find("input, textarea, select").each(function () {
                var el = $(this);
                var name = el.attr("name");
                if (!name) return;

                if (el.is(":checkbox") || el.is(":radio")) {
                    formData[name] = el.is(":checked");
                } else if (el.is("select[multiple]")) {
                    let val = el.val();
                    formData[name] = (val && val.length > 0) ? val.join(",") : null;
                } else {
                    let val = el.val();

                    formData[name] = (val === "" || val === null) ? null : val;
                }
            });
            return formData;
        }

        requestData.rDSSuperProfileForm_1 = cleanFormData($(".form-custom"));
        requestData.rDSSuperProfileForm_2 = cleanFormData($(".form-custom-2"));
        requestData.rDSSuperProfileForm_3 = cleanFormData($(".form-custom-3"));
        requestData.rDSSuperProfileForm_5 = cleanFormData($(".form-custom-5"));
        requestData.rDSSuperProfileForm_6 = cleanFormData($(".form-custom-6"));
        requestData.rDSSuperProfileForm_7 = cleanFormData($(".form-custom-7"));

        requestData.rDSSuperProfileForm_1.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val()) || 0;
        requestData.rDSSuperProfileForm_1.UserCode = loginUserCode || "";
        requestData.rDSSuperProfileForm_1.soId = loginSoid ? loginSoid.toString() : "";

        requestData.rDS_SuperProfile_CurrentBusinessDetailsList = getDistributorCompanies();
        requestData.rDS_SuperProfile_RouteSubStockistList = getRDSRouteFormData();

        requestData.formStatus = 1;
        requestData.currentStep = currentStep;
        requestData.formNo = currentStep;
        

        let formData = new FormData();
        formData.append("rDSSuperProfileFormRequest", JSON.stringify(requestData));


        const panFile = document.getElementById("upldPAN").files[0];
        if (panFile) formData.append("PAN", panFile);

        const fssaiFile = document.getElementById("upldfssaiRegNo").files[0];
        if (fssaiFile) formData.append("FSSAI", fssaiFile);

        const gstFile = document.getElementById("upldGST").files[0];
        if (gstFile) formData.append("GST", gstFile);

        const bankFile = document.getElementById("upldBankNo").files[0];
        if (bankFile) formData.append("BANK", bankFile);

        const docFile = document.getElementById("upldDOC").files[0];
        if (docFile) formData.append("DOC", docFile);

        console.log("Saving draft with data:", formData);

        callApiWithFiles("RDSOnboarding/SaveRDSSuperProfileFormData", "POST", formData)
            .then((response) => {
                if (response.isValid) {
                    $("#rdsSuperProfileId").val(response.lastCallData);
                    Swal.fire({
                        icon: 'success',
                        title: 'Draft Saved!',
                        text: `Step ${currentStep} saved successfully. Click OK to view your drafts.`,
                        confirmButtonText: 'OK',
                        allowOutsideClick: false
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.location.href = "/Onboarding/Draft";
                        }
                    });
                } else {
                    alert(response.errorMsg || "Draft save failed");
                }
            })
            .catch((error) => { console.error("API Error:", error); alert("Error saving draft."); });
    });

    showStep(1);
});

function getDistributorCompanies() {
    var companies = [];
    var profileId = parseInt($("#rdsSuperProfileId").val()) || 0;

    $(".comapny_lists .company_each").each(function () {
        var company = {
            rdsSuperProfileId: profileId,
            distributorForCompany: $(this).find('input[name="distributorForCompany"]').val() || "",
            dateOfAppointment: $(this).find('input[name="dateOfAppointment"]').val() || null,
            currentAvgMonthlyBusiness: parseFloat($(this).find('input[name="currentAvgMonthlyBusiness"]').val()) || 0,
            paymentTerm: $(this).find('input[name="paymentTerm"]').val() || "",
            nofRoutes: $(this).find('input[name="nofRoutes"]').val() || "",
            nofOutlets: $(this).find('input[name="nofOutlets"]').val() || "",
        };
        companies.push(company);
    });

    if (companies.length === 0) {
        return [];
    }

    return companies;
}

$(document).on("click", ".btn-add-distributor", function () {
    var i = $(".comapny_lists").find(".company_each").length + 1;
    var companyForm = `<div class="company_each"> 
    <div class="row g-3">
        <div class="col-auto me-auto"><h5>Company ${i}</h5></div>
        <div class="col-auto"><button type="button" class="btn btn-close btn-remove-distributor"><i class="fa fa-close"></i></button></div>
    </div>
    <div class="row g-3">
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="distributorForCompany" class="form-label">Company Name</label><input type="text" class="form-control" name="distributorForCompany" id="distributorForCompany" placeholder="Company Name"></div></div>
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="dateOfAppointment" class="form-label">Date of Appointment</label><input type="date" class="form-control" name="dateOfAppointment" id="dateOfAppointment" placeholder="Date of Appointment"></div></div>
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="currentAvgMonthlyBusiness" class="form-label">Current Avg Business (₹)</label><input type="number" class="form-control" name="currentAvgMonthlyBusiness" id="currentAvgMonthlyBusiness" placeholder="Current Avg Business"></div></div>
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="paymentTerm" class="form-label">Payment Term</label><input type="text" class="form-control" name="paymentTerm" id="paymentTerm" placeholder="Payment Term"></div></div>
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="nofRoutes" class="form-label">Routes/Subs</label><input type="number" class="form-control" name="nofRoutes" id="nofRoutes" placeholder="Routes/Subs"></div></div>
        <div class="col-lg-4 col-md-6"><div class="form-group"><label for="nofOutlets" class="form-label">Outlets</label><input type="number" class="form-control" name="nofOutlets" id="nofOutlets" placeholder="Number of Outlets"></div></div>
    </div>
</div>`;
    $(".comapny_lists").append(companyForm);
    $(".no-distributor-text").hide();
    i++;
});

$(document).on("click", ".btn-remove-distributor", function () {
    $(this).closest(".company_each").remove();
    if ($(".comapny_lists").find(".company_each").length === 0) $(".no-distributor-text").show();
});

//#region getRDSRouteFormData
function getRDSRouteFormData() {
    var routes = [];
    $("#tbodyRDSRoutes tr").each(function () {
        var route = {
            rdsSuperProfileId: parseInt($("#rdsSuperProfileId").val()),
            RDS_ID: parseInt($(this).find('input[name="rds_id"]').val()),
            ROUTE_ID: parseInt($(this).find('input[name="ROUTE_ID"]').val()),
            nameOfRouteSubStockist: $(this).find('input[name="nameOfRouteSubStockist"]').val(),
            freqOfVisit: parseInt($(this).find('select[name="freqOfVisit"]').val()),
            distanceFromRDS: $(this).find('input[name="distanceFromRDS"]').val(),
            expectedBusiness: $(this).find('input[name="expectedBusiness"]').val(),
            outlets: $(this).find('input[name="outlets"]').val(),
            routeType: $(this).find('input[name="routeType"]').val(),
        };
        routes.push(route);
    });
    return routes;
}

$(document).on("click", ".btn-add-rdsRoute", function () {
    const totalRows = $("#tblRDSRoute tbody tr:not(.d-none)").length + 1;
    const newRow = `
    <tr class="clsDistributor">
        <td><input type="text" class="form-control" name="rds_id" placeholder="RDS ID" readonly></td>
        <td><input type="text" class="form-control" name="ROUTE_ID" placeholder="ROUTE ID" readonly></td>
        <td><input type="text" class="form-control" name="nameOfRouteSubStockist" placeholder="Name of Routes"></td>
        <td>
            <select name="freqOfVisit" class="form-control">
                <option value="0" selected>Select</option>
                <option value="1">Daily</option>
                <option value="2">Alternative Day</option>
                <option value="3">Weekly</option>
                <option value="4">Bi-Weekly</option>
                <option value="5">Fortnightly</option>
                <option value="6">Monthly</option>
                <option value="7">Bi-Monthly</option>
            </select>
        </td>
        <td><input type="text" class="form-control" name="distanceFromRDS" placeholder="Distance from RDS"></td>
        <td><input type="number" class="form-control expectedBusiness" name="expectedBusiness" placeholder="Expected Business"></td>
        <td><input type="number" class="form-control outlets" name="outlets" placeholder="# Outlets"></td>
        <td><input type="text" class="form-control" value="New" name="routeType" placeholder="Route Type" readonly></td>
        <td class="NoPrint"><button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)">X</button></td>
    </tr>`;
    $("#tbodyRDSRoutes").append(newRow);
    updateRouteCounts();
});

function updateRouteCounts() {
    let rowCount = $("#tblRDSRoute tbody tr:not(.d-none)").length;
    let totalBusiness = 0;
    let totalOutlets = 0;
    $("#tblRDSRoute tbody tr:not(.d-none)").each(function () {
        let eb = parseFloat($(this).find(".expectedBusiness").val()) || 0;
        let outlets = parseFloat($(this).find(".outlets").val()) || 0;
        totalBusiness += eb;
        totalOutlets += outlets;
    });
    $("#subStobtnSubmitFormckistCountLabel").text("Total Sub Stockist Rows: " + rowCount);
    $("#subStockistSums").html(`Expected Business Total: ${totalBusiness} &nbsp; | &nbsp; # Outlets Total: ${totalOutlets}`);
}

function BtnDel(btn) { $(btn).closest("tr").remove(); updateRouteCounts(); }
$(document).on("input", ".expectedBusiness, .outlets", function () { updateRouteCounts(); });


const API_SaveRDSSuperProfile_DATA_ENDPOINT = "RDSOnboarding/SaveRDSSuperProfileFormData";

function getDefaultRequestData(step) {
    return {
        formNo: step,
        rDSSuperProfileForm_1: { THRD_USER_REMARKS: "", THRD_USER_CODE: "", THRD_USER_GROUP_CODE: "", THRD_USER_ENTRY_STATUS: false, SEC_USER_ENTRY_STATUS: false, SEC_USER_REMARKS: "", SEC_USER_CODE: "", SEC_USER_GROUP_CODE: "", UserCode: "", soId: "", rdsSuperProfileId: 0, principalCo: "", rdsSuperName: "", dateOfEntry: "2025-07-17", nameOfProp1: "", nameOfProp2: "", residenceAddress1: "", residenceAddress2: "", contactNo1: "", contactNo2: "", emailAddress: "", closingDayId: 0, officeAddress: "", pinCode: "", town: "", townCode: "", district: "", state: "", region: "", soHeadQuarterId: 0, channel_Type: 0 },
        rDSSuperProfileForm_2: { rdsSuperProfileId: 0, reasonForAppointment: 0, replacementRDSId: "", populationOfTown: "", townClass: "", expectedMonthlyBusiness: 0.0, nofMarketsLocalTown: 0, nofExTown: 0, totNofRoutes: "", nofRoutesLocalTown: 0, nofRoutesExTown: 0, totNofMarkets: "", POP_GROUP: "", SALESMAN_SALARY: 0 },
        rDSSuperProfileForm_3: { rdsSuperProfileId: 0, godownAddress: "", areaOfGodown: "", nofDeliveryUnit: 0, unitDetails: 0, secondaryOrderBillingSytem: 0, dms: "" },
        rDS_SuperProfile_CurrentBusinessDetailsList: [{ rdsBusinessDetailsId: 0, rdsSuperProfileId: 0, dateOfAppointment: "2025-07-17", currentAvgMonthlyBusiness: 0, paymentTerm: "", nofRoutes: "", nofOutlets: "", distributorForCompany: "" }],
        rDSSuperProfileForm_5: { rdsSuperProfileId: 0, scheduleDayOfPrimaryInvoicing: "", expectedNofInvoices: 0, valuePerOrder: 0.0, cbbPerOrder: 0.0, inventoryNormPlan: 0, marketCreditPlan: 0, areaOfOp: "", rdIvst: false, rdsSubsidyReq: true, nofDSIRSPlanned: 0, nofMandays: 0, asmComment: "", bmFeedback: "" },
        rDSSuperProfileForm_6: { rdsSuperProfileId: 0, yearOfEstablishment: 0, typeOfOwnership: 0, gst: "", personIncharge: "", panCard: "", mobileNofPersonIncharge: "", fssai: "", sourceOfFund: "", bankName: "", accNo: "", branchName: "", ifsc: "", branchAddress: "", typeOfAC: 0, paymentMode: 0, transitDay: 0, ImagePath_PAN: "", ImagePath_FSSAI: "", ImagePath_GST: "", ImagePath_BANK: "", ImagePath_DOC: "" },
        rDS_SuperProfile_RouteSubStockistList: [{ rdsSuperProfileSubStockistId: 0, rdsSuperProfileId: 0, RDS_ID: 0, ROUTE_ID: 0, nameOfRouteSubStockist: "", freqOfVisit: 0, distanceFromRDS: "", expectedBusiness: "", outlets: "", routeType: "" }],
    };
}

function callSaveRDSSuperProfileAPI(finalRequest) {
    console.log(finalRequest);
    let formData = new FormData();
    formData.append("rDSSuperProfileFormRequest", JSON.stringify(finalRequest));

    const panFile = document.getElementById("upldPAN").files[0];
    if (panFile) formData.append("PAN", panFile); else formData.append("PAN", null);

    const upldfssaiRegNofile = document.getElementById("upldfssaiRegNo").files[0];
    if (upldfssaiRegNofile) formData.append("FSSAI", upldfssaiRegNofile); else formData.append("FSSAI", null);

    const gstFile = document.getElementById("upldGST").files[0];
    if (gstFile) formData.append("GST", gstFile); else formData.append("GST", null);

    const BankNoFile = document.getElementById("upldBankNo").files[0];
    if (BankNoFile) formData.append("BANK", BankNoFile); else formData.append("BANK", null);

    const DOCFile = document.getElementById("upldDOC").files[0];
    if (DOCFile) formData.append("DOC", DOCFile); else formData.append("DOC", null);



    callApiWithFiles(API_SaveRDSSuperProfile_DATA_ENDPOINT, "POST", formData)
        .then((response) => {
            console.log("API Success:", response);
            if (response.isValid) {
                $("#rdsSuperProfileId").val(response.lastCallData);
                iziToast.success({
                    title: "Success",
                    message: "Form submitted successfully.",
                    position: "bottomRight",
                    timeout: 4000,
                    onClosed: function () { window.location.href = "/Onboarding/Index"; },
                });
            } else alert(response.errorMsg || "Something went wrong");
        })
        .catch((error) => { console.error("API Error:", error); });
}

function getRDSSuperExitFormData() {
    return {
        rdsSuperProfileId: $("#rdsSuperProfileId").val() === "" ? 0 : parseInt($("#rdsSuperProfileId").val()),
        rds_ID: parseInt($("#txtRDSID").val()) || null,
        rdsname: $("#txtExistingRDSName").val() || null,
        contactPersonName: $("#txtContactPersonName").val() || null,
        contactNo: $("#txtContactNo").val() || null,
        town: $("#txtExistingRDSTown").val() || null,
        monthYearWithBiskfarm: $("#txtMonthYear").val() || null,
        rdsAppointmentDate: $("#txtRDSAppointmentDate").val() || null,
        rdsLastInvoiceDate: $("#txtRDSLlastInvoiceDate").val() || null,
        YTDBusinessLY: parseFloat($("#txtRDSBusinessLY").val()) || null,
        YTDBusniessCY: parseFloat($("#txtRDSBusniessCY").val()) || null,
        growthOverLY: parseFloat($("#txtRDSGrowthLYPerc").val()) || null,
        noOfRoutes: parseInt($("#txtNoRoute").val()) || null,
        noOfDS: parseInt($("#txtNoDS").val()) || null,
        totalOutletsCoverage: parseInt($("#txNoOutlet").val()) || null,
        totalAvgMonthlyBusinessYTD: parseFloat($("#txtAvgBusiness").val()) || null,
        totalAvgMonthlyBusinessYTD: parseFloat($("#txtAvgBusiness").val()) || null,
        rdsInventoryAsOnDate: parseFloat($("#txtRDSInventory").val()) || null,
        rdsDamageValue: parseFloat($("#txtRDSDamageValue").val()) || null,
        avgBusinessOfTown: parseFloat($("#txtAvgBusinessTown").val()) || null,
        natureOfReplacement: parseInt($("#txtnatureOfReplacement").val()) || null,
        reasonOfReplacement: $("#txtReasonOfReplacement").val() || null,
        NOCReceived: parseInt($("input[name='rdsNOC']:checked").val()) || null,
        currentSubsidy: parseFloat($("#txtCurrentSubsidy").val()) || null,
    };
}
//#endregion