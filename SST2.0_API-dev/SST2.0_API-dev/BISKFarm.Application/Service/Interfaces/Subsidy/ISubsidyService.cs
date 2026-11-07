using BISKFarm.Contracts.DTOs.Request.Subsidy;  
using BISKFarm.Contracts.DTOs.Response.Subsidy;
using System.Collections.Generic;

namespace BISKFarm.Application.Service.Interfaces.Subsidy
{
    public interface ISubsidyService
    {
        List<SubsidyResponseModel> GetSubsidies(SubsidyRequest model);

        string? SaveData(SubsidyResponseModel business);

        List<RtmResponse> GetRtmData(RtmRequest request);

        string? ProcessApproveReject(ApproveRejectRequest request);

        List<RdsDropdownResponse> GetRdsDropdownList(string? soId, int rdsId);

        List<RdsDetailsDto> GetRdsDetails(string? soId, int rdsId);


    }
}