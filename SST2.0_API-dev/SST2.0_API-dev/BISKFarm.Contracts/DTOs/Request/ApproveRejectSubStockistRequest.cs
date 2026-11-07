using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class ApproveRejectSubStockistRequest
    {
        public int subProfileId { get; set; }
        public int _approved { get; set; }
        public string _remarks { get; set; }
        public string userType { get; set; }
        public string ?USP_USER_ID { get; set; }
        public string? USP_USER_IDN { get; set; } = "0";
    }
}
