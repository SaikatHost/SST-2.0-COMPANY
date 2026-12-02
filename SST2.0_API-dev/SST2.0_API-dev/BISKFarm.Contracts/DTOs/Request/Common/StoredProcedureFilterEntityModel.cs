using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Common
{
    public class SPFilterEntityModelBase
    {
        public Guid? SearchGUID { get; set; }
        public string? SearchTextParam1 { get; set; }
        public string? SearchTextParam2 { get; set; }
        public string? SearchTextParam3 { get; set; }
        public int? SearchNumParam1 { get; set; }
        public bool? SearchBoolParam1 { get; set; }
        public string? USP_USER_IDN { get; set; }
        public string? USP_USER_GROUP_CODE { get; set; }
        public bool? IS_CRA { get; set; }

    }
    public class SPFilterEntityModelExtended : SPFilterEntityModelBase
    {
        public string? SearchTextParam4 { get; set; }
        public string? SearchTextParam5 { get; set; }
        public int? SearchNumParam2 { get; set; }
        public bool? SearchBoolParam2 { get; set; }
    }
    public class FilterUnbilledOutletsEntityModel
    {
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_ID { get; set; }
        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }
        public string FILTER_TYPE { get; set; } = string.Empty;
        public string DATE_TYPE { get; set; } = string.Empty;
        public bool IS_ONLY_SUB { get; set; }
        public string? BRAND_TYPE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? KEY_OUTLET { get; set; }
        public int MONTH { get; set; }
        public int? WEEK { get; set; }
        public string? ITEM_BRAND { get; set; }
        public int YEAR { get; set; }
        public string View_Name { get; set; }=string.Empty;
        public string DATA_SOURCE { get; set; } = string.Empty;
        public string DATA_TYPE { get; set; } = string.Empty;
        public bool IS_SKU_WISE { get; set; }
        public bool IS_OUTLET_WISE { get; set; }
    }
    public class FilterFocusSkuOutletsEntityModel
    {
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_ID { get; set; }
        public int? MON_NO { get; set; }
        public int? YEAR_NO { get; set; }
        public string FILTER_TYPE { get; set; } = string.Empty;
        public string DATE_TYPE { get; set; } = string.Empty;
        public bool IS_KEY_OUTLET { get; set; }
        public string DATA_SOURCE { get; set; } = string.Empty;
    }
    public class FilterDeptRoleAccessEntityModel
    {
        public int? UserId { get; set; }
        public int? DeptId { get; set; }
    }
    public class FilterRDSRouteSubStockistInfoEntityModel
    {
        public int? SO_ID { get; set; }
        public string? RDS_ID { get; set; }
    }
    public class FilterSST2ReplacedRDSEntityModel
    {
        public int? SO_ID { get; set; }
    }
    public class FilterSST2GetRTMDataEntityModel
    {
        public string VIEW_TYPE { get; } = "B";         // Always "B"
        public long POPULATION { get; set; }            // BIGINT
        public string? REGION { get; } = null;          // Always null
        public string SALESMAN_TYPE { get; set; }       // Input
        public int RDS_ID { get; } = 0;              // Default 0
        public int SO_ID { get; set; }             //Dynamic
    }
    public class FilterSST2GetDataViewRdsSuperProfileEntityModel
    {
        public string USERTYPE { get; set; }   // Maps to @USERTYPE VARCHAR(50)
        public string USER_CODE { get; set; }   // Maps to @USER_CODE VARCHAR(50)
        public int? ID { get; set; } = null;          // Maps to @ID int = NULL (nullable)
        public string STATUS { get; set; } = "PENDING";
    }
    public class FilterSST2RdsExitFormEntityModel
    {
        public int RDS_ID { get; set; }
    }


    //Saikat mondal start
    public class RdsNotificationRequest
    {
        public string Configuration { get; set; }
        public string User_Group_ID { get; set; }
        public string UserID { get; set; }
        public string PageType { get; set; }
        public string Action { get; set; }
        public string? RDS_Super_ID { get; set; } = null;
        public string New_RDS_Mail_ID { get; set; } = "";
        public string _channel_Type { get; set; } = "";
        public string RDS_Name { get; set; } = "";
    }
    //Saikat mondal start


    public class FilterSST2ApproveRejectRdsSuperProfile
    {
        public string USP_USER_ID { get; set; }            // @USP_USER_ID
        public string USP_USER_IDN { get; set; }           // @USP_USER_IDN
        public bool APPROVED { get; set; }               // @APPROVED
        public string REMARKS { get; set; }              // @REMARKS (nullable)
        public int ID { get; set; }                      // @ID
        public int APPROVER_LEVEL { get; set; }
        public int channel_Type { get; set; }
    }
    public class FilterSST2ApproveRejectRdsBusinessProposal
    {
        public string USP_USER_ID { get; set; }            // @USP_USER_ID
        public string USP_USER_IDN { get; set; }           // @USP_USER_IDN
        public bool APPROVED { get; set; }               // @APPROVED
        public string REMARKS { get; set; }              // @REMARKS (nullable)
        public int ID { get; set; }                      // @ID
        public int APPROVER_LEVEL { get; set; }
        public decimal APPROVEAMOUNT { get; set; }      // @APPROVEAMOUNT
    }

    public class FilterMasterDataEntityModel
    {
        public string? VIEW_ID { get; set; }
        public string? RDS_ID { get; set; }
        public int? MONTH_NO { get; set; }
        public int? YEAR_NO { get; set; }
       
    }
    public class FilterSkuEntityModel
    {

        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_ID { get; set; }

        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }

        public string? BRAND_TYPE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? KEY_OUTLET { get; set; }

        public int? IS_SKU_WISE { get; set; }
        public int? IS_OUTLET_WISE { get; set; }

        public string? ITEM_BRAND { get; set; }

        public string? DATE_TYPE { get; set; }
        public int? YEAR { get; set; }

        public string? DATA_SOURCE { get; set; }
        //public string? VIEW_NAME { get; set; }

        //public string FILTER_TYPE { get; set; } = string.Empty;
        //public bool IS_ONLY_SUB { get; set; }
        //public string View_Name { get; set; } = string.Empty;
    }
    public class FilterSfaUsageEntityModel
    {

        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_ID { get; set; }

        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }

        public string? DATE_TYPE { get; set; }
        public string? DATA_SOURCE { get; set; }

        public string? DATA_TYPE { get; set; }
       
      
    }
    public class FilterUnbilledOutletsWiseEntityModel
    {
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? RSM_ID { get; set; }
        public string? BM_ID { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_ID { get; set; }
        public string? FROM_DATE { get; set; }
        public string? TO_DATE { get; set; }
        public string FILTER_TYPE { get; set; } = string.Empty;
        public string DATE_TYPE { get; set; } = string.Empty;
        public bool IS_ONLY_SUB { get; set; }
        public string DATA_SOURCE { get; set; } = string.Empty;
    }

    public class FilterRdsOnboardingEntityModel
    {
        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }

    }

    //
    //Closing Stock Sales Database
    public class ClosingStockSalesFilterModel
    {
        // Empty string → sent as DBNull
        public string View_ID { get; set; } = "";

        // "0" → sent as DBNull
        public string ? RDS_ID { get; set; } = "0";

        public int MONTH_NO { get; set; }
        public int YEAR_NO { get; set; }
        public int? WEEK_NO { get; set; }

        
    }

}
