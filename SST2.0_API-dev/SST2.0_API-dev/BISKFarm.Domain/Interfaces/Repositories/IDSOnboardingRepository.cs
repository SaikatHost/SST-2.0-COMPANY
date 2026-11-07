using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static System.Collections.Specialized.BitVector32;
namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IDSOnboardingRepository
    {

        Task<IEnumerable<dynamic>> GetExistingDSList(int rdsID);
        Task<IEnumerable<dynamic>> GetTownListByRDS(string zoneState, int rdsID);

        Task<SaveDSResponse> SaveDSAsync(
        SaveDSRequest request,
        string panLink,
        string docLink,
        string dsImageLink);
        Task<IEnumerable<dynamic>> GetDSUnapproveInfoById(int ?RDS_ID, int DS_ID,string ACTION);

        Task<IEnumerable<dynamic>> Insert_Update_Route_DS(RouteUpdateRequest request);

        Task<IEnumerable<dynamic>> CheckDSPermisonList(int rdsId,int dsId);

        Task<IEnumerable<dynamic>> GetDSRouteVisitPlanUnapprove(int rdsId,int dsId);
        Task<IEnumerable<dynamic>> SaveDSRouteVisitPlanAsync(SaveRouteVisitPlanRequest request);

        Task<IEnumerable<dynamic>> GetDSDraftListAsync(int asmId);

        Task<string> FinalDSOnboardingSubmit(int rdsId, int dsId, int USP_USER_IDN, string USP_GROUP_CODE);

        Task<IEnumerable<dynamic>> GetDSPermissionsList(int RDS_ID, int ? DS_ID, string USP_USER_IDN);

        //SST2_SP_GET_TAGGED_ROUTE_LIST
        Task<IEnumerable<dynamic>> GetTaggedRouteList(int rdsID,int routeId,int dsID);
        Task<IEnumerable<dynamic>> GetUntaggedRouteList(int rdsID);

        Task<IEnumerable<dynamic>> Insert_Update_Route_One_DS(RouteUpdateRequest request);

        Task<IEnumerable<dynamic>> GetRouteListByAsm(int asmId, int? rdsId, int? dsId);
        //SP_GET_DS_PREVIOUS_APPROVAL_HISTORY
        Task<IEnumerable<dynamic>> GetDSPreviousHistory(int rdsId, int dsId);
        Task<IEnumerable<dynamic>> GetDSUspApprovalList(string type, int? asm_id, int? so_id, int? rds_id);
        Task<IEnumerable<dynamic>> GetDSUspRouteApprovalList(string type, int? asm_id, int? so_id, int? rds_id);
        Task<IEnumerable<dynamic>> GetDSUspRouteVisitApprovalList(string type, int? asm_id, int? so_id, int? rds_id);


        Task<IEnumerable<dynamic>> GetDSUspApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id);
        Task<IEnumerable<dynamic>> GetDSUspRouteApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id);
        Task<IEnumerable<dynamic>> GetDSUspRouteVisitApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id);



        Task<string> DSMISApproveRejectAsync(byte action, string uspUserId, string uspGroupCode, string remarks, List<ApproveRejectKey> keys);
        Task<string> DSMDMApproveAsync(byte action, int DataType, string uspUserId, string remarks, List<ApproveRejectKey> keys);
        Task<IEnumerable<dynamic>> GetDSAsmRouteStatusReportAsync(int? asm_id);

    }
}
