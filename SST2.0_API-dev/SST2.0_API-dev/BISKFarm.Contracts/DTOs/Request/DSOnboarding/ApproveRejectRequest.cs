using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.DSOnboarding
{
    internal class ApproveRejectRequest
    {
        /// <summary>1 = Approve, 2 = Reject</summary>
        public byte Action { get; set; }
        public List<ApproveRejectKey> Keys { get; set; } = new();
    }
    public class ApproveRejectKey
    {
       
        public byte DataType { get; set; }
        public int RdsId { get; set; }
        
        public int? KeyId { get; set; }
        public string? RouteCode { get; set; }
    }

    public class DSApproveRejectRequest
    {
        /// <summary>1 = Approve, 2 = Reject</summary>
        public byte Action { get; set; }
        public string UspUserId { get; set; } = "";
        public string UspGroupCode { get; set; } = "";
        public string? Remarks { get; set; } = null;
        public List<ApproveRejectKey> Keys { get; set; } = new();
    }
    public class MDMApproveRejectRequest
    {
        /// <summary>1 = Approve, 2 = Reject</summary>
        public byte Action { get; set; }
        public  int DataType { get; set; }
        public string UspUserId { get; set; } = "";
        public string? Remarks { get; set; } = null;    // Remarsk
        public List<ApproveRejectKey> Keys { get; set; } = new();
    }
    public class ApproveRejectResult
    {
        public List<DsMailRow> DsRows { get; set; } = new();
        public List<RouteMailRow> RouteRows { get; set; } = new();
        public List<VisitMailRow> VisitRows { get; set; } = new();
        public List<DsAllowRow> AllowRows { get; set; } = new();
        public string? Remarks { get; set; } = null;
        public  string ? UserType { get; set; }      
    }


    public class DsAllowRow
    {
        public int? ASM_ID { get; set; }
        public int? RDS_ID { get; set; }
        public int? DS_ID { get; set; }                // NULL for a route-only reject (route rows carry no DS)
        public string? PROFILE { get; set; }           // always "DS"
        public bool? ALLOW_EDIT_PROFILE { get; set; }  // DS profile rejected  -> ALLOW_DS_INFORMATION
        public bool? ALLOW_EDIT_ROUTE { get; set; }    // route rejected       -> ALLOW_EDIT_ROUTE + ALLOW_NEW_ROUTE
        public bool? ALLOW_EDIT_VISIT { get; set; }    // route visit          -> ALLOW_DS_VISIT
        public DateTime? ALLOW_DT_TIME_FROM { get; set; }
        public DateTime? ALLOW_DT_TIME_TO { get; set; }
        public string? EDIT_TYPES { get; set; }        // e.g. "DS Profile / Information, Route Visit"
        public string? EDIT_MESSAGE { get; set; }      // e.g. "You can edit DS Profile / Information from 27-Oct-2026 05:30 PM to 29-Oct-2026 05:30 PM."
    }
    public class DsMailRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        
        public string? SoName { get; set; }
        public int RdsId { get; set; }
        public string? RdsName { get; set; }
        public int DsId { get; set; }
        public string? DsName { get; set; }
        public string? Type { get; set; }
        public string? ApproveStatus { get; set; }
        public string? ASM_MAIL { get; set; }
    }

    public class RouteMailRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }
        public int RdsId { get; set; }
        public string? RdsName { get; set; }
        public int RouteId { get; set; }
        public string? RouteCode { get; set; }
        public string? RouteName { get; set; }
        public string? Type { get; set; }
        public string? ApproveStatus { get; set; }
        public string? ASM_MAIL { get; set; }
    }

    public class VisitMailRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }
        public int RdsId { get; set; }
        public string? RdsName { get; set; }
        public int DsCode { get; set; }
        public string? Type { get; set; }
        public string? ApproveStatus { get; set; }
        public string? ASM_MAIL { get; set; }
    }
}
