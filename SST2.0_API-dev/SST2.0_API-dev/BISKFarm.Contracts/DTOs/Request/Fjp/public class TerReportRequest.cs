using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Fjp
{
    public class TerReportRequest
    {
        // Pass the selected level(s). Priority in SP: SO > ASM > BM > RSM
        public int? RsmId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int Month { get; set; }
        public int Year { get; set; }
        /// <summary>true = "passed / actual" version (legacy chk_act)</summary>
        public bool IsPassed { get; set; }
    }

    public class TerReportResponse
    {
        public TerReportHeader Header { get; set; } = new();
        public List<TerReportDay> Days { get; set; } = new();
        public TerReportMisc Misc { get; set; } = new();
        public TerReportSummary Summary { get; set; } = new();
    }

    // ---------- Result set 1 ----------
    public class TerReportHeader
    {
        public string EmpType { get; set; } = string.Empty;
        public int EmpId { get; set; }
        public string? EmployeeName { get; set; }
        public string? PayrollId { get; set; }
        public string? Designation { get; set; }
        public string? HeadQuarter { get; set; }
        public string? HomeTown { get; set; }
        public int MonthNo { get; set; }
        public int YearNo { get; set; }
        public string? MonthName { get; set; }
        public decimal MonthlyMiscAllowance { get; set; }
        public decimal BikeRatePerKm { get; set; }
        public bool IsPassed { get; set; }
        public int DayCount { get; set; }
    }

    // ---------- Result set 2 ----------
    public class TerReportDay
    {
        public DateTime ReportDate { get; set; }
        public string? TownCovered { get; set; }
        public string? MarketAsPerFjp { get; set; }
        public string? MarketAsPerPunch { get; set; }
        public string? DssMarketName { get; set; }
        public int ProductiveCalls { get; set; }
        public decimal LastMonthSale { get; set; }
        public decimal CurrentMonthSale { get; set; }
        public decimal OrderValue { get; set; }

        public string? TravelFrom { get; set; }
        public string? TravelTo { get; set; }
        public string? NightHaltTown { get; set; }
        public string? RdsTown { get; set; }          // Crystal rds_town (Total Fare formula)
        public string? IsOutstation { get; set; }

        public decimal OneWayDistance { get; set; }
        public decimal? TotalDistance { get; set; }

        public bool? BikeApprove { get; set; }
        public decimal FareAuto { get; set; }
        public decimal FareBus { get; set; }
        public decimal FareTaxi { get; set; }
        public decimal FareTrain { get; set; }
        public decimal FareAir { get; set; }
        public decimal FareOther { get; set; }
        public decimal TotalFare { get; set; }
        public decimal DaAmount { get; set; }
        public decimal OsDa { get; set; }

        public decimal ActualFare { get; set; }
        public decimal ActualDa { get; set; }
        public decimal ActualTelephone { get; set; }

        public string? Remarks { get; set; }
        public string? LeaveType { get; set; }
        public bool? IsApproved { get; set; }
        public string? DayEndLocation { get; set; }

        public decimal? MmtWalletUse { get; set; }
        public decimal? NetAmtPassed { get; set; }
    }

    // ---------- Result set 3 ----------
    public class TerReportMisc
    {
        public decimal HqBikeAllowance { get; set; }
        public decimal RelocationAllowance { get; set; }
        public decimal PrintingAllowance { get; set; }
        public decimal ConveyanceAllowance { get; set; }
        public decimal IncentiveAllowance { get; set; }
        public decimal MeetingCharges { get; set; }
        public decimal SamplingCharges { get; set; }
        public decimal SpecialAllowance { get; set; }

        public decimal ActHqBikeAllowance { get; set; }
        public decimal ActRelocationAllowance { get; set; }
        public decimal ActPrintingAllowance { get; set; }
        public decimal ActConveyanceAllowance { get; set; }
        public decimal ActIncentiveAllowance { get; set; }
        public decimal ActMeetingCharges { get; set; }
        public decimal ActSamplingCharges { get; set; }
        public decimal ActSpecialAllowance { get; set; }
    }

    // ---------- Computed in service (bottom block of the PDF) ----------
    public class TerReportSummary
    {
        public int HqWorkingDays { get; set; }
        public int OutstationDays { get; set; }
        public int LeaveDays { get; set; }

        public decimal TotalOneWayDistance { get; set; }
        public decimal TotalDistance { get; set; }

        public decimal TotalAuto { get; set; }
        public decimal TotalBus { get; set; }
        public decimal TotalTaxi { get; set; }
        public decimal TotalTrain { get; set; }
        public decimal TotalAir { get; set; }
        public decimal TotalFare { get; set; }
        public decimal TotalDa { get; set; }
        public decimal TelephoneMisc { get; set; }

        public decimal RelocationAllowance { get; set; }
        public decimal PrintingAllowance { get; set; }
        public decimal ConveyanceAllowance { get; set; }
        public decimal IncentiveAllowance { get; set; }
        public decimal MeetingCharges { get; set; }
        public decimal SpecialAllowance { get; set; }

        public decimal FareCostPerKm { get; set; }
        public decimal TotalAmountClaimed { get; set; }
    }


}
