using System;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class RDSBusinessProposalRequest
    {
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
    public class RdsBussinessProposalForm
    {
        public int rdsBusinessProposalId { get; set; }
        public int formNo { get; set; }
        public Step1_RdsBussinessProposalForm step1_RdsBussinessProposalForm { get; set; } = new Step1_RdsBussinessProposalForm();
        public Step2_RdsBussinessProposalForm step2_RdsBussinessProposalForm { get; set; } = new Step2_RdsBussinessProposalForm();
        public Step3_RdsBussinessProposalForm step3_RdsBussinessProposalForm { get; set; } = new Step3_RdsBussinessProposalForm();
        public Step4_RdsBussinessProposalForm step4_RdsBussinessProposalForm { get; set; } = new Step4_RdsBussinessProposalForm();
        public Step5_RdsBussinessProposalForm step5_RdsBussinessProposalForm { get; set; } = new Step5_RdsBussinessProposalForm();
        public Step6_RdsBussinessProposalForm step6_RdsBussinessProposalForm { get; set; } = new Step6_RdsBussinessProposalForm();
        public Step7_RdsBussinessProposalForm step7_RdsBussinessProposalForm { get; set; } = new Step7_RdsBussinessProposalForm();

    }
    public class    Step1_RdsBussinessProposalForm
    {
        public string? principalCo { get; set; }                 // Maps to: principal-company-name
        public string? nameOfRDSSuperStockist { get; set; }      // Maps to: name-of-rds-super-stockist
        public DateTime? dateOfEntry { get; set; }               // Maps to: date
        public int? appointmentPlanId { get; set; }              // Maps to: appointment-plan (you may use dropdown here)
        public string? town { get; set; }                        // Maps to: location
        public string? district { get; set; }                    // Maps to: district
        public string? state { get; set; }                       // Maps to: state
        public long? town_Population { get; set; }
        public string? town_classification { get; set; }
        public string? pop_group { get; set; }
        public string? Usercode { get; set; }
        public string? UserId { get; set; }
    }
    public class Step2_RdsBussinessProposalForm
    {
        // Sales (Rs/month)
        public decimal salesGenRetail { get; set; }
        public decimal salesKeyOutlet { get; set; }
        public decimal salesWholesale { get; set; }
        public decimal salesOther { get; set; }
        public decimal salesTot { get; set; }

        // Norms
        public decimal stockDayNormTotal { get; set; }
        public decimal stockValueNormTotal { get; set; }

        // Market Disc Category
        public decimal marketDiscCatGenRetail { get; set; }
        public decimal marketDiscCatKeyOutlet { get; set; }
        public decimal marketDiscCatWholesale { get; set; }
        public decimal marketDiscCatOther { get; set; }

        // Outlets
        public decimal outletsGR { get; set; }
        public decimal outletsKO { get; set; }
        public decimal outletsW { get; set; }
        public decimal outletsO { get; set; }
        public decimal outletsTot { get; set; }

        // Credit Day Norm
        public decimal cdNormGR { get; set; }
        public decimal cdNormKO { get; set; }
        public decimal cdNormW { get; set; }
        public decimal cdNormO { get; set; }
        public decimal cdNormTot { get; set; }

        // Credit Value Norm
        public decimal cvNormGR { get; set; }
        public decimal cvNormKO { get; set; }
        public decimal cvNormW { get; set; }
        public decimal cvNormO { get; set; }
        public decimal cvNormTot { get; set; }

        // Competitor Sales
        public decimal com1Tot { get; set; }
        public decimal com2Tot { get; set; }
        public decimal othersTot { get; set; }
        public decimal comTot { get; set; }
    }
    public class Step3_RdsBussinessProposalForm
    {
        // Order Route Plan Section
        public string? routesWeekly { get; set; }
        public string? routesFortNight { get; set; }
        public decimal routesTot { get; set; }

        public string? outletsWeekly { get; set; }
        public string? outletsFortNight { get; set; }
        public decimal outletsTotal { get; set; }

        public string? salesWeekly { get; set; }
        public string? salesFortNight { get; set; }
        public decimal salesTotal { get; set; }

        // Condition 1 - Business Structure
        public string? ourShareOfBusiness { get; set; }
    }
    public class Step4_RdsBussinessProposalForm
    {
        // Condition 2 - Redistribution Infrastructure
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

        public decimal totRedAuto { get; set; }
        public decimal totRedManual { get; set; }
        public decimal totUnit { get; set; }

        // Salesman Expense
        public decimal salesmanSalary { get; set; }
        public decimal salesmanTA { get; set; }
        public decimal dsCost { get; set; }

        // Condition 3 - Indirect Expenditure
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

        public decimal totExpenditure { get; set; }
        public decimal indirectCost { get; set; }
    }
    public class Step5_RdsBussinessProposalForm
    {
        // Stock Investment
        public decimal siVal { get; set; }
        public decimal stockValueNormTotal { get; set; }       // Stock Value (Value)
        public string? siDays { get; set; }                    // Stock Days (No. of Days)
        public string? siNorm { get; set; }                    // Stock Norm (Norm)

        // Market Outstanding
        public decimal moVal { get; set; }                     // Market Outstanding Value
        public string? moDays { get; set; }                    // Market Outstanding Days
        public string? moNorm { get; set; }                    // Market Outstanding Norm

        // Claims
        public decimal claimsVal { get; set; }                 // Claims Value
        public string? claimsDays { get; set; }                 // Claims Days
        public string? claimsNorm { get; set; }                 // Claims Norm

        // Gross Investment
        public decimal giVal { get; set; }                      // Gross Investment Value
        public int? giDays { get; set; }                         // Gross Investment Days
        public int? giNorm { get; set; }                         // Gross Investment Norm

        // Company Credit
        public decimal comCreditVal { get; set; }               // Company Credit Value

        // Net Investment
        public decimal niVal { get; set; }                       // Net Investment Value

        // Annual Rotations (optional, add if needed)
        public int? annualRotations { get; set; }
        public decimal arVal { get; set; }

    }
    //public class Step5_RdsBussinessProposalForm
    //{
    //    // Stock Investment
    //    public decimal stockValue { get; set; }
    //    public decimal stockDays { get; set; }
    //    public decimal stockNorm { get; set; }

    //    // Market Outstanding
    //    public decimal marketOutValue { get; set; }
    //    public decimal marketOutDays { get; set; }
    //    public decimal marketOutNorm { get; set; }

    //    // Claims
    //    public decimal claimsValue { get; set; }
    //    public decimal claimsDays { get; set; }
    //    public decimal claimsNorm { get; set; }

    //    // Gross Investment
    //    public decimal grossInvestmentValue { get; set; }
    //    public decimal grossInvestmentDays { get; set; }
    //    public decimal grossInvestmentNorm { get; set; }

    //    // Company Credit
    //    public decimal companyCredit { get; set; }

    //    // Net Investment
    //    public decimal netInvestment { get; set; }

    //    // Annual Rotations
    //    public decimal annualRotations { get; set; }
    //}
    //public class Step6_RdsBussinessProposalForm
    //{
    //    public decimal totalMonthlySales { get; set; }
    //    public string? totalMonthlySalesRemarks { get; set; }

    //    public decimal marginAllProducts { get; set; }
    //    public string? marginAllProductsRemarks { get; set; }

    //    public decimal grossMargin { get; set; }
    //    public string? grossMarginRemarks { get; set; }

    //    public decimal totalMarketDiscount { get; set; }
    //    public string? totalMarketDiscountRemarks { get; set; }

    //    public decimal grossEarnings { get; set; }

    //    public decimal redistributionExpenses { get; set; }

    //    public decimal salesmanExpenses { get; set; }

    //    public decimal indirectExpenditure { get; set; }

    //    public decimal grossExpenditure { get; set; }

    //    public decimal netMarginAmount { get; set; }

    //    public decimal netMarginPercent { get; set; }

    //    public decimal roiCalculation { get; set; }

    //    public decimal roiPlan { get; set; }

    //    public decimal rdsSubsidyProposed { get; set; }

    //    public decimal rdsSubsidyProposedAmount { get; set; }

    //    public decimal rdsSubsidyProposedRemarks { get; set; }
    //}
    public class Step6_RdsBussinessProposalForm
    {
        public decimal tmsOut { get; set; }                     // Total Monthly Sales (Output)
        public string? tmsRemarks { get; set; }                 // Total Monthly Sales (Remarks)

        public decimal marginPercent { get; set; }              // Margin - All Products (%)
        public string? marginRemarks { get; set; }              // Margin Remarks

        public decimal giOut { get; set; }                      // Gross Margin (Output)
        public string? giRemarks { get; set; }                  // Gross Margin (Remarks)

        public decimal tmDiscount { get; set; }                 // Total Market Discount (Output)
        public string? tmRemarks { get; set; }                  // Total Market Discount (Remarks)

        public decimal geOut { get; set; }                      // Gross Earnings

        public decimal reExpense { get; set; }                  // Redistribution Expenses

        public decimal salesmanExpense { get; set; }            // Salesman Expenses

        public decimal indirectExpense { get; set; }            // Indirect Expenditure

        public decimal grossExpenditure { get; set; }           // Gross Expenditure

        public decimal netMargin { get; set; }                  // Net Margin (Rs)
        public string? netMarginRemarks { get; set; }           // Optional input field

        public string? netMarginPercent { get; set; }           // Net Margin (%)
        public string? netMarginPercentRemarks { get; set; }    // Optional input field

        public string? roiCalculation { get; set; }             // ROI Calculation (Text, includes %)

        public string? roiPlanPercent { get; set; }          // ROI Plan %

        public decimal rdsSubsidyEstimated { get; set; }        // RDS Subsidy Estimated

        public decimal rdsSubsidyProposed { get; set; }         // RDS Subsidy Proposed
        public decimal subsidyPerc { get; set; }                // Calculated % subsidy shown in red
    }
  
    public class Step7_RdsBussinessProposalForm
    {
        // Declaration texts can be static, no need to bind

        // BM Approval History
        public string? bmApprovalStatus { get; set; }  // readonly, but included if you want to bind
        public string? bmRemarks { get; set; }

        // HOS Approval History
        public string hosApprovalStatus { get; set; }  // readonly
        public string hosRemarks { get; set; }
        public int isFormSubmited { get; set; }
    }
    public class RdsBussinessProposalFormCommon
    {
       
    }

}
