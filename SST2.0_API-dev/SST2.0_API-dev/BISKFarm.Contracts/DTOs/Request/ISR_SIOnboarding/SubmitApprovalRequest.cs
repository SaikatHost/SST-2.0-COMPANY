using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class SubmitApprovalRequest
    {
        public int ASM_ID { get; set; }
        public int ISR_SI_ID { get; set; }
        public string DESIG_CODE { get; set; } = string.Empty;
        public string USP_USERID { get; set; } = string.Empty;
        public string USP_USER_GROUP_CODE { get; set; } = string.Empty;
    }
}
