using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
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
    public class DSOnboardingRepository: IDSOnboardingRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;
        private readonly ICommonRepository _commonRepository;

        public DSOnboardingRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService, ICommonRepository commonRepository)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration=configuration;
            _iEmailService = iEmailService;
            _commonRepository = commonRepository;
        }
        public async Task<IEnumerable<dynamic>> GetExistingDSList(
               int rdsID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", rdsID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SP_GET_EXISTING_DS_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetTownListByRDS(string zoneState, int rdsID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@Zone_State", zoneState);
            parameters.Add("@RDS_ID", rdsID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SP_GetTownListByRDS,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<SaveDSResponse> SaveDSAsync(
            SaveDSRequest request,
            string panLink,
            string docLink,
            string dsImageLink)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                parameters.Add("@DS_ID", request.DSId_DRAFT);
                parameters.Add("@DS_NAME", request.DSName);
                parameters.Add("@RDS_ID", request.RDSId);

                parameters.Add("@BNK_AC_NO", request.BankAccountNo);
                parameters.Add("@IFSC_CODE", request.IFSCCode);
                parameters.Add("@BNK_BRNCH_CODE", request.BankBranchCode);
                parameters.Add("@DS_MOB_NO", request.MobileNo);
                parameters.Add("@WhatsAppNo", request.WhatsAppNo);

                parameters.Add("@OWNER_DS", request.OwnerDS);

                parameters.Add("@NAME_AS_PER_PAN", request.NameAsPerPAN);
                parameters.Add("@PAN", request.PAN);
                parameters.Add("@PAN_LINK", panLink);

                parameters.Add("@DOC_TYPE", request.DocType);
                parameters.Add("@DOC_LINK", docLink);
                parameters.Add("@DS_IMAGE", dsImageLink);

                parameters.Add("@CHANNEL", request.Channel);
                parameters.Add("@RDS", request.RDS);
                parameters.Add("@TOWN_NAME", request.TownName);
                parameters.Add("@TOWN_CLASS", request.TownClass);
                parameters.Add("@POP_STRATA", request.PopStrata);

                parameters.Add("@DS_SALARY", request.DSSalary);
                parameters.Add("@SUBSIDY_AMT", request.SubsidyAmount);

                parameters.Add("@OLD_DS_CODE", request.OldDSCode);
                parameters.Add("@IS_REPLACE_DS", request.IsReplaceDS);
                parameters.Add("@DRAFT_STATUS", request.DraftStatus);

                await connection.OpenAsync();

                SaveDSResponse? result = null;

                if (request.Type == "New" || request.Type == "Replace")
                {
                    result = await connection.QueryFirstOrDefaultAsync<SaveDSResponse>(
                        StoredProceduresName.SP_SAVE_DS_UNAPPROVE,
                        parameters,
                        commandType: CommandType.StoredProcedure);
                }
                else if (request.Type == "Old")
                {
                    result = await connection.QueryFirstOrDefaultAsync<SaveDSResponse>(
                        "SP_SAVE_DS_OLD_UNAPPROVE",
                        parameters,
                        commandType: CommandType.StoredProcedure);
                }
                else
                {
                    return new SaveDSResponse
                    {
                        Success = false,
                        Message = $"Invalid DS Type: {request.Type}"
                    };
                }

                return result ?? new SaveDSResponse
                {
                    Success = false,
                    Message = "No response received from database."
                };
            }
            catch (SqlException ex)
            {
                return new SaveDSResponse
                {
                    Success = false,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveDSResponse
                {
                    Success = false,
                    Message = $"Error: {ex.Message}"
                };
            }
        }

        public async Task<IEnumerable<dynamic>> GetDSUnapproveInfoById(int ?RDS_ID, int DS_ID, string ACTION)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@RDS_ID", RDS_ID);
            parameters.Add("@DS_ID", DS_ID);
            parameters.Add("@ACTION", ACTION);

            var result = await connection.QueryAsync(
                StoredProceduresName.SP_GET_DS_UNAPPROVE_BY_ID,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            if (ACTION == "DS_INFO")
            {
                string? panBasePath =
                    _configuration["DocumentStorage:DSPANPath"];

                string? bankBasePath =
                    _configuration["DocumentStorage:DSBankDocumentPath"];

                string? photoBasePath =
                    _configuration["DocumentStorage:DSPhotoPath"];


                foreach (var row in result)
                {
                    var data = (IDictionary<string, object>)row;

                    // PAN
                    string? panFileName =
                        data["PAN_LINK"]?.ToString();

                    data["PAN_ACTUAL_PATH"] =
                        !string.IsNullOrWhiteSpace(panFileName)
                            ? Path.Combine(panBasePath!, panFileName)
                            : null;


                    // Bank Document
                    string? bankFileName =
                        data["DOC_LINK"]?.ToString();

                    data["DOC_ACTUAL_PATH"] =
                        !string.IsNullOrWhiteSpace(bankFileName)
                            ? Path.Combine(bankBasePath!, bankFileName)
                            : null;


                    // DS Photo
                    string? dsPhotoFileName =
                        data["DS_IMAGE"]?.ToString();

                    data["DS_IMAGE_ACTUAL_PATH"] =
                        !string.IsNullOrWhiteSpace(dsPhotoFileName)
                            ? Path.Combine(photoBasePath!, dsPhotoFileName)
                            : null;
                }
            }
            return result;
        }

       public async Task<IEnumerable<dynamic>> Insert_Update_Route_DS(
            RouteUpdateRequest request)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", request.RdsId);
            parameters.Add("@SO_ID", request.SoId);

            parameters.Add(
                "@RouteJson",
                JsonSerializer.Serialize(request.Routes),
                DbType.String);
            return await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_INSERT_UPDATE_ROUTE_DS,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<IEnumerable<dynamic>> CheckDSPermisonList(
              int rdsId,
              int dsId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@DS_ID", dsId);

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_CHECK_DS_PERMISSION_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<IEnumerable<dynamic>> GetDSRouteVisitPlanUnapprove(
           int rdsId,
           int dsId)
        {
            using var connection =
                new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@DS_ID", dsId);

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_GET_DS_ROUTE_VISIT_PLAN_UNAPPROVE,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<IEnumerable<dynamic>> SaveDSRouteVisitPlanAsync(
                SaveRouteVisitPlanRequest request)
        {
            using var connection =
                new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add(
                "@RDS_ID",
                request.RdsId);

            parameters.Add(
                "@DS_ID",
                request.DsId);

            parameters.Add(
                "@VisitPlanJson",
                JsonSerializer.Serialize(request.VisitPlan),
                DbType.String);

            return await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_SAVE_DS_ROUTE_VISIT_PLAN,
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<dynamic>> GetDSDraftListAsync(int asmId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);
            //parameters.Add("@RDS_ID", rdsId);

            //var result = await connection.QueryAsync<dynamic>(
            //    StoredProceduresName.SP_GET_DS_DRAFT_LIST,
            //    parameters,
            //    commandType: CommandType.StoredProcedure
            //);
            //SP_GET_DS_DRAFT_LIST_BY_ASM

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_GET_DS_DRAFT_LIST_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            
            return result;
        }

        public async Task<string> FinalDSOnboardingSubmit(int rdsId, int dsId, int USP_USER_IDN,string USP_GROUP_CODE)
        {
            using var connection = new SqlConnection(_connectionString);

          


            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@DS_ID", dsId);

            await connection.OpenAsync();

            var result = await connection.QueryFirstOrDefaultAsync<dynamic>(
                StoredProceduresName.SP_DS_ONBOARDING_FINAL_SUBMIT,
                parameters,
                commandType: CommandType.StoredProcedure);


            var rdsNotificationRequest = new RdsNotificationRequest()
            {
                Configuration = "",
                User_Group_ID = USP_GROUP_CODE,
                UserID = USP_USER_IDN.ToString(),
                PageType = "DSProfile",
                Action = "Create",
                RDS_Super_ID = rdsId.ToString(),
                New_RDS_Mail_ID = ""

            };
            

            if (result.Success)
            {
                _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
            }


            return result?.Message ?? "No response received from database.";
        }

        public async Task<IEnumerable<dynamic>> GetDSPermissionsList(int RDS_ID, int? DS_ID, string USP_USER_IDN)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@RDS_ID", RDS_ID, DbType.Int32);
            parameters.Add("@USP_USER_IDN", USP_USER_IDN, DbType.Int32);
            parameters.Add("@DS_ID",
                DS_ID.HasValue && DS_ID.Value > 0 ? DS_ID.Value : (int?)null,
                DbType.Int32);

            var result = await connection.QueryAsync(
                StoredProceduresName.SS2_SP_CHECK_DS_ISR_ALLOW_UPDATE,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<IEnumerable<dynamic>> GetTaggedRouteList(
               int rdsID,int routeId,int dsId)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_CODE", rdsID);
            parameters.Add("@ROUTE_ID", routeId);
            parameters.Add("@DS_ID", dsId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_TAGGED_ROUTE_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetUntaggedRouteList(
               int rdsID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_CODE", rdsID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_UNTAGGED_ROUTE_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> Insert_Update_Route_One_DS(
          RouteUpdateRequest request)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", request.RdsId);
            parameters.Add("@SO_ID", request.SoId);

            parameters.Add(
                "@RouteJson",
                JsonSerializer.Serialize(request.Routes),
                DbType.String);
            return await connection.QueryAsync<dynamic>(
                StoredProceduresName.SP_INSERT_UPDATE_ROUTE_ONE_DS,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }


        public async Task<IEnumerable<dynamic>> GetRouteListByAsm(int asmId,int? rdsId,int? dsId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@DS_ID", dsId);
            
            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ROUTE_LIST_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetDSPreviousHistory(int rdsId, int dsId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

           
            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@DS_ID", dsId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SP_GET_DS_PREVIOUS_APPROVAL_HISTORY,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<IEnumerable<dynamic>> GetDSUspApprovalList(string type, int? asm_id, int ? so_id,int ? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id  > 0 ? asm_id : (int?)null,DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);

          

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_DS_APPROVAL_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        
        public async Task<IEnumerable<dynamic>> GetDSUspRouteApprovalList(string type, int? asm_id, int? so_id, int? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);



            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_ROUTE_APPROVAL_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetDSUspRouteVisitApprovalList(string type, int? asm_id, int? so_id, int? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);



            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<string> DSMISApproveRejectAsync(byte action, string uspUserId, string uspGroupCode,string remarks ,List<ApproveRejectKey> keys)
        {
            ApproveRejectResult mailData;

            // ---------- 1. Save ----------
            try
            {
                var json = JsonSerializer.Serialize(keys);

                var p = new DynamicParameters();
                p.Add("@Action", action, DbType.Byte);
                p.Add("@UserId", uspUserId, DbType.String, size: 50);
                p.Add("@Keys", json, DbType.String, size: -1);
                p.Add("@AllRemarks", remarks, DbType.String, size: -1);

                await using var connection = new SqlConnection(_connectionString);
                using var multi = await connection.QueryMultipleAsync(
                    "SST2_USP_MIS_APPROVE_REJECT", p, commandType: CommandType.StoredProcedure);

                mailData = new ApproveRejectResult
                {
                    DsRows = (await multi.ReadAsync<DsMailRow>()).ToList(),
                    RouteRows = (await multi.ReadAsync<RouteMailRow>()).ToList(),
                    VisitRows = (await multi.ReadAsync<VisitMailRow>()).ToList(),
                    UserType = "MIS"
                };
                if (!multi.IsConsumed)
                    mailData.AllowRows = (await multi.ReadAsync<DsAllowRow>()).ToList();

            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                throw;                                   // save failed → no mail
            }

            // ---------- 2. Save succeeded ----------
            string message = action == 1 ? "Data approved successfully." : "Data rejected successfully.";

            bool hasRows = mailData.DsRows.Count > 0 || mailData.RouteRows.Count > 0 || mailData.VisitRows.Count > 0;
            if (!hasRows)
                return message + " No records updated, mail not sent.";

            // ---------- 3. Send mail (data is already committed; a mail failure must not throw) ----------
            string mailStatus;
            try
            {
                mailStatus = await _iEmailService.SendMailNotificationAsyncDsApproveReject(mailData);
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                mailStatus = ex.Message;
            }

            return mailStatus == "OK"
                ? message + " Mail sent successfully."
                : message + " Mail failed: " + mailStatus;
        }



        public async Task<IEnumerable<dynamic>> GetDSUspApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_DS_APPROVAL_MDM_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetDSUspRouteApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);



            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_ROUTE_APPROVAL_MDM_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetDSUspRouteVisitApprovalMDMList(string type, int? asm_id, int? so_id, int? rds_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@SO_ID", so_id > 0 ? so_id : (int?)null, DbType.Int32);
            parameters.Add("@RDS_ID", rds_id > 0 ? rds_id : (int?)null, DbType.Int32);



            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_USP_GET_DS_ROUTE_VISIT_APPROVAL_MDM_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<string> DSMDMApproveAsync(byte action, int DataType, string uspUserId,string remarks ,List<ApproveRejectKey> keys)
        {
           ApproveRejectResult mailData;
            if (action is not (1 or 2))
                throw new ArgumentException("Action must be 1 (approve) or 2 (reject).", nameof(action));


            // ---------- 1. Save ----------
            try
            {
                var json = JsonSerializer.Serialize(keys);

                var p = new DynamicParameters();
                p.Add("@Action", action, DbType.Byte);
                p.Add("@DataType", DataType);
                p.Add("@UserId", uspUserId, DbType.String, size: 50);
                p.Add("@Keys", json, DbType.String, size: -1);
                p.Add("@AllRemarks", remarks, DbType.String, size: -1);


                await using var connection = new SqlConnection(_connectionString);
                //using var multi = await connection.QueryMultipleAsync(
                //    "USP_SST2_ApproveMasterData", p, commandType: CommandType.StoredProcedure);
                mailData = new ApproveRejectResult { UserType = "MDM" };
                using var multi = await connection.QueryMultipleAsync(
                                "USP_SST2_ApproveMasterData", p, commandType: CommandType.StoredProcedure);

                // Result set 1: mail rows (shape depends on DataType)
                if (!multi.IsConsumed)
                {
                    switch (DataType)
                    {
                        case 0:
                            mailData.DsRows = (await multi.ReadAsync<DsMailRow>()).ToList();
                            break;
                        case 1:
                            mailData.RouteRows = (await multi.ReadAsync<RouteMailRow>()).ToList();
                            break;
                        case 2:
                            mailData.VisitRows = (await multi.ReadAsync<VisitMailRow>()).ToList();
                            break;
                        default:
                            throw new ArgumentOutOfRangeException(nameof(DataType));
                    }
                }

                // Result set 2: 48-hour edit window (filled on reject, empty on approve)
                if (!multi.IsConsumed)
                    mailData.AllowRows = (await multi.ReadAsync<DsAllowRow>()).ToList();

                //mailData = new ApproveRejectResult
                //{
                //    DsRows = (await multi.ReadAsync<DsMailRow>()).ToList(),
                //    RouteRows = (await multi.ReadAsync<RouteMailRow>()).ToList(),
                //    VisitRows = (await multi.ReadAsync<VisitMailRow>()).ToList(),
                //    UserType="MDM"
                //};
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                throw;                                   // save failed → no mail
            }

            // ---------- 2. Save succeeded ----------
            //string message = action == 1 ? "Data approved successfully." : "Data rejected successfully.";
            string message = "Data approved successfully."; 

            bool hasRows = mailData.DsRows.Count > 0 || mailData.RouteRows.Count > 0 || mailData.VisitRows.Count > 0;
            if (!hasRows)
                return message + " No records updated, mail not sent.";

            // ---------- 3. Send mail (data is already committed; a mail failure must not throw) ----------
            string mailStatus;
            try
            {
                mailStatus = await _iEmailService.SendMailNotificationAsyncDsApproveReject(mailData);
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                mailStatus = ex.Message;
            }

            return mailStatus == "OK"
                ? message + " Mail sent successfully."
                : message + " Mail failed: " + mailStatus;
        }


        public async Task<IEnumerable<dynamic>> GetDSAsmRouteStatusReportAsync(int? asm_id)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_REPORT_DS_ROUTE_STATUS,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


    }
}
