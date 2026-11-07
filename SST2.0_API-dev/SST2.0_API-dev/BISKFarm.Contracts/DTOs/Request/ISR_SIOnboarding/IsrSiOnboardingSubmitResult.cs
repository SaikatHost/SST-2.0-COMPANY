using BISKFarm.Contracts.DTOs.Response.ISR_SIOnboarding;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class IsrSubmitRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
       
        public string? AsmName { get; set; }
        public int? ASM_ID { get; set; }
        public string? SoName { get; set; }
        public string? RdsId { get; set; }
        public string? RdsName { get; set; }
        public string? IsrId { get; set; }
        public string? IsrName { get; set; }
        public string? Type { get; set; }
        public string? ASM_MAIL { get; set; }
    }

    public class IsrRouteRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public int? ASM_ID { get; set; }
        public string? SoName { get; set; }
        public string? RdsId { get; set; }
        public string? RdsName { get; set; }
        public string? RouteId { get; set; }
        public string? RouteName { get; set; }
        public string? Type { get; set; }
        public string? ASM_MAIL { get; set; }
    }

    public class IsrVisitRow
    {
        public string? ZoneState { get; set; }
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public int? ASM_ID { get; set; }
        public string? SoName { get; set; }
        public string? RdsId { get; set; }
        public string? RdsName { get; set; }
        public string? IsrCode { get; set; }
        public string? ROUTE_CODE_W1 { get; set; }
        public string? ROUTE_CODE_W2 { get; set; }
        public string? ROUTE_CODE_W3 { get; set; }
        public string? ROUTE_CODE_W4 { get; set; }
        public string? Type { get; set; }
        public string? ASM_MAIL { get; set; }
    }


    public class IsrSiAllowRow
    {
        public int? ASM_ID { get; set; }
        public int? ISR_ID { get; set; }               // ISR_ID or SI_ID, depending on PROFILE
        public string? PROFILE { get; set; }           // ISR / SI
        public bool? ALLOW_EDIT_PROFILE { get; set; }
        public bool? ALLOW_EDIT_ROUTE { get; set; }
        public bool? ALLOW_EDIT_VISIT { get; set; }
        public DateTime? ALLOW_DT_TIME_FROM { get; set; }
        public DateTime? ALLOW_DT_TIME_TO { get; set; }
        public string? EDIT_TYPES { get; set; }        // e.g. "ISR Profile, Route, Route Visit"
        public string? EDIT_MESSAGE { get; set; }      // e.g. "You can edit ISR Profile, Route from 26-Oct-2026 05:30 PM to 28-Oct-2026 05:30 PM."
    }

    public class IsrSiOnboardingSubmitResult
    {

        public List<IsrSubmitRow> IsrRows { get; set; } = new();
        public List<IsrRouteRow> RouteRows { get; set; } = new();
        public List<IsrVisitRow> VisitRows { get; set; } = new();
        public List<IsrSiAllowRow> AllowRows { get; set; } = new();
        public string? UserType { get; set; }
        public string? Remarks { get; set; }
        public Byte? Action { get; set; }   

    }

    public class IsrSiRouteRequestMailModel
    {
        public string? UserType { get; set; }          // ISR / SI
        public int? AsmId { get; set; }
        public List<string> AsmMailIds { get; set; } = new();
        public string? Remarks { get; set; }
        public string? RequestedBy { get; set; }
        public List<ShortRouteDto> Routes { get; set; } = new();
    }
    // Row returned by SST2_ISR_SI_ROUTE_REQUEST_ACTION
    public class RouteRequestActionResult
    {
        public int STATUS { get; set; }
        public string? MESSAGE { get; set; }
        public int AFFECTED_ROWS { get; set; }
        public int? ISR_SI_ID { get; set; }
        public string? IS_ISR_SI { get; set; }
        public string? ISR_SI_NAME { get; set; }
        public int? ASM_ID { get; set; }
        public string? ASM_NAME { get; set; }
        public string? ASM_MAIL_ID { get; set; }
        public int? ROUTE_REQUEST_STATUS { get; set; }
        public int? ROUTE_APPROVE_NUMBER_HOS { get; set; }
        public string? REMARKS { get; set; }
    }


}
