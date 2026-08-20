using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSSubsidy
{
    public class RDS_BUSINESS_SUBSIDY_MANAGEMENT
    {
        [Key]
        public int rdsBusinessProposalId { get; set; }
        public int rds_id { get; set; }
        public DateTime start_date { get; set; }

        public string? town { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }
        public string? appointment_mnyr { get; set; }

        public decimal salesGenRetail { get; set; }
        public decimal salesKeyOutlet { get; set; }
        public decimal salesWholesale { get; set; }
        public decimal salesOther { get; set; }

        public decimal stockDayNormTotal { get; set; }
        public decimal stockValueNormTotal { get; set; }

        public decimal marketDiscCatGenRetail { get; set; }
        public decimal marketDiscCatKeyOutlet { get; set; }
        public decimal marketDiscCatWholesale { get; set; }
        public decimal marketDiscCatOther { get; set; }

        public decimal outletsGR { get; set; }
        public decimal outletsKO { get; set; }
        public decimal outletsW { get; set; }
        public decimal outletsO { get; set; }

        public decimal cdNormGR { get; set; }
        public decimal cdNormKO { get; set; }
        public decimal cdNormW { get; set; }
        public decimal cdNormO { get; set; }

        public decimal cvNormGR { get; set; }
        public decimal cvNormKO { get; set; }
        public decimal cvNormW { get; set; }
        public decimal cvNormO { get; set; }

        public decimal com1Tot { get; set; }
        public decimal com2Tot { get; set; }
        public decimal othersTot { get; set; }

        public string? routesWeekly { get; set; }
        public string? routesFortNight { get; set; }

        public string? outletsWeekly { get; set; }
        public string? outletsFortNight { get; set; }

        public string? salesWeekly { get; set; }
        public string? salesFortNight { get; set; }

        public string? ourShareOfBusiness { get; set; }

        public string? nofUnits { get; set; }
        public string? nofAutomated { get; set; }
        public string? nofManual { get; set; }
        public string? nofExclusive { get; set; }
        public string? nofShared { get; set; }

        public string? unitShareAutomated { get; set; }
        public string? unitShareManual { get; set; }

        public string? driverAutomated { get; set; }
        public string? driverManual { get; set; }

        public string? helperAutomated { get; set; }
        public string? helperManual { get; set; }

        public string? unitRunningCostAutomated { get; set; }
        public string? unitRunningCostManual { get; set; }

        public decimal salesmanSalary { get; set; }
        public decimal salesmanTA { get; set; }

        public decimal godownAmount { get; set; }
        public string? godownRemarks { get; set; }

        public decimal computerAmount { get; set; }
        public string? computerRemarks { get; set; }

        public decimal officeAmount { get; set; }
        public string? officeRemarks { get; set; }

        public decimal overheadAmount { get; set; }
        public string? overheadRemarks { get; set; }

        public decimal accountingAmount { get; set; }
        public string? accountingRemarks { get; set; }

        public decimal sundryAmount { get; set; }
        public string? sundryRemarks { get; set; }

        public decimal siVal { get; set; }
        public string? siDays { get; set; }
        public string? siNorm { get; set; }

        public decimal moVal { get; set; }
        public string? moDays { get; set; }
        public string? moNorm { get; set; }

        public decimal claimsVal { get; set; }
        public string? claimsDays { get; set; }
        public string? claimsNorm { get; set; }

        public decimal comCreditVal { get; set; }

        public string? roiPlanPercent { get; set; }
        public decimal rdsSubsidyApproved { get; set; }

        public int recommended { get; set; }
        public int accepted { get; set; }
        public int approved { get; set; }

        public decimal rdsSubsidyProposed { get; set; }

        public decimal salesTot { get; set; }
        public decimal outletsTot { get; set; }

        public decimal cdNormTot { get; set; }
        public decimal cvNormTot { get; set; }

        public decimal comTot { get; set; }

        public decimal routesTot { get; set; }
        public decimal outletsTotal { get; set; }

        public decimal salesTotal { get; set; }

        public decimal totRedAuto { get; set; }
        public decimal totRedManual { get; set; }
        public decimal totUnit { get; set; }

        public decimal dsCost { get; set; }
        public decimal totExpenditure { get; set; }

        public decimal indirectCost { get; set; }

        public decimal giVal { get; set; }
        public decimal niVal { get; set; }
        public decimal arVal { get; set; }

        public int giDays { get; set; }
        public int giNorm { get; set; }

        public decimal tmsOut { get; set; }

        public decimal marginPercent { get; set; }

        public decimal giOut { get; set; }
        public decimal tmDiscount { get; set; }

        public decimal geOut { get; set; }
        public decimal reExpense { get; set; }
        public decimal salesmanExpense { get; set; }

        public decimal indirectExpense { get; set; }

        public decimal grossExpenditure { get; set; }

        public decimal netMargin { get; set; }
        public decimal netMarginPercent { get; set; }

        public decimal roiCalculation { get; set; }

        public decimal rdsSubsidyEstimated { get; set; }

        public string? tmsRemarks { get; set; }
        public string? marginRemarks { get; set; }
        public string? giRemarks { get; set; }
        public string? tmRemarks { get; set; }

        public DateTime? FST_USER_ENTRY_DATETIME { get; set; }

        public string? SEC_USER_GROUP_CODE { get; set; }
        public string? SEC_USER_CODE { get; set; }
        public DateTime? SEC_USER_ENTRY_DATETIME { get; set; }
        public int SEC_USER_ENTRY_STATUS { get; set; }
        public string? SEC_USER_REMARKS { get; set; }

        public string? THRD_USER_GROUP_CODE { get; set; }
        public string? THRD_USER_CODE { get; set; }
        public DateTime? THRD_USER_ENTRY_DATETIME { get; set; }
        public int THRD_USER_ENTRY_STATUS { get; set; }
        public string? THRD_USER_REMARKS { get; set; }

        public string? replacementRDSId { get; set; }
        public string? soId { get; set; }

        public bool rdApproved { get; set; }

        public string? replacementRDSNameId { get; set; }

        public string? pinCode { get; set; }
        public string? UserCode { get; set; }

        public DateTime date_of_Entry { get; set; }

        public int town_Population { get; set; }
        public string? town_classification { get; set; }
        public string? pop_group { get; set; }

        public int FULLY_REJETCED_HOS { get; set; }
        public int FULLY_REJETCED_BM { get; set; }
    }
}
