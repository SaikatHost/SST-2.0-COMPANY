using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.DSOnboarding
{
    public class SaveDSResponse
    {
        public bool Success { get; set; }

        public string? Message { get; set; }

        public int DS_ID { get; set; }
    }
}
