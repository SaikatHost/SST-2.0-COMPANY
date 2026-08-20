using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.DSOnboarding
{
    public class RouteUpdateItem
    {
        public string RouteCode { get; set; } = string.Empty;
        public string RouteName { get; set; } = string.Empty;

        public int DsId { get; set; }

        public string PinNo { get; set; } = string.Empty;

        public bool IsActive { get; set; }
        public bool IsVanMarket { get; set; }

        public DateTime? StartDate { get; set; }
    }
    public class RouteUpdateRequest
    {
            public int RdsId { get; set; }
            public int SoId { get; set; }

            public List<RouteUpdateItem> Routes { get; set; } = new();
        
    }
}
