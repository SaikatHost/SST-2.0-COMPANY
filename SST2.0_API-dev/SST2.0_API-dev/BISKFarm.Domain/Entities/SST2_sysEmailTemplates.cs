using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities
{
    public class SST2_sysEmailTemplates
    {
        [Key]
        public int TemplateId { get; set; }

        public string? TemplateKey { get; set; } = string.Empty;

        public string? TemplateTitle { get; set; }

        public string? Subject { get; set; }

        public string? BodyHtml { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        public DateTime? ModifiedDate { get; set; }
    }
}
