using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class RDS_SuperProfile_RouteSubStockist
    {
        [Key]
        public int rdsSuperProfileSubStockistId { get; set; }

        public int? rdsSuperProfileId { get; set; }
        public int? RDS_ID { get; set; }
        public int? ROUTE_ID { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public int? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }


    public class RDS_SuperProfile_RouteSubStockistSUB
    {
        [Key]
        public int rdsSuperProfileSubStockistId { get; set; }

        public int? rdsSuperProfileId { get; set; }
        public int? RDS_ID { get; set; }

        public int? sub_id { get; set; }

        public int? ROUTE_ID { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public int? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }
}
