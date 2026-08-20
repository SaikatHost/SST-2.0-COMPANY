using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Score
{
    public class ScoreMatrixRequest
    {
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public long? REGION_ID { get; set; }
        public string? FINANCIAL_YEAR { get; set; }
        public string? POSITION_CODE { get; set; }
        public decimal TOTAL_WEIGHT { get; set; }
        public int FLAG { get; set; }
        public List<ScoreMatrixAttributeRequest> ScoreMatrixAttribute { get; set; } = null!;
    }
    public class ScoreMatrixAttributeRequest
    {
        public long? ID { get; set; }
        public long? MATRIX_ID { get; set; }
        public long? USER_ID { get; set; }
        public long? ATTRIBUTE_ID { get; set; }
        public long? DEPARTMENT_ID { get; set; }
        public decimal WEIGHT_PERCENT { get; set; }
        public string? FLOOR_VALUE { get; set; }
        public string? TARGET_VALUE { get; set; }
        public string? REMARK { get; set; }
    }

    public class ScoreAttributeRequest
    {
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public string? SEGMENT { get; set; }
        public string? NAME { get; set; }
        public string? DESCRIPTION { get; set; }
        public int FLAG { get; set; } = 0;
    }
    public class ScoreSegmentRequest
    {
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public string? NAME { get; set; }
        public string? DESCRIPTION { get; set; }
        public int FLAG { get; set; } = 0;
    }
}
