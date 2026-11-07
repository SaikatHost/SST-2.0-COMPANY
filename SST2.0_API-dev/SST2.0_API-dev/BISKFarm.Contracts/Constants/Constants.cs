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
