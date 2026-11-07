using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Subsidy
{
    public class SubsidyRequest
    {
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public string? USERTYPE { get; set; }
        public string? USER_CODE { get; set; }

        public string? SO_ID { get; set; }
        public int RDS_ID { get; set; }

    }

    public class ApproveRejectRequest
    {
        public int _id { get; set; }
        public int _approved { get; set; }
        public string? _remarks { get; set; }
        public decimal _approveAmount { get; set; }
        public string? _role { get; set; }
        public int APPROVER_LEVEL { get; set; }

        public string? USER_CODE { get; set; }
        public string? USERTYPE { get; set; }
    }

    public class RtmRequest
    {
        public string? VIEW_TYPE { get; set; }
        public int? POPULATION { get; set; }
        public string? REGION { get; set; }
        public string? SALESMAN_TYPE { get; set; }
        public int? RDS_ID { get; set; }
        public int? SO_ID { get; set; }

        public string? USP_USER_IDN { get; set; }
        public string? USP_GROUP_CODE { get; set; }
    }

    public class SubsidyManagementSys_Data
    {
        public int rds_id { get; set; }
        public DateTime? start_date { get; set; }
        public string? appointment_mnyr { get; set; }
        public string? town { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }
        public decimal? salesGenRetail { get; set; }
        public decimal? salesKeyOutlet { get; set; }
        public decimal? salesWholesale { get; set; }
        public decimal? salesOther { get; set; }
        public decimal? stockDayNormTotal { get; set; }
        public decimal? stockValueNormTotal { get; set; }
        public decimal? marketDiscCatGenRetail { get; set; }
        public decimal? marketDiscCatKeyOutlet { get; set; }
        public decimal? marketDiscCatWholesale { get; set; }
        public decimal? marketDiscCatOther { get; set; }
        public int? outletsGR { get; set; }
        public int? outletsKO { get; set; }
        public int? outletsW { get; set; }
        public int? outletsO { get; set; }
        public decimal? cdNormGR { get; set; }
        public decimal? cdNormKO { get; set; }
        public decimal? cdNormW { get; set; }
        public decimal? cdNormO { get; set; }
        public decimal? cvNormGR { get; set; }
        public decimal? cvNormKO { get; set; }
        public decimal? cvNormW { get; set; }
        public decimal? cvNormO { get; set; }
        public decimal? com1Tot { get; set; }
        public decimal? com2Tot { get; set; }
        public decimal? othersTot { get; set; }
        public int? routesWeekly { get; set; }
        public int? routesFortNight { get; set; }
        public int? outletsWeekly { get; set; }
        public int? outletsFortNight { get; set; }
        public decimal? salesWeekly { get; set; }
        public decimal? salesFortNight { get; set; }
        public decimal? ourShareOfBusiness { get; set; }
        public int? nofUnits { get; set; }
        public int? nofAutomated { get; set; }
        public int? nofManual { get; set; }
        public int? nofExclusive { get; set; }
        public int? nofShared { get; set; }
        public decimal? unitShareAutomated { get; set; }
        public decimal? unitShareManual { get; set; }
        public int? driverAutomated { get; set; }
        public int? driverManual { get; set; }
        public int? helperAutomated { get; set; }
        public int? helperManual { get; set; }
        public decimal? unitRunningCostAutomated { get; set; }
        public decimal? unitRunningCostManual { get; set; }
        public decimal? salesmanSalary { get; set; }
        public decimal? salesmanTA { get; set; }
        public decimal? godownAmount { get; set; }
        public string? godownRemarks { get; set; }
        public decimal? computerAmount { get; set; }
        public string? computerRemarks { get; set; }
        public decimal? officeAmount { get; set; }
        public string? officeRemarks { get; set; }
        public decimal? overheadAmount { get; set; }
        public string? overheadRemarks { get; set; }
        public decimal? accountingAmount { get; set; }
        public string? accountingRemarks { get; set; }
        public decimal? sundryAmount { get; set; }
        public string? sundryRemarks { get; set; }
        public decimal? siVal { get; set; }
        public int? siDays { get; set; }
        public decimal? siNorm { get; set; }
        public decimal? moVal { get; set; }
        public int? moDays { get; set; }
        public decimal? moNorm { get; set; }
        public decimal? claimsVal { get; set; }
        public int? claimsDays { get; set; }
        public decimal? claimsNorm { get; set; }
        public decimal? comCreditVal { get; set; }
        public decimal? roiPlanPercent { get; set; }
        public decimal? rdsSubsidyApproved { get; set; }
        public string? recommended { get; set; }
        public string? accepted { get; set; }
        public string? approved { get; set; }
        public decimal? rdsSubsidyProposed { get; set; }
        public decimal? salesTot { get; set; }
        public int? outletsTot { get; set; }
        public decimal? cdNormTot { get; set; }
        public decimal? cvNormTot { get; set; }
        public decimal? comTot { get; set; }
        public int? routesTot { get; set; }
        public int? outletsTotal { get; set; }
        public decimal? salesTotal { get; set; }
        public int? totRedAuto { get; set; }
        public int? totRedManual { get; set; }
        public int? totUnit { get; set; }
        public decimal? dsCost { get; set; }
        public decimal? totExpenditure { get; set; }
        public decimal? indirectCost { get; set; }
        public decimal? giVal { get; set; }
        public decimal? niVal { get; set; }
        public decimal? arVal { get; set; }
        public int? giDays { get; set; }
        public decimal? giNorm { get; set; }
        public decimal? tmsOut { get; set; }
        public decimal? marginPercent { get; set; }
        public decimal? giOut { get; set; }
        public decimal? tmDiscount { get; set; }
        public decimal? geOut { get; set; }
        public decimal? reExpense { get; set; }
        public decimal? salesmanExpense { get; set; }
        public decimal? indirectExpense { get; set; }
        public decimal? grossExpenditure { get; set; }
        public decimal? netMargin { get; set; }
        public decimal? netMarginPercent { get; set; }
        public decimal? roiCalculation { get; set; }
        public decimal? rdsSubsidyEstimated { get; set; }
        public string? tmsRemarks { get; set; }
        public string? marginRemarks { get; set; }
        public string? giRemarks { get; set; }
        public string? tmRemarks { get; set; }
        public int? replacementRDSId { get; set; }
        public string? rdApproved { get; set; }
        public string? replacementRDSNameId { get; set; }
        public string? pinCode { get; set; }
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
        public string? THRD_USER_REMARKS { get; set; }
        public int? town_Population { get; set; }
        public string? town_classification { get; set; }
        public string? pop_group { get; set; }

        // Additional properties for email/SMS
        public string? RDS_NAME { get; set; }
    }
}
