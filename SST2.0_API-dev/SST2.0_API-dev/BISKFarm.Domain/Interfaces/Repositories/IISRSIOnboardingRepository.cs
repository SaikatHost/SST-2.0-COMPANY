using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using BISKFarm.Contracts.DTOs.Response.ISR_SIOnboarding;
namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IISRSIOnboardingRepository
    {
        Task<SaveISRSiResponse> SaveISRSiAsync(SaveISRSiRequest request,string panLink,string docLink, string imageLink,string salaryDocLink);
        Task<IEnumerable<dynamic>> GetTownByASMAsync(int asmID);
        
        Task<IEnumerable<dynamic>> GetTownTypeAsync(string chanel);
      
        Task<IEnumerable<dynamic>> GetIsrSiListInfo(string desigCode,int isrSiId, int asmId);

        
        Task<IEnumerable<dynamic>> GetSuperByAsmId(int asmId, string action);

        Task<IEnumerable<dynamic>> GetRouteListBySuperIdsAsync(string superIdsJson);
        Task<IEnumerable<dynamic>> GetRdsSubListSuperAsy(long superID);
        Task<IEnumerable<dynamic>> GetIsrSiByAsmAsy(int asmId, string action);
        Task<IEnumerable<dynamic>> GetIsrSiDraftListByAsmAsy(int asmId);
        Task<object> SaveRouteMastUnapproveAsync(SaveRouteMastUnapproveRequest request);
        Task<object> SaveOneRouteMastUnapproveAsync(SaveRouteMastUnapproveRequest request);
        Task<SaveISRSiResponse> SendRouteRequestAsync(SendRouteRequestRequest request);
        
        Task<IEnumerable<dynamic>> GetRouteListByIsrSi(int ISR_SI_ID, string DESIG_CODE);
        Task<object> SaveISRSiRouteVisitPlanAsync(SaveISRSiRouteVisitPlanRequest request);
        Task<IEnumerable<dynamic>> GetIsrSiRouteVisitPlan(int ISR_SI_ID, string DESIG_CODE);
        Task<IEnumerable<dynamic>> GetIsrSiByAsmAsyMast(int asmId, string action);
        Task<IEnumerable<dynamic>> GetIsrSiAllowEditList(int ASM_ID, string DESIG_CODE);
        Task<IEnumerable<dynamic>> GetIsrSipermisionsList(string DESIG_CODE, int ASM_ID, int? ISR_SI_ID);


        Task<object> SubmitApprovalAsync(SubmitApprovalRequest request);
  
        Task<IEnumerable<dynamic>> GetIsrSiOnboardListByAsm(int ASM_ID);
        Task<IEnumerable<dynamic>> GetIsrSiPreviousApprovalHistory(int ASM_ID, string DESIG_CODE, int ISR_SI_ID);

        Task<IEnumerable<dynamic>> GetUspIsrSiApprovalListMis(int type, int? asm_id, string? PROFILE);
        Task<IEnumerable<dynamic>> GetUspIsrSiRouteApprovalListMis(int type, int? asm_id, string? PROFILE);
        Task<IEnumerable<dynamic>> GetUspIsrSiRouteVisitApprovalListMis(int type, int? asm_id, string? PROFILE);
        Task<string> IsrSiApproveRejectAsync(byte action, string uspUserId, string profile,string ? remarks, List<ApprovalKey> keys);

        Task<IEnumerable<dynamic>> GetUspIsrSiApprovalListMdm(int type, int? asm_id, string? PROFILE);
        Task<IEnumerable<dynamic>> GetUspIsrSiRouteApprovalListMdm(int type, int? asm_id, string? PROFILE);
        Task<IEnumerable<dynamic>> GetUspIsrSiRouteVisitApprovalListMdm(int type, int? asm_id, string? PROFILE);

        Task<string> IsrSiApproveRejectMDMAsync(byte action, string uspUserId, string profile, string? remarks, List<ApprovalKey> keys);
        Task<IEnumerable<dynamic>> GetRouteRequestReportAsync(RouteRequestReportRequest request);
        Task<string> IsrSiRouteRequestApproveReject(int ISR_SI_ID, string IS_ISR_SI, int ROUTE_REQUEST_STATUS, int ROUTE_APPROVE_NUMBER_HOS, string? REMARKS);
        Task<IEnumerable<dynamic>> GetAsmRouteStatusReportAsync(int? asm_id, string? IS_ISR_SI);
    }
}
