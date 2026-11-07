using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public enum ApprovalAction : byte
    {
        Approve = 1,
        Reject = 2
    }

    public enum ApprovalDataType : byte
    {
        Mast = 0,   // ISR_MAST / SI_MAST
        Route = 1,   // ROUTE_MAST
        Visit = 2    // ISR / SI ROUTE_VISIT_MAST
    }



    public class IsrSiApproveRejectRequest
    {
        public byte Action { get; set; }                       // 1 = Approve, 2 = Reject
        public string UspUserId { get; set; } = string.Empty;
        public string Profile { get; set; } = string.Empty;    // ISR / SI
        public string ? Remarks { get; set; } = null;    // Remarsk
        public List<ApprovalKey> Keys { get; set; } = new();
    }

    public class ApprovalKey
    {
        [JsonPropertyName("DataType")]
        public ApprovalDataType DataType { get; set; }

        [JsonPropertyName("AsmId")]
        [Range(1, int.MaxValue, ErrorMessage = "AsmId is required.")]
        public int AsmId { get; set; }

        [JsonPropertyName("KeyId")]
        public int? KeyId { get; set; }          // Mast: ISR_ID / SI_ID, Visit: ISR_CODE / SI_CODE

        [JsonPropertyName("RouteCode")]
        public string? RouteCode { get; set; }   // Route only
    }

    
    /// <summary>Result set 1 – ISR / SI master (ISR_MAST / SI_MAST).</summary>
    public class MastMailRow
    {
        public string? Profile { get; set; }        // ISR / SI
        public string? ZoneState { get; set; }      // expr16 AS ZONE_STATE
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }
        public int AsmId { get; set; }
        public string? RdsName { get; set; }
        public int EmpId { get; set; }              // ISR_ID / SI_ID
        public string? EmpName { get; set; }        // ISR_NAME / SI_NAME
        public string? Type { get; set; }           // NEW DS / DS DATA UPDATE
        public string? ApproveStatus { get; set; }  // APPROVED / Rejected
        public string? AsmMail { get; set; }        // usp_mailid AS ASM_MAIL
    }

    /// <summary>Result set 2 – Route master (ROUTE_MAST).</summary>
    public class RouteMailRow
    {
        public string? Profile { get; set; }
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }
        public int AsmId { get; set; }
        public string? RdsName { get; set; }
        public int RouteId { get; set; }
        public string? RouteCode { get; set; }
        public string? RouteName { get; set; }
        public string? Type { get; set; }           // NEW ROUTE / ROUTE DATA UPDATE
        public string? ApproveStatus { get; set; }
        public string? AsmMail { get; set; }
    }

    /// <summary>Result set 3 – Route visit master (ISR / SI ROUTE_VISIT_MAST).</summary>
    public class VisitMailRow
    {
        public string? Profile { get; set; }
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }
        public int AsmId { get; set; }
        public string? RdsName { get; set; }
        public int EmpCode { get; set; }            // ISR_CODE / SI_CODE
        public string? Type { get; set; }           // ROUTE VISIT MASTER UPDATE
        public string? ApproveStatus { get; set; }
        public string? AsmMail { get; set; }
    }

    /// <summary>All three result sets from SST2_USP_ISR_SI_MIS_APPROVE_REJECT.</summary>
    public class IsrSiApprovalMailResult
    {
        public List<MastMailRow> MastRows { get; set; } = new();
        public List<RouteMailRow> RouteRows { get; set; } = new();
        public List<VisitMailRow> VisitRows { get; set; } = new();
        public string? UserType { get; set; }
        
    }
}
