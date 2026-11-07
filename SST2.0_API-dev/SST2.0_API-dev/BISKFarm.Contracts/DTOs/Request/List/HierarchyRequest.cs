using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;


public class HierarchyRequest
{
        [Required]
        public string Action { get; set; } = string.Empty;

        public long? ParentId { get; set; }

        public string? State { get; set; }
        public string USP_USER_IDN { get; set; }
        public string USP_USER_GROUP_CODE { get; set; }
    }

