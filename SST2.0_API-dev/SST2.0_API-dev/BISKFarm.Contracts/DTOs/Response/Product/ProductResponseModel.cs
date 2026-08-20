using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.Product
{
    public class ProductResponseModel
    {
        public int? ITEM_ID { get; set; }
        public string? ITEM_CODE { get; set; }
        public string? ITEM_DESC { get; set; }
        public double? CONV_FACTOR { get; set; }
        public string? ITEM_CAT { get; set; }
        public int? ITEM_CAT_NO { get; set; }
        public string? ITEM_STAT { get; set; }
        public string? ITEM_BRAND { get; set; }
        public string? ITEM_SUB_CAT { get; set; }
        public string? SUB_CAT_NO { get; set; }
        public string? ITEM_SUB_CAT_NAME { get; set; }
        public string? ITEM_SUB_CAT_DESC { get; set; }
        public double? ITEM_VOL { get; set; }
        public double? ITEM_WT { get; set; }
        public DateTime LAST_UPDATE_DATE { get; set; }
        public int? SYS_SL_NO { get; set; }
        public int? MOTHER_CODE { get; set; }
        public string? HSN_CODE { get; set; }
        public decimal? GST_PER { get; set; }
        public int? ALTER_FACT { get; set; }
        public string? MOBILE_CAT { get; set; }
        public string? UMB_BRAND { get; set; }
        public long? BRAND_CODE { get; set; }
        public long? VARIANT_CODE { get; set; }
        public long? PROMO_CODE { get; set; }
        public int? SHELF_LIFE_DAYS { get; set; }
        public double? RETAILER_MARGIN_PERC { get; set; }
        public double? CURR_MRP { get; set; }
    }
}
