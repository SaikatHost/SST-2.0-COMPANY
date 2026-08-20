using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    [Table("SUB_SuperProfile_RouteSubStockist")]
    public class SUB_SuperProfile_RouteSubStockist
    {
        [Key]
        public int rdsSuperProfileSubStockistId { get; set; }

        //public int? rdsSuperProfileId { get; set; }
        public int? RDS_ID { get; set; }
        public int? SUB_ID { get; set; }
        public int? ROUTE_ID { get; set; }
        public int? subProfileId { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public int? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }
}