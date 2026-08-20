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

function callSalesGenRetailHandler() {
    $('#salesGenRetail').trigger('input');
}
$('#salesGenRetail').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtThirdNumberValue = document.getElementById('salesWholesale').value;
    var txtFourthNumberValue = document.getElementById('salesOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {

        document.getElementById('salesTot').value = result.toFixed(2);
        document.getElementById('tmsOut').value = result.toFixed(2);
    }
    txtSecondNumberValue = document.getElementById('cdNormGR').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormGR').value = result.toFixed(2);
    }


    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('com1Tot').value;
    var txtSecondNumberValue = document.getElementById('com2Tot').value;
    var txtThirdNumberValue = document.getElementById('othersTot').value;
    var txtFourthNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('comTot').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('comTot').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat((txtFirstNumberValue / txtSecondNumberValue) * 100);
    if (!isNaN(result)) {
        document.getElementById('ourShareOfBusiness').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    //var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }



    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcTotalMarketDiscount();
    calGrossInvestment();
});

$('#salesKeyOutlet').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtThirdNumberValue = document.getElementById('salesWholesale').value;
    var txtFourthNumberValue = document.getElementById('salesOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('salesTot').value = result.toFixed(2);
        document.getElementById('tmsOut').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

    txtSecondNumberValue = document.getElementById('cdNormKO').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormKO').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcTotalMarketDiscount();
    calGrossInvestment();
});

$('#salesWholesale').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtThirdNumberValue = document.getElementById('salesWholesale').value;
    var txtFourthNumberValue = document.getElementById('salesOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('salesTot').value = result.toFixed(2);
        document.getElementById('tmsOut').value = result.toFixed(2);
    }


    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

    txtSecondNumberValue = document.getElementById('cdNormW').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormW').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }


    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcTotalMarketDiscount();
    calGrossInvestment();
});


$('#salesOther').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtThirdNumberValue = document.getElementById('salesWholesale').value;
    var txtFourthNumberValue = document.getElementById('salesOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('salesTot').value = result.toFixed(2);
        document.getElementById('tmsOut').value = result.toFixed(2);
    }


    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }


    txtSecondNumberValue = document.getElementById('cdNormO').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormO').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }


    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcTotalMarketDiscount();
    calGrossInvestment();
});


$('#salesTot').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('stockDayNormTotal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    if (txtFirstNumberValue != 0) {
        var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
        if (!isNaN(result)) {
            document.getElementById('stockValueNormTotal').value = result.toFixed(2);
            document.getElementById('siVal').value = result.toFixed(2);
        }
    }
    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('claimsVal').value;
    var txtThirdNumberValue = document.getElementById('moVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giVal').value = (result.toFixed(2));
        document.getElementById('niVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('niVal').value;
    var txtSecondNumberValue = document.getElementById('comCreditVal').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtFirstNumberValue) - parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('niVal').value = (result.toFixed(2));
    }


});

//$('#salesmanSalary').on('change',function(e){

//     var rtm_param=[];

//     var salesman_type='';

//     if ($('#channel_Type').val()==1)
//     {
//         salesman_type='ISR';
//     }
//     else
//     {
//         salesman_type='DS';
//     }

//    rtm_param={
//        VIEW_TYPE:'B',
//        POPULATION:$('#town_Population').val(),
//        REGION:$('#Region').val(),
//        SALESMAN_TYPE:salesman_type,
//        RDS_ID:$('#rds_id').val(),
//        SO_ID:null
//    }

//    $('#loader').show();
//     setTimeout(function() {
//        $.ajax({
//            type: "POST",
//            url: "/SubsidyManagementSys/getRTMData/",
//            data: rtm_param,//obj,
//            //contentType: false,
//            //processData: false,
//            success: function (r) {
//                if (r.length>0){
//                    // document.getElementById('town_classification').value=r[0].towN_CLASSIFICATION;
//                    // document.getElementById('pop_group').value=r[0].poP_GROUP;
//                    // document.getElementById('salesmanSalary').value=r[0].salesmaN_SALARY;
//                     RTM_DS_Salary=r[0].salesmaN_SALARY;

//                    var salesmanSalary=document.getElementById('salesmanSalary').value;
//                    if (RTM_DS_Salary<salesmanSalary){
//                        $('#salesmanSalary').css("color", "red");
//                        $("#salesmanSalary").css("borderColor","red");
//                    }
//                    else{
//                        $('#salesmanSalary').css("color", "");
//                        $("#salesmanSalary").css("borderColor","");
//                    }

//                    $('#loader').hide();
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
// });

$('#stockDayNormTotal').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('stockDayNormTotal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    if (txtFirstNumberValue != 0) {
        var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
        if (!isNaN(result)) {
            document.getElementById('stockValueNormTotal').value = result.toFixed(2);
            document.getElementById('siVal').value = result.toFixed(2);
        }
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('siDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('claimsVal').value;
    var txtThirdNumberValue = document.getElementById('moVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giVal').value = (result.toFixed(2));
        document.getElementById('niVal').value = (result.toFixed(2));

    }

    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }
});

$('#outletsGR').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('outletsGR').value;
    var txtSecondNumberValue = document.getElementById('outletsKO').value;
    var txtThirdNumberValue = document.getElementById('outletsW').value;
    var txtFourthNumberValue = document.getElementById('outletsO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTot').value = result.toFixed(2);
    }
});

$('#outletsKO').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('outletsGR').value;
    var txtSecondNumberValue = document.getElementById('outletsKO').value;
    var txtThirdNumberValue = document.getElementById('outletsW').value;
    var txtFourthNumberValue = document.getElementById('outletsO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTot').value = result.toFixed(2);
    }
});

$('#outletsW').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('outletsGR').value;
    var txtSecondNumberValue = document.getElementById('outletsKO').value;
    var txtThirdNumberValue = document.getElementById('outletsW').value;
    var txtFourthNumberValue = document.getElementById('outletsO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTot').value = result.toFixed(2);
    }
});


$('#outletsO').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('outletsGR').value;
    var txtSecondNumberValue = document.getElementById('outletsKO').value;
    var txtThirdNumberValue = document.getElementById('outletsW').value;
    var txtFourthNumberValue = document.getElementById('outletsO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTot').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('cvNormGR').value;
    var txtSecondNumberValue = document.getElementById('cvNormKO').value;
    var txtThirdNumberValue = document.getElementById('cvNormW').value;
    var txtFourthNumberValue = document.getElementById('cvNormO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormTot').value = result.toFixed(2);
        document.getElementById('moVal').value = result.toFixed(2);
    }
});

$('#cdNormGR').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('cdNormGR').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormGR').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('cvNormGR').value;
    var txtSecondNumberValue = document.getElementById('cvNormKO').value;
    var txtThirdNumberValue = document.getElementById('cvNormW').value;
    var txtFourthNumberValue = document.getElementById('cvNormO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue) + parseInt(txtThirdNumberValue) + parseInt(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormTot').value = result.toFixed(2);
        document.getElementById('moVal').value = result.toFixed(2);
    }


    txtFirstNumberValue = document.getElementById('cvNormTot').value;
    txtSecondNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    var result = parseFloat(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cdNormTot').value = result.toFixed(2);
        //document.getElementById('moVal').value = result.toFixed(2);

    }
    var txtFirstNumberValue = document.getElementById('moVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('moDays').value = result;
    }

    var txtFirstNumberValue = document.getElementById('claimsVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('claimsDays').value = result;
    }

    calGrossInvestment();
});

$('#cdNormKO').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtSecondNumberValue = document.getElementById('cdNormKO').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormKO').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('cvNormGR').value;
    var txtSecondNumberValue = document.getElementById('cvNormKO').value;
    var txtThirdNumberValue = document.getElementById('cvNormW').value;
    var txtFourthNumberValue = document.getElementById('cvNormO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue) + parseInt(txtThirdNumberValue) + parseInt(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormTot').value = result.toFixed(2);
        document.getElementById('moVal').value = result.toFixed(2);
    }


    txtFirstNumberValue = document.getElementById('cvNormTot').value;
    txtSecondNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    var result = parseFloat(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cdNormTot').value = result.toFixed(2);
        //document.getElementById('moVal').value = result.toFixed(2);
    }
    var txtFirstNumberValue = document.getElementById('moVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('moDays').value = result;
    }

    calGrossInvestment();
});


$('#cdNormW').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesWholesale').value;
    var txtSecondNumberValue = document.getElementById('cdNormW').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormW').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('cvNormGR').value;
    var txtSecondNumberValue = document.getElementById('cvNormKO').value;
    var txtThirdNumberValue = document.getElementById('cvNormW').value;
    var txtFourthNumberValue = document.getElementById('cvNormO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue) + parseInt(txtThirdNumberValue) + parseInt(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormTot').value = result.toFixed(2);
        document.getElementById('moVal').value = result.toFixed(2);
    }


    txtFirstNumberValue = document.getElementById('cvNormTot').value;
    txtSecondNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    var result = parseFloat(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cdNormTot').value = result.toFixed(2);
        //document.getElementById('moVal').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('moVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('moDays').value = result;
    }

    calGrossInvestment();
});


$('#cdNormO').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesOther').value;
    var txtSecondNumberValue = document.getElementById('cdNormO').value;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue / 30 * txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormO').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('cvNormGR').value;
    var txtSecondNumberValue = document.getElementById('cvNormKO').value;
    var txtThirdNumberValue = document.getElementById('cvNormW').value;
    var txtFourthNumberValue = document.getElementById('cvNormO').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue) + parseInt(txtThirdNumberValue) + parseInt(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cvNormTot').value = result.toFixed(2);
        document.getElementById('moVal').value = result.toFixed(2);
    }
    txtFirstNumberValue = document.getElementById('cvNormTot').value;
    txtSecondNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    var result = parseFloat(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('cdNormTot').value = result.toFixed(2);
        //document.getElementById('moVal').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('moVal').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseInt(txtFirstNumberValue * 30 / txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('moDays').value = result;
    }

    calGrossInvestment();
});


$('#com1Tot').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('com1Tot').value;
    var txtSecondNumberValue = document.getElementById('com2Tot').value;
    var txtThirdNumberValue = document.getElementById('othersTot').value;
    var txtFourthNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('comTot').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('comTot').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat((txtFirstNumberValue / txtSecondNumberValue) * 100);
    if (!isNaN(result)) {
        document.getElementById('ourShareOfBusiness').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});


$('#com2Tot').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('com1Tot').value;
    var txtSecondNumberValue = document.getElementById('com2Tot').value;
    var txtThirdNumberValue = document.getElementById('othersTot').value;
    var txtFourthNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('comTot').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('comTot').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat((txtFirstNumberValue / txtSecondNumberValue) * 100);
    if (!isNaN(result)) {
        document.getElementById('ourShareOfBusiness').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#othersTot').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('com1Tot').value;
    var txtSecondNumberValue = document.getElementById('com2Tot').value;
    var txtThirdNumberValue = document.getElementById('othersTot').value;
    var txtFourthNumberValue = document.getElementById('salesTot').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('comTot').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('salesTot').value;
    var txtSecondNumberValue = document.getElementById('comTot').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat((txtFirstNumberValue / txtSecondNumberValue) * 100);
    if (!isNaN(result)) {
        document.getElementById('ourShareOfBusiness').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#routesWeekly').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('routesWeekly').value;
    var txtSecondNumberValue = document.getElementById('routesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseInt(Number(txtFirstNumberValue)) + parseInt(Number(txtSecondNumberValue));
    if (!isNaN(result)) {
        document.getElementById('routesTot').value = result.toFixed(2);
    }

    result = parseFloat(Number(txtFirstNumberValue) * 4 / 24);
    if (!isNaN(result)) {
        document.getElementById('salesWeekly').value = result.toFixed(0);
    }


    var txtFirstNumberValue = document.getElementById('salesWeekly').value;
    var txtSecondNumberValue = document.getElementById('salesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    result = parseFloat(Number(txtFirstNumberValue) + Number(txtSecondNumberValue));

    unitReq = parseFloat(result / 2);
    if (!isNaN(result)) {
        var tinstotal = Math.ceil(result);
        document.getElementById('salesTotal').value = tinstotal;
    }

    if (!isNaN(unitReq)) {
        var tinstotal = Math.ceil(unitReq);
        document.getElementById('nofUnits').value = tinstotal;
    }

    var txtFirstNumberValue = document.getElementById('salesmanSalary').value;
    var txtSecondNumberValue = document.getElementById('salesmanTA').value;
    var txtThirdNumberValue = document.getElementById('salesWeekly').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = (parseFloat(Number(txtFirstNumberValue)) + parseFloat(Number(txtSecondNumberValue))) * parseFloat(Number(txtThirdNumberValue));
    if (!isNaN(result)) {
        document.getElementById('dsCost').value = result.toFixed(2);
        document.getElementById('salesmanExpense').value = result.toFixed(2);
    }
    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(Number(txtFirstNumberValue)) + parseFloat(Number(txtThirdNumberValue)) + parseFloat(Number(txtSecondNumberValue));
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

});

$('#routesFortNight').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('routesWeekly').value;
    var txtSecondNumberValue = document.getElementById('routesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('routesTot').value = result.toFixed(2);
    }


    // var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    // if (!isNaN(result)) {
    //     document.getElementById('routesTot').value = result.toFixed(2);
    // }

    result = parseFloat(txtSecondNumberValue * 4 / 24);
    if (!isNaN(result)) {
        document.getElementById('salesFortNight').value = result.toFixed(2);
    }


    var txtFirstNumberValue = document.getElementById('salesWeekly').value;
    var txtSecondNumberValue = document.getElementById('salesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    result = parseFloat(txtFirstNumberValue + txtSecondNumberValue);
    if (!isNaN(result)) {
        var tinstotal = Math.ceil(result);
        document.getElementById('salesTotal').value = tinstotal;
    }
});


$('#outletsWeekly').on('input', function (e) {

    var txtFirstNumberValue = document.getElementById('outletsWeekly').value;
    var txtSecondNumberValue = document.getElementById('outletsFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTotal').value = result;
    }

    var txtFirstNumberValue = document.getElementById('salesWeekly').value;
    var txtSecondNumberValue = document.getElementById('salesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    result = parseFloat(Number(txtFirstNumberValue) + Number(txtSecondNumberValue));
    if (!isNaN(result)) {
        var tinstotal = Math.ceil(result);
        document.getElementById('salesTotal').value = tinstotal;
    }
});

$('#outletsFortNight').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('outletsWeekly').value;
    var txtSecondNumberValue = document.getElementById('outletsFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseInt(txtFirstNumberValue) + parseInt(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('outletsTotal').value = result;
    }


    var txtFirstNumberValue = document.getElementById('salesWeekly').value;
    var txtSecondNumberValue = document.getElementById('salesFortNight').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    result = parseFloat(txtFirstNumberValue + txtSecondNumberValue);
    if (!isNaN(result)) {
        var tinstotal = Math.ceil(result);
        document.getElementById('salesTotal').value = tinstotal;
    }
});


$('#driverAutomated').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverAutomated').value;
    var txtSecondNumberValue = document.getElementById('helperAutomated').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostAutomated').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totRedAuto').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareAutomated = document.getElementById('unitShareAutomated').value;
    var driverAutomated = document.getElementById('driverAutomated').value;
    var helperAutomated = document.getElementById('helperAutomated').value;
    var unitRunningCostAutomated = document.getElementById('unitRunningCostAutomated').value;

    var totalCost = (parseInt(driverAutomated) + parseInt(helperAutomated) + parseInt(unitRunningCostAutomated)) * (parseInt(unitShareAutomated) / 100);
    document.getElementById('totRedAuto').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#helperAutomated').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverAutomated').value;
    var txtSecondNumberValue = document.getElementById('helperAutomated').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostAutomated').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totRedAuto').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareAutomated = document.getElementById('unitShareAutomated').value;
    var driverAutomated = document.getElementById('driverAutomated').value;
    var helperAutomated = document.getElementById('helperAutomated').value;
    var unitRunningCostAutomated = document.getElementById('unitRunningCostAutomated').value;

    var totalCost = (parseInt(driverAutomated) + parseInt(helperAutomated) + parseInt(unitRunningCostAutomated)) * (parseInt(unitShareAutomated) / 100);
    document.getElementById('totRedAuto').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#unitRunningCostAutomated').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverAutomated').value;
    var txtSecondNumberValue = document.getElementById('helperAutomated').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostAutomated').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totRedAuto').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {

        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareAutomated = document.getElementById('unitShareAutomated').value;
    var driverAutomated = document.getElementById('driverAutomated').value;
    var helperAutomated = document.getElementById('helperAutomated').value;
    var unitRunningCostAutomated = document.getElementById('unitRunningCostAutomated').value;

    var totalCost = (parseInt(driverAutomated) + parseInt(helperAutomated) + parseInt(unitRunningCostAutomated)) * (parseInt(unitShareAutomated) / 100);
    document.getElementById('totRedAuto').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#driverManual').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverManual').value;
    var txtSecondNumberValue = document.getElementById('helperManual').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostManual').value;
    var txtFourthNumberValue = document.getElementById('unitShareManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    var result = (parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue)) * (txtFourthNumberValue / 100);

    if (!isNaN(result)) {
        document.getElementById('totRedManual').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareManual = document.getElementById('unitShareManual').value;
    var driverManual = document.getElementById('driverManual').value;
    var helperManual = document.getElementById('helperManual').value;
    var unitRunningCostManual = document.getElementById('unitRunningCostManual').value;

    var totalCost = (parseInt(driverManual) + parseInt(helperManual) + parseInt(unitRunningCostManual)) * (parseInt(unitShareManual) / 100);
    document.getElementById('totRedManual').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#helperManual').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverManual').value;
    var txtSecondNumberValue = document.getElementById('helperManual').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostManual').value;
    var txtFourthNumberValue = document.getElementById('unitShareManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    var result = (parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue)) * (txtFourthNumberValue / 100);

    if (!isNaN(result)) {
        document.getElementById('totRedManual').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareManual = document.getElementById('unitShareManual').value;
    var driverManual = document.getElementById('driverManual').value;
    var helperManual = document.getElementById('helperManual').value;
    var unitRunningCostManual = document.getElementById('unitRunningCostManual').value;

    var totalCost = (parseInt(driverManual) + parseInt(helperManual) + parseInt(unitRunningCostManual)) * (parseInt(unitShareManual) / 100);
    document.getElementById('totRedManual').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#unitRunningCostManual').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('driverManual').value;
    var txtSecondNumberValue = document.getElementById('helperManual').value;
    var txtThirdNumberValue = document.getElementById('unitRunningCostManual').value;
    var txtFourthNumberValue = document.getElementById('unitShareManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    var result = (parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue)) * (txtFourthNumberValue / 100);

    if (!isNaN(result)) {
        document.getElementById('totRedManual').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }

    var unitShareManual = document.getElementById('unitShareManual').value;
    var driverManual = document.getElementById('driverManual').value;
    var helperManual = document.getElementById('helperManual').value;
    var unitRunningCostManual = document.getElementById('unitRunningCostManual').value;

    var totalCost = (parseInt(driverManual) + parseInt(helperManual) + parseInt(unitRunningCostManual)) * (parseInt(unitShareManual) / 100);
    document.getElementById('totRedManual').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
    document.getElementById('reExpense').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#nofAutomated').on('input', function (e) {

    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#nofManual').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('totRedAuto').value;
    var txtSecondNumberValue = document.getElementById('nofAutomated').value;


    var txtThirdNumberValue = document.getElementById('totRedManual').value;
    var txtFourthNumberValue = document.getElementById('nofManual').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue) + parseFloat(txtThirdNumberValue * txtFourthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totUnit').value = result.toFixed(2);
        document.getElementById('reExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});



$('#salesmanSalary').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesmanSalary').value;
    var txtSecondNumberValue = document.getElementById('salesmanTA').value;
    var txtThirdNumberValue = document.getElementById('salesWeekly').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = (parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue)) * parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('dsCost').value = result.toFixed(2);
        document.getElementById('salesmanExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#salesmanTA').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesmanSalary').value;
    var txtSecondNumberValue = document.getElementById('salesmanTA').value;
    var txtThirdNumberValue = document.getElementById('salesWeekly').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = (parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue)) * parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {
        document.getElementById('dsCost').value = result.toFixed(2);
        document.getElementById('salesmanExpense').value = result.toFixed(2);
    }


    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});




$('#godownAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});


$('#computerAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});


$('#officeAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#overheadAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#accountingAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#sundryAmount').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('godownAmount').value;
    var txtSecondNumberValue = document.getElementById('computerAmount').value;
    var txtThirdNumberValue = document.getElementById('officeAmount').value;

    var txtFourthNumberValue = document.getElementById('overheadAmount').value;
    var txtFifthNumberValue = document.getElementById('accountingAmount').value;
    var txtSixthNumberValue = document.getElementById('sundryAmount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;
    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue) + parseFloat(txtFourthNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtFifthNumberValue) + parseFloat(txtSixthNumberValue);
    if (!isNaN(result)) {
        document.getElementById('totExpenditure').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('totExpenditure').value;
    var txtSecondNumberValue = document.getElementById('ourShareOfBusiness').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {
        document.getElementById('indirectCost').value = result.toFixed(2);
        document.getElementById('indirectExpense').value = result.toFixed(2);
    }

    var txtFirstNumberValue = document.getElementById('reExpense').value;
    var txtSecondNumberValue = document.getElementById('salesmanExpense').value;
    var txtThirdNumberValue = document.getElementById('indirectExpense').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {
        document.getElementById('grossExpenditure').value = result.toFixed(2);
    }
});

$('#claimsVal').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('claimsVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtSecondNumberValue * 30 / txtFirstNumberValue);
    if (!isNaN(result)) {

        document.getElementById('claimsDays').value = Math.ceil(result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('claimsDays').value;
    var txtSecondNumberValue = document.getElementById('siDays').value;
    var txtThirdNumberValue = document.getElementById('moDays').value;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giDays').value = Math.ceil(result.toFixed(2));
    }


    var txtFirstNumberValue = document.getElementById('siVal').value;
    var txtSecondNumberValue = document.getElementById('claimsVal').value;
    var txtThirdNumberValue = document.getElementById('moVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    var result = parseFloat(txtSecondNumberValue) + parseFloat(txtFirstNumberValue) + parseFloat(txtThirdNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giVal').value = (result.toFixed(2));
        document.getElementById('niVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

});

$('#comCreditVal').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('giVal').value;
    var txtSecondNumberValue = document.getElementById('comCreditVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue - txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('niVal').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('niVal').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * 12 / txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('arVal').value = (result.toFixed(2));
    }

});

$('#siNorm').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('siNorm').value;
    var txtSecondNumberValue = document.getElementById('moNorm').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giNorm').value = (result.toFixed(2));
    }

});

$('#moNorm').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('siNorm').value;
    var txtSecondNumberValue = document.getElementById('moNorm').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) + parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('giNorm').value = (result.toFixed(2));
    }

});

$('#marginPercent').on('input', function (e) {
    calcGrossMargin();
});

function calcGrossMargin() {
    var txtFirstNumberValue = document.getElementById('tmsOut').value;
    var txtSecondNumberValue = document.getElementById('marginPercent').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('giOut').value = (result.toFixed(2));
    }

    var tmDiscount = document.getElementById('tmDiscount').value;
    var giOut = document.getElementById('giOut').value;

    document.getElementById('geOut').value = Math.ceil((giOut - tmDiscount).toFixed(2));

    var txtFirstNumberValue = document.getElementById('giOut').value;
    var txtSecondNumberValue = document.getElementById('tmDiscount').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue) - parseFloat(txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('geOut').value = (result.toFixed(2));

    }

    var tmDiscount = document.getElementById('tmDiscount').value;
    var giOut = document.getElementById('giOut').value;

    document.getElementById('geOut').value = Math.ceil((giOut - tmDiscount).toFixed(2));

    var txtFirstNumberValue = document.getElementById('geOut').value;
    var txtSecondNumberValue = document.getElementById('grossExpenditure').value;

    var result = parseFloat(txtFirstNumberValue - txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('netMargin').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('netMargin').value;
    var txtSecondNumberValue = document.getElementById('tmsOut').value;

    var result = parseFloat(txtFirstNumberValue / txtSecondNumberValue) * 100;
    if (!isNaN(result)) {

        document.getElementById('netMarginPercent').value = (result.toFixed(2));
    }


    var txtFirstNumberValue = document.getElementById('arVal').value;
    var txtSecondNumberValue = document.getElementById('netMarginPercent').value;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue);
    if (!isNaN(result)) {

        document.getElementById('roiCalculation').value = (result.toFixed(2));
    }

    var txtFirstNumberValue = document.getElementById('roiPlanPercent').value;
    var txtSecondNumberValue = document.getElementById('roiCalculation').value;
    var txtThirdNumberValue = document.getElementById('niVal').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = (((parseFloat(txtFirstNumberValue) - parseFloat(txtSecondNumberValue)) * parseFloat(txtThirdNumberValue)) / 12) / 100;
    if (!isNaN(result)) {

        document.getElementById('rdsSubsidyEstimated').value = Math.ceil(result.toFixed(2));
    }
}

function calcGrossExp() {
    var reExpense = document.getElementById('reExpense').value;
    var salesmanExpense = document.getElementById('salesmanExpense').value;
    var indirectExpense = document.getElementById('indirectExpense').value;

    var totGrossExp = Number(reExpense) + Number(salesmanExpense) + Number(indirectExpense);
    if (!isNaN(totGrossExp)) {

        document.getElementById('grossExpenditure').value = Math.ceil(totGrossExp.toFixed(2));
    }

    var geOut = document.getElementById('geOut').value;
    var grossExpenditure = document.getElementById('grossExpenditure').value;

    var netMargin = Number(grossExpenditure) - Number(geOut);
    if (!isNaN(netMargin)) {

        document.getElementById('netMargin').value = Math.ceil(netMargin.toFixed(2));
    }

}

function calGrossInvestment() {
    var stockValueNormTotal = document.getElementById('stockValueNormTotal').value;
    var cvNormTot = document.getElementById('cvNormTot').value;

    var totGrossInvestment = Number(stockValueNormTotal) + Number(cvNormTot);
    document.getElementById('giVal').value = Math.ceil(totGrossInvestment.toFixed(2));


    var comCreditVal = document.getElementById('comCreditVal').value;
    var niVal = Math.ceil(totGrossInvestment.toFixed(2)) - Number(comCreditVal);
    document.getElementById('comCreditVal').value = niVal;

}

function calcTotalMarketDiscount() {
    var salesGenRetail = document.getElementById('salesGenRetail').value;
    var salesKeyOutlet = document.getElementById('salesKeyOutlet').value;
    var salesWholesale = document.getElementById('salesWholesale').value;
    var salesOther = document.getElementById('salesOther').value;

    var marketDiscCatGenRetail = document.getElementById('marketDiscCatGenRetail').value;
    var marketDiscCatKeyOutlet = document.getElementById('marketDiscCatKeyOutlet').value;
    var marketDiscCatWholesale = document.getElementById('marketDiscCatWholesale').value;
    var marketDiscCatOther = document.getElementById('marketDiscCatOther').value;

    var result = (salesGenRetail * (marketDiscCatGenRetail / 100)) + (salesKeyOutlet * (marketDiscCatKeyOutlet / 100)) +
        (salesWholesale * (marketDiscCatWholesale / 100)) + (salesOther * (marketDiscCatOther / 100));
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcGrossMargin();
    calcGrossExp();
}

$('#marketDiscCatGenRetail').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

    calcTotalMarketDiscount();

});

const input = document.getElementById('unitShareAutomated');
input.addEventListener('input', function () {
    const max = parseInt(input.max);
    const min = 0;
    if (parseInt(input.value) > max) {
        input.value = max;
        var txtunitShareAutomated = document.getElementById('unitShareAutomated').value;
        document.getElementById('unitShareManual').value = (max - txtunitShareAutomated);
    }
    else {
        var txtunitShareAutomated = document.getElementById('unitShareAutomated').value;
        document.getElementById('unitShareManual').value = (100 - txtunitShareAutomated);
    }

    if (parseInt(input.value) < min) {
        input.value = min;
        var txtunitShareAutomated = document.getElementById('unitShareAutomated').value;
        document.getElementById('unitShareManual').value = max;
    }
    else {
        var txtunitShareAutomated = document.getElementById('unitShareAutomated').value;
        document.getElementById('unitShareManual').value = (100 - txtunitShareAutomated);
    }

    var unitShareAutomated = document.getElementById('unitShareAutomated').value;
    var driverAutomated = document.getElementById('driverAutomated').value;
    var helperAutomated = document.getElementById('helperAutomated').value;
    var unitRunningCostAutomated = document.getElementById('unitRunningCostAutomated').value;
    var totalCost = (parseInt(driverAutomated) + parseInt(helperAutomated) + parseInt(unitRunningCostAutomated)) * (parseInt(unitShareAutomated) / 100);
    document.getElementById('totRedAuto').value = totalCost;


    var unitShareManual = document.getElementById('unitShareManual').value;
    var driverManual = document.getElementById('driverManual').value;
    var helperManual = document.getElementById('helperManual').value;
    var unitRunningCostManual = document.getElementById('unitRunningCostManual').value;
    var totalCost = (parseInt(driverManual) + parseInt(helperManual) + parseInt(unitRunningCostManual)) * (parseInt(unitShareManual) / 100);
    document.getElementById('totRedManual').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;
    nofManual = nofManual == 0 ? 1 : nofManual;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    nofAutomated = nofAutomated == 0 ? 1 : nofAutomated;

    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
});

$('#totUnit').on('input', function (e) {
    let totRedManual = document.getElementById('totRedManual').value;
    let totRedAuto = document.getElementById('totRedAuto').value;

    document.getElementById('totUnit').value = (totRedManual + totRedAuto);

})

$('#unitShareManual').on('input', function (e) {
    var unitShareManual = document.getElementById('unitShareManual').value;
    var driverManual = document.getElementById('driverManual').value;
    var helperManual = document.getElementById('helperManual').value;
    var unitRunningCostManual = document.getElementById('unitRunningCostManual').value;

    var totalCost = (parseInt(driverManual) + parseInt(helperManual) + parseInt(unitRunningCostManual)) * (parseInt(unitShareManual) / 100);
    document.getElementById('totRedManual').value = totalCost;

    let totRedManual = document.getElementById('totRedManual').value;
    let nofManual = document.getElementById('nofManual').value;

    let totRedAuto = document.getElementById('totRedAuto').value;
    let nofAutomated = document.getElementById('nofAutomated').value;
    document.getElementById('totUnit').value = (totRedManual * nofManual) + (nofAutomated * totRedAuto);
})

var nofAutomated = document.getElementById('nofAutomated');
nofAutomated.addEventListener('input', function () {
    var nofUnits = document.getElementById('nofUnits').value;
    const max = nofUnits; //parseInt(input.max);
    const min = 0; //parseInt(input.max);
    if (parseInt(nofAutomated.value) > max) {
        nofAutomated.value = max;
        var nofUnits = document.getElementById('nofUnits').value;
        document.getElementById('nofManual').value = (max - nofAutomated.value);
    }
    else {
        var txtunitShareAutomated = document.getElementById('nofUnits').value;
        var txtnofAutomated = document.getElementById('nofAutomated').value;
        document.getElementById('nofManual').value = (txtunitShareAutomated - txtnofAutomated);
    }

    if (parseInt(nofAutomated.value) < min) {
        nofAutomated.value = min;
        document.getElementById('nofManual').value = max;
    }
    else {
        var txtunitShareAutomated = document.getElementById('nofUnits').value;
        var txtnofAutomated = document.getElementById('nofAutomated').value;
        document.getElementById('nofManual').value = (txtunitShareAutomated - txtnofAutomated);
    }
});

var nofExclusive = document.getElementById('nofExclusive');
nofExclusive.addEventListener('input', function () {
    var txtnofUnits = document.getElementById('nofUnits').value;
    const max = txtnofUnits; //parseInt(input.max);
    const min = 0; //parseInt(input.max);
    if (parseInt(nofExclusive.value) > max) {
        nofExclusive.value = max;
        var txtnofUnits = document.getElementById('nofUnits').value;
        document.getElementById('nofShared').value = (max - nofExclusive.value);
    }
    else {
        var txtnofUnits = document.getElementById('nofUnits').value;
        var txtnofExclusive = document.getElementById('nofExclusive').value;
        document.getElementById('nofShared').value = (txtnofUnits - txtnofExclusive);
    }

    if (parseInt(nofExclusive.value) < min) {
        nofExclusive.value = min;
        document.getElementById('nofShared').value = max;
    }
    else {
        var txtnofUnits = document.getElementById('nofUnits').value;
        var txtnofExclusive = document.getElementById('nofExclusive').value;
        document.getElementById('nofShared').value = (txtnofUnits - txtnofExclusive);
    }
});

$('#marketDiscCatKeyOutlet').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }
    calcTotalMarketDiscount();
});

$('#marketDiscCatWholesale').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }
    calcTotalMarketDiscount();
});

$('#marketDiscCatOther').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('salesGenRetail').value;
    var txtSecondNumberValue = document.getElementById('marketDiscCatGenRetail').value;
    var txtThirdNumberValue = document.getElementById('salesKeyOutlet').value;
    var txtFourthNumberValue = document.getElementById('marketDiscCatKeyOutlet').value;

    var txtFifthNumberValue = document.getElementById('salesWholesale').value;
    var txtSixthNumberValue = document.getElementById('marketDiscCatWholesale').value;
    var txtSeventhNumberValue = document.getElementById('salesOther').value;
    var txtEightNumberValue = document.getElementById('marketDiscCatOther').value;
    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;
    if (txtFourthNumberValue == "")
        txtFourthNumberValue = 0;

    if (txtFifthNumberValue == "")
        txtFifthNumberValue = 0;
    if (txtSixthNumberValue == "")
        txtSixthNumberValue = 0;
    if (txtSeventhNumberValue == "")
        txtSeventhNumberValue = 0;
    if (txtEightNumberValue == "")
        txtEightNumberValue = 0;

    var result = parseFloat(txtFirstNumberValue * txtSecondNumberValue / 100) + parseFloat(txtThirdNumberValue * txtFourthNumberValue / 100) + parseFloat(txtFifthNumberValue * txtSixthNumberValue / 100) + parseFloat(txtSeventhNumberValue * txtEightNumberValue / 100);
    if (!isNaN(result)) {

        document.getElementById('tmDiscount').value = Math.ceil(result.toFixed(2));
    }

});

$('#indirectCost').on('input', function (e) {
    var indirectCost = document.getElementById('indirectCost').value;
    document.getElementById('indirectExpense').value = indirectCost;
    calcGrossExp();
})


$('#roiPlanPercent').on('input', function (e) {
    var txtFirstNumberValue = document.getElementById('roiPlanPercent').value;
    var txtSecondNumberValue = document.getElementById('roiCalculation').value;
    var txtThirdNumberValue = document.getElementById('niVal').value;

    if (txtFirstNumberValue == "")
        txtFirstNumberValue = 0;
    if (txtSecondNumberValue == "")
        txtSecondNumberValue = 0;
    if (txtThirdNumberValue == "")
        txtThirdNumberValue = 0;

    var result = ((parseFloat(txtFirstNumberValue) - parseFloat(txtSecondNumberValue)) * parseFloat(txtThirdNumberValue) / 12) / 100;
    if (!isNaN(result)) {

        document.getElementById('rdsSubsidyEstimated').value = Math.ceil(result.toFixed(2));
    }
    calcTotalMarketDiscount();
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

function calcSubsidyPerc() {
    var tmsOut = document.getElementById('tmsOut').value;
    var rdsSubsidyProposed = document.getElementById('rdsSubsidyProposed').value;

    var subsidyPerc = (rdsSubsidyProposed / tmsOut) * 100;

    document.getElementById('subsidyPerc').value = Math.round(subsidyPerc, 0);

    if (Math.round(subsidyPerc, 0) > 7) {
        $('#subsidyPerc').css("color", "red");
        $("#subsidyPerc").css("borderColor", "red");
    }
    else {
        $('#subsidyPerc').css("color", "");
        $("#subsidyPerc").css("borderColor", "");
    }
}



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


