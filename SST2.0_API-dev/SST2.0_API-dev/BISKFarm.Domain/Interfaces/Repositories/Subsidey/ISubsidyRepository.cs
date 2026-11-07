using BISKFarm.Contracts.DTOs.Request.Subsidy;
using BISKFarm.Contracts.DTOs.Response.Subsidy;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories.Subsidey
{
    public interface ISubsidyRepository
    {
        List<SubsidyResponseModel> GetSubsidies(SubsidyRequest model);

        string? SaveData(SubsidyResponseModel business);
        List<RtmResponse> GetRtmData(RtmRequest request);

        string? ApproveRejectData(ApproveRejectRequest request);

        List<RdsDropdownResponse> GetRdsDropdownList(string? soId, int rdsId);

        List<RdsDetailsDto> GetRdsDetails(string? soId, int rdsId);
        

    }
}