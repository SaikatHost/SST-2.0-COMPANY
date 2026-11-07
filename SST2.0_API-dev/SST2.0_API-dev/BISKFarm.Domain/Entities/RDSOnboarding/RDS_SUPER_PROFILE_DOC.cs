using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class RDS_SUPER_PROFILE_DOC
    {
        public int RDSSUPERPROFILEID { get; set; }
        public string? IMAGETYPE { get; set; } = string.Empty;

        public string? IMAGEPATH { get; set; } = string.Empty;
    }

}
