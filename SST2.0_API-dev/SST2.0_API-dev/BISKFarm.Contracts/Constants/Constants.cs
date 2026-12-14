using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.Constants
{
    public class StoredProceduresName
    {
        public const string app_getReportFilterDropdownData = "app_getReportFilterDropdownData";
        public const string app_GetUserDepartmentFeaturePages = "app_GetUserDepartmentFeaturePages";
        public const string DUMP_DATA_UNBILLED_OUTLETS = "DUMP_DATA_UNBILLED_OUTLETS";
        public const string DUMP_DATA_SKU_WISE_DETAILS = "DUMP_DATA_SKU_WISE_DETAILS_TEST";
        public const string DUMP_GET_ALL_MASTER_DATA = "DUMP_GET_ALL_MASTER_DATA";
        public const string DUMP_DATA_SFA_USAGE_REPORT = "DUMP_DATA_SFA_USAGE_REPORT";
        public const string DUMP_DATA_UNBILLED_UNBILLED_FOCUS_SKU_OUTLETS = "DUMP_DATA_UNBILLED_UNBILLED_FOCUS_SKU_OUTLETS";
        public const string DUMP_RDS_ONBOARDING_REPORT = "DUMP_RDS_ONBOARDING_REPORT";
        public const string BISK_DUMP_RDS_ONBOARDING_REPORT = "BISK_DUMP_RDS_ONBOARDING_REPORT";
        public const string search_sysLoginUsers = "search_sysLoginUsers";
        public const string SST2_GET_ROUTEDETAILS = "SST2_GET_ROUTEDETAILS";
        public const string SST2_REPLACED_RDS = "SST2_REPLACED_RDS";
        public const string SST2_GET_RTM_DATA = "SST2_GET_RTM_DATA";
        public const string SST2_GET_DATA_VIEW_RDS_SUPER_PROFILE = "SST2_GET_DATA_VIEW_RDS_SUPER_PROFILE";
        public const string SST2_RDS_EXIT_FORM = "SST2_RDS_EXIT_FORM";
        public const string SST2_GET_APPROVAL_REJECT_NOTIFICATION_DATA = "SST2_GET_APPROVAL_REJECT_NOTIFICATION_DATA";
        public const string SST2_APPROVE_REJECT_RDS_SUPER_PROFILE = "SST2_APPROVE_REJECT_RDS_SUPER_PROFILE";//"SST2_APPROVE_REJECT_RDS_SUPER_PROFILE_UAT";
        public const string SST2_GET_ROI_APPROVAL_REJECT_NOTIFICATION_DATA = "SST2_GET_ROI_APPROVAL_REJECT_NOTIFICATION_DATA";
        public const string SST2_APPROVE_REJECT_RDS_BUSINESS_PROPOSAL = "SST2_APPROVE_REJECT_RDS_BUSINESS_PROPOSAL";//"SST2_APPROVE_REJECT_RDS_BUSINESS_PROPOSAL_UAT";


        public const string SST2_GET_DATA_VIEW_RDS_SUBSIDY_MANAGEMENT = "SST2_GET_DATA_VIEW_RDS_SUBSIDY_MANAGEMENT";//"SST2_GET_DATA_VIEW_RDS_SUBSIDY_MANAGEMENT";

        public const string INSERT_UPDATE_RDS_SUBSIDY_MANAGEMENT = "INSERT_UPDATE_RDS_SUBSIDY_MANAGEMENT";
        //Saikat Mondal 04-08-2026 start
        public const string SP_GetHierarchyList = "SP_GetHierarchyList";
        public const string SST2_SP_GetHierarchyList = "SST2_SP_GetHierarchyList";
        public const string SP_Get_DS_OnBoard_List = "SP_Get_DS_OnBoard_List";
        public const string SP_GET_EXISTING_DS_LIST = "SP_GET_EXISTING_DS_LIST";
        public const string SP_GetTownListByRDS = "SP_GetTownListByRDS";
        public const string SP_SAVE_DS_UNAPPROVE = "SP_SAVE_DS_UNAPPROVE";
        public const string SP_GET_DS_UNAPPROVE_BY_ID = "SP_GET_DS_UNAPPROVE_BY_ID";
        public const string SP_INSERT_UPDATE_ROUTE_DS = "SP_INSERT_UPDATE_ROUTE_DS";
        public const string SP_CHECK_DS_PERMISSION_LIST = "SP_CHECK_DS_PERMISSION_LIST";
        public const string SP_GET_DS_ROUTE_VISIT_PLAN_UNAPPROVE = "SP_GET_DS_ROUTE_VISIT_PLAN_UNAPPROVE";
        public const string SP_SAVE_DS_ROUTE_VISIT_PLAN = "SP_SAVE_DS_ROUTE_VISIT_PLAN";
        public const string SP_GET_DS_DRAFT_LIST = "SP_GET_DS_DRAFT_LIST";
        public const string SP_DS_ONBOARDING_FINAL_SUBMIT = "SP_DS_ONBOARDING_FINAL_SUBMIT";
        public const string SP_SAVE_DS_OLD_UNAPPROVE = "SP_SAVE_DS_OLD_UNAPPROVE";
        public const string SS2_SP_CHECK_DS_ISR_ALLOW_UPDATE = "SS2_SP_CHECK_DS_ISR_ALLOW_UPDATE";
        public const string SST2_USP_GET_DS_APPROVAL_LIST = "SST2_USP_GET_DS_APPROVAL_LIST";
        public const string SST2_USP_GET_DS_APPROVAL_MDM_LIST = "SST2_USP_GET_DS_APPROVAL_MDM_LIST";
        public const string SST2_USP_GET_ROUTE_APPROVAL_LIST = "SST2_USP_GET_ROUTE_APPROVAL_LIST";
        public const string SST2_USP_GET_ROUTE_APPROVAL_MDM_LIST = "SST2_USP_GET_ROUTE_APPROVAL_MDM_LIST";
        public const string SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_LIST = "SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_LIST";
        public const string SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_MDM_LIST = "SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_MDM_LIST";
        public const string SST2_SP_GET_UNTAGGED_ROUTE_LIST = "SST2_SP_GET_UNTAGGED_ROUTE_LIST";
        public const string SST2_SP_GET_TAGGED_ROUTE_LIST = "SST2_SP_GET_TAGGED_ROUTE_LIST";
        public const string SP_INSERT_UPDATE_ROUTE_ONE_DS = "SP_INSERT_UPDATE_ROUTE_ONE_DS";
        public const string SP_GET_DS_DRAFT_LIST_BY_ASM = "SP_GET_DS_DRAFT_LIST_BY_ASM";
        public const string SP_Get_DS_OnBoard_List_By_ASM = "SP_Get_DS_OnBoard_List_By_ASM";
        public const string SST2_SP_GET_ROUTE_LIST_BY_ASM = "SST2_SP_GET_ROUTE_LIST_BY_ASM";
        public const string SP_GET_DS_PREVIOUS_APPROVAL_HISTORY = "SP_GET_DS_PREVIOUS_APPROVAL_HISTORY";
        public const string SST2_SP_SAVE_ISR_SI_UNAPPROVE = "SST2_SP_SAVE_ISR_SI_UNAPPROVE";
        public const string SST2_SP_GET_TOWN_BY_ASM = "SST2_SP_GET_TOWN_BY_ASM";
        public const string SST2_SP_GET_TOWN_TYPE_BY_CHANNEL = "SST2_SP_GET_TOWN_TYPE_BY_CHANNEL";
        public const string SST2_SP_GET_ISR_SI_UNAPPROVE = "SST2_SP_GET_ISR_SI_UNAPPROVE";
        public const string SP_GET_SUPER_TAG_RDS = "SP_GET_SUPER_TAG_RDS";
        public const string SST2_SP_GET_ROUTE_LIST_BY_SUPER_IDS = "SST2_SP_GET_ROUTE_LIST_BY_SUPER_IDS";
        public const string SST2_SP_GET_RDS_SUB_LIST = "SST2_SP_GET_RDS_SUB_LIST";
        public const string SST2_SP_GET_ISR_SI_BY_ASM = "SST2_SP_GET_ISR_SI_BY_ASM";
        public const string SST2_SP_GET_ISR_SI_DRAFT_LIST_BY_ASM = "SST2_SP_GET_ISR_SI_DRAFT_LIST_BY_ASM";
        public const string SST2_SP_SAVE_ROUTE_MAST_UNAPPROVE_ISR_SI = "SST2_SP_SAVE_ROUTE_MAST_UNAPPROVE_ISR_SI";
        public const string SST2_SP_SAVE_ONE_ROUTE_MAST_UNAPPROVE_ISR_SI = "SST2_SP_SAVE_ONE_ROUTE_MAST_UNAPPROVE_ISR_SI";
        public const string SST2_SP_SAVE_ISR_SI_ROUTE_REQUEST = "SST2_SP_SAVE_ISR_SI_ROUTE_REQUEST";
        public const string SST2_SP_GET_ROUTE_LIST_BY_ISR_SI = "SST2_SP_GET_ROUTE_LIST_BY_ISR_SI";
        public const string SST2_SP_SAVE_ISR_SI_ROUTE_VISIT_PLAN = "SST2_SP_SAVE_ISR_SI_ROUTE_VISIT_PLAN";
        public const string SST2_SP_GET_ISR_SI_ROUTE_VISIT_PLAN = "SST2_SP_GET_ISR_SI_ROUTE_VISIT_PLAN";
        public const string SST2_SP_GET_ISR_SI_BY_ASM_MAST = "SST2_SP_GET_ISR_SI_BY_ASM_MAST";
        public const string SST2_SP_GET_ISR_SI_ALLOW_EDIT = "SST2_SP_GET_ISR_SI_ALLOW_EDIT";
        public const string SS2_SP_CHECK_ISR_SI_ALLOW_UPDATE = "SS2_SP_CHECK_ISR_SI_ALLOW_UPDATE";
        public const string SST2_SP_ISR_SEND_APPROVAL_SUBMIT = "SST2_SP_ISR_SEND_APPROVAL_SUBMIT";
        public const string SST2_SP_GET_ISR_SI_ONBOARD_LIST_BY_ASM = "SST2_SP_GET_ISR_SI_ONBOARD_LIST_BY_ASM";
        public const string SST2_SP_GET_ISR_SI_PREVIOUS_APPROVAL_HISTORY = "SST2_SP_GET_ISR_SI_PREVIOUS_APPROVAL_HISTORY";
        public const string SST2_GET_MAIL_DETAILS = "SST2_GET_MAIL_DETAILS";
        public const string SST2_GetRdsListBySoId = "SST2_GetRdsListBySoId";
        public const string SST2_TRASNFER_REPLACEMENT_RDS = "SST2_TRASNFER_REPLACEMENT_RDS";
        public const string SST2_USP_GetUserRoleHierarchyIndex = "SST2_USP_GetUserRoleHierarchyIndex";
        public const string SST2_APPROVE_REJECT_SUB_SUPER_PROFILE = "SST2_APPROVE_REJECT_SUB_SUPER_PROFILE";
        public const string SST2_GET_PROC_PAGE_PERIOD_CONFIG = "SST2_GET_PROC_PAGE_PERIOD_CONFIG";
        public const string SST2_SP_REPORT_ISR_SI_ROUTE_REQUEST = "SST2_SP_REPORT_ISR_SI_ROUTE_REQUEST";
        public const string SST2_ISR_SI_ROUTE_REQUEST_ACTION = "SST2_ISR_SI_ROUTE_REQUEST_ACTION";
        public const string SST2_SP_REPORT_ASM_ROUTE_STATUS = "SST2_SP_REPORT_ASM_ROUTE_STATUS";
        public const string SST2_SP_REPORT_DS_ROUTE_STATUS = "SST2_SP_REPORT_DS_ROUTE_STATUS";
        public const string DUMP_DATA_SKU_WISE_DETAILS_MT_TEST = "DUMP_DATA_SKU_WISE_DETAILS_MT_TEST";
        public const string DUMP_GET_CLOSING_STOCK_DETAILS = "DUMP_GET_CLOSING_STOCK_DETAILS";
        public const string SST2_USP_Get_RDS_Sch_B_Days = "SST2_USP_Get_RDS_Sch_B_Days";
        public const string SST2_USP_Get_RDS_Order_No = "SST2_USP_Get_RDS_Order_No";
        public const string SST2_RDS_Order_View = "SST2_RDS_Order_View";
        public const string RDS_ORDER_ENTRY = "RDS_ORDER_ENTRY";
        public const string SST2_USP_Save_RDS_Order = "SST2_USP_Save_RDS_Order";
        public const string SST2_USP_Submit_RDS_Order = "SST2_USP_Submit_RDS_Order";
        public const string SST2_USP_Get_RDS_Order_For_Mail = "SST2_USP_Get_RDS_Order_For_Mail";
        public const string SST2_GET_RDS_TOWN_LIST_BY_BM = "SST2_GET_RDS_TOWN_LIST_BY_BM";
        public const string ST2_GET_FareChart = "ST2_GET_FareChart";
        public const string ST2_SAVE_FareChart = "ST2_SAVE_FareChart";
        public const string ST2_FareChart_BMApprove = "ST2_FareChart_BMApprove";
        public const string ST2_FareChart_BMAUnlock = "ST2_FareChart_BMAUnlock";
        public const string ST2_FareChart_BMBikeApprove = "ST2_FareChart_BMBikeApprove";
        public const string SST2_SP_GET_ACTIVE_ISR_SI_BY_ASM = "SST2_SP_GET_ACTIVE_ISR_SI_BY_ASM";
        public const string SST2_FJP_BM_ASM_SO_ISR_GetMonthPlans = "SST2_FJP_BM_ASM_SO_ISR_GetMonthPlans";
        public const string SST2_FJP_GetHeadQtr = "SST2_FJP_GetHeadQtr";
        public const string SST2_FJP_GetDaTa = "SST2_FJP_GetDaTa";
        public const string SST2_GET_RDS_SUPER_BY_SO = "SST2_GET_RDS_SUPER_BY_SO";
        public const string SST2_GetRdsSubTownBySUPER = "SST2_GetRdsSubTownBySUPER";
        public const string SST2_GetActiveRouteByRDS = "SST2_GetActiveRouteByRDS";
        public const string SST2_GetLastFjpContactByRDS = "SST2_GetLastFjpContactByRDS";
        public const string SST2_GetLeaveTypeList = "SST2_GetLeaveTypeList";
        public const string SST2_SaveFjp = "SST2_SaveFjp";
        public const string SST2_DELETE_FJP_DAY_PLAN = "SST2_DELETE_FJP_DAY_PLAN";
        public const string SST2_GET_ASM_MARKET_WORK_BY_DATE = "SST2_GET_ASM_MARKET_WORK_BY_DATE";
        public const string SST2_SubmitFjp = "SST2_SubmitFjp";
        public const string SST2_UNLOCK_FJP = "SST2_UNLOCK_FJP";
        public const string SST2_GetMiscExpense = "SST2_GetMiscExpense";
        public const string SST2_GetExpenseTypes = "SST2_GetExpenseTypes";
        public const string SST2_SaveMiscExpense = "SST2_SaveMiscExpense";
        public const string SST2_GetTerReport = "SST2_GetTerReport";
        public const string SST2_GET_BM_MARKET_WORK_BY_DATE = "SST2_GET_BM_MARKET_WORK_BY_DATE";



        //Saikat Mondal 04-08-2026 start
    }
    public class SysMessage
    {
        public const string RequestNotValid = "Request is not valid";
        public const string NoRecordFound = "No record found";
        public const string LoginSuccess = "Login success.";
        public const string UserDeletedMessage = "User has been successfully deleted";
        public const string UserSavedMessage = "User has been successfully saved";
        public const string RoleSavedMessage = "Role has been successfully saved";
        public const string RecordSavedMessage = "Record has been successfully saved";
        public const string LoginError = "Invalid credentials.";
        public const string PasswordExpiryMessage = "Password has been expired, please create a new password for your account";
        public const string ForgotPasswordEmailSend = "A reset password link has been sent to your email address, Please visit your mail and proceed accordingly.";
        public const string UserNotExistMesssage = "No user found.";
        public const string PasswordUpdateSuccess = "Password has been successfully updated.";
        public const string PasswordUpdateError = "There is no pending password change request to be left.";
        public const string recordDeletionMessage = "Record has been successfully deleted";
    }
}
