using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.DSOnboarding
{
    public class RouteVisitPlanItem
    {
        public int DowInt { get; set; }

        public string DayName { get; set; } = string.Empty;

        public string? RouteCode { get; set; }

        public string? OrderRouteCode { get; set; }
    }
    public class SaveRouteVisitPlanRequest
    {
        public int RdsId { get; set; }

        public int DsId { get; set; }

        public List<RouteVisitPlanItem> VisitPlan { get; set; } = new();

    }
}
