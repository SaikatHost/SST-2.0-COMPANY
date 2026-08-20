using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities
{
    public class SST2_sysErrorLog
    {
        [Key]
        public int Id { get; set; }
        public string? ErrorMessage { get; set; }
        public string? StackTrace { get; set; }
        public string? Module { get; set; }
        public string? HttpMethod { get; set; }
        public string? ActionMethod { get; set; }
        public string? ActionURL { get; set; }
        public string? Token { get; set; }
    }
}
