using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    /*
    public class RDS_BUSINESS_PROPOSAL
    {
        [Key]
        public int rdsBusinessProposalId { get; set; }
        public string? principalCo { get; set; }
        public DateTime? dateOfEntry { get; set; }
        public string? nameOfRDSSuperStockist { get; set; }
        public int? appointmentPlanId { get; set; }
        public string? town { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }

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
        public int? recommended { get; set; }
        public int? accepted { get; set; }
        public int? approved { get; set; }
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

        public int? giDays { get; set; }
        public int? giNorm { get; set; }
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
        public string? replacementRDSId { get; set; }
        public string? soId { get; set; }
        public bool? rdApproved { get; set; }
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
        public string? UserCode { get; set; }
        public long? town_Population { get; set; }
        public string? town_classification { get; set; }
        public string? pop_group { get; set; }
    }
    */

    public class RDS_BUSINESS_PROPOSAL
    {
        [Key]
        public int rdsBusinessProposalId { get; set; }
        public string? principalCo { get; set; } = string.Empty;
        public DateTime? dateOfEntry { get; set; } //= DateTime.MinValue;
        public string? nameOfRDSSuperStockist { get; set; } = string.Empty;
        public int? appointmentPlanId { get; set; } = 0;
        public string? town { get; set; } = string.Empty;
        public string? district { get; set; } = string.Empty;
        public string? state { get; set; } = string.Empty;

        public decimal salesGenRetail { get; set; } = 0;
        public decimal salesKeyOutlet { get; set; } = 0;
        public decimal salesWholesale { get; set; } = 0;
        public decimal salesOther { get; set; } = 0;
        public decimal stockDayNormTotal { get; set; } = 0;
        public decimal stockValueNormTotal { get; set; } = 0;
        public decimal marketDiscCatGenRetail { get; set; } = 0;
        public decimal marketDiscCatKeyOutlet { get; set; } = 0;
        public decimal marketDiscCatWholesale { get; set; } = 0;
        public decimal marketDiscCatOther { get; set; } = 0;
        public decimal outletsGR { get; set; } = 0;
        public decimal outletsKO { get; set; } = 0;
        public decimal outletsW { get; set; } = 0;
        public decimal outletsO { get; set; } = 0;
        public decimal cdNormGR { get; set; } = 0;
        public decimal cdNormKO { get; set; } = 0;
        public decimal cdNormW { get; set; } = 0;
        public decimal cdNormO { get; set; } = 0;
        public decimal cvNormGR { get; set; } = 0;
        public decimal cvNormKO { get; set; } = 0;
        public decimal cvNormW { get; set; } = 0;
        public decimal cvNormO { get; set; } = 0;
        public decimal com1Tot { get; set; } = 0;
        public decimal com2Tot { get; set; } = 0;
        public decimal othersTot { get; set; } = 0;

        public string? routesWeekly { get; set; } = string.Empty;
        public string? routesFortNight { get; set; } = string.Empty;
        public string? outletsWeekly { get; set; } = string.Empty;
        public string? outletsFortNight { get; set; } = string.Empty;
        public string? salesWeekly { get; set; } = string.Empty;
        public string? salesFortNight { get; set; } = string.Empty;
        public string? ourShareOfBusiness { get; set; } = string.Empty;
        public string? nofUnits { get; set; } = string.Empty;
        public string? nofAutomated { get; set; } = string.Empty;
        public string? nofManual { get; set; } = string.Empty;
        public string? nofExclusive { get; set; } = string.Empty;
        public string? nofShared { get; set; } = string.Empty;
        public string? unitShareAutomated { get; set; } = string.Empty;
        public string? unitShareManual { get; set; } = string.Empty;
        public string? driverAutomated { get; set; } = string.Empty;
        public string? driverManual { get; set; } = string.Empty;
        public string? helperAutomated { get; set; } = string.Empty;
        public string? helperManual { get; set; } = string.Empty;
        public string? unitRunningCostAutomated { get; set; } = string.Empty;
        public string? unitRunningCostManual { get; set; } = string.Empty;

        public decimal salesmanSalary { get; set; } = 0;
        public decimal salesmanTA { get; set; } = 0;
        public decimal godownAmount { get; set; } = 0;
        public string? godownRemarks { get; set; } = string.Empty;
        public decimal computerAmount { get; set; } = 0;
        public string? computerRemarks { get; set; } = string.Empty;
        public decimal officeAmount { get; set; } = 0;
        public string? officeRemarks { get; set; } = string.Empty;
        public decimal overheadAmount { get; set; } = 0;
        public string? overheadRemarks { get; set; } = string.Empty;
        public decimal accountingAmount { get; set; } = 0;
        public string? accountingRemarks { get; set; } = string.Empty;
        public decimal sundryAmount { get; set; } = 0;
        public string? sundryRemarks { get; set; } = string.Empty;

        public decimal siVal { get; set; } = 0;
        public string? siDays { get; set; } = string.Empty;
        public string? siNorm { get; set; } = string.Empty;
        public decimal moVal { get; set; } = 0;
        public string? moDays { get; set; } = string.Empty;
        public string? moNorm { get; set; } = string.Empty;
        public decimal claimsVal { get; set; } = 0;
        public string? claimsDays { get; set; } = string.Empty;
        public string? claimsNorm { get; set; } = string.Empty;
        public decimal comCreditVal { get; set; } = 0;
        public string? roiPlanPercent { get; set; } = string.Empty;
        public decimal rdsSubsidyApproved { get; set; } = 0;
        public int? recommended { get; set; } = 0;
        public int? accepted { get; set; } = 0;
        public int? approved { get; set; } = 0;
        public decimal rdsSubsidyProposed { get; set; } = 0;

        public decimal salesTot { get; set; } = 0;
        public decimal outletsTot { get; set; } = 0;
        public decimal cdNormTot { get; set; } = 0;
        public decimal cvNormTot { get; set; } = 0;
        public decimal comTot { get; set; } = 0;
        public decimal routesTot { get; set; } = 0;
        public decimal outletsTotal { get; set; } = 0;
        public decimal salesTotal { get; set; } = 0;
        public decimal totRedAuto { get; set; } = 0;
        public decimal totRedManual { get; set; } = 0;
        public decimal totUnit { get; set; } = 0;
        public decimal dsCost { get; set; } = 0;
        public decimal totExpenditure { get; set; } = 0;
        public decimal indirectCost { get; set; } = 0;
        public decimal giVal { get; set; } = 0;
        public decimal niVal { get; set; } = 0;
        public decimal arVal { get; set; } = 0;

        public int? giDays { get; set; } = 0;
        public int? giNorm { get; set; } = 0;
        public decimal tmsOut { get; set; } = 0;
        public decimal marginPercent { get; set; } = 0;
        public decimal giOut { get; set; } = 0;
        public decimal tmDiscount { get; set; } = 0;
        public decimal geOut { get; set; } = 0;
        public decimal reExpense { get; set; } = 0;
        public decimal salesmanExpense { get; set; } = 0;
        public decimal indirectExpense { get; set; } = 0;
        public decimal grossExpenditure { get; set; } = 0;
        public decimal netMargin { get; set; } = 0;
        public decimal netMarginPercent { get; set; } = 0;
        public decimal roiCalculation { get; set; } = 0;
        public decimal rdsSubsidyEstimated { get; set; } = 0;

        public string? tmsRemarks { get; set; } = string.Empty;
        public string? marginRemarks { get; set; } = string.Empty;
        public string? giRemarks { get; set; } = string.Empty;
        public string? tmRemarks { get; set; } = string.Empty;
        public string? replacementRDSId { get; set; } //= string.Empty;
        public string? soId { get; set; } = string.Empty;
        public bool? rdApproved { get; set; } 
        public string? replacementRDSNameId { get; set; } = string.Empty;
        public string? pinCode { get; set; } = string.Empty;
        public DateTime? FST_USER_ENTRY_DATETIME { get; set; } //= DateTime.MinValue;
        public string? SEC_USER_GROUP_CODE { get; set; } //= string.Empty;
        public string? SEC_USER_CODE { get; set; }// = string.Empty;
        public DateTime? SEC_USER_ENTRY_DATETIME { get; set; } //= DateTime.MinValue;
        public int? SEC_USER_ENTRY_STATUS { get; set; } //= 0;
        public string? SEC_USER_REMARKS { get; set; } //= string.Empty;
        public string? THRD_USER_GROUP_CODE { get; set; } = string.Empty;
        public string? THRD_USER_CODE { get; set; } //= string.Empty;
        public DateTime? THRD_USER_ENTRY_DATETIME { get; set; } //= DateTime.MinValue;
        public int? THRD_USER_ENTRY_STATUS { get; set; } //= 0;
        public string? THRD_USER_REMARKS { get; set; } //= string.Empty;
        public string? UserCode { get; set; } //= string.Empty;
        public long? town_Population { get; set; } = 0;
        public string? town_classification { get; set; } = string.Empty;
        public string? pop_group { get; set; } = string.Empty;
        public int? isFormSubmited { get; set; } = 0;
    }
}
