using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities
{
    public class BM_ASM_SO_RDS_MAST
    {

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long ID { get; set; }
        public long? RBM_ID { get; set; }
        public string? RBM_NAME { get; set; }
        public string? RBM_HEAD_QTR { get; set; }

        public long? BM_ID { get; set; }
        public string? BM_NAME { get; set; }
        public string? BM_EMP_CODE { get; set; }
        public bool? active { get; set; }

        public string? Head_Qtr { get; set; }
        public string? Home_Town { get; set; }
        public string? Desig_Code { get; set; }
        public long? FC_ID { get; set; }

        public long? ASM_ID { get; set; }
        public string? ASM_NAME { get; set; }
        public string? ASM_EMP_CODE { get; set; }

        public string? Expr1 { get; set; }
        public string? Expr2 { get; set; }

        public long? ALT_ASM_ID { get; set; }
        public string? ALT_ASM_NAME { get; set; }

        public string? Expr3 { get; set; }
        public string? Expr4 { get; set; }
        public string? Expr5 { get; set; }
        public string? Expr6 { get; set; }

        public long? SO_ID { get; set; }
        public string? SO_NAME { get; set; }
        public bool? SO_ACTIVE { get; set; }
        public string? SO_EMP_CODE { get; set; }

        public string? Expr7 { get; set; }
        public string? Expr8 { get; set; }
        public string? Expr9 { get; set; }
        public string? Expr10 { get; set; }
        public string? Expr11 { get; set; }
        public string? Expr12 { get; set; }

        public string? DOCT { get; set; }
        public string? ZONE_STATE { get; set; }

        public long? RDS_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_TOWN { get; set; }
        public string? RDS_ADDR1 { get; set; }
        public string? RDS_ADDR2 { get; set; }
        public string? RDS_ADDR3 { get; set; }

        public long? DEPOT_ID { get; set; }
        public string? Expr13 { get; set; }

        public long? PRICE_LIST_ID { get; set; }
        public string? TAX_CATEGORY_LIST { get; set; }
        public string? Expr14 { get; set; }

        public string? Rt_No { get; set; }
        public int? Norms_Days { get; set; }

        public string? Sch_B_Day1 { get; set; }
        public string? Sch_B_Day2 { get; set; }
        public string? Sch_B_Day3 { get; set; }

        public bool? Super_Tag { get; set; }
        public bool? Display_YN { get; set; }

        public DateTime? Start_Date { get; set; }
        public bool? Key_outlet_on_off { get; set; }

        public string? RDS_Town_Type { get; set; }
        public bool? Auto_Update_YN { get; set; }

        public string? RDS_PINNO { get; set; }
        public string? RDS_EMAIL { get; set; }

        public DateTime? OP_DATE { get; set; }
        public decimal? OP_AMT { get; set; }

        public string? RDS_State { get; set; }
        public string? RDS_cont_no { get; set; }
        public string? RDS_Cont_Person { get; set; }
        public string? RDS_EMAIL_ID { get; set; }

        public DateTime? End_Date { get; set; }
        public bool? Group_YN { get; set; }
        public bool? HQ_RDS { get; set; }

        public string? GST_ST_CODE { get; set; }
        public string? GST_REG_NO { get; set; }

        public long? ISR_ID { get; set; }
        public bool? IS_MT { get; set; }
        public string? PRI_CHNL { get; set; }

        public string? ZONE_CODE { get; set; }
        public string? ZONE_NAME { get; set; }
        public string? Expr15 { get; set; }

        public string? DEPOT_CODE { get; set; }
        public string? ZONE_STAT { get; set; }

        public string? Expr16 { get; set; }
        public string? Expr17 { get; set; }

        public string? ORDER_NO { get; set; }
        public string? ZONE_SHORT_CODE { get; set; }
        public string? STATE_SHORT_CODE { get; set; }

        public decimal? SUP_COMM { get; set; }
        public string? ZONE_GRP { get; set; }
        public string? HR_UNDER { get; set; }

        public long? HOL_ID { get; set; }
        public string? GST_STATE_TIN { get; set; }
        public string? GST_STATE_CODE { get; set; }

        public string? ASGN_TO { get; set; }

        public long? RSM_ID { get; set; }
        public string? RSM_NAME { get; set; }
        public string? RSM_EMP_CODE { get; set; }

        public int? STATE_ORDER { get; set; }
        public decimal? PAID_GW_PER { get; set; }
        public decimal? NON_PAID_GW_PER { get; set; }

        public bool? PurnamYN { get; set; }
        public bool? Force_Sch { get; set; }
        public bool? TOP_RDS { get; set; }

        public string? NEW_ZONE_GRP { get; set; }
        public string? TOWN_CLASSIFICATION { get; set; }

        public string? RSM_HEAD_QTR { get; set; }
        public string? DMS_STATE_TYPE { get; set; }
    }
}
