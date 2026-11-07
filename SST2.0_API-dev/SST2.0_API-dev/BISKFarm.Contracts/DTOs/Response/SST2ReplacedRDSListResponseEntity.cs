using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SST2ReplacedRDSListResponseEntity
    {
        public int RDS_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? SUPER_TAG { get; set; }  // Expected values: "Y" / "N"
    }
}
