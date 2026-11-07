using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class SaveISRSiRouteVisitPlanRequest
    {
        public int RDS_CODE { get; set; }
        public int ISR_SI_ID { get; set; }
        public string DESIG_CODE { get; set; }
        public List<RouteVisitPlanRequest> Routes { get; set; }
    }
    public class RouteVisitPlanRequest
    {
        public string ROUTE_CODE_W1 { get; set; }
        public string ROUTE_CODE_W2 { get; set; }
        public string ROUTE_CODE_W3 { get; set; }
        public string ROUTE_CODE_W4 { get; set; }
        public int DOWInt { get; set; }
        public string DOW { get; set; }
    }
}
