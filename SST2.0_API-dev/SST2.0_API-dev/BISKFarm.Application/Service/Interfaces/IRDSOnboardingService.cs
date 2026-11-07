using BISKFarm.Application.Service.Implementation;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
using BISKFarm.Domain.Entities.RDSOnboarding;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BISKFarm.Contracts.DTOs.Request;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface IRDSOnboardingService
    {
        ResponseEntityModel DeleteExitFormData(int rdsSuperProfileId);
        ResponseEntityModel SaveExitFormData(RDSSuperExitFormRequest data);
        SST2RdsExitFormResponseModel getRDSSuperExitFormByRdsId(int rdsID);
        SST2RdsExitFormResponseModel getRDSSuperExitFormByrdsSuperProfileId(int rdsSuperProfileId);
        ResponseEntityModel SaveRDSSuperProfileFormRequestData(RDSSuperProfileFormRequest data, List<RDSSUPER_PROFILE_DOC> rDSSUPER_PROFILE_DOC);
        List<SST2GetDataViewRdsSuperProfileListResponseModel> getAllRDSSuperProfileList(FilterSST2GetDataViewRdsSuperProfileEntityModel data);
        RDSSuperProfileFormRequest getRDSSuperProfileByrdsSuperProfileId(int rdsSuperProfileId);
        List<RDSSuperProfile_RouteSubStockist> getRDSRouteSubStockistListBySO_IDAndRDS_ID(FilterRDSRouteSubStockistInfoEntityModel filterRDSRouteSubStockistInfoEntityModel);
        List<RDSSuperProfile_RouteSubStockist> getRDSRouteSubStockistList(int id);
        List<DropDownReturnBase> GetAllCensusTown(string ?state);
        List<DropDownReturnBase> GetSOHeadQuarterListBySO_ID(int SO_ID);
        List<SST2ReplacedRDSListResponseEntity> getRDSListBySO_ID(FilterSST2ReplacedRDSEntityModel filterReplacedRDSEntityModel);
        List<SST2GetRTMDataResponseModel> getTownClassificationBySO_IDAndSalesmanType(FilterSST2GetRTMDataEntityModel filterSST2GetRTMDataEntityModel);
        ResponseEntityModel SaveBusinessProposalData(RdsBussinessProposalForm data);
        RDSBusinessProposalResponse GetBusinessProposalById(int id);
        ResponseEntityModel UpdateApproveRejectRdsBusinessProposal(FilterSST2ApproveRejectRdsBusinessProposal data);
        ResponseEntityModel UpdateApproveRejectRdsSuperProfile(FilterSST2ApproveRejectRdsSuperProfile data);

        List<DraftListResponseModel> GetDraftList(string? userId);

        ResponseEntityModel DeleteDraft(int rdsSuperProfileId);

        List<SubStockistListResponseModel> GetSubStockistList(string? userType, string? userCode);

        ResponseEntityModel ApproveRejectSubStockist(ApproveRejectSubStockistRequest request);

        CreateFormDataResponse GetCreateFormData(string? soId, string? zoneState);

        string? CheckDuplicatePinCode(string? pinCode);

        List<SubStockistSysMasterDto> GetSuperDetails(int rds_id, string? soId);

        List<SuperSubDetailsDto> GetSuperSubAllData(string soId, string rdsId, string chType);
        List<SubRouteDetailsDto> GetSuperSubAllDataRoute(int rdsId, int subId, string soId);
        string SaveSubSuperProfile(SaveSubSuperProfileRequest request, string soId, string userGroupCode, string panFile, string fssaiFile, string bankFile, string gstFile, string ChangeMode = "Save");
        string UpdateSubSuperProfile(SaveSubSuperProfileRequest request, string loggedInUserId, string userGroupCode, string panFile, string fssaiFile, string bankFile, string gstFile);
        SUB_SuperProfileVM GetProfileById(int id, string soId, string userName, string zoneState);
        //Saikat Mondal start
        Task<IEnumerable<dynamic>> GetRdsListBySoId(int soID);
        Task<SaveDSResponse> taggedRDSTrasnferReplacement(int profile_rds_id, int tagged_RDS_ID);
        //Saikat Mondal end
        string GenerateInfraRoiExcel(InfraRoiGenerateRequestModel request);
        ResponseEntityModel UploadInfraRoiData(byte[] fileBytes, string fileName, string monthNo, string yearNo, string userCode, string userType);

        Task<ParseResult> ParseAndValidateAsync(IFormFile file, string monthNo, string groupCode);

        Task<IEnumerable<dynamic>> GetProcPageConfigInfraSubsidy(string PAGE_CODE);

    }
}
