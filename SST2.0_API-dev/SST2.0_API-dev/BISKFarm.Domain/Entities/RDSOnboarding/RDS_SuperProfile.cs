using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    /*
    public class RDS_SuperProfile
    {
        [Key]
        public int rdsSuperProfileId { get; set; }

        public string? principalCo { get; set; }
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
        public string? district { get; set; }
        public string? state { get; set; }
        public string? townCode { get; set; }
        public int? soHeadQuarterId { get; set; }
        public string? soName { get; set; }
        public int? reasonForAppointment { get; set; }
        public decimal? expectedMonthlyBusiness { get; set; }
        public int? nofMarketsLocalTown { get; set; }
        public int? nofExTown { get; set; }
        public int? nofRoutesLocalTown { get; set; }
        public int? nofRoutesExTown { get; set; }
        public string? godownAddress { get; set; }
        public int? nofDeliveryUnit { get; set; }
        public int? unitDetails { get; set; }
        public int? secondaryOrderBillingSytem { get; set; }
        public string? areaOfGodown { get; set; }
        public int? unitDetailsMechanical { get; set; } = 0;
        public int? unitDetailsManual { get; set; } = 0;
        public string? dms { get; set; }    
        public int? nonDms { get; set; } = 0;
        public string? scheduleDayOfPrimaryInvoicing { get; set; }
        public int? expectedNofInvoices { get; set; }
        public decimal? valuePerOrder { get; set; }
        public decimal? cbbPerOrder { get; set; }
        public string? areaOfOp { get; set; }
        public int? inventoryNormPlan { get; set; }
        public int? marketCreditPlan { get; set; }
        public bool? rdIvst { get; set; }
        public bool? rdsSubsidyReq { get; set; }
        public int? nofDSIRSPlanned { get; set; }
        public int? nofMandays { get; set; }
        public string? asmComment { get; set; }
        public string? bmFeedback { get; set; }
        public int? yearOfEstablishment { get; set; }
        public string? gst { get; set; }
        public string? panCard { get; set; }
        public string? fssai { get; set; }
        public string? bankName { get; set; }
        public string? branchName { get; set; }
        public string? accNo { get; set; }
        public string? ifsc { get; set; }
        public int? typeOfAC { get; set; }
        public int? paymentMode { get; set; }
        public int? transitDay { get; set; }
        public int? typeOfOwnership { get; set; }
        public string? personIncharge { get; set; }
        public string? mobileNofPersonIncharge { get; set; }
        public string? sourceOfFund { get; set; }
        public int? recommendedBy { get; set; } = 0;
        public int? approvedBy { get; set; }= 0;
        public int? acceptedBy { get; set; } = 0;
     
        public DateTime? dateOfEntry { get; set; }
        public string? branchAddress { get; set; }
        public string? populationOfTown { get; set; }
        public string? totNofRoutes { get; set; }
        public string? totNofMarkets { get; set; }
        public string? replacementRDSId { get; set; }
        public string? UserCode { get; set; }
        public string? soId { get; set; }
        public bool? rdApproved { get; set; } = false;
        public DateTime FST_USER_ENTRY_DATETIME { get; set; }
        public string? SEC_USER_GROUP_CODE { get; set; }
        public string? SEC_USER_CODE { get; set; }
        public DateTime SEC_USER_ENTRY_DATETIME { get; set; }
        public bool? SEC_USER_ENTRY_STATUS { get; set; }
        public string? SEC_USER_REMARKS { get; set; }
        public string? THRD_USER_GROUP_CODE { get; set; }
        public string? THRD_USER_CODE { get; set; }
        public DateTime THRD_USER_ENTRY_DATETIME { get; set; }
        public bool? THRD_USER_ENTRY_STATUS { get; set; }
        public string? THRD_USER_REMARKS { get; set; }
        public string? ApprovalStatus { get; set; }
        public string? rdsSuperName { get; set; }
        public string? ApprovalStatus_Business { get; set; }
        public int? channel_Type { get; set; }
        public string? townClass { get; set; }
        public long? ACT_RTM_SALESMAN_SALARY { get; set; }
        public string? POP_GROUP { get; set; }
        public long? SALESMAN_SALARY { get; set; }
        public int? isFormSubmited { get; set; }
    }
    */
    public class RDS_SuperProfile
    {
        [Key]
        public int rdsSuperProfileId { get; set; } = 0;
        public int? FormStatus { get; set; } = 0;
        public int? CurrentStep { get; set; } = 1;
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
        public int? soHeadQuarterId { get; set; } = 0;
        public string? soName { get; set; } = string.Empty;
        public int? reasonForAppointment { get; set; } = 0;
        public decimal? expectedMonthlyBusiness { get; set; } = 0;
        public int? nofMarketsLocalTown { get; set; } = 0;
        public int? nofExTown { get; set; } = 0;
        public int? nofRoutesLocalTown { get; set; } = 0;
        public int? nofRoutesExTown { get; set; } = 0;
        public string? godownAddress { get; set; } = string.Empty;
        public int? nofDeliveryUnit { get; set; } = 0;
        public int? unitDetails { get; set; } = 0;
        public int? secondaryOrderBillingSytem { get; set; } = 0;
        public string? areaOfGodown { get; set; } = string.Empty;
        public int? unitDetailsMechanical { get; set; } = 0;
        public int? unitDetailsManual { get; set; } = 0;
        public string? dms { get; set; } = string.Empty;
        public int? nonDms { get; set; } = 0;
        public string? scheduleDayOfPrimaryInvoicing { get; set; } = string.Empty;
        public int? expectedNofInvoices { get; set; } = 0;
        public decimal? valuePerOrder { get; set; } = 0;
        public decimal? cbbPerOrder { get; set; } = 0;
        public string? areaOfOp { get; set; } = string.Empty;
        public int? inventoryNormPlan { get; set; } = 0;
        public int? marketCreditPlan { get; set; } = 0;
        public bool? rdIvst { get; set; } = false;
        public bool? rdsSubsidyReq { get; set; } = false;
        public int? nofDSIRSPlanned { get; set; } = 0;
        public int? nofMandays { get; set; } = 0;
        public string? asmComment { get; set; } = string.Empty;
        public string? bmFeedback { get; set; } = string.Empty;
        public int? yearOfEstablishment { get; set; } = 0;
        public string? gst { get; set; } = string.Empty;
        public string? panCard { get; set; } = string.Empty;
        public string? fssai { get; set; } = string.Empty;
        public string? bankName { get; set; } = string.Empty;
        public string? branchName { get; set; } = string.Empty;
        public string? accNo { get; set; } = string.Empty;
        public string? ifsc { get; set; } = string.Empty;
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

        public DateTime? dateOfEntry { get; set; } = DateTime.MinValue;
        public string? branchAddress { get; set; } = string.Empty;
        public string? populationOfTown { get; set; } = string.Empty;
        public string? totNofRoutes { get; set; } = string.Empty;
        public string? totNofMarkets { get; set; } = string.Empty;
        public string? replacementRDSId { get; set; } = string.Empty;
        public string? UserCode { get; set; } = string.Empty;
        public string? soId { get; set; } = string.Empty;
        public bool? rdApproved { get; set; } = null;
        public DateTime FST_USER_ENTRY_DATETIME { get; set; } = DateTime.MinValue;
        public string? SEC_USER_GROUP_CODE { get; set; } = string.Empty;
        public string? SEC_USER_CODE { get; set; } = string.Empty;
        //public DateTime SEC_USER_ENTRY_DATETIME { get; set; } = DateTime.MinValue;
        public DateTime? SEC_USER_ENTRY_DATETIME { get; set; }

        public Nullable<bool> SEC_USER_ENTRY_STATUS { get; set; }=null;
        public string? SEC_USER_REMARKS { get; set; } = string.Empty;
        public string? THRD_USER_GROUP_CODE { get; set; } = string.Empty;
        public string? THRD_USER_CODE { get; set; } = string.Empty;
        //public DateTime THRD_USER_ENTRY_DATETIME { get; set; } = DateTime.MinValue;

        public DateTime? THRD_USER_ENTRY_DATETIME { get; set; }
        public bool? THRD_USER_ENTRY_STATUS { get; set; } = false;
        public string? THRD_USER_REMARKS { get; set; } = string.Empty;
        public string? ApprovalStatus { get; set; } = string.Empty;
        public string? rdsSuperName { get; set; } = string.Empty;
        public string? ApprovalStatus_Business { get; set; } = string.Empty;
        public int? channel_Type { get; set; } = 0;
        public string? townClass { get; set; } = string.Empty;
        public long? ACT_RTM_SALESMAN_SALARY { get; set; } = 0;
        public string? POP_GROUP { get; set; } = string.Empty;
        public long? SALESMAN_SALARY { get; set; } = 0;
        public int? isFormSubmited { get; set; } = 0;
       
    }

}
