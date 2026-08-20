using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.Common
{
    public class FocusSkuOutletDumpDataResponseEntity
    {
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
        public string? ASM_HQ { get; set; }
        public string? SO_NAME { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_ID { get; set; }
        public string? ROUTE_CODE { get; set; }
        public string? ROUTE_NAME { get; set; }
        public string? RETAIL_CODE { get; set; }
        public string? RETAIL_NAME { get; set; }
        public string? SALESMAN_TYPE { get; set; }
        public string? EMP_CODE { get; set; }
        public string? USP_FIRST_NAME { get; set; }
        public string? ORDER_DATE { get; set; }
        public string? DAY_START_TIME { get; set; }
        public string? DAY_END_TIME { get; set; }
        public string? FIRST_VISIT_TIME { get; set; }
        public string? LAST_VISIT_TIME { get; set; }
        public string? CFT { get; set; }
        public string? MFT { get; set; }
        public string? IDLETIME { get; set; }
        public string? FJP_ROUTE { get; set; }
        public string? AS_PER_ROUTE_OUTLET { get; set; }
        public string? IS_FJP_ROUTE { get; set; }
        public string? U_ORDER_COUNT { get; set; }
        public string? SFA_ORDER_COUNT { get; set; }
        public string? TLSD { get; set; }
        public string? LPC { get; set; }
        public string? ORDER_VALUE { get; set; }
        public string? DATA_SOURCE { get; set; }
        public string? ITEM_SUB_CAT_NAME { get; set; }
        public int? ITEM_ID { get; set; }
        public string? RETAIL_STAT { get; set; }
        public string? ROUTE_STAT { get; set; }
        public int? DS_ID { get; set; }
        public string? RDS_TYPE { get; set; }
        public string? RETAIL_TYPE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? BILLING_TYPE { get; set; }
        public decimal? NET_BILL_VALUE { get; set; }

    }
    public class MasterDumpDataResponseEntity
    {
        public string? CNT { get; set; }
        public string? NEW_ZONE_GRP { get; set; }
        public string? REGION_NAME { get; set; }

        public string? RSM_ID { get; set; }
        public string? RSM_NAME { get; set; }

        public string? ZONE_STATE { get; set; }

        public string? BM_ID { get; set; }
        public string? BM_NAME { get; set; }

        public string? ASM_ID { get; set; }
        public string? ASM_NAME { get; set; }

        public string? SO_ID { get; set; }
        public string? SO_NAME { get; set; }

        public string? RDS_TYPE { get; set; }

        public string? RDS_ID { get; set; }
        public string? RDS_NAME { get; set; }

        public string? RDS_ADDR1 { get; set; }
        public string? RDS_ADDR2 { get; set; }
        public string? RDS_ADDR3 { get; set; }

        public string? RDS_ADDRESS { get; set; }

        public string? RDS_PINNO { get; set; }
        public string? GST_REG_NO { get; set; }

        public string? START_DATE { get; set; }
        public string? END_DATE { get; set; }

        public string? RDS_CONT_NO { get; set; }
        public string? RDS_MAILID { get; set; }
        public string? CHANNEL { get; set; }




        /*ROUTE_TGT*/

        public string? Month { get; set; }

        public string? TOP_BRAND { get; set; }

        public decimal? MRP { get; set; }
        public int? NO_PACK { get; set; }

        public decimal? TGT_VALUE { get; set; }
        public decimal? TGT_VALUE_NSV { get; set; }
        public decimal? TGT_VAL_NSV { get; set; }
        public decimal? TGT_VALUE_NBV { get; set; }
        public decimal? TGT_CBB { get; set; }

        public int? MON_NO { get; set; }
        public int? YEAR_NO { get; set; }

        /*DS_TGT*/
       

        public string? ROUTE_ID { get; set; }
        public string? ROUTE_NAME { get; set; }

        public string? SALESMAN_CODE { get; set; }
        public string? SALESMAN_NAME { get; set; }


        public int? MONTH_NO { get; set; }
        public int? YEAR { get; set; }

        /*FC TGT*/

         
            public string? MOTHER_CODE { get; set; }
            public string? MOTHER_BRAND_NAME { get; set; }
            public decimal? ALTER_FACT { get; set; }


        /*INF*/

            public string? RDS_STATE_TYPE { get; set; }
            public string? SOURCE_DATA { get; set; }
            public decimal? LYSM_GSV { get; set; }
            public decimal? L2M_AVG_GSV { get; set; }
            public decimal? CURR_GSV { get; set; }
            public decimal? GROWTH_ON_LYSM { get; set; }
            public decimal? GROWTH_ON_LYSM_AVG { get; set; }
            public decimal? FINAL_GROWTH { get; set; }

            public string? DS_ID { get; set; }
            public string? DS_NAME { get; set; }
            public DateTime? DS_CREATION_DATE { get; set; }

            public int? ACTIVE_ROUTES { get; set; }
            public int? SFA_ACTIVE_DS { get; set; }
            public decimal? SFA_MANDAYS_NORM { get; set; }

            public decimal? MANDAYS_CURRENT_MONTH { get; set; }
            public decimal? BILL_CUT_NORMS { get; set; }
            public decimal? BILL_CUT { get; set; }

            public decimal? APPROVED_SUBSIDY_DS_AS_PER_MASTER { get; set; }
            public decimal? APPROVED_SUBSIDY_VAN_OTHER { get; set; }
            public decimal? TOTAL_APPROVED_BUDGET { get; set; }

            public decimal? PERC_DEDUCTED { get; set; }
            public decimal? CLAIMABLE_AMOUNT { get; set; }
            public decimal? ASM_PROPOSED_AMT { get; set; }
            public decimal? FINAL_APPROVED_AMT { get; set; }
            public decimal? CREDIT_AMOUNT { get; set; }

            public string? BM_APPROVED_NOT { get; set; }

            public string? BM_REMARKS { get; set; }
            public string? HOS_REMARKS { get; set; }


        /*RDS*/
            public string? RDS_CONT_PERSON { get; set; }
            public string? CENSUS_SUB_DISTRICT { get; set; }
            public string? CENSUS_TOWN { get; set; }
            public string? CENSUS_POPULATION { get; set; }
            public string? CENSUS_POP_STATUS { get; set; }
            public string? CENSUS_TOWN_CLASS { get; set; }

        /*Route*/
            public string? ROUTE_ACTIVE_STATUS { get; set; }

            public string? ROUTE_START_DATE { get; set; }
            public string? ROUTE_END_DATE { get; set; }
            public string? ROUTE_CODE { get; set; }

        /*SI_MAST*/
        public string? RDS_CODE { get; set; }
        
        public int SI_ID { get; set; }
        public string? SI_NAME { get; set; }
        public DateTime? DOJ { get; set; }



        /*RET*/
        public string? ROUTE_CLASSIFICATION { get; set; }

            

            public string? RETAIL_CODE { get; set; }
            public string? RETAIL_NAME { get; set; }

            public string? RETAIL_STAT { get; set; }

            public string? ADDRESS { get; set; }
            public string? CONT_PERSON { get; set; }
            public string? PH_NO { get; set; }
            public string? PIN_CODE { get; set; }
            public string? GST_NO { get; set; }
            public string? RETAIL_TYPE { get; set; }
            public string? RET_TYPE { get; set; }
            public string? RETAIL_CLASS { get; set; }
            public string? LATITUDE { get; set; }
            public string? LONGITUDE { get; set; }
            public string? BOTREE_RETAIL_MASTER_CODE { get; set; }


        /*SUBS*/

            public string? RDS_IDSUB { get; set; }
            public string? RDS_NAMESUB { get; set; }
            public string? RDS_TOWNSUB { get; set; }
            public string? STATUS { get; set; }
            public string? SUB_MOBILE_NO { get; set; }
            public string? CREATION_DATE { get; set; }
            public string? CHANNEL_TYPE { get; set; }
            public string? IS_SUB_WHOLESALE { get; set; }

        /*DS*/


        public string? DS_UID { get; set; }

            public string? ACTIVE { get; set; }

            public string? DS_MOB_NO { get; set; }
            public string? CRG_TKN_DATE { get; set; }
            public string? LAST_WRK_DATE { get; set; }

        /*ISR*/

        public long ISR_ID { get; set; }
        public long ISR_ID_BOTREE { get; set; }
        public string? ISR_POSITION_CODE { get; set; }
        public string? ISR_NAME { get; set; }
        public string? ISR_HEAD_QTR { get; set; }
        public string? LAST_WORKING_DATE { get; set; }
        public string? MOBILE_NO { get; set; }
        public DateTime? DATE_OF_JOINING { get; set; }

       
    }
    public class SkuDumpDataResponseEntity
    {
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
        public string? ITEM_CODE { get; set; }
        public string? ITEM_DESC { get; set; }
        public string? BRAND_TYPE { get; set; }
        public double CI_NET_AMT { get; set; }
        public string? RDS_TYPE { get; set; }
        public string? BILLING_TYPE { get; set; }
        public string? DATA_SOURCE { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? RETAIL_STAT { get; set; }
        public string? RETAIL_TYPE { get; set; }
        public string? NEILSON_CATEGORY { get; set; }
        public int? CBB { get; set; }
        public int? PCS { get; set; }
        public int? GSV { get; set; }
        public int? NSV { get; set; }
        public int? NBV { get; set; }
        public decimal? MRP { get; set; }
    }

    public class SfaUsageDumpDataResponseEntity
    {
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
        public string? ASM_HQ { get; set; }
        public string? SO_NAME { get; set; }
        public string? SO_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_ID { get; set; }
        public string? ROUTE_CODE { get; set; }
        public string? ROUTE_NAME { get; set; }
        public string? RETAIL_CODE { get; set; }
        public string? RETAIL_NAME { get; set; }
        public string? SALESMAN_TYPE { get; set; }
        public string? EMP_CODE { get; set; }
        public string? USP_FIRST_NAME { get; set; }
        public string? ORDER_DATE { get; set; }
        public string? DAY_START_TIME { get; set; }
        public string? DAY_END_TIME { get; set; }
        public string? FIRST_VISIT_TIME { get; set; }
        public string? LAST_VISIT_TIME { get; set; }
        public string? CFT { get; set; }
        public string? MFT { get; set; }
        public string? IDLETIME { get; set; }
        public string? FJP_ROUTE { get; set; }
        public string? AS_PER_ROUTE_OUTLET { get; set; }
        public string? IS_FJP_ROUTE { get; set; }
        public string? U_ORDER_COUNT { get; set; }
        public string? SFA_ORDER_COUNT { get; set; }
        public string? TLSD { get; set; }
        public string? LPC { get; set; }
        public string? PHONE_NO { get; set; }
        public string? CHANNEL_TYPE { get; set; }
        public string? RETAIL_TYPE { get; set; }
        public string? LATTITUDE { get; set; }
        public string? LONGITUDE { get; set; }
        public string? ORDER_VALUE { get; set; }
        public string? NET_ORDER_VALUE { get; set; }


        public string? SALESMAN_CODE { get; set; }
        public string? SALESMAN_NAME { get; set; }
        public int? TOTAL_OUTLETS { get; set; }
        public int? TOTAL_OUTLETS_VISITED { get; set; }
        public int? VISITED_OUTLETS { get; set; }
        public int? PRODUCTIVE_OUTLETS { get; set; }
        public string? PC { get; set; }
        public string? STRIKE_RATE { get; set; }
        public string? MARKS { get; set; }
        public string? REMARKS { get; set; }


    }
    public class RdsOnboardingDataResponseEntity
    {

        public string? YEAR { get; set; }
        public string? MONTH { get; set; }

        public string? REGION { get; set; }
        public string? ZONE_STATE { get; set; }
        public string? POLITICAL_STATE { get; set; }
        public string? REASON_FOR_APPOINTMENT { get; set; }

        public int? BM_ID { get; set; }
        public string? BM_NAME { get; set; }

        public int? ASM_ID { get; set; }
        public string? ASM_NAME { get; set; }

        public int? SO_ID { get; set; }
        public string? SO_NAME { get; set; }

        public int? TOTAL_NO_OF_RDS_ONBOARDED { get; set; }

        public int? BM_ACCEPTED { get; set; }
        public int? BM_REJECTED { get; set; }
        public int? BM_NOT_ATTENDED { get; set; }

        public int? HOS_ACCEPTED { get; set; }
        public int? HOS_REJECTED { get; set; }
        public int? HOS_NOT_ATTENDED { get; set; }



    }

}
