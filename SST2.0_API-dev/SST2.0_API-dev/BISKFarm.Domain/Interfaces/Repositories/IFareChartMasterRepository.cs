using BISKFarm.Contracts.DTOs.Request.FareChart;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IFareChartMasterRepository
    {
        Task<IEnumerable<dynamic>> GetRDSTownListBmAsmSo(int bmId, int? asmId = null, int? soId = null);
        Task<(dynamic? Flags, IEnumerable<dynamic> FareChart)> GetFareChart(
                    int userId,
                    string groupCode,
                    int? bmId,
                    int? asmId,
                    int? soId,
                    int? isrId);

        Task<dynamic?> SaveFareChart(FareChartSaveRequest request);
        Task<IEnumerable<dynamic>> ApproveAsync(FareChartApproveRequest req);
        Task<IEnumerable<dynamic>> UnlockAsync(FareChartApproveRequest req);
        Task<IEnumerable<dynamic>> BikeApproveUnapprove(FareChartApproveRequest req);
        Task<IEnumerable<dynamic>> GetActiveIsrSiByAsmAsy(int asmId, string action);
    }
}
