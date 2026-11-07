using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BISKFarm.Contracts.DTOs.Response.ISR_SIOnboarding;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class SendRouteRequestRequest
    {
        public string IS_ISR_SI { get; set; } = string.Empty;

        public string? CREATED_BY { get; set; }

        public string? REMARKS { get; set; }

        // Rows returned by save-route-mast-unapprove (res.routes)
        public List<ShortRouteDto> Routes { get; set; } = new();
    }
}
