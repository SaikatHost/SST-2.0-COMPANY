using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class RDSRouteSubStockistInfoResponseEntity
    {
        public int RDS_ID { get; set; }
        public int ROUTE_ID { get; set; }
        public string? ROUTE_NAME { get; set; }
        public int FREQ_OF_VISIT { get; set; }
        public string? DISTANCE_FROM_RDS { get; set; }
        public string? EXPECTED_BUSINESS { get; set; }
        public string? NO_OF_OUTLETS { get; set; }
    }
}
