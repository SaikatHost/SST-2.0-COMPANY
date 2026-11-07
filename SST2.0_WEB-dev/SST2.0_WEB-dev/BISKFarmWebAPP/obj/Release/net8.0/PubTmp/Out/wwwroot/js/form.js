// Onboarding Create Form Validation


function UpdateApproveRejectRdsSuperProfile(btntype) {
    var url = "RDSOnboarding/UpdateApproveRejectRdsSuperProfile"
    let Approved = false;
    let msgalert = "";
    let ApproverLevel = 2;
    if (btntype == "reject") {
         msgalert = "Rejected successfully";
    } else if (btntype == "approve") {
        msgalert = "Approved successfully";
        Approved = true;
    }
    if (localStorage.getItem('UspUseridUserCode') == "VP") {
        ApproverLevel = 1;
    }
    var ApproveRejectdata = {
        "USP_USER_ID": localStorage.getItem('UspUseridUserCode'),
        "USP_USER_IDN": localStorage.getItem('UspUserid'),
        "APPROVED": Approved,
        "REMARKS": $("#remarks").val(),
        "ID": $("#rdsSuperProfileId").val() === "" ? 0 : parseInt($("#rdsSuperProfileId").val()),
        "APPROVER_LEVEL": ApproverLevel
    }
    secureApiCall(url, "POST", JSON.stringify(ApproveRejectdata))
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {

                Swal.fire({
                    title: msgalert,
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        window.location.href = '/Onboarding/Index';

                    }
                })
                
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}
//#region Edit Form 

function populateBusinessDetails(detailsList, disabled = '') {
    // Clear existing entries
    $('.comapny_lists').empty();

    // Show "no distributor" text if empty
    if (!detailsList || detailsList.length === 0) {
        $('.no-distributor-text').show();
        return;
    }

    // Loop through each company detail and create form elements
    detailsList.forEach(function (detail, index) {
        var i = index + 1;
        var companyForm = `
        <div class="company_each">
            <div class="row g-3">
                <div class="col-auto me-auto">
                    <h5>Company ${i}</h5>
                </div>
                <div class="col-auto">
                    <button type="button" class="btn btn-close btn-remove-distributor" ${disabled}>
                        <i class="fa fa-close"></i>
                    </button>
                </div>
            </div>
            <div class="row g-3">
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Company Name</label>
                         <input type="hidden" class="form-control" id="rdsBusinessDetailsId" name="rdsBusinessDetailsId"
                               value="${detail.rdsBusinessDetailsId || 0}"  >
                        <input type="text" class="form-control" name="distributorForCompany" 
                               value="${detail.distributorForCompany || ''}" placeholder="Company Name" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Date of Appointment</label>
                        <input type="date" class="form-control" name="dateOfAppointment" 
                               value="${formatDateForInput(detail.dateOfAppointment) || ''}" placeholder="Date of Appointment" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Current Avg Business (₹)</label>
                        <input type="number" class="form-control" name="currentAvgMonthlyBusiness" 
                               value="${detail.currentAvgMonthlyBusiness || ''}" placeholder="Current Avg Business" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Payment Term</label>
                        <input type="number" class="form-control" name="paymentTerm" 
                               value="${detail.paymentTerm || ''}" placeholder="Payment Term" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Routes/Subs</label>
                        <input type="number" class="form-control" name="nofRoutes" 
                               value="${detail.nofRoutes || ''}" placeholder="Routes/Subs" ${disabled}>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6">
                    <div class="form-group">
                        <label class="form-label">Outlets</label>
                        <input type="number" class="form-control" name="nofOutlets" 
                               value="${detail.nofOutlets || ''}" placeholder="Number of Outlets" ${disabled}>
                    </div>
                </div>
            </div>
        </div>`;

        $('.comapny_lists').append(companyForm);
    });

    $('.no-distributor-text').hide();
}
function bindrouteSubStockistList(routeSubStockistList, disabled='') {
    // Get the route sub-stockist list from your data object
    //var routeSubStockistList = formData.rDS_SuperProfile_RouteSubStockistList;

    // Clear existing rows (optional)
    $('#tbodyRDSRoutes').empty();

    // Loop through each item in the list and create rows
    routeSubStockistList.forEach(function (item, index) {
        const expectedBusinessValue = item.expectedBusiness || '';
        const isReadOnly = parseFloat(expectedBusinessValue) !== 0 ? 'readonly' : '';
        var newRow = `
        <tr class="clsDistributor">
            <td><input type="text" class="form-control" name="rds_id" placeholder="RDS ID" value="${item.RDS_ID || ''}" readonly></td>
            <td><input type="text" class="form-control" name="ROUTE_ID" placeholder="ROUTE ID" value="${item.ROUTE_ID || ''}" readonly></td>
            <td><input type="text" class="form-control" name="nameOfRouteSubStockist" placeholder="Name of Routes" value="${item.nameOfRouteSubStockist || ''}" ${disabled}></td>
            <td>
                <select name="freqOfVisit" class="form-control" ${disabled}>
                    <option value="0" ${item.freqOfVisit == 0 ? 'selected' : ''}>Select</option>
                    <option value="1" ${item.freqOfVisit == 1 ? 'selected' : ''}>Daily</option>
                    <option value="2" ${item.freqOfVisit == 2 ? 'selected' : ''}>Alternative Day</option>
                    <option value="3" ${item.freqOfVisit == 3 ? 'selected' : ''}>Weekly</option>
                    <option value="4" ${item.freqOfVisit == 4 ? 'selected' : ''}>Bi-Weekly</option>
                    <option value="5" ${item.freqOfVisit == 5 ? 'selected' : ''}>Fortnightly</option>
                    <option value="6" ${item.freqOfVisit == 6 ? 'selected' : ''}>Monthly</option>
                    <option value="7" ${item.freqOfVisit == 7 ? 'selected' : ''}>Bi-Monthly</option>
                </select>
            </td>
            <td><input type="text" class="form-control" name="distanceFromRDS" placeholder="Distance from RDS" value="${item.distanceFromRDS || ''}" ${disabled}></td>
            <td><input type="number" class="form-control expectedBusiness" name="expectedBusiness" placeholder="Expected Business" value="${item.expectedBusiness || ''}" ${isReadOnly} ${disabled}></td>
            <td><input type="number" class="form-control outlets" name="outlets" placeholder="# Outlets" value="${item.outlets || ''}" ${disabled}></td>
            <td><input type="text" class="form-control" name="routeType" placeholder="Route Type" value="${item.routeType || 'New'}" readonly></td>
            <td class="NoPrint">
                <button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)" ${disabled}>X</button>
            </td>
        </tr>`;

        $('#tbodyRDSRoutes').append(newRow);
    });

    // If you want to add an empty row at the end for new entries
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

        $('#tbodyRDSRoutes').append(emptyRow);
    }

    updateRouteCounts();
}
let ApprovalStatusBM = '';
let ApprovalStatusHOS = '';
function editFormRDSSuperProfileData() {
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    if (rdsSuperProfileId > 0) {
        let data = { rdsSuperProfileId: rdsSuperProfileId };
        secureApiCall("RDSOnboarding/getRDSSuperProfileByrdsSuperProfileId", "GET", data)
            .then(response => {
                console.log("API Success:", response);
                if (response.isValid) {

                    const dataForm_1 = response.lastCallData.rDSSuperProfileForm_1;
                    for (let key in dataForm_1) {
                        const $el = $('#' + key);
                        if (key == "dateOfEntry") {
                            const dateOfEntry = formatDateForInput(dataForm_1[key]);
                            if ($el.length) {
                                $el.val(dateOfEntry);
                            }
                        }
                        //else if (key == "soHeadQuarterId")
                        //{
                        //    populateDropdownForRDSSuperProfile()
                        //}
                        else {
                            if ($el.length) {
                                $el.val(dataForm_1[key]);
                            }
                        }
                    }
                    //location and pincode
                    if (dataForm_1.pinCode) {
                        bindDependentInputByPincode(dataForm_1.pinCode, dataForm_1.townCode);
                    }
                    getAllCensusTown(dataForm_1.town);
                    loginSoid = dataForm_1.soId;
                    loginUserCode = dataForm_1.userCode
                    getSOHeadQuarterListBySO_ID(loginSoid, dataForm_1.soHeadQuarterId);
                    
                    const dataForm_2 = response.lastCallData.rDSSuperProfileForm_2;
                    for (let key in dataForm_2) {
                        const $el = $('#' + key);
                        if ($el.length) {
                            $el.val(dataForm_2[key]);
                        }
                    }
                    getReplacementRDSListBySO_ID(loginSoid, dataForm_2.replacementRDSId);
                    const dataForm_3 = response.lastCallData.rDSSuperProfileForm_3;
                    for (let key in dataForm_3) {
                        const $el = $('#' + key);
                        if ($el.length) {
                            $el.val(dataForm_3[key]);
                        }
                    }
                    const dataForm_5 = response.lastCallData.rDSSuperProfileForm_5;
                    for (let key in dataForm_5) {
                        const $el = $('#' + key);
                        if ($el.length) {
                            $el.val(dataForm_5[key]);
                        }
                    }
                    const dataForm_6 = response.lastCallData.rDSSuperProfileForm_6;
                    for (let key in dataForm_6) {
                        const $el = $('#' + key);
                        if ($el.length) {
                            $el.val(dataForm_6[key]);
                        }
                    }
                
                    const filesMap = {
                        GST: dataForm_6.imagePath_GST,
                        PAN: dataForm_6.imagePath_PAN,
                        FSSAI: dataForm_6.imagePath_FSSAI,
                        BANK: dataForm_6.imagePath_BANK,
                        DOC: dataForm_6.imagePath_DOC
                    };

                    $.each(filesMap, function (key, value) {
                        if (value && value.trim() !== "") {
                            let url = API_BASE_URLUploadedFiles + value;
                            $("#v_" + key).attr("data-file", url);
                        } else {
                            $("#v_" + key).hide();
                        }
                    });
                    const dataForm_7 = response.lastCallData.rDSSuperProfileForm_7;
                    for (let key in dataForm_7) {
                        const $el = $('#' + key);
                        if ($el.length) {
                            $el.val(dataForm_7[key]);
                        }
                    }
                    ///
                    if (dataForm_1.seC_USER_ENTRY_STATUS == 1 && dataForm_1.seC_USER_GROUP_CODE == "BM") {
                        $("#bmApprovalStatus").val("approved");
                        ApprovalStatusBM = "approved";
                    } else if (dataForm_1.seC_USER_ENTRY_STATUS == 0 && dataForm_1.seC_USER_GROUP_CODE == "BM") {
                        $("#bmApprovalStatus").val("Rejected");
                    } else {
                        $("#bmApprovalStatus").val("waiting for approval or rejection");
                    }
                    $("#bmRemarks").val(dataForm_1.seC_USER_REMARKS);


                    if (dataForm_1.thrD_USER_ENTRY_STATUS == 1 && dataForm_1.thrD_USER_GROUP_CODE == "VP") {
                        $("#hosApprovalStatus").val("approved");
                        ApprovalStatusHOS = "approved";
                    } else if (dataForm_1.thrD_USER_ENTRY_STATUS == 0 && dataForm_1.thrD_USER_GROUP_CODE == "VP") {
                        $("#hosApprovalStatus").val("Rejected");
                    } else {
                        $("#hosApprovalStatus").val("waiting for approval or rejection");
                    }
                    $("#hosRemarks").val(dataForm_1.thrD_USER_REMARKS);

                    ////
                    if (localStorage.getItem('UspUseridUserCode') == "BM" || localStorage.getItem('UspUseridUserCode') == "VP") {
                        populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, 'disabled');
                        bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList, 'disabled');
                        ////remarks for BM
                        //if (localStorage.getItem('UspUseridUserCode') == "BM") {
                        //    $("#remarks").val(dataForm_1.seC_USER_REMARKS);
                        //} else {
                        //    $("#remarks").val(dataForm_1.thrD_USER_REMARKS);
                        //}
                        if (localStorage.getItem('UspUseridUserCode') == "VP") {
                            makeFormsReadOnly();

                            if (ApprovalStatusHOS == "approved" || (dataForm_1.seC_USER_GROUP_CODE == "BM" && dataForm_1.seC_USER_ENTRY_STATUS == 0)) {
                                $("#approveRejectSection").hide();

                            } 
                            else {
                                $(".rdsBussinessProposalHOSApprovalHistory").hide();
                            }

                        }
                        if (localStorage.getItem('UspUseridUserCode') == "BM") {
                            makeFormsReadOnly();
                            
                            //$(".rdsBussinessProposalBMApprovalHistory").hide();
                            //$(".approveRejectSectionRdsSubsidyApproved").hide();
                            if (ApprovalStatusHOS == "approved" || ApprovalStatusBM == "approved") {
                                $("#approveRejectSection").hide();
                            }
                            if (dataForm_1.seC_USER_ENTRY_STATUS == 0 || dataForm_1.seC_USER_ENTRY_STATUS == null) {
                                $(".rdsBussinessProposalApprovalHistory").hide();
                                $("#bmFeedback").prop("disabled", false);
                            } else {
                                $("#bmFeedback").prop("disabled", true);
                            }

                        }
                        
                    } else {
                        if ((dataForm_1.seC_USER_GROUP_CODE == "BM" && dataForm_1.seC_USER_ENTRY_STATUS == 1)
                            || (dataForm_1.seC_USER_GROUP_CODE == "VP" && dataForm_1.thrD_USER_ENTRY_STATUS == 1))
                        {
                            makeFormsReadOnly();
                            $("#approveRejectSection").hide();
                            populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, 'disabled');
                            bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList, 'disabled');
                        } else {
                            if (dataForm_1.seC_USER_ENTRY_STATUS == 0 || dataForm_1.seC_USER_ENTRY_STATUS == null) {
                                $(".rdsBussinessProposalApprovalHistory").hide();
                              
                            }
                            populateBusinessDetails(response.lastCallData.rDS_SuperProfile_CurrentBusinessDetailsList, '');
                            bindrouteSubStockistList(response.lastCallData.rDS_SuperProfile_RouteSubStockistList);
                            getCurrentStep();
                        }
                      
                     
                      
                    }

                  



                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                // You already alerted inside the function
            });
    }

};
//#endregion

//#region RDS exist Form POP UP 
let hasUserChangedReplacementRDS = false;
function getRDSSuperExitFormByRdsIdPopUP() {
    $('#replacementRDSId').on('change', function () {
        let RDSId = parseInt($(this).val());
        const selectedReason =parseInt($('#reasonForAppointment').val());

        if (!hasUserChangedReplacementRDS) {
            // Skip the first automatic trigger
            hasUserChangedReplacementRDS = true;
            return;
        }

        if (RDSId > 0 && selectedReason == 1) {
            getRDSSuperExitFormByRdsId(RDSId);
        }
    });
}
function getRDSSuperExitFormByRdsId( rdsID) {
    let data = {rdsID: rdsID };
    secureApiCall("RDSOnboarding/getRDSSuperExitFormByRdsId", "GET", data)
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                const d = response.lastCallData;
                $("#txtRDSID").val(d.rdS_ID ?? '');
                $("#txtExistingRDSName").val(d.rdS_NAME ?? '');
                $("#txtContactPersonName").val(d.rdS_CONT_PERSON ?? '');
                $("#txtContactNo").val(d.rdS_CONT_NO ?? '');
                $("#txtExistingRDSTown").val(d.citY_NAME ?? '');
                $("#txtMonthYear").val(d.montH_YEAR ?? '');

                if (d.appointmenT_DATE) {
                    $("#txtRDSAppointmentDate").val(d.appointmenT_DATE.split('T')[0]);
                } else {
                    $("#txtRDSAppointmentDate").val('');
                }

                if (d.lasT_INV_DATE) {
                    $("#txtRDSLlastInvoiceDate").val(d.lasT_INV_DATE.split('T')[0]);
                } else {
                    $("#txtRDSLlastInvoiceDate").val('');
                }

                $("#txtRDSBusinessLY").val(d.ytdbusinessly ?? 0);
                $("#txtRDSBusniessCY").val(d.ytdbusniesscy ?? 0);

                $("#txtNoRoute").val(d.nO_OF_ROUTE ?? 0);
                $("#txtNoDS").val(d.nO_OF_DS ?? 0);
                $("#txNoOutlet").val(d.nO_OF_OUTLET ?? 0);

                $("#txtAvgBusiness").val(d.totalAvgMonthlyBusinessYTD ?? 0);
                $("#txtRDSInventory").val(d.rdsInventoryAsOnDate ?? 0);
                $("#txtRDSDamageValue").val(d.rdsDamageValue ?? 0);
                $("#txtAvgBusinessTown").val(d.avgBusinessOfTown ?? 0);

                $("#txtnatureOfReplacement").val(d.natureOfReplacement ?? '');
                $("#txtReasonOfReplacement").val(d.reasonOfReplacement ?? '');

                if (d.nocReceived == "1" || d.nocReceived === 1) {
                    $("#rdRdsNOCYes").prop("checked", true);
                } else {
                    $("#rdRdsNOCNo").prop("checked", true);
                }

                $("#txtCurrentSubsidy").val(d.currentSubsidy ?? 0);
                // Show the modal
                $('#modalRDSExitForm').addClass('active');

            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
//#endregion
//#region Dropdown populate
function populateDropdownForRDSSuperProfile(data, id, firstoption, selectedValue = '') {
    const $dropdown = $('#' + id);
    $dropdown.empty();

    if (id !== "replacementRDSId") {
        $dropdown.append('<option value="">' + firstoption + '</option>');
    }

    if (id === "replacementRDSId") {
        // Check selected mode from the dropdown
        const selectedReason = $('#reasonForAppointment').val();

        // Show or hide the replacementRDSId wrapper
        if (selectedReason === "1" || selectedReason === "5") {
            $('#replacementRDSWrapper').show();
        } else {
            $('#replacementRDSWrapper').hide();
            return; // Exit if not needed
        }

        // Populate dropdown options
        data.forEach(item => {
            const value = item.rdS_ID.toString();
            const text = item.rdS_NAME + " (" + item.rdS_ID +")";
            $dropdown.append(`<option value="${value}">${text}</option>`);
        });

        // Destroy previous instance
        $dropdown.multipleSelect('destroy');

        // Initialize select based on reason
        if (selectedReason === "1") {
            $dropdown.multipleSelect({
                single: true,
                filter: true,
                placeholder: firstoption,
                width: '100%'
            });

            if (selectedValue) {
                $dropdown.multipleSelect('setSelects', [selectedValue.toString()]);
            }

        } else if (selectedReason === "5") {
            $dropdown.multipleSelect({
                filter: true,
                selectAll: true,
                placeholder: firstoption,
                width: '100%'
            });

            if (selectedValue) {
                const selectedArray = selectedValue.split(',').map(v => v.trim());
                $dropdown.multipleSelect('setSelects', selectedArray);
            }
        }

    } else {
        // Normal dropdowns
        data.forEach(item => {
            const value = item.ddReturnValue || item.ddReturnText;
            const text = item.ddReturnText;
            const selected = (selectedValue && selectedValue.toString() === value.toString()) ? 'selected' : '';
            $dropdown.append(`<option value="${value}" ${selected}>${text}</option>`);
        });

        if (id === "town") {
            $dropdown.multipleSelect('destroy');
            $dropdown.multipleSelect({
                single: true,
                filter: true,
                width: '100%'
            });

            if (selectedValue) {
                $dropdown.multipleSelect('setSelects', [selectedValue.toString()]);
            }
        } else {
            if (selectedValue) {
                $dropdown.val(selectedValue.toString());
            }
        }
    }
}

function getAllCensusTown(town) {
    // ✅ Later: Swap this with real AJAX source
    secureApiCall("RDSOnboarding/getAllCensusTown", "GET")
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                populateDropdownForRDSSuperProfile(response.lastCallData, "town", "Select Census Town", town);
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}
function getSOHeadQuarterListBySO_ID(SO_ID, soHeadQuarterId) {
    var url = "RDSOnboarding/getSOHeadQuarterListBySO_ID?SO_ID="+SO_ID
    // ✅ Later: Swap this with real AJAX source
    secureApiCall(url, "POST")
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                populateDropdownForRDSSuperProfile(response.lastCallData, "soHeadQuarterId", "Select SO Head Quarter", soHeadQuarterId);
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}
function getReplacementRDSListBySO_ID(SO_ID, replacementRDSId) {
    let data = { SO_ID: SO_ID };
    // ✅ Later: Swap this with real AJAX source
    secureApiCall("RDSOnboarding/getRDSListBySO_ID", "POST", JSON.stringify(data))
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                populateDropdownForRDSSuperProfile(response.lastCallData, "replacementRDSId", "Select RDS", replacementRDSId);
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}

function getRDSRouteSubStockistListBySO_IDAndRDS_ID(SOID, RDSID) {
    let data = { SO_ID: SOID, RDS_ID: RDSID };
    // ✅ Later: Swap this with real AJAX source
    secureApiCall("RDSOnboarding/getRDSRouteSubStockistListBySO_IDAndRDS_ID", "POST", JSON.stringify(data))
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                if (localStorage.getItem('UspUseridUserCode') == "BM" || localStorage.getItem('UspUseridUserCode') == "VP") {
                    bindrouteSubStockistList(response.lastCallData,'disabled');
                } else {
                    bindrouteSubStockistList(response.lastCallData,'');
                }
               // populateDropdownForRDSSuperProfile(response.lastCallData, "replacementRDSId", "Select RDS", replacementRDSId);
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}

$('#populationOfTown').on('focusout', function () {
    getTownClassificationBySO_IDAndSalesmanType();
});

function getTownClassificationBySO_IDAndSalesmanType() {
    const population = parseInt($('#populationOfTown').val());
    const channelType = $('#channel_Type').val();
    const soId = loginSoid;

    const errorSpan = $('#channel_Type').siblings('.error-message');

    if (channelType === "0") {
        errorSpan.text("Please select RDS/Super Channel Type.").show();
        $('#channel_Type').addClass("is-invalid");
        return;
    } else {
        errorSpan.text("").hide();
        $('#channel_Type').removeClass("is-invalid");
    }

    // Determine salesman type
    let salesmanType = "DS";
    if (channelType === "3") {
        salesmanType = "ISR";
    }

    // Prepare data object for API
    const data = {
        population: population,
        salesmaN_TYPE: salesmanType,
        sO_ID: parseInt(soId)
    };

    // Call the API
    secureApiCall("RDSOnboarding/getTownClassificationBySO_IDAndSalesmanType", "POST", JSON.stringify(data))
        .then(response => {
            if (response.isValid && response.lastCallData && response.lastCallData.towN_CLASSIFICATION) {
                const classification = response.lastCallData.towN_CLASSIFICATION;
                const salesmaN_SALARY = response.lastCallData.salesmaN_SALARY;
                const poP_GROUP = response.lastCallData.poP_GROUP;
                console.log("Town Classification:", classification);
                $('#townClass').val(classification); 
                $('#POP_GROUP').val(poP_GROUP); 
                $('#SALESMAN_SALARY').val(salesmaN_SALARY); 
            } else {
                alert(response.errorMsg || "Could not get town classification.");
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}

//#endregion
//#region  Pincode Changes
function bindDependentInputByPincode(pincode, location) {
    const url = `https://api.postalpincode.in/pincode/${pincode}?format=json`;

    $.get(url, function (response) {
        if (response && response.length > 0 && response[0].Status === "Success") {
            const postOffices = response[0].PostOffice;

            // Populate location (townCode dropdown)
            let townOptions = '<option value="">Select Location</option>';
            postOffices.forEach(function (office) {
                const isSelected = office.Name === location ? 'selected' : '';
                townOptions += `<option value="${office.Name}" ${isSelected}>${office.Name}</option>`;
            });
            $('#townCode').html(townOptions);

            // Use the first PostOffice entry to set state/district/region
            if (postOffices.length > 0) {
                $('#district').val(postOffices[0].District);
                $('#state').val(postOffices[0].State);
                $('#region').val(postOffices[0].Region);
            }
        } else {
            alert('Invalid Pincode or no data found.');
        }
    });
}


function pincodeDataFetchAndBind() {
    $('#pinCode').on('focusout', function () {
        const pincode = $(this).val().trim();

        if (pincode === '') return;
        bindDependentInputByPincode(pincode,'');
       
    });

    // Optional: Change district/state/region based on selected Location
    $('#townCode').on('change', function () {
        const selectedTown = $(this).val();
        const pincode = $('#pinCode').val();

        if (pincode && selectedTown) {
            const url = `https://api.postalpincode.in/pincode/${pincode}?format=json`;

            $.get(url, function (response) {
                if (response && response.length > 0 && response[0].Status === "Success") {
                    const office = response[0].PostOffice.find(po => po.Name === selectedTown);
                    if (office) {
                        $('#district').val(office.District);
                        $('#state').val(office.State);
                        $('#region').val(office.Region);
                    }
                }
            });
        }
    });
}
//#endregion 

function dateSetup() {
    const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    $('#dateOfEntry')
        .val(today)        // Set current date
        .attr('readonly', true); // Make input read-only
}

function channelTypeBasedDetails() {
    $('#channel_Type').on('change', function () {
        const selectedValue = $(this).val();
        if (selectedValue === '1') {
            $('#routeHeader').text('SUPER STOCKIST ROUTE DETAILS');
            $('#thRdsId').text('Super ID');
            $('#thRouteId').text('ROUTE ID');
            $('#thRouteName').text('Name of Sub Stockist town');
        } else {
            $('#routeHeader').text('RDS Route Details ');
            $('#thRdsId').text('RDS ID');
            $('#thRouteId').text('ROUTE ID');
            $('#thRouteName').text('Name of RDS Route');
        }
    });
}
function reasonForAppointmentBasedRDSDropdowns() {
    $('#reasonForAppointment').on('change', function () {
        getReplacementRDSListBySO_ID(loginSoid);
       
    });
}
function makeFormsReadOnly() {
    const forms = [
        ".form-custom",
        ".form-custom-2",
        ".form-custom-3",
        ".form-custom-4",
        ".form-custom-5",
        ".form-custom-6",
        ".form-custom-7"
    ];

    const uiSetupFunctions = [
        UISetupStep1,
        UISetupStep2,
        UISetupStep3,
        UISetupStep4,
        UISetupStep5,
        UISetupStep6
    ];

    let currentIndex = 0;

    // Append Approval Navigation Buttons and hide old ones
    forms.forEach((f, idx) => {
        const $form = $(f);

        if (idx === 4 && localStorage.getItem('UspUseridUserCode') == "BM" && ApprovalStatusBM != "approved") {
            // Form 5: keep old nav buttons, don't append new ones
            $form.find(".form-nav-buttons").show();
            $form.find(":input").not(':button').prop("disabled", true);
            $(".btn-add-rdsRoute").prop("disabled", true);

        } else {
            // Hide existing buttons
            $form.find(".form-nav-buttons").hide();

            // Clone custom nav buttons into form
            const $nav = $("#approvalDivButtons").clone(true).show();
            $form.append($nav);

            // Disable all inputs except nav
            $form.find(":input, table").not($nav.find(":input")).prop("disabled", true);

            // Disable multiselect dropdowns
            $form.find("select[multiple]").each(function () {
                $(this).multipleSelect();
                $(this).multipleSelect("disable");
            });

            // Disable contenteditable table cells
            $form.find("td[contenteditable]").attr("contenteditable", false);

            // Keep last form remarks and approve/reject enabled
            if (idx === forms.length - 1) {
                const $remarksSection = $("#approveRejectSection").clone(true).show();
                $nav.before($remarksSection);
                $remarksSection.find("#remarks, #approveBtn, #rejectBtn").prop("disabled", false);
            }
        }
    });

    function showForm(index) {
        $(forms.join(",")).hide();
        $(forms[index]).show();

        // Enable/disable nav buttons
        $(forms[index]).find("#prevBtn").prop("disabled", index === 0);
        $(forms[index]).find("#nextBtn").prop("disabled", index === forms.length - 1);

        // Call UISetupStep function for next forms
        if (index > 0 && uiSetupFunctions[index - 1]) {
            uiSetupFunctions[index - 1]();
        }
    }

    // Navigation events
    $(document).on("click", "#nextBtn", function () {

        if (currentIndex < forms.length - 1) {
            if (currentIndex == 3 && $(this).attr("type") === "submit") {
                showForm(4);
                currentIndex = 5;
            } else {
                currentIndex++;
                showForm(currentIndex);
            }

            
        }

    });

    $(document).on("click", "#prevBtn", function () {
        if (currentIndex > 0) {
            if (currentIndex == 4 && $(this).attr("id") != "prevBtn") {
                showForm(2);
                currentIndex = 2;
            }
            else {
               
                currentIndex--;
                if (currentIndex == 0) {
                    $(forms.join(",")).hide();
                    $(forms[0]).show();

                    // Enable/disable nav buttons
                    $(forms[0]).find("#prevBtn").prop("disabled",true);
                    $(forms[0]).find("#nextBtn").prop("disabled", false);

                    $('.progress').css('width', '14%');
                    $('.step-number').text('1');
                    $('.step-title-text').text('Company & Contact Information');
                    $('.form-section-title').text('Company & Contact Information');
                    $('.step-progress-text').text('14%');
                    $('.form-custom-2').hide();
                    $('.form-custom').show();
                } else {
                    showForm(currentIndex);
                }
                  
                
              
        
            }
           
        }
    });



    // Show first form initially
    showForm(currentIndex);



}
function getCurrentStep() {
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    let savedStep = parseInt(localStorage.getItem("step_" + rdsSuperProfileId)) || 0;
    $('.form-custom').hide();
    $('.form-custom-1').hide();
    $('.form-custom-2').hide();
    $('.form-custom-3').hide();
    $('.form-custom-4').hide();
    $('.form-custom-5').hide();
    $('.form-custom-6').hide();
    switch (savedStep) {
        case 0: UISetupStep0(); break;
        case 1: UISetupStep1(); break;
        case 2: UISetupStep2(); break;
        case 3: UISetupStep3(); break;
        case 4: UISetupStep4(); break;
        case 5: UISetupStep5(); break;
        case 6: UISetupStep6(); break;
        default: UISetupStep0(); break;
    }
}
//Data Loading /Page load
var loginSoid = 0;
var loginUserCode = "";
let IsEditForm = false;
$(document).ready(function () {
    dateSetup();
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    //$("#bmFeedback").prop("disabled", true);
    //$("#asmComment").prop("disabled", true);
    if (rdsSuperProfileId > 0) {
        IsEditForm = true;
        
        editFormRDSSuperProfileData();//Edit Form if Query string getting value of rdsSuperProfileId
        
        if (localStorage.getItem('UspUseridUserCode') == "BM" || localStorage.getItem('UspUseridUserCode') == "VP") {
           /* makeFormsReadOnly();*/
           
            // Approve/Reject actions
            $(document).on("click", "#approveBtn", function () {
                Swal.fire({
                    title: "You are going to approve this RDS Super profile  !",
                    showCancelButton: true,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        UpdateApproveRejectRdsSuperProfile('approve')

                    }
                })
            });
            $(document).on("click", "#rejectBtn", function () {
                Swal.fire({
                    title: "You are going to reject this RDS Super profile  !",
                    showCancelButton: true,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        UpdateApproveRejectRdsSuperProfile('reject')

                    }
                })
            });

            $(".terms-and-conditions input[type='checkbox']")
                .prop("checked", true)
                .prop("disabled", true);

        }

       
        // Open modal with file
        $(".viewDocument").on("click", function () {
            let filePath = $(this).data("file");
            if (filePath == undefined || filePath == '') {
                return true;
            }
            let ext = filePath.split('.').pop().toLowerCase();
            let $content = $("#fileViewerContent");
            $content.empty();

            if (["pdf"].includes(ext)) {
                $content.html(`<iframe src="${filePath}" style="width:100%;height:500px;border:none;"></iframe>`);
            } else if (["jpg", "jpeg", "png"].includes(ext)) {
                $content.html(`<img src="${filePath}" style="max-width:100%;max-height:500px;" />`);
            } else if (["xls", "xlsx"].includes(ext)) {
                fetch(filePath)
                    .then(res => res.arrayBuffer())
                    .then(data => {
                        let workbook = XLSX.read(data, { type: "array" });
                        let html = XLSX.utils.sheet_to_html(workbook.Sheets[workbook.SheetNames[0]]);
                        $content.html(html);
                    })
                    .catch(() => $content.html("<p>Unable to load Excel file.</p>"));
            } else {
                $content.html("<p>Unsupported file type.</p>");
            }
            $('#modalviewDocuments').addClass('active');
            $('#fileViewerModal').show();
         
        });

        // Close modal
        $("#closeModal, #fileViewerModal").on("click", function (e) {
           /* if (e.target.id === "closeModal" || e.target.id === "fileViewerModal") {*/
                $('#modalviewDocuments').removeClass('active');
                $('#fileViewerModal').hide();
                $("#fileViewerContent").empty();
           /* }*/
        });
       
    } else {
        $(".viewDocument").hide();
        if (localStorage.getItem('UspUseridUserCode') == "SO") {

            loginSoid = parseInt(localStorage.getItem('UspUserid'));
            loginUserCode = localStorage.getItem('UspUseridUserCode');
        }
       
        getAllCensusTown();
        getSOHeadQuarterListBySO_ID(loginSoid);
    }
    pincodeDataFetchAndBind(); //Pincode step 1 changes
    channelTypeBasedDetails();
    getRDSSuperExitFormByRdsIdPopUP();
    reasonForAppointmentBasedRDSDropdowns();

   
    $('#populationOfTown').on('focusout', function () {
        if ($("#populationOfTown").val() != "") {
            getTownClassificationBySO_IDAndSalesmanType();
        } else {
            $("#townClass").val('');
        }
        
    });

    //exist form rds ---modal RDS Exit Form
    // Close popup
    $('.RDSExitclose').on('click', function () {
        $('#modalRDSExitForm').removeClass('active');
    });

    // Print
    $('#btnExitFormPrint').on('click', function () {
        printDiv('modalRDSExitForm');
    });

    function printDiv(divId) {
        var printContents = document.getElementById(divId).innerHTML;
        var originalContents = document.body.innerHTML;
        document.body.innerHTML = printContents;
        window.print();
        document.body.innerHTML = originalContents;
        // location.reload();
    }
    //data save for RDS Exit Form
    $('#btnExitFormSave').on('click', function () {
        let requestData = getRDSSuperExitFormData();
        secureApiCall("RDSOnboarding/SaveExitFormData", "POST", JSON.stringify(requestData))
            .then(response => {
                console.log("API Success:", response);
                if (response.isValid) {
                    $('#modalRDSExitForm').removeClass('active');
                    Swal.fire({
                        title: "Existing RDS details saved successfully !",
                        showCancelButton: false,
                        confirmButtonText: `OK`

                    })
                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);

            });
    });

    //
    const form = $('.form-custom');
    if (form.length) {
        // Add error message spans if not present
        form.find('input, textarea, select').each(function () {
           
            if ($(this).is('select') && $(this).closest('.custom-multiple-select-container').length) {
                if (!$(this).closest('.custom-multiple-select-container').next('.error-message').length) {
                    $(this).closest('.custom-multiple-select-container')
                        .after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
                }
            } else {
                if (!$(this).next('.error-message').length) {
                    $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
                }
            }
        });

        // Helper: check if field is required by data-required attribute
        function isFieldRequired(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        // Validation rules
        function validateField(input) {
            var val = input.val();
            var id = input.attr('id');
            var type = input.attr('type');
            var name = input.attr('name');
            var required = isFieldRequired(input);
            var error = '';

            if (required && (!val || val === "0")) {
                error = 'This field is required.';
            } else if (type === 'email' || name === 'emailAddress') {
                if (val && !/^\S+@\S+\.\S+$/.test(val)) {
                    error = 'Please enter a valid email address.';
                }
            } else if (name && name.indexOf('contactNo1') !== -1) {
                if (val && !/^[0-9]{10}$/.test(val)) {
                    error = 'Please enter a valid 10-digit contact number.';
                }
            } else if (name === 'pinCode') {
                if (val && !/^[0-9]{6}$/.test(val)) {
                    error = 'Please enter a valid 6-digit pincode.';
                }
            }
            else if (name === 'principalCo') {
                if (val && val.length < 3) {
                    error = 'Please enter a valid company name.';
                }
            }
            else if (name === 'rdsSuperName') {
                if (val && val.length < 3) {
                    error = 'Please enter a valid company name.';
                }
            }
            //else if (name === 'town') {
            //    if (val=="") {
            //        error = 'Please Select Census Town';
            //    }
            //}
            // Add more custom rules as needed

            var errorSpan;
            if (input.is('select') && input.closest('.custom-multiple-select-container').length) {
                errorSpan = input.closest('.custom-multiple-select-container').next('.error-message');
            } else {
                errorSpan = input.next('.error-message');
            }
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        // Validate on blur
        form.find('input, textarea, select').on('blur change', function () {
            validateField($(this));
        });

        // Validate all on submit
        form.on('submit', function (e) {
            var isValid = true;
            form.find('input, textarea, select').each(function () {
                if (!validateField($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                // Scroll to first error
                var firstError = form.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                // Collect form data and log to console
                e.preventDefault();
                var formData = {};
                form.find('input, textarea, select').each(function () {
                    var el = $(this);
                    var name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });
               
             //step 1 form saving 
                const requestData = getDefaultRequestData(1);
                requestData.rDSSuperProfileForm_1 = formData;
                requestData.formNo = parseInt(requestData.formNo);
                requestData.rDSSuperProfileForm_1.closingDayId = $("#closingDayId").val() === "" ? 0 : parseInt($("#closingDayId").val())
                requestData.rDSSuperProfileForm_1.channel_Type = $("#channel_Type").val() === "" ? 0 : parseInt($("#channel_Type").val())
                requestData.rDSSuperProfileForm_1.soHeadQuarterId = $("#soHeadQuarterId").val() === "" ? 0 : parseInt($("#soHeadQuarterId").val())
                requestData.rDSSuperProfileForm_1.rdsSuperProfileId = $("#rdsSuperProfileId").val() === "" ? 0 : parseInt($("#rdsSuperProfileId").val());
                requestData.rDSSuperProfileForm_1.townCode = $("#townCode").val() === "" ? "" : $("#townCode").val();
                requestData.rDSSuperProfileForm_1.town = $("#town").val() === "" ? "" : $("#town").val();
                requestData.rDSSuperProfileForm_1.UserCode = loginUserCode;
                requestData.rDSSuperProfileForm_1.soId = loginSoid.toString();
                var replacementRDSVal = $("#replacementRDSId").val();
                if (Array.isArray(replacementRDSVal) && replacementRDSVal.length > 0 && replacementRDSVal[0] !== "") {
                    requestData.rDSSuperProfileForm_2.replacementRDSId = $("#replacementRDSId").multipleSelect('getSelects').join(',');;
                }
  
                callSaveRDSSuperProfileAPI(requestData);
               
            }
        });
    }
    // Onboarding Step 2 Form Validation
    var form2 = $('.form-custom-2');
    if (form2.length) {
        // Add error message spans if not present
        form2.find('input, textarea, select').each(function () {
            if (!$(this).next('.error-message').length) {
                $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });

        function isFieldRequired2(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        function validateField2(input) {
            const val = input.val();
            const id = input.attr('id');
            const type = input.attr('type');
            const name = input.attr('name');
            const required = isFieldRequired2(input);
            let error = '';

            if (required && !val) {
                error = 'This field is required.';
            } else if (type === 'email' || name === 'emailAddress') {
                if (val && !/^\S+@\S+\.\S+$/.test(val)) {
                    error = 'Please enter a valid email address.';
                }
            } else if (name && name.indexOf('contactNo1') !== -1) {
                if (val && !/^[0-9]{10}$/.test(val)) {
                    error = 'Please enter a valid 10-digit contact number.';
                }
            } else if (name === 'pinCode') {
                if (val && !/^[0-9]{6}$/.test(val)) {
                    error = 'Please enter a valid 6-digit pincode.';
                }
            }
            // Add more custom rules as needed

            const errorSpan = input.next('.error-message');
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        // Validate on blur
        form2.find('input, textarea, select').on('blur change', function () {
            validateField2($(this));
        });

        // Validate all on submit
        form2.on('submit', function (e) {
            let isValid = true;
            form2.find('input, textarea, select').each(function () {
                if (!validateField2($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                // Scroll to first error
                const firstError = form2.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                e.preventDefault();
                const formData = {};
                form2.find('input, textarea, select').each(function () {
                    const el = $(this);
                    const name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });
               

                // You can add code here to proceed to the next step
                //step 2 data saving -----
                const requestData = getDefaultRequestData(2);
                requestData.rDSSuperProfileForm_2 = formData;
                requestData.rDSSuperProfileForm_2.rdsSuperProfileId = $("#rdsSuperProfileId").val() === "" ? 0 : parseInt($("#rdsSuperProfileId").val()) 
                requestData.rDSSuperProfileForm_2.reasonForAppointment = $("#reasonForAppointment").val() === "" ? 0 : parseInt($("#reasonForAppointment").val())
                requestData.rDSSuperProfileForm_2.expectedMonthlyBusiness = $("#expectedMonthlyBusiness").val() === "" ? 0.00 : parseFloat($("#expectedMonthlyBusiness").val())
                requestData.rDSSuperProfileForm_2.nofMarketsLocalTown = $("#nofMarketsLocalTown").val() === "" ? 0 : parseInt($("#nofMarketsLocalTown").val())
                requestData.rDSSuperProfileForm_2.nofExTown = $("#nofExTown").val() === "" ? 0 : parseInt($("#nofExTown").val())
        /*        requestData.rDSSuperProfileForm_2.totNofRoutes = $("#totNofRoutes").val();*/
                requestData.rDSSuperProfileForm_2.nofRoutesLocalTown = $("#nofRoutesLocalTown").val() === "" ? 0 : parseInt($("#nofRoutesLocalTown").val())
                requestData.rDSSuperProfileForm_2.nofRoutesExTown = $("#nofRoutesExTown").val() === "" ? 0 : parseInt($("#nofRoutesExTown").val())
               
           /*     requestData.rDSSuperProfileForm_2.totNofMarkets = $("#totNofMarkets").val();*/
                requestData.rDSSuperProfileForm_2.replacementRDSId = $("#replacementRDSId").multipleSelect('getSelects').join(',');

                requestData.rDSSuperProfileForm_2.POP_GROUP = $("#POP_GROUP").val();

                requestData.rDSSuperProfileForm_2.SALESMAN_SALARY = $("#SALESMAN_SALARY").val() === "" ? 0 : parseInt($("#SALESMAN_SALARY").val())

                callSaveRDSSuperProfileAPI(requestData);
                if (IsEditForm) {
                    getRDSRouteSubStockistListBySO_IDAndRDS_ID(loginSoid, $("#replacementRDSId").multipleSelect('getSelects').join(','))
                }
            }
        });
    }

    //Onboarding Step 3 Form Validation
    var form3 = $('.form-custom-3');
    if (form3.length) {
        // Add error message spans if not present
        form3.find('input, textarea, select').each(function () {
            if (!$(this).next('.error-message').length) {
                $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });

        function isFieldRequired3(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        function validateField3(input) {
            const val = input.val().trim();
            const id = input.attr('id');
            const type = input.attr('type');
            const name = input.attr('name');
            const required = isFieldRequired3(input);
            let error = '';

            if (required && !val) {
                error = 'This field is required.';
            }
            else if (name === 'godownAddress') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid godown address.';
                }
            }
            else if (name === 'areaOfGodown') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid area of godown space.';
                }
            }
            else if (name === 'nofDeliveryUnit') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid number of delivery units.';
                }
            }
            else if (name === 'unitDetails') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid unit detail.';
                }
            }
            else if (name === 'dms') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid distributor management system.';
                }
            }
            else if (name === 'secondaryOrderBillingSytem') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid secondary order billing system.';
                }
            }
            var errorSpan = input.next('.error-message');
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        form3.find('input, textarea, select').on('blur change', function () {
            validateField3($(this));
        });

        form3.on('submit', function (e) {
            var isValid = true;
            form3.find('input, textarea, select').each(function () {
                if (!validateField3($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                var firstError = form3.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                e.preventDefault();
                var formData = {};
                form3.find('input, textarea, select').each(function () {
                    var el = $(this);
                    var name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });


                //step 3 data saving -----
                const requestData = getDefaultRequestData(3);
                requestData.rDSSuperProfileForm_3 = formData;
                requestData.rDSSuperProfileForm_3.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val());
                requestData.rDSSuperProfileForm_3.secondaryOrderBillingSytem = $("#secondaryOrderBillingSytem").val() === "" ? 0 : parseInt($("#secondaryOrderBillingSytem").val())
                requestData.rDSSuperProfileForm_3.nofDeliveryUnit = $("#nofDeliveryUnit").val() === "" ? 0 : parseInt($("#nofDeliveryUnit").val())
                requestData.rDSSuperProfileForm_3.nofRoutesExTown = $("#nofRoutesExTown").val() === "" ? 0 : parseInt($("#nofRoutesExTown").val())
                requestData.rDSSuperProfileForm_3.unitDetails = $("#unitDetails").val() === "" ? 0 : parseInt($("#unitDetails").val())
                callSaveRDSSuperProfileAPI(requestData);
                //ui SETTING

              
            }
        });

    }

    //Onboarding Step 4 Form Validation
    var form5 = $('.form-custom-5');
    if (form5.length) {
        // Add error message spans if not present
        form5.find('input, textarea, select').each(function () {
            if (!$(this).next('.error-message').length) {
                $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });

        function isFieldRequired5(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        function validateField5(input) {
            const val = input.val();
            const id = input.attr('id');
            const type = input.attr('type');
            const name = input.attr('name');
            const required = isFieldRequired5(input);
            let error = '';

            if (required && !val) {
                error = 'This field is required.';
            }
            else if (name === 'scheduleDayOfPrimaryInvoicing') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid primary invoicing day.';
                }
            }
            else if (name === 'expectedNofInvoices') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid expected primary invoices.';
                }
            }
            else if (name === 'valuePerOrder') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid value per order.';
                }
            }
            else if (name === 'cbbPerOrder') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid cbb per order.';
                }
            }
            else if (name === 'inventoryNormPlan') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid inventory norm plan.';
                }
            }
            else if (name === 'marketCreditPlan') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid market credit plan.';
                }
            }
            else if (name === 'areaOfOp') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid area of operation.';
                }
            }
            else if (name === 'rdIvst') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid investment proposed.';
                }
            }
            else if (name === 'rdsSubsidyReq') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid rds subsidy required.';
                }
            }
            else if (name === 'nofDSIRSPlanned') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid ds/isr planned.';
                }
            }
            else if (name === 'nofMandays') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid mandays per month.';
                }
            }
            else if (name === 'asmComment') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid asm comment.';
                }
            }
            else if (name === 'bmFeedback') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid bm feedback.';
                }
            }
            // Add error display logic (missing before)
            var errorSpan = input.next('.error-message');
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        form5.find('input, textarea, select').on('blur change', function () {
            validateField5($(this));
        });

        form5.on('submit', function (e) {
            let isValid = true;
            form5.find('input, textarea, select').each(function () {
                if (!validateField5($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                const firstError = form5.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                e.preventDefault();
                const formData = {};
                form5.find('input, textarea, select').each(function () {
                    const el = $(this);
                    const name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });
                
                //step 5 data saving -----
                const requestData = getDefaultRequestData(5);
                requestData.rDSSuperProfileForm_5 = formData;
                requestData.rDSSuperProfileForm_5.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val());
                requestData.rDS_SuperProfile_RouteSubStockistList = getRDSRouteFormData();
                requestData.rDSSuperProfileForm_5.expectedNofInvoices = $("#expectedNofInvoices").val() === "" ? 0 : parseInt($("#expectedNofInvoices").val())
                requestData.rDSSuperProfileForm_5.valuePerOrder = $("#valuePerOrder").val() === "" ? 0.00 : parseFloat($("#valuePerOrder").val())
                requestData.rDSSuperProfileForm_5.cbbPerOrder = $("#cbbPerOrder").val() === "" ? 0.00 : parseFloat($("#cbbPerOrder").val())
                requestData.rDSSuperProfileForm_5.inventoryNormPlan = $("#inventoryNormPlan").val() === "" ? 0 : parseInt($("#inventoryNormPlan").val())
                const selectedValuerdIvst = $('input[name="rdIvst"]:checked').val();
                const isrdIvst = selectedValuerdIvst === "yes"; // true/false
                requestData.rDSSuperProfileForm_5.rdIvst = isrdIvst;

                const selectedValuerdsSubsidyReq = $('input[name="rdsSubsidyReq"]:checked').val();
                const isrdsSubsidyReq = selectedValuerdsSubsidyReq === "yes"; // true/false
                requestData.rDSSuperProfileForm_5.rdsSubsidyReq = isrdsSubsidyReq;
                requestData.rDSSuperProfileForm_5.nofDSIRSPlanned = $("#nofDSIRSPlanned").val() === "" ? 0 : parseInt($("#nofDSIRSPlanned").val())
                requestData.rDSSuperProfileForm_5.nofMandays = $("#nofMandays").val() === "" ? 0 : parseInt($("#nofMandays").val())
                requestData.rDSSuperProfileForm_5.marketCreditPlan = $("#marketCreditPlan").val() === "" ? 0 : parseInt($("#marketCreditPlan").val())
                callSaveRDSSuperProfileAPI(requestData);
               
              
                //ui SET UP
                
            }
        });


    }
    //Form 4 Validation
    const form4 = $('.form-custom-4');
    form4.on('submit', function (e) {
        e.preventDefault();
        const distributorCompanies = getDistributorCompanies();
      
        //step 4  form data saving ---
        const requestData = getDefaultRequestData(4);
        requestData.rDS_SuperProfile_CurrentBusinessDetailsList = distributorCompanies;
        callSaveRDSSuperProfileAPI(requestData);
       
        // ...rest of your code
    });

    //Onboarding Step 6 Form Validation
    const form6 = $('.form-custom-6');
    if (form6.length) {
        // Add error message spans if not present
        form6.find('input, textarea, select').each(function () {
            if (!$(this).next('.error-message').length) {
                $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });

        function isFieldRequired6(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        function validateField6(input) {
            const val = input.val();
            const id = input.attr('id');
            const type = input.attr('type');
            const name = input.attr('name');
            const required = isFieldRequired6(input);
            let error = '';

            if (required && !val) {
                error = 'This field is required.';
            }
            else if (name === 'typeOfOwnership') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid company type.';
                }
            }
            else if (name === 'personIncharge') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid person in charge.';
                }
            }
            else if (name === 'gst') {
                const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
                if (!val || val.trim() === '') {
                    error = 'GST registration number is required.';
                } else if (!gstRegex.test(val.toUpperCase())) {
                    error = 'Please enter a valid GST registration number (e.g., 22ABCDE1234F1Z5).';
                }
            }
            else if (name === 'mobileNofPersonIncharge') {
                const mobileRegex = /^[0-9]{10}$/;
                if (!val || val.trim() === '') {
                    error = 'Mobile number is required.';
                } else if (!mobileRegex.test(val)) {
                    error = 'Please enter a valid 10-digit mobile number.';
                }
            }
            else if (name === 'fssai') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid fssai registration number.';
                }
            }
            else if (name === 'sourceOfFund') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid source of finance.';
                }
            }
            else if (name === 'bankName') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid bank name.';
                }
            }
            else if (name === 'accNo') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid account number.';
                }
            }
            else if (name === 'branchName') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid branch name.';
                }
            }
            else if (name === 'ifsc') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid ifsc code.';
                }
            }
            else if (name === 'branchAddress') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid branch address.';
                }
            }
            else if (name === 'typeOfAC') {
                if (val && val.length < 1) {
                    error = 'Please enter a valid account type.';
                }
            }
            else if (name === 'panCard') {
                const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
                if (!val || val.trim() === '') {
                    error = 'PAN card number is required.';
                } else if (!panRegex.test(val.toUpperCase())) {
                    error = 'Please enter a valid PAN card number (e.g., ABCDE1234F).';
                }
            }
            //else if (name === 'yearOfEstablishment') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid bank name.';
            //    }
            //}
            //else if (name === 'account-number') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid account number.';
            //    }
            //}
            //else if (name === 'branch-name') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid branch name.';
            //    }
            //}
            //else if (name === 'ifsc-code') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid ifsc code.';
            //    }
            //}
            //else if (name === 'payment-mode') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid payment mode.';
            //    }
            //}
            //else if (name === 'transitDay') {
            //    if (val && val.length < 1) {
            //        error = 'Please enter a valid transit day.';
            //    }
            //}
            let errorSpan = input.next('.error-message');
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        form6.find('input, textarea, select').on('blur change', function () {
            validateField6($(this));
        });

        // Validate all on submit
        form6.on('submit', function (e) {
            e.preventDefault();
            let isValid = true;
            form6.find('input, textarea, select').each(function () {
                if (!validateField6($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                const firstError = form6.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                e.preventDefault();
                const formData = {};
                form6.find('input, textarea, select').each(function () {
                    const el = $(this);
                    const name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });
                
                //step 6 data saving form 6
                const requestData = getDefaultRequestData(6);
                requestData.rDSSuperProfileForm_6 = formData;
                requestData.rDSSuperProfileForm_6.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val());
                requestData.rDSSuperProfileForm_6.typeOfOwnership = parseInt($("#typeOfOwnership").val());
                requestData.rDSSuperProfileForm_6.typeOfAC = parseInt($("#typeOfAC").val());
                requestData.rDSSuperProfileForm_6.paymentMode = parseInt($("#paymentMode").val());
                requestData.rDSSuperProfileForm_6.yearOfEstablishment = $("#yearOfEstablishment").val() === "" ? 0 : parseInt($("#yearOfEstablishment").val())
                requestData.rDSSuperProfileForm_6.transitDay = $("#transitDay ").val() === "" ? 0 : parseInt($("#transitDay ").val())
                callSaveRDSSuperProfileAPI(requestData);
               
            }
        });
    }

    // Onboarding Step 7 Form Validation
    const form7 = $('.form-custom-7');
    if (form7.length) {
        // Add error message spans if not present
        form7.find('input, textarea, select').each(function () {
            if (!$(this).next('.error-message').length) {
                $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
            }
        });

        function isFieldRequired7(input) {
            return input.data('required') === true || input.attr('data-required') === 'true';
        }

        function validateField7(input) {
            const val = input.val();
            const id = input.attr('id');
            const type = input.attr('type');
            const name = input.attr('name');
            const required = isFieldRequired7(input);
            let error = '';

            if (type === 'checkbox') {
                if (required && !input.is(':checked')) {
                    error = 'This checkbox is required.';
                }
            }else if (required && (!val || val.trim() === '')) {
                error = 'This field is required.';
            }

            const errorSpan = input.next('.error-message');
            if (error) {
                errorSpan.text(error).show();
                input.addClass('is-invalid');
                return false;
            } else {
                errorSpan.text('').hide();
                input.removeClass('is-invalid');
                return true;
            }
        }

        form7.find('input, textarea, select').on('blur change', function () {
            validateField7($(this));
        });

        // Validate all on submit
        form7.on('submit', function (e) {
            let isValid = true;
            form7.find('input, textarea, select').each(function () {
                if (!validateField7($(this))) {
                    isValid = false;
                }
            });
            if (!isValid) {
                e.preventDefault();
                // Scroll to first error
                const firstError = form7.find('.is-invalid').first();
                if (firstError.length) {
                    $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
                    firstError.focus();
                }
            } else {
                e.preventDefault();
                const formData = {};
                form7.find('input, textarea, select').each(function () {
                    const el = $(this);
                    const name = el.attr('name');
                    if (name) {
                        if (el.is(':checkbox')) {
                            formData[name] = el.is(':checked');
                        } else if (el.is('select[multiple]')) {
                            formData[name] = el.val();
                        } else {
                            formData[name] = el.val();
                        }
                    }
                });
                console.log('Form Data (Step 7):', formData);

                //step 7 data saving form 7
                const requestData = getDefaultRequestData(7);
                requestData.rDSSuperProfileForm_7 = formData;
                requestData.rDSSuperProfileForm_7.rdsSuperProfileId = parseInt($("#rdsSuperProfileId").val());
                callSaveRDSSuperProfileAPI(requestData);
                //Swal.fire("Form submitted successfully").then((result) => {
                //    if (result.isConfirmed) {
                //        window.location.href = '/Onboarding/Index';
                //    }
                //});
                
            }
        });
    }
});

//#region UI Setup 0 to 6
function UISetupStep0() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 0);
    $('.progress').css('width', '14%');
    $('.step-number').text('1');
    $('.step-title-text').text('Company & Contact Information');
    $('.form-section-title').text('Company & Contact Information');
    $('.step-progress-text').text('14%');
    $('.form-custom').show();
}
function UISetupStep1() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 1);
    $('.progress').css('width', '29%');
    $('.step-number').text('2');
    $('.step-title-text').text('Territory & Market Analysis');
    $('.form-section-title').text('Territory & Market Analysis');
    $('.step-progress-text').text('29%');
    $('.form-custom').hide();
    $('.form-custom-2').show();
}
function UISetupStep2() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 2);
    $('.progress').css('width', '43%');
    $('.step-number').text('3');
    $('.step-title-text').text('CURRENT INFRASTRUCTURE DETAILS');
    $('.form-section-title').text('CURRENT INFRASTRUCTURE DETAILS');
    $('.step-progress-text').text('43%');
    $('.form-custom-2').hide();
    $('.form-custom-3').show();

   
}
function UISetupStep3() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 3);
    $('.progress').css('width', '57%');
    $('.step-number').text('4');
    $('.step-title-text').text('CURRENT BUSINESS DETAILS');
    $('.form-section-title').text('CURRENT BUSINESS DETAILS');
    $('.step-progress-text').text('57%');
    $('.form-custom-3').hide();
    $('.form-custom-4').show();
  
}
function UISetupStep4() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 4);
    $('.progress').css('width', '71%');
    $('.step-number').text('5');
    $('.step-title-text').text('BUSINESS PROPOSAL');
    $('.form-section-title').text('BUSINESS PROPOSAL');
    $('.step-progress-text').text('71%');
    $('.form-custom-4').hide();
    $('.form-custom-5').show();

}
function UISetupStep5() {
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 5);
    $('.progress').css('width', '86%');
    $('.step-number').text('6');
    $('.step-title-text').text('STATUTORY AND COMMERCIAL REQUIREMENT');
    $('.form-section-title').text('STATUTORY AND COMMERCIAL REQUIREMENT');
    $('.step-progress-text').text('86%');
    $('.form-custom-5').hide();
    $('.form-custom-6').show();
 
}
function UISetupStep6() {
    // ui SET UP
    localStorage.setItem("step_" + $("#rdsSuperProfileId").val(), 6);
    $('.progress').css('width', '100%');
    $('.step-number').text('7');
    $('.step-title-text').text('Authorization & Agreement');
    $('.form-section-title').text('Authorization & Agreement');
    $('.step-progress-text').text('100%');
    $('.form-custom-6').hide();
    $('.form-custom-7').show();
   
}
//#endregion
//#region On boarding step two prev button
$(document).on('click', '#previous-2', function () {
    $('.progress').css('width', '14%');
    $('.step-number').text('1');
    $('.step-title-text').text('Company & Contact Information');
    $('.form-section-title').text('Company & Contact Information');
    $('.step-progress-text').text('14%');
    $('.form-custom-2').hide();
    $('.form-custom').show();
});

//Onboarding Step 3 Prev Button
$(document).on('click', '#previous-3', function () {
    $('.progress').css('width', '29%');
    $('.step-number').text('2');
    $('.step-title-text').text('Territory & Market Analysis');
    $('.form-section-title').text('Territory & Market Analysis');
    $('.step-progress-text').text('29%');
    $('.form-custom-3').hide();
    $('.form-custom-2').show();
});

//Onboarding Step 4 Prev Button
$(document).on('click', '#previous-4', function () {
    $('.progress').css('width', '43%');
    $('.step-number').text('3');
    $('.step-title-text').text('CURRENT INFRASTRUCTURE DETAILS');
    $('.form-section-title').text('CURRENT INFRASTRUCTURE DETAILS');
    $('.step-progress-text').text('43%');
    $('.form-custom-4').hide();
    $('.form-custom-3').show();
});

//Previous Button
$(document).on('click', '#previous-5', function () {
    $('.progress').css('width', '57%');
    $('.step-number').text('4');
    $('.step-title-text').text('CURRENT BUSINESS DETAILS');
    $('.form-section-title').text('CURRENT BUSINESS DETAILS');
    $('.step-progress-text').text('57%');
    $('.form-custom-5').hide();
    $('.form-custom-4').show();
});

//Onboarding Step 6 Prev Button
$(document).on('click', '#previous-6', function () {
    $('.progress').css('width', '71%');
    $('.step-number').text('5');
    $('.step-title-text').text('BUSINESS PROPOSAL');
    $('.form-section-title').text('BUSINESS PROPOSAL');
    $('.step-progress-text').text('71%');
    $('.form-custom-6').hide();
    $('.form-custom-5').show();
});

//Onboarding Step 7 Prev Button
$(document).on('click', '#previous-7', function () {
    $('.progress').css('width', '86%');
    $('.step-number').text('6');
    $('.step-title-text').text('Statutory & Commercial Requirements');
    $('.form-section-title').text('Statutory & Commercial Requirements');
    $('.step-progress-text').text('86%');
    $('.form-custom-7').hide();
    $('.form-custom-6').show();
});
//#endregion
//#region Current Distributor Company List
function getDistributorCompanies() {
    var companies = [];
    $('.comapny_lists .company_each').each(function () {
        var company = {
            rdsSuperProfileId: parseInt($("#rdsSuperProfileId").val()),
            distributorForCompany: $(this).find('input[name="distributorForCompany"]').val(),
            dateOfAppointment: $(this).find('input[name="dateOfAppointment"]').val(),
            currentAvgMonthlyBusiness: parseFloat($(this).find('input[name="currentAvgMonthlyBusiness"]').val()),
            paymentTerm: $(this).find('input[name="paymentTerm"]').val(),
            nofRoutes: $(this).find('input[name="nofRoutes"]').val(),
            nofOutlets: $(this).find('input[name="nofOutlets"]').val()
        };
        companies.push(company);
    });
    return companies;
}
$(document).on('click', '.btn-add-distributor', function () {
    var i = $('.comapny_lists').find('.company_each').length + 1;
    var companyForm = `<div class="company_each"> 
    <div class="row g-3">
        <div class="col-auto me-auto">
            <h5>Company ${i}</h5>
        </div>
        <div class="col-auto">
            <button type="button" class="btn btn-close btn-remove-distributor"><i class="fa fa-close"></i></button>
        </div>
    </div>
    <div class="row g-3">
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="distributorForCompany" class="form-label">Company Name</label>
                <input type="text" class="form-control" name="distributorForCompany" id="distributorForCompany" placeholder="Company Name">
            </div>
        </div>
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="dateOfAppointment" class="form-label">Date of Appointment</label>
                <input type="date" class="form-control" name="dateOfAppointment" id="dateOfAppointment" placeholder="Date of Appointment">
            </div>
        </div>
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="currentAvgMonthlyBusiness" class="form-label">Current Avg Business (₹)</label>
                <input type="number" class="form-control" name="currentAvgMonthlyBusiness" id="currentAvgMonthlyBusiness" placeholder="Current Avg Business">
            </div>
        </div>
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="paymentTerm" class="form-label">Payment Term</label>
                <input type="number" class="form-control" name="paymentTerm" id="paymentTerm" placeholder="Payment Term">
            </div>
        </div>
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="nofRoutes" class="form-label">Routes/Subs</label>
                <input type="number" class="form-control" name="nofRoutes" id="nofRoutes" placeholder="Routes/Subs">
            </div>
        </div>
        <div class="col-lg-4 col-md-6">
            <div class="form-group">
                <label for="nofOutlets" class="form-label">Outlets</label>
                <input type="number" class="form-control" name="nofOutlets" id="nofOutlets" placeholder="Number of Outlets">
            </div>
        </div>
    </div>
</div>`
    $('.comapny_lists').append(companyForm);
    $('.no-distributor-text').hide();
    i++
});

//Remove Distributor Company
$(document).on('click', '.btn-remove-distributor', function () {
    $(this).closest('.company_each').remove();
    if ($('.comapny_lists').find('.company_each').length === 0) {
        $('.no-distributor-text').show();
    }
});
//#endregion 
//#region getRDSRouteFormData
function getRDSRouteFormData() {
    var routes = [];

    $('#tbodyRDSRoutes tr').each(function () {
        var route = {
            rdsSuperProfileId : parseInt($("#rdsSuperProfileId").val()),
            RDS_ID: parseInt($(this).find('input[name="rds_id"]').val()),
            ROUTE_ID: parseInt($(this).find('input[name="ROUTE_ID"]').val()),
            nameOfRouteSubStockist: $(this).find('input[name="nameOfRouteSubStockist"]').val(),
            freqOfVisit: parseInt($(this).find('select[name="freqOfVisit"]').val()),
            distanceFromRDS: $(this).find('input[name="distanceFromRDS"]').val(),
            expectedBusiness: $(this).find('input[name="expectedBusiness"]').val(),
            outlets: $(this).find('input[name="outlets"]').val(),
            routeType: $(this).find('input[name="routeType"]').val()
        };
        routes.push(route);
    });

    return routes;
}
$(document).on('click', '.btn-add-rdsRoute', function () {
    const totalRows = $('#tblRDSRoute tbody tr:not(.d-none)').length + 1;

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
        <td class="NoPrint">
            <button type="button" class="btn btn-sm btn-danger" onclick="BtnDel(this)">X</button>
        </td>
    </tr>`;

    $('#tbodyRDSRoutes').append(newRow);

    updateRouteCounts();
});
function updateRouteCounts() {
    let rowCount = $('#tblRDSRoute tbody tr:not(.d-none)').length;
    let totalBusiness = 0;
    let totalOutlets = 0;

    $('#tblRDSRoute tbody tr:not(.d-none)').each(function () {
        let eb = parseFloat($(this).find('.expectedBusiness').val()) || 0;
        let outlets = parseFloat($(this).find('.outlets').val()) || 0;
        totalBusiness += eb;
        totalOutlets += outlets;
    });

    $('#subStockistCountLabel').text('Total Sub Stockist Rows: ' + rowCount);
    $('#subStockistSums').html(`Expected Business Total: ${totalBusiness} &nbsp; | &nbsp; # Outlets Total: ${totalOutlets}`);
}
function BtnDel(btn) {
    $(btn).closest('tr').remove();
    updateRouteCounts();
}
$(document).on('input', '.expectedBusiness, .outlets', function () {
    updateRouteCounts();
});
//#endregion
//#region API Calling for data saving 
const API_SaveRDSSuperProfile_DATA_ENDPOINT = 'RDSOnboarding/SaveRDSSuperProfileFormData';

function getDefaultRequestData(step) {
    return {
        formNo: step,
        rDSSuperProfileForm_1: {
            THRD_USER_REMARKS: "",
            THRD_USER_CODE: "",
            THRD_USER_GROUP_CODE: "",
            THRD_USER_ENTRY_STATUS: false,
            SEC_USER_ENTRY_STATUS: false,
            SEC_USER_REMARKS: "",
            SEC_USER_CODE:"",
            SEC_USER_GROUP_CODE:"",
            UserCode:"",
            soId:"",
            rdsSuperProfileId:0,
            principalCo: "",
            rdsSuperName: "",
            dateOfEntry: "2025-07-17",
            nameOfProp1: "",
            nameOfProp2: "",
            residenceAddress1: "",
            residenceAddress2: "",
            contactNo1: "",
            contactNo2: "",
            emailAddress: "",
            closingDayId: 0,
            officeAddress: "",
            pinCode: "",
            town: "",
            townCode :"",
            district: "",
            state: "",
            region: "",
            soHeadQuarterId: 0,
            channel_Type: 0
        },
        rDSSuperProfileForm_2: {
            rdsSuperProfileId: 0,
            reasonForAppointment: 0,
            replacementRDSId: "",
            populationOfTown: "",
            townClass: "",
            expectedMonthlyBusiness: 0.00,
            nofMarketsLocalTown: 0,
            nofExTown: 0,
            totNofRoutes: "",
            nofRoutesLocalTown: 0,
            nofRoutesExTown: 0,
            totNofMarkets: "",
            POP_GROUP: "",
            SALESMAN_SALARY:0
        },
        rDSSuperProfileForm_3: {
            rdsSuperProfileId: 0,
            godownAddress: "",
            areaOfGodown: "",
            nofDeliveryUnit: 0,
            unitDetails: 0,
            secondaryOrderBillingSytem: 0,
            dms: ""
        },
        rDS_SuperProfile_CurrentBusinessDetailsList: [
            {
                rdsBusinessDetailsId: 0,
                rdsSuperProfileId: 0,
                dateOfAppointment: "2025-07-17",
                currentAvgMonthlyBusiness: 0,
                paymentTerm: "",
                nofRoutes: "",
                nofOutlets: "",
                distributorForCompany: ""
            }
        ],
        rDSSuperProfileForm_5: {
            rdsSuperProfileId: 0,
            scheduleDayOfPrimaryInvoicing: "",
            expectedNofInvoices: 0,
            valuePerOrder: 0.00,
            cbbPerOrder: 0.00,
            inventoryNormPlan: 0,
            marketCreditPlan: 0,
            areaOfOp: "",
            rdIvst: false,
            rdsSubsidyReq: true,
            nofDSIRSPlanned: 0,
            nofMandays: 0,
            asmComment: "",
            bmFeedback: ""
        },
        rDSSuperProfileForm_6: {
            rdsSuperProfileId: 0,
            yearOfEstablishment: 0,
            typeOfOwnership: 0,
            gst: "",
            personIncharge: "",
            panCard: "",
            mobileNofPersonIncharge: "",
            fssai: "",
            sourceOfFund: "",
            bankName: "",
            accNo: "",
            branchName: "",
            ifsc: "",
            branchAddress: "",
            typeOfAC: 0,
            paymentMode: 0,
            transitDay: 0,
            ImagePath_PAN: "" ,
            ImagePath_FSSAI: "",
            ImagePath_GST: "" ,
            ImagePath_BANK: "",
            ImagePath_DOC: "" 
        },
        rDSSuperProfileForm_7: {
            rdsSuperProfileId: 0,
            termsAndConditions: false,
            dataProcessingAndStorage: false,
            marketingCommunications: false,
            signature: ""
        },
        rDS_SuperProfile_RouteSubStockistList: [
            {
                rdsSuperProfileSubStockistId: 0,
                rdsSuperProfileId: 0,
                RDS_ID: 0,
                ROUTE_ID: 0,
                nameOfRouteSubStockist: "",
                freqOfVisit: 0,
                distanceFromRDS: "",
                expectedBusiness: "",
                outlets: "",
                routeType: ""
            }
        ]
    };
}
function callSaveRDSSuperProfileAPI(finalRequest) {

 
    let formData = new FormData();

    // Append text fields
    
    formData.append("rDSSuperProfileFormRequest",JSON.stringify(finalRequest));
 

    // Append files individually (if selected)
    const panFile = document.getElementById("upldPAN").files[0];
    if (panFile) {
        formData.append("PAN", panFile);
    } else {
        formData.append("PAN", null);
    }

    const upldfssaiRegNofile = document.getElementById("upldfssaiRegNo").files[0];
    if (upldfssaiRegNofile) {
        formData.append("FSSAI", upldfssaiRegNofile);
    } else {
        formData.append("FSSAI", null);
    }

    const gstFile = document.getElementById("upldGST").files[0];
    if (gstFile) {
        formData.append("GST", gstFile);
    } else {
        formData.append("GST", null);
    }

    const BankNoFile = document.getElementById("upldBankNo").files[0];
    if (BankNoFile) {
        formData.append("BANK", BankNoFile);
    } else {
        formData.append("BANK", null);
    }
    const DOCFile = document.getElementById("upldDOC").files[0];
    if (DOCFile) {
        formData.append("DOC", DOCFile);
    } else {
        formData.append("DOC", null);
    }


    callApiWithFiles(API_SaveRDSSuperProfile_DATA_ENDPOINT, "POST", formData)
        .then(response => {
            console.log("API Success:", response);
            if (response.isValid) {
                $("#rdsSuperProfileId").val(response.lastCallData);
            

                //Alert Confirm each step and final message of form //
                Swal.fire({
                    title: "Step " + finalRequest.formNo + " saved successfully !",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        if (finalRequest.formNo == 1) {
                            UISetupStep1();
                        }
                        else if (finalRequest.formNo == 2) {
                            UISetupStep2();
                        }
                        else if (finalRequest.formNo == 3) {
                            UISetupStep3();
                        }
                        else if (finalRequest.formNo == 4) {
                            UISetupStep4();
                        }
                        else if (finalRequest.formNo == 5) {
                            UISetupStep5();
                        }
                        else if (finalRequest.formNo == 6) {
                            UISetupStep6();
                        }
                        else if (finalRequest.formNo == 7) {
                            Swal.fire({
                                title: "You have saved all steps successfully !",
                                showCancelButton: false,
                                confirmButtonText: `OK`

                            }).then((result) => {
                                if (result.isConfirmed) {
                                    
                                    window.location.href = '/Onboarding/Index';
                                }
                            })
                           
                        }

                    }
                })
                //alert(response.successMsg); // optional
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
            })
          .catch(error => {
                console.error("API Error:", error);
                // You already alerted inside the function
            });

}
//#endregion
//#region Exist Rds Profile form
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
        rdsInventoryAsOnDate: parseFloat($("#txtRDSInventory").val()) || null,
        rdsDamageValue: parseFloat($("#txtRDSDamageValue").val()) || null,
        avgBusinessOfTown: parseFloat($("#txtAvgBusinessTown").val()) || null,
        natureOfReplacement: parseInt($("#txtnatureOfReplacement").val()) || null,
        reasonOfReplacement: $("#txtReasonOfReplacement").val() || null,
        NOCReceived: parseInt($("input[name='rdsNOC']:checked").val()) || null,
        currentSubsidy: parseFloat($("#txtCurrentSubsidy").val()) || null
    };
}



//#endregion