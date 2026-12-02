using BISKFarm.Contracts.DTOs.Request.Fjp;
using BISKFarm.Contracts.DTOs.Response.FJPEntry;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IFJPEntryRepository
    {
        Task<FJPEntryResponse> GetFJPMonthPlans(int MonthNo, int YearNo, int? bmID, int? asmID, int? soID, int? isrID);
        Task<dynamic> GetHeadQtr(string State, int? BM_ID, int? ASM_ID, int? SO_ID, int MonthNo, int YearNo);
        Task<dynamic?> GetDaTa(DaTaRequest req);
        Task<IEnumerable<dynamic>> GetRdsSuperBySOAsync(int? soId = null, bool superOnly = false);
        Task<IEnumerable<dynamic>> GetRdsSubTownByRDSAsync(int rdsId);
        Task<IEnumerable<dynamic>> GetActiveRouteByRDSAsync(int rdsId);
        Task<dynamic?> GetLastFjpContactByRDSAsync(int rdsId, int? asmId = null, int? soId = null);
        Task<IEnumerable<dynamic>> GetLeaveTypeListAsync(int userId, int? asmId = null, int? soId = null);
        Task<SpResult> SaveFjpAsync(SaveFjpRequest request);
        Task<SpResult> DeleteFjpDayPlanAsync(int? bmId, int? asmId, int? soId, int? isrId,
                                                  DateTime fjpDate, int monthNo, int yearNo);
    }
}
