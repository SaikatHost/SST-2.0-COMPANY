using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SubStockistListResponseModel
    {
        public int subProfileId { get; set; }
        public int rdsSuperProfileId { get; set; }
        public string? BM_NAME { get; set; }
        public string? SO_NAME { get; set; }
        public string? rds_name { get; set; }
        public string? principalCo { get; set; }
        public int woGST { get; set; }
        public int replacementType { get; set; }
        public int channel_Type { get; set; }
        public DateTime? dateOfEntry { get; set; }
        public string? ApprovalStatus { get; set; }
        public int? MDM_ACCEPTED { get; set; }
    }
}
