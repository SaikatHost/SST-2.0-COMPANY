using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.Score
{
    public class BISK_SCORE_MATRIX
    {
            [Key]
            [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
            public long ID { get; set; }
            public long? USER_ID { get; set; }
            public long? REGION_ID { get; set; }

            [StringLength(9)]
            public string? FINANCIAL_YEAR { get; set; }

            [StringLength(50)]
            public string? POSITION_CODE { get; set; }

            [Column(TypeName = "decimal(5,2)")]
            public decimal TOTAL_WEIGHT { get; set; }
            public int FLAG { get; set; } = 0;

            public DateTime? CREATED_DATE { get; set; }
            public DateTime? UPDATED_DATE { get; set; }

    }
}
