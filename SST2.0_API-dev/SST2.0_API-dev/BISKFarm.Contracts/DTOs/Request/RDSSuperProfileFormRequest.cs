using Microsoft.AspNetCore.Http;

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class RDSSuperProfileFormRequest
    {
        public int formNo { get; set; }

        public int formStatus { get; set; }
        public int currentStep { get; set; }
        public RDSSuperProfileForm_1 rDSSuperProfileForm_1 { get; set; } = new RDSSuperProfileForm_1();
        public RDSSuperProfileForm_2 rDSSuperProfileForm_2 { get; set; } = new RDSSuperProfileForm_2();
        public RDSSuperProfileForm_3 rDSSuperProfileForm_3 { get; set; } = new RDSSuperProfileForm_3();
        public List<RDSSuperProfile_CurrentBusinessDetails> rDS_SuperProfile_CurrentBusinessDetailsList { get; set; } = new List<RDSSuperProfile_CurrentBusinessDetails>();
        public RDSSuperProfileForm_5 rDSSuperProfileForm_5 { get; set; } = new RDSSuperProfileForm_5();
        public RDSSuperProfileForm_6 rDSSuperProfileForm_6 { get; set; } = new RDSSuperProfileForm_6();
        public RDSSuperProfileForm_7 rDSSuperProfileForm_7 { get; set; } = new RDSSuperProfileForm_7();
        public List<RDSSuperProfile_RouteSubStockist> rDS_SuperProfile_RouteSubStockistList { get; set; } = new List<RDSSuperProfile_RouteSubStockist>();   



    }
    public class RDSSuperProfileFormRequests
    {
        public string? rDSSuperProfileFormRequest { get; set; }
        public IFormFile? PAN { get; set; }
        public IFormFile? FSSAI { get; set; }
        public IFormFile? GST { get; set; }
        public IFormFile? BANK { get; set; }
        public IFormFile? DOC { get; set; }
    }
    public class RDSSUPER_PROFILE_DOC
    {
        public int RDSSUPERPROFILEID { get; set; }
        public string? IMAGETYPE { get; set; } = string.Empty;

        public string? IMAGEPATH { get; set; } = string.Empty;
    }
    public class RDSSuperProfileForm_1 : RDScommon
    {
      
        public int rdsSuperProfileId { get; set; }
        public string? principalCo { get; set; }
        public string? rdsSuperName { get; set; }

        public DateTime? dateOfEntry { get; set; }
        public string? nameOfProp1 { get; set; }
        public string? nameOfProp2 { get; set; }
        public string? residenceAddress1 { get; set; }
        public string? residenceAddress2 { get; set; }
        public string? contactNo1 { get; set; }
        public string? contactNo2 { get; set; }
        public string? emailAddress { get; set; }
        public int? closingDayId { get; set; }
        public string? officeAddress { get; set; }
        public string? pinCode { get; set; }
        public string? town { get; set; }
        public string? townCode { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }
        public string? region { get; set; }
        public int? soHeadQuarterId { get; set; }
        public int? channel_Type { get; set; }
        public bool? rdApproved { get; set; } = null;
    }
    public class RDSSuperProfileForm_2
    {
        public int rdsSuperProfileId { get; set; }
        public int? reasonForAppointment { get; set; }
        public string? replacementRDSId { get; set; }
        public string? populationOfTown { get; set; }
        public string? townClass { get; set; }
        public decimal? expectedMonthlyBusiness { get; set; }
        public int? nofMarketsLocalTown { get; set; }
        public int? nofExTown { get; set; }
        public string? totNofRoutes { get; set; }
        public int? nofRoutesLocalTown { get; set; }
        public int? nofRoutesExTown { get; set; }
        public string? totNofMarkets { get; set; }
        public string? POP_GROUP { get; set; }
        public long? SALESMAN_SALARY { get; set; }
    }
    public class RDSSuperProfileForm_3
    {
        public int rdsSuperProfileId { get; set; }
        public string? godownAddress { get; set; }

        public string? areaOfGodown { get; set; }

        public int? nofDeliveryUnit { get; set; }

        public int? unitDetails { get; set; }

        public int? secondaryOrderBillingSytem { get; set; }

        public string? dms { get; set; }
    }
    public class RDSSuperProfileForm_5
    {
        public int rdsSuperProfileId { get; set; }
        public string? scheduleDayOfPrimaryInvoicing { get; set; }

        public int? expectedNofInvoices { get; set; }

        public decimal? valuePerOrder { get; set; }

        public decimal? cbbPerOrder { get; set; }

        public int? inventoryNormPlan { get; set; }

        public int? marketCreditPlan { get; set; }

        public string? areaOfOp { get; set; }
        public bool? rdIvst { get; set; }
        public bool? rdsSubsidyReq { get; set; }
        public int? nofDSIRSPlanned { get; set; }

        public int? nofMandays { get; set; }

        public string? asmComment { get; set; }

        public string? bmFeedback { get; set; }
    }
    public class RDSSuperProfileForm_6
    {
        public int rdsSuperProfileId { get; set; }
        public int? yearOfEstablishment { get; set; }

        public int? typeOfOwnership { get; set; }  // consider using enum for types

        public string? gst { get; set; }

        public string? personIncharge { get; set; }

        public string? panCard { get; set; }

        public string? mobileNofPersonIncharge { get; set; }

        public string? fssai { get; set; }

        public string? sourceOfFund { get; set; }

        public string? bankName { get; set; }

        public string? accNo { get; set; }

        public string? branchName { get; set; }

        public string? ifsc { get; set; }

        public string? branchAddress { get; set; }

        public int? typeOfAC { get; set; }  // account type, consider enum

        public int? paymentMode { get; set; }  // payment mode, consider enum

        public int? transitDay { get; set; }

        public string? ImagePath_PAN { get; set; }
        public string? ImagePath_FSSAI { get; set; }
        public string? ImagePath_GST { get; set; }
        public string? ImagePath_BANK { get; set; }
        public string? ImagePath_DOC { get; set; }
    }
    public class RDSSuperProfileForm_7
    {
        public int rdsSuperProfileId { get; set; }
        public bool? termsAndConditions { get; set; }
        public bool? dataProcessingAndStorage { get; set; }
        public bool? marketingCommunications { get; set; }
        public string? signature { get; set; }
    }

    public class DraftListResponseModel
    {
        public int rdsSuperProfileId { get; set; }
        public string? principalCo { get; set; }
        public string? rdsSuperName { get; set; }
        public DateTime? dateOfEntry { get; set; }
        public int? currentStep { get; set; }
        public string? status { get; set; } = "Draft";
    }
    public class RDSSuperProfile_CurrentBusinessDetails
    {

        public int rdsBusinessDetailsId { get; set; }

        public int rdsSuperProfileId { get; set; }

        public DateTime? dateOfAppointment { get; set; }
        public decimal? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
        public string? distributorForCompany { get; set; }
    }


 
    public class RDSSuperProfile_RouteSubStockist
    {

        public int rdsSuperProfileSubStockistId { get; set; }

        public int? rdsSuperProfileId { get; set; }
        public int? RDS_ID { get; set; }
        public int? ROUTE_ID { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public int? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }

    public class RDScommon
    {
        public string? THRD_USER_REMARKS { get; set; } = string.Empty;
        public string? THRD_USER_CODE { get; set; } = string.Empty;
        public string? THRD_USER_GROUP_CODE { get; set; } = string.Empty;
        public Nullable<bool> THRD_USER_ENTRY_STATUS { get; set; } = null;
        public Nullable<bool> SEC_USER_ENTRY_STATUS { get; set; } = null;
        public string? SEC_USER_REMARKS { get; set; } = string.Empty;
        public string? SEC_USER_CODE { get; set; } = string.Empty;
        public string? SEC_USER_GROUP_CODE { get; set; } = string.Empty;
        public string? UserCode { get; set; } = string.Empty;
        public string? soId { get; set; } = string.Empty;
        public int? isFormSubmited { get; set; } = 0;

    }
}