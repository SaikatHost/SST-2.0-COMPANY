using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SST2GetDataViewRdsSuperProfileListResponseModel
    {
        public string? ZONE_STATE { get; set; }
        public string? BM_NAME { get; set; }
        public string? ASM_NAME { get; set; }
        public string? SO_NAME { get; set; }
        public int rdsSuperProfileId { get; set; }
        public string? rdsSuperName { get; set; }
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
        public int channel_Type { get; set; }
        public string? townCode { get; set; }
        public string? soHeadQuarterId { get; set; }
        public string? soName { get; set; }
        public string? reasonForAppointment { get; set; }
        public decimal? expectedMonthlyBusiness { get; set; }
        public int? nofMarketsLocalTown { get; set; }
        public int? nofExTown { get; set; }
        public int? nofRoutesLocalTown { get; set; }
        public int? nofRoutesExTown { get; set; }
        public string? godownAddress { get; set; }
        public int? nofDeliveryUnit { get; set; }
        public int? secondaryOrderBillingSytem { get; set; }
        public string? areaOfGodown { get; set; }
        public int? unitDetailsMechanical { get; set; }
        public int? unitDetailsManual { get; set; }
        public string? dms { get; set; }
        public int? nonDms { get; set; }
        public int? scheduleDayOfPrimaryInvoicing { get; set; }
        public int? expectedNofInvoices { get; set; }
        public decimal? valuePerOrder { get; set; }
        public decimal? cbbPerOrder { get; set; }
        public int? areaOfOp { get; set; }
        public int? inventoryNormPlan { get; set; }
        public int? marketCreditPlan { get; set; }
        public string? rdIvst { get; set; }
        public string? rdsSubsidyReq { get; set; }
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
        public int? sourceOfFund { get; set; }
        public int? recommendedBy { get; set; }
        public int? approvedBy { get; set; }
        public DateTime? acceptedBy { get; set; }
        public DateTime? dateOfEntry { get; set; }
        public string? branchAddress { get; set; }
        public int? populationOfTown { get; set; }
        public int? totNofRoutes { get; set; }
        public int? totNofMarkets { get; set; }
        public int? replacementRDSId { get; set; }
        public string? UserCode { get; set; }
        public int? soId { get; set; }
        public int? rdApproved { get; set; }
        public DateTime? FST_USER_ENTRY_DATETIME { get; set; }
        public string? SEC_USER_GROUP_CODE { get; set; }
        public string? SEC_USER_CODE { get; set; }
        public DateTime? SEC_USER_ENTRY_DATETIME { get; set; }
        public int? SEC_USER_ENTRY_STATUS { get; set; }
        public string? SEC_USER_REMARKS { get; set; }
        public string? THRD_USER_GROUP_CODE { get; set; }
        public string? THRD_USER_CODE { get; set; }
        public DateTime? THRD_USER_ENTRY_DATETIME { get; set; }
        public int? THRD_USER_ENTRY_STATUS { get; set; }
        public string THRD_USER_REMARKS { get; set; }
        public string DOC_PATH { get; set; }
        public string ApprovalStatus { get; set; }
        public string ApprovalStatus_Business { get; set; }
        public int? ACT_RDS_ID { get; set; }
    }

}
