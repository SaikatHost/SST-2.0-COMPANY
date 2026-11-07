using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class SaveRouteMastUnapproveRequest
    {
        public string IS_ISR_SI { get; set; } = string.Empty;

        public List<RouteMastUnapproveDto> Routes { get; set; } = new();
    }
    public class RouteMastUnapproveDto
    {
        public int DEPOT_CODE { get; set; }
        public string ? ROUTE_CODE { get; set; } = string.Empty;
        public string ROUTE_NAME { get; set; } = string.Empty;
        public int RDS_CODE { get; set; }
        public string RDS_NAME { get; set; } = string.Empty;
        public int ROUTE_STAT { get; set; }
        public int TAGGED_IIMS { get; set; }
        public string PIN_NO { get; set; } = string.Empty;
        public int? RDS_ID_SUB { get; set; }
        public DateTime? RT_START_DATE { get; set; }

        // ISR
        public int? ISR_ID { get; set; }

        // SI
        public int? SI_ID { get; set; }

        public string STATUS { get; set; } = "PENDING";
        public string E_TYPE { get; set; } = "NEW";
        public int DRAFT_STATUS { get; set; } = 1;
        public int Active_status{ get; set; } = 1;

    }
}
