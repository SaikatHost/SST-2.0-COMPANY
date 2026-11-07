using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding

{
    public class SO_MAST
    {
        [Key]
        public int SO_ID { get; set; }                      // Primary Key
        public string? SO_NAME { get; set; }
        public int? ASM_ID { get; set; }                    // Nullable FK to ASM_MAST
        public char? Active { get; set; }                   // char(1), can be 'Y'/'N'
        public string? Head_Qtr { get; set; }
        public char? Home_Town { get; set; }                // char(1)
        public string? Desig_Code { get; set; }
        public int? FC_ID { get; set; }
        public DateTime? DOCT { get; set; }
        public string? HomeTown_Name { get; set; }
        public bool? ReLoc_Allow { get; set; }              // bit -> bool?
        public string? Merchandiser_YN { get; set; }         // nvarchar(1), expected 'Y'/'N'
        public string? Large_Img { get; set; }               // nvarchar(1), may represent a flag or short code
    }
}
