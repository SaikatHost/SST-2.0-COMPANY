using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.Score
{
    public class BISK_SCORE_ATTRIBUTE_MASTER
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long ID { get; set; }

        public long? USER_ID { get; set; }

        [StringLength(200)]
        public string? SEGMENT { get; set; }

        [StringLength(200)]
        public string? NAME { get; set; }

        [Column(TypeName = "text")]
        public string? DESCRIPTION { get; set; }

        public int FLAG { get; set; } = 0;

        public DateTime CREATED_DATE { get; set; }= DateTime.UtcNow;

        public DateTime? UPDATED_DATE { get; set; }
    }

}
