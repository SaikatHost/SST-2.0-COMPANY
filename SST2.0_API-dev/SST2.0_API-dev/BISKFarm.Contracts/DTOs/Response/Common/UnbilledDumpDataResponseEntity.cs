using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.Common
{
    public class UnbilledDumpDataResponseEntity
    {
        public string? __type { get; set; }
        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_NAME { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_NAME { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_NAME { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_NAME { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_ID { get; set; }
        public string? ROUTE_NAME { get; set; }
        public string? ROUTE_CODE { get; set; }
        public string? RETAIL_NAME { get; set; }
        public string? RETAIL_CODE { get; set; }
        public string? IS_KEY_OUTLET { get; set; }
        public string? IS_SKU_WISE { get; set; }
        public string? IS_OUTLET_WISE { get; set; } 
        public string? ITEM_BRAND { get; set; }
        public double CI_NET_AMT { get; set; }
        public string? RDS_TYPE { get; set; }
        public string? BILLING_TYPE { get; set; }
        public string? DATA_SOURCE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? RETAIL_STAT { get; set; }
        public string? RETAIL_STATUS { get; set; }
        public string? RETAIL_TYPE { get; set; }
    }
    public class UnbilledDumpDataOutletWiseResponseEntity
    {
        public string? __type { get; set; }
        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_NAME { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_NAME { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_NAME { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_NAME { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_ID { get; set; }
        public string? ROUTE_NAME { get; set; }
        public string? ROUTE_CODE { get; set; }
        public string? RETAIL_NAME { get; set; }
        public string? RETAIL_CODE { get; set; }
        public string? IS_KEY_OUTLET { get; set; }
        public string? IS_SKU_WISE { get; set; }
        public string? IS_OUTLET_WISE { get; set; }
        public string? ITEM_BRAND { get; set; }
        public double CI_NET_AMT { get; set; }
        public string? RDS_TYPE { get; set; }
        public string? BILLING_TYPE { get; set; }
        public string? DATA_SOURCE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? RETAIL_STAT { get; set; }
        public string? RETAIL_STATUS { get; set; }
        public string? RETAIL_TYPE { get; set; }
        public decimal? NSV_VAL { get; set; }
        public decimal? GSV_VAL { get; set; }
        public decimal? NET_BILL_VAL { get; set; }
    }
    public class FeaturePageDto
    {
        public int Id { get; set; }
        public string? DisplayName { get; set; } = string.Empty;
        public string? PageUrl { get; set; } = string.Empty;
        public string? Module { get; set; } = string.Empty;
        public string? IconsPath { get; set; } = string.Empty;
        public string? PermissionKey { get; set; } = string.Empty;
        public string? UniqueAccessCode { get; set; } = string.Empty;
        public string? PermissionParentKey { get; set; } = string.Empty;
        public int? DisplayOrder { get; set; }
    }
}
