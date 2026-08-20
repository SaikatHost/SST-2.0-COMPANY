using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.Product
{
    public class ITEM_MAST
    {
        [Key]
        public int ITEM_ID { get; set; }
        public string? ITEM_CODE { get; set; }
        public string? ITEM_DESC { get; set; }
        public float? CONV_FACTOR { get; set; }
        public string? ITEM_CAT { get; set; }
        public int? ITEM_CAT_NO { get; set; }
        public string? ITEM_STAT { get; set; }
        public string? ITEM_BRAND { get; set; }
        public string? ITEM_SUB_CAT { get; set; }
        public string? SUB_CAT_NO { get; set; }
        public string? ITEM_SUB_CAT_NAME { get; set; }
        public string? ITEM_SUB_CAT_DESC { get; set; }
        public float? ITEM_VOL { get; set; }
        public float? ITEM_WT { get; set; }
        public DateTime LAST_UPDATE_DATE { get; set; }
        public int? SYS_SL_NO { get; set; }
        public int? MOTHER_CODE { get; set; }
        public string? HSN_CODE { get; set; }
        public decimal? GST_PER { get; set; }
        public int? ALTER_FACT { get; set; }
        public string? MOBILE_CAT { get; set; }
        public string? UMB_BRAND { get; set; }
        public int? PARENT_ID { get; set; }
        public string? L3_CAT { get; set; }
        public string? NUMB_BRAND { get; set; }
        public long? BRAND_CODE { get; set; }
        public long? VARIANT_CODE { get; set; }
        public long? CRS_SKU_CODE { get; set; }
        public long? PROMO_CODE { get; set; }
        public long? PRODUCT_H_VALUE { get; set; }
        public int? SHELF_LIFE_DAYS { get; set; }
        public string? OLD_ITEM_SUB_CAT_DESC { get; set; }
        public int? OLD_MOTHER_CODE { get; set; }
        public string? TYPE_PROMO_NON_PROMO { get; set; }
        public string? SUBBRAND_ACNIELSON { get; set; }
        public string? BOTREE_ITEM_CODE { get; set; }
        public string? NIQ_SUB_BRAND { get; set; }
        public string? NIQ_SEGMENT { get; set; }
        public string? NIQ_SUB_SEGMENT { get; set; }
        public float? RETAILER_MARGIN_PERC { get; set; }
        public float? EMPTY_CBB_WEIGHT { get; set; }
        public float? CURR_MRP { get; set; }
    }

}
