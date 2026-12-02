using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.RdsOrderSave;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;


namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class RDSOrderEntryRepository : IRDSOrderEntryRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;
        private readonly ICommonRepository _commonRepository;

        public RDSOrderEntryRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService, ICommonRepository commonRepository)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration = configuration;
            _iEmailService = iEmailService;
            _commonRepository = commonRepository;
        }


        public async Task<IEnumerable<dynamic>> GetRDSOrderNo(int MonthNo, int YearNo, int rdsID, bool? IsUpload = true)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@YearNo", YearNo, DbType.Int32);
            parameters.Add("@MonthNo", MonthNo, DbType.Int32);
            parameters.Add("@RdsId", rdsID, DbType.Int32);
            parameters.Add("@IsUpload", IsUpload, DbType.Boolean);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_Get_RDS_Order_No,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetRDSSchBDays(int rdsID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", rdsID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_Get_RDS_Sch_B_Days,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<RdsOrderViewResponse> GetRDSOrderView(string orderNo, int rdsID)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@OrderNo", orderNo, DbType.String, size: 500);
            parameters.Add("@RdsId", rdsID, DbType.Int32);

            using var multi = await connection.QueryMultipleAsync(
                StoredProceduresName.SST2_RDS_Order_View,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var response = new RdsOrderViewResponse
            {
                Items = (await multi.ReadAsync()).ToList(),          // result set 1
                Header = await multi.ReadFirstOrDefaultAsync()        // result set 2
            };

            return response;
        }
        public async Task<IEnumerable<dynamic>> GetRDSOrderEntry(int RDS_ID, int NormDays)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", RDS_ID);
            parameters.Add("@NormDays", NormDays);

            var result = await connection.QueryAsync(
                StoredProceduresName.RDS_ORDER_ENTRY,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<(bool Success, string Message, RdsOrderSaveResult? Data)> Save_RDS_Order(
           RdsOrderSaveRequest request)
        {
            if (!request.IsNewOrder && string.IsNullOrWhiteSpace(request.RdsOrderNo))
                return (false, "RdsOrderNo is required to update an existing order.", null);

            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@RdsId", request.RdsId);
                parameters.Add("@RdsName", request.RdsName);
                parameters.Add("@BmId", request.BmId);
                parameters.Add("@BmName", request.BmName);
                parameters.Add("@AsmName", request.AsmName);
                parameters.Add("@SoName", request.SoName);
                parameters.Add("@NormDays", request.NormDays);
                parameters.Add("@IsNewOrder", request.IsNewOrder, DbType.Boolean);
                // parameters.Add("@VehicleCode", request.VehicleCode);
                parameters.Add("@RemittanceAmt", request.RemittanceAmt, DbType.Decimal);
                parameters.Add("@UpiNo", request.UpiNo);
                parameters.Add("@UpiDate", request.UpiDate, DbType.Date);
                parameters.Add("@CreditNoteAmt", request.CreditNoteAmt, DbType.Decimal);
                parameters.Add("@HeaderRemarks", request.HeaderRemarks);

                parameters.Add(
                    "@ItemsJson",
                    JsonSerializer.Serialize(request.Items),
                    DbType.String);

                // IN for existing order; SP fills it for a new order
                parameters.Add("@RdsOrderNo", request.IsNewOrder ? null : request.RdsOrderNo,
                    DbType.String, ParameterDirection.InputOutput, size: 50);

                // SP ends with: SELECT ORDER_NO, RDS_ORDER_NO
                var result = await connection.QueryFirstOrDefaultAsync<RdsOrderSaveResult>(
                    StoredProceduresName.SST2_USP_Save_RDS_Order,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    commandTimeout: 120
                );

                if (result == null)
                    return (false, "Order sheet not saved.", null);

                return (true, $"Order sheet saved successfully. Order No = {result.RDS_ORDER_NO}", result);
            }
            catch (SqlException ex) when (ex.Number >= 50000)
            {
                // Business errors raised by THROW 5000x in the SP (invalid JSON, order not found ...)
                return (false, ex.Message, null);
            }
            catch (Exception ex)
            {

                return (false, "Order sheet not saved. Please try again.", null);
            }
        }


        public async Task<(bool Success, string Message, RdsOrderSubmitResult? Data)> Submit_RDS_Order(
     RdsOrderSaveRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.RdsOrderNo))
                return (false, "RdsOrderNo is required to submit an order.", null);

            RdsOrderSubmitResult? result;

            // ---------------- 1. Submit (SP commits) ----------------
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@RdsId", request.RdsId);
                parameters.Add("@RdsName", request.RdsName);
                parameters.Add("@BmId", request.BmId);
                parameters.Add("@BmName", request.BmName);
                parameters.Add("@AsmName", request.AsmName);
                parameters.Add("@SoName", request.SoName);
                parameters.Add("@NormDays", request.NormDays);
                parameters.Add("@IsNewOrder", false, DbType.Boolean);           // submit = existing order
                parameters.Add("@RemittanceAmt", request.RemittanceAmt, DbType.Decimal);
                parameters.Add("@UpiNo", request.UpiNo);
                parameters.Add("@UpiDate", request.UpiDate, DbType.Date);
                parameters.Add("@CreditNoteAmt", request.CreditNoteAmt, DbType.Decimal);
                parameters.Add("@HeaderRemarks", request.HeaderRemarks);

                parameters.Add(
                    "@ItemsJson",
                    JsonSerializer.Serialize(request.Items),                    // includes ItemSubCat
                    DbType.String);

                parameters.Add("@RdsOrderNo", request.RdsOrderNo,
                    DbType.String, ParameterDirection.InputOutput, size: 50);

                // SP returns 2 result sets:
                //   1) ORDER_NO, RDS_ORDER_NO, TOTAL_VOLUME, VEHICLE_CODE, VEHICLE_TYPE,
                //      TO_EMAIL, CC_EMAIL, ASM_ID, SO_ID, YEAR_MONTH
                //   2) items (screen order + ITEM_SUB_CAT) for the Excel
                using var multi = await connection.QueryMultipleAsync(
                    StoredProceduresName.SST2_USP_Submit_RDS_Order,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    commandTimeout: 120
                );

                result = await multi.ReadFirstOrDefaultAsync<RdsOrderSubmitResult>();
                if (result == null)
                    return (false, "Order not submitted.", null);

                result.Items = (await multi.ReadAsync<RdsOrderSubmitItem>()).ToList();
            }
            catch (SqlException ex) when (ex.Number >= 50000)
            {
                // Business errors from SP: invalid JSON / no items / order not found / already submitted
                return (false, ex.Message, null);
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog
                {
                    Message = $"OrderRepository.Submit_RDS_Order: {ex.Message}",
                    StackTrace = ex.StackTrace
                });
                return (false, "Order not submitted. Please try again.", null);
            }

            // ---------------- 2. Submit OK -> mail to Depot (CC ASM/SO) with Excel ----------------
            // Order is already committed; a mail failure must NOT fail the submit.
            // RdsOrderSubmitMail never throws - it logs and returns "OK" or the reason.
            string mailResult = await _iEmailService.RdsOrderSubmitMail(request, result);

            string message = mailResult == "OK"
                ? $"Order submitted successfully. Order No = {result.RDS_ORDER_NO}. Mail sent to depot."
                : $"Order submitted successfully. Order No = {result.RDS_ORDER_NO}. (Mail not sent: {mailResult})";

            return (true, message, result);
        }

        public async Task<(bool Success, string Message)> Resend_RDS_Order_Mail(string rdsId, string rdsOrderNo)
        {
            if (string.IsNullOrWhiteSpace(rdsId) || string.IsNullOrWhiteSpace(rdsOrderNo))
                return (false, "RdsId and RdsOrderNo are required.");

            RdsOrderResendHeader? header;
            List<RdsOrderSubmitItem> items;

            // ---------------- 1. Load saved order ----------------
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@RdsId", rdsId, DbType.String, size: 50);
                parameters.Add("@RdsOrderNo", rdsOrderNo, DbType.String, size: 50);

                // 1) header  2) items
                using var multi = await connection.QueryMultipleAsync(
                    StoredProceduresName.SST2_USP_Get_RDS_Order_For_Mail,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    commandTimeout: 120
                );

                header = await multi.ReadFirstOrDefaultAsync<RdsOrderResendHeader>();
                if (header == null)
                    return (false, "Order not found.");

                items = (await multi.ReadAsync<RdsOrderSubmitItem>()).ToList();
            }
            catch (SqlException ex) when (ex.Number >= 50000)
            {
                return (false, ex.Message);   // not found / not submitted yet / no items
            }
            catch (Exception ex)
            {
               
                return (false, "Could not load the order. Please try again.");
            }

            // ---------------- 2. Rebuild the same objects the submit mail uses ----------------
            header.Items = items;

            var request = new RdsOrderSaveRequest
            {
                RdsId = header.RDS_ID ?? rdsId,
                RdsName = header.RDS_NAME,
                BmId = header.BM_ID ?? "",
                BmName = header.BM_NAME,
                AsmName = header.ASM_NAME,
                SoName = header.SO_NAME,
                NormDays = header.NORM_DAYS,
                IsNewOrder = false,
                RdsOrderNo = header.RDS_ORDER_NO,
                RemittanceAmt = header.REMITTANCE_AMT,
                UpiNo = header.UPI_NO,
                UpiDate = header.UPI_DATE,
                CreditNoteAmt = header.CREDIT_NOTE_AMT,
                HeaderRemarks = header.HEADER_REMARKS,
                Items = items.Select(i => new RdsOrderItem
                {
                    ItemCode = i.ITEM_CODE,
                    ItemSubCat = i.ITEM_SUB_CAT ?? "",
                    ItemDesc = i.ITEM_DESC,
                    Pack = i.PACK,
                    Mrp = i.MRP,
                    Rate = i.RATE,
                    Volume = i.VOLUME,
                    LmSale = i.LM_SALE,
                    CmSale = i.CM_SALE,
                    Norms = i.NORMS,
                    ClosingStock = i.CLOSING_STOCK,
                    Requirement = i.REQUIREMENT,
                    ActOrder = i.ACT_ORDER,
                    Remarks = i.REMARKS,
                    BmPlan = i.BM_PLAN,
                    BalanceCm = i.BALANCE_CM,
                    BalanceLm = i.BALANCE_LM,
                    Adjusted = i.ADJUSTED
                }).ToList()
            };

            // ---------------- 3. Send (same mail + Excel as submit) ----------------
            string mailResult = await _iEmailService.RdsOrderSubmitMail(request, header);

            return mailResult == "OK"
                ? (true, $"Mail re-sent successfully. Order No = {header.RDS_ORDER_NO}")
                : (false, $"Mail not sent: {mailResult}");
        }


    }


}
