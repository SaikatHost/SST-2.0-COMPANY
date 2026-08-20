using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.Score
{
    public class ScoreMatrixResponseModel
    {
        public long ID { get; set; }
        public long? USER_ID { get; set; }
        public long? REGION_ID { get; set; }



        public string? REGION { get; set; }
        public string? FINANCIAL_YEAR { get; set; }

        public string? POSITION_CODE { get; set; }

        public decimal TOTAL_WEIGHT { get; set; }
        public int FLAG { get; set; }

        public DateTime? CREATED_DATE { get; set; }
        public DateTime? UPDATED_DATE { get; set; }
        public List<ScoreMatrixAttributeResponseModel> MatrixAttributes { get; set; } = null!;
    }
    public class ScoreMatrixAttributeResponseModel
    {
        public long ID { get; set; }
        public long? USER_ID { get; set; }
        public long? MATRIX_ID { get; set; }

        public long? ATTRIBUTE_ID { get; set; }
        public long? DEPARTMENT_ID { get; set; }
        public string? DEPARTMENT { get; set; }
        public decimal WEIGHT_PERCENT { get; set; }
        public string? FLOOR_VALUE { get; set; }
        public string? TARGET_VALUE { get; set; }
        public string? REMARK { get; set; }

        public DateTime? CREATED_DATE { get; set; }
        public DateTime? UPDATED_DATE { get; set; }
        public ScoreMatrixResponseModel ScoreMatrix { get; set; } = null!;
        public ScoreAttributeResponseModel AttributeMaster { get; set; } = null!;
    }
    public class ScoreAttributeResponseModel
    {
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public string? SEGMENT { get; set; }
        public string? NAME { get; set; }
        public string? DESCRIPTION { get; set; }

        public int? FLAG { get; set; }

        public DateTime CREATED_DATE { get; set; } 

        public DateTime? UPDATED_DATE { get; set; }
    }
    public class ScoreSegmentResponseModel
    {
        public long? SEGMENT_ID { get; set; }
        public long? ID { get; set; }
        public long? USER_ID { get; set; }
        public string? NAME { get; set; }
        public string? DESCRIPTION { get; set; }

        public int? FLAG { get; set; }

        public DateTime CREATED_DATE { get; set; }

        public DateTime? UPDATED_DATE { get; set; }
    }
    public class ScoreDepartmentModel
    {
        public long? ID { get; set; }

        public string? NAME { get; set; }

        public int FLAG { get; set; } = 0;

        public DateTime CREATED_DATE { get; set; } = DateTime.UtcNow;

        public DateTime? UPDATED_DATE { get; set; }

    }
    public class ScoreRegionModel 
    {
        public long? ID { get; set; }

        public string? NAME { get; set; }

        public int FLAG { get; set; } = 0;

        public DateTime CREATED_DATE { get; set; } = DateTime.UtcNow;

        public DateTime? UPDATED_DATE { get; set; }

    }
    public class ScoreCardResponseModel
    {
        public long ID { get; set; }
        public long? SCORE_USER_ID { get; set; }
        public long? USER_ID { get; set; }
        public string? REGION { get; set; }
        public string? FINANCIAL_YEAR { get; set; }

        public string? POSITION_CODE { get; set; }
        public string? NAME { get; set; }
        public List<ScoreCardAttributeResponseModel>? ScoreCardAttribute { get; set; }

        public int FLAG { get; set; }

        public DateTime? CREATED_DATE { get; set; }
        public DateTime? UPDATED_DATE { get; set; }
    }
    public class ScoreCardAttributeResponseModel
    {
        public long ID { get; set; }
        public long? USER_ID { get; set; }
        public long? MATRIX_ID { get; set; }
        public long? ATTRIBUTE_ID { get; set; }
        public long? DEPARTMENT_ID { get; set; }
        public string? DEPARTMENT { get; set; }
        public string? SEGMENT { get; set; }
        public string? ATTRIBUTE { get; set; }
        public string? DESCRIPTION { get; set; }
        public decimal WEIGHT_PERCENT { get; set; }
        public string? FLOOR_VALUE { get; set; }
        public string? TARGET_VALUE { get; set; }
        public string? REMARK { get; set; }
    }
}
