using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities.RDSOnboarding;
namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IRDSOnboardingRepository
    {
        bool DeleteExitFormData(int rdsSuperProfileId);
        bool SaveExitFormData(RDS_Super_ExitForm data);
        SST2RdsExitFormResponseModel getRDSSuperExitFormByRdsId(int rdsID);
        SST2RdsExitFormResponseModel getRDSSuperExitFormByrdsSuperProfileId(int rdsID);
        int SaveRDSSuperProfileFormData(RDS_SuperProfile data);
        bool SaveRDSSuperProfileRouteSubStockistFormData(List<RDS_SuperProfile_RouteSubStockist> data);
        bool SaveRDSSuperProfileCurrentBusinessDetailsFormData(List<RDS_SuperProfile_CurrentBusinessDetails> data);
        bool SaveRDSSUPERPROFILEDOCFormData(RDS_SUPER_PROFILE_DOC data);
        List<SST2GetDataViewRdsSuperProfileListResponseModel> getAllRDSSuperProfileList(FilterSST2GetDataViewRdsSuperProfileEntityModel data);
        RDS_SuperProfile getRDSSuperProfileByrdsSuperProfileId(int rdsSuperProfileId);
        List<RDS_SuperProfile_CurrentBusinessDetails> getRDSSuperProfileCurrentBusinessDetailsListByrdsSuperProfileId(int rdsSuperProfileId);
        List<RDS_SuperProfile_RouteSubStockist> getRDSRouteSubStockistList(int id);
        List<RDSRouteSubStockistInfoResponseEntity> getRDSRouteSubStockistListBySO_IDAndRDS_ID(FilterRDSRouteSubStockistInfoEntityModel data);
        List<DropDownReturnBase> GetAllCensusTown();
        List<DropDownReturnBase> GetSOHeadQuarterListBySO_ID(int SO_ID);
        List<SST2ReplacedRDSListResponseEntity> getRDSListBySO_ID(FilterSST2ReplacedRDSEntityModel data);
        List<SST2GetRTMDataResponseModel> getTownClassificationBySO_IDAndSalesmanType(FilterSST2GetRTMDataEntityModel data);
        bool SaveBusinessProposalData(RDS_BUSINESS_PROPOSAL data);
        RDS_BUSINESS_PROPOSAL GetBusinessProposalById(int id);
        string UpdateApproveRejectRdsBusinessProposal(FilterSST2ApproveRejectRdsBusinessProposal data);
        string UpdateApproveRejectRdsSuperProfile(FilterSST2ApproveRejectRdsSuperProfile data);
        NotificationDataResponse sendSuperProfileApprovalNotification(FilterSST2ApproveRejectRdsSuperProfile data);
        NotificationDataResponse sendBusinessProposalApprovalNotification(FilterSST2ApproveRejectRdsBusinessProposal data);
        List<RDS_SUPER_PROFILE_DOC> getBusinessProposalDOCById(int rdsSuperProfileId);
        List<DraftListResponseModel> GetDraftList(string userId);

        bool DeleteDraft(int rdsSuperProfileId);

        List<SubStockistListResponseModel> GetSubStockistList(string userType, string userCode);

        string ApproveRejectSubStockist(int subProfileId, int approved, string remarks, string userType, string userCode);

        CreateFormDataResponse GetCreateFormData(string soId, string zoneState);

        string CheckDuplicatePinCode(string pinCode);

        List<SubStockistSysMasterDto> GetSuperDetails(int rds_id, string soId);


        List<SuperSubDetailsDto> GetSuperSubAllData(string soId, string rdsId, string chType);
        List<SubRouteDetailsDto> GetSuperSubAllDataRoute(int rdsId, int subId, string soId);

        SUB_SuperProfileVM GetProfileById(int id, string soId, string userName, string zoneState);
        string SaveSubSuperProfile(SaveSubSuperProfileRequest request, string soId, string userGroupCode, string panFile, string fssaiFile, string bankFile, string gstFile, string ChangeMode = "Save");
    }
}
