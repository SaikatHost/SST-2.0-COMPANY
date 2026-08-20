using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.Score
{
    public class BISK_SCORE_MATRIX_ATTRIBUTES
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long ID { get; set; }
        public long? USER_ID { get; set; }
        public long? MATRIX_ID { get; set; }
        public long? ATTRIBUTE_ID { get; set; }
        public long? DEPARTMENT_ID { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal WEIGHT_PERCENT { get; set; }
        public string? FLOOR_VALUE { get; set; }
        public string? TARGET_VALUE { get; set; }
        public string? REMARK { get; set; }

        public DateTime? CREATED_DATE { get; set; }
        public DateTime? UPDATED_DATE { get; set; }


    }
}
