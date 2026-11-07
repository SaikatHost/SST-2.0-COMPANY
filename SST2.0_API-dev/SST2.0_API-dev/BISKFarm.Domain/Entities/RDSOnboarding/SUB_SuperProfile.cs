using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class SUB_SuperProfile
    {
       
        public int rdsSuperProfileId { get; set; } = 0;

        [Key]
        public int subProfileId { get; set; }
        public string? FormStatus { get; set; }
        public int? CurrentStep { get; set; } = 1;

        public string? rdsSuperName { get; set; } = string.Empty;
        public string? principalCo { get; set; } = string.Empty;
        public string? nameOfProp1 { get; set; } = string.Empty;
        public string? nameOfProp2 { get; set; } = string.Empty;
        public string? residenceAddress1 { get; set; } = string.Empty;
        public string? residenceAddress2 { get; set; } = string.Empty;
        public string? contactNo1 { get; set; } = string.Empty;
        public string? contactNo2 { get; set; } = string.Empty;
        public string? emailAddress { get; set; } = string.Empty;
        public int? closingDayId { get; set; } = 0;
        public string? officeAddress { get; set; } = string.Empty;
        public string? pinCode { get; set; } = string.Empty;
        public string? town { get; set; } = string.Empty;
        public string? district { get; set; } = string.Empty;
        public string? state { get; set; } = string.Empty;
        public string? townCode { get; set; } = string.Empty;
        public string? soName { get; set; } = string.Empty;
        public string? populationOfTown { get; set; } = string.Empty;

        public decimal? expectedMonthlyBusiness { get; set; } = 0;

        public int? nofMarketsLocalTown { get; set; } = 0;
        public int? nofExTown { get; set; } = 0;
        public int? nofRoutesLocalTown { get; set; } = 0;
        public int? nofRoutesExTown { get; set; } = 0;
        public string? totNofRoutes { get; set; } = string.Empty;
        public string? totNofMarkets { get; set; } = string.Empty;

        public string? godownAddress { get; set; } = string.Empty;
        public int? nofDeliveryUnit { get; set; } = 0;
        public string? areaOfGodown { get; set; } = string.Empty;

        public int? secondaryOrderBillingSytem { get; set; } = 0;
        public int? dms { get; set; } = 0;
        public int? nonDms { get; set; } = 0;
        public int? unitDetailsManual { get; set; } = 0;
        public int? unitDetailsMechanical { get; set; } = 0;

        public int? scheduleDayOfPrimaryInvoicing { get; set; } = 0;
        public int? expectedNofInvoices { get; set; } = 0;
        public decimal? valuePerOrder { get; set; } = 0;
        public decimal? cbbPerOrder { get; set; } = 0;
        public string? areaOfOp { get; set; } = string.Empty;

        public int? inventoryNormPlan { get; set; } = 0;
        public int? marketCreditPlan { get; set; } = 0;

        public bool? rdIvst { get; set; } = false;
        public int? nofDSIRSPlanned { get; set; } = 0;
        public int? nofMandays { get; set; } = 0;
        public string? asmComment { get; set; } = string.Empty;
        public string? bmFeedback { get; set; } = string.Empty;

        public int? yearOfEstablishment { get; set; } = 0;

        public string? gst { get; set; } = string.Empty;
        public int? woGST { get; set; } = 0;
        public string? panCard { get; set; } = string.Empty;
        public string? fssai { get; set; } = string.Empty;

        public string? bankName { get; set; } = string.Empty;
        public string? branchName { get; set; } = string.Empty;
        public string? accNo { get; set; } = string.Empty;
        public string? ifsc { get; set; } = string.Empty;
        public string? branchAddress { get; set; } = string.Empty;
        public int? typeOfAC { get; set; } = 0;

        public int? paymentMode { get; set; } = 0;
        public int? transitDay { get; set; } = 0;

        public int? typeOfOwnership { get; set; } = 0;

        public string? personIncharge { get; set; } = string.Empty;
        public string? mobileNofPersonIncharge { get; set; } = string.Empty;
        public string? sourceOfFund { get; set; } = string.Empty;

        public int? recommendedBy { get; set; } = 0;
        public int? approvedBy { get; set; } = 0;
        public int? acceptedBy { get; set; } = 0;

        public int? unitDetails { get; set; } = 0;

        public int? depot_id { get; set; } = 0;
        public DateTime? start_date { get; set; }
        public string? region { get; set; } = string.Empty;
        public int? price_list_id { get; set; } = 0;
        public string? tax_category_list { get; set; } = string.Empty;
        public string? so_head_qtr { get; set; } = string.Empty;

        public decimal? distanceFromSuper { get; set; } = 0;

        public int? replacementType { get; set; } = 0;

        public int? SUBCHANNELTYPE { get; set; } = 0;

        public int? sub_id { get; set; } = 0;

        public string? soId { get; set; } = string.Empty;
        public string? UserCode { get; set; } = string.Empty;
        public int? channel_Type { get; set; } = 0;
        public DateTime? dateOfEntry { get; set; } = DateTime.MinValue;
        public bool? rdApproved { get; set; } = false;
        public string? townClass { get; set; } = string.Empty;
        public DateTime FST_USER_ENTRY_DATETIME { get; set; } = DateTime.MinValue;

        public DateTime SEC_USER_ENTRY_DATETIME { get; set; }
        public DateTime THRD_USER_ENTRY_DATETIME { get; set; }

        public string? SEC_USER_CODE { get; set; }
        public string? SEC_USER_GROUP_CODE { get; set; }
        public bool? SEC_USER_ENTRY_STATUS { get; set; }
        public string? SEC_USER_REMARKS { get; set; }

        public string? THRD_USER_CODE { get; set; }
        public string? THRD_USER_GROUP_CODE { get; set; }
        public bool? THRD_USER_ENTRY_STATUS { get; set; }
        public string? THRD_USER_REMARKS { get; set; }

        public int? replacementRDS { get; set; } = 0;

        public int? soHeadQuartertype { get; set; } = 0;
    }
}