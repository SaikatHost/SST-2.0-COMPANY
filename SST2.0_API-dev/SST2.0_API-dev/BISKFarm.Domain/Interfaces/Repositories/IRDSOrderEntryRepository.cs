using BISKFarm.Contracts.DTOs.Request.RdsOrderSave;
using BISKFarm.Contracts.DTOs.Response;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IRDSOrderEntryRepository
    {
        Task<IEnumerable<dynamic>> GetRDSSchBDays(int rdsID);
        Task<IEnumerable<dynamic>> GetRDSOrderNo(int MonthNo, int YearNo, int rdsID, bool? IsUpload = true);
        Task<RdsOrderViewResponse> GetRDSOrderView(string orderNo, int rdsID);
        Task<IEnumerable<dynamic>> GetRDSOrderEntry(int RDS_ID, int NormDays);
        Task<(bool Success, string Message, RdsOrderSaveResult? Data)> Save_RDS_Order(RdsOrderSaveRequest request);
        Task<(bool Success, string Message, RdsOrderSubmitResult? Data)> Submit_RDS_Order(RdsOrderSaveRequest request);
        Task<(bool Success, string Message)> Resend_RDS_Order_Mail(string rdsId, string rdsOrderNo);
      

        }
}
