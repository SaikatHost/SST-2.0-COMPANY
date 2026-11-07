using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SST2GetRTMDataResponseModel
    {
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? TOWN_CLASSIFICATION { get; set; }
        public string? POP_GROUP { get; set; }
        public int POP_FROM { get; set; }
        public int POP_TO { get; set; }
        public decimal SALESMAN_SALARY { get; set; }
        public decimal SALESMAN_DA { get; set; }
        public string? SALESMAN_TYPE { get; set; }

    }
}
