using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using BISKFarm.Contracts.DTOs.Response.ISR_SIOnboarding;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using OfficeOpenXml.FormulaParsing.Excel.Functions.Numeric;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net.NetworkInformation;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class ISRSIOnboardingRepository : IISRSIOnboardingRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;
        private readonly ICommonRepository _commonRepository;

        public ISRSIOnboardingRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService, ICommonRepository commonRepository)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration = configuration;
            _iEmailService = iEmailService;
            _commonRepository = commonRepository;
        }

        public async Task<IEnumerable<dynamic>> GetTownByASMAsync(int asmID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@ASM_ID", asmID);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_TOWN_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetTownTypeAsync(string chanel)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@CHANNEL", chanel);
            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_TOWN_TYPE_BY_CHANNEL,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }



        public async Task<SaveISRSiResponse> SaveISRSiAsync(
                SaveISRSiRequest request,
                string panLink,
                string docLink,
                string imageLink,
                string salaryDocLink)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                parameters.Add("@ISR_SI_ID", request.ISR_SI_ID);
                parameters.Add("@DESIG_CODE", request.DESIG_CODE);


                parameters.Add("@EMP_NAME", request.EMP_NAME);

                parameters.Add("@HEAD_QTR", request.HEAD_QTR);

                parameters.Add("@ACC_NO", request.ACC_NO);
                parameters.Add("@IFSC", request.IFSC);
                parameters.Add("@BANK_BRANCH", request.BANK_BRANCH);

                parameters.Add("@SALARY", request.SALARY);
                parameters.Add("@MOBILE_NO", request.MOBILE_NO);
                parameters.Add("@WHATSAPP_NO", request.WHATSAPP_NO);

                parameters.Add("@ASM_ID", request.ASM_ID);

                parameters.Add(
                    "@NAME_AS_PER_PAN",
                    request.NAME_AS_PER_PAN);

                parameters.Add("@PAN", request.PAN);

                // File links
                parameters.Add("@PAN_LINK", panLink);
                parameters.Add("@DOC_TYPE", request.DOC_TYPE);
                parameters.Add("@DOC_LINK", docLink);
                parameters.Add("@IMAGE_LINK", imageLink);
                parameters.Add("@SALARY_DOC_LINK", salaryDocLink);

                parameters.Add("@CHANNEL", request.CHANNEL);
                parameters.Add("@RDS", request.RDS);
                parameters.Add("@TOWN_NAME", request.TOWN_NAME);
                parameters.Add("@POP_STRATA", request.POP_STRATA);

                parameters.Add("@OWN_BIKE", request.OWN_BIKE);
                parameters.Add("@BIKE_NUMBER", request.BIKE_NUMBER);

                //parameters.Add("@POPULATION", request.POPULATION);

                parameters.Add("@OLD_ISR_SI_ID ", request.OLD_ISR_SI_ID);

                parameters.Add("@DRAFT_STATUS", request.DRAFT_STATUS);

                await connection.OpenAsync();

                var result =
                    await connection.QueryFirstOrDefaultAsync<SaveISRSiResponse>(
                        StoredProceduresName.SST2_SP_SAVE_ISR_SI_UNAPPROVE,
                        parameters,
                        commandType: CommandType.StoredProcedure);

                return result ?? new SaveISRSiResponse
                {
                    Result = 0,
                    Message = "No response received from database."
                };
            }
            catch (SqlException ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Error: {ex.Message}"
                };
            }
        }



        public async Task<IEnumerable<dynamic>> GetIsrSiListInfo(string desigCode, int isrSiId, int asmId)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@DESIG_CODE", desigCode);
            parameters.Add("@ISR_SI_ID", isrSiId);
            parameters.Add("@ASM_ID", asmId);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_UNAPPROVE,
                parameters,
                commandType: CommandType.StoredProcedure
            );


            string panBasePath =
                    _configuration["DocumentStorage:ISR_SIPANPath"]!;

            string documentPath =
                _configuration["DocumentStorage:ISR_SIBankDocumentPath"]!;

            string isrSiImagePath =
                _configuration["DocumentStorage:ISR_SIPhotoPath"]!;

            string salaryDocumentPath =
                _configuration["DocumentStorage:ISR_SISalaryDocumentPath"]!;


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
                        ? Path.Combine(documentPath!, bankFileName)
                        : null;


                // ISR IST Photo
                string? IsrSiPhotoFileName =
                    data["IMAGE_LINK"]?.ToString();

                data["ISR_SI_IMAGE_ACTUAL_PATH"] =
                    !string.IsNullOrWhiteSpace(IsrSiPhotoFileName)
                        ? Path.Combine(isrSiImagePath!, IsrSiPhotoFileName)
                        : null;

                //SALARY_DOC_LINK
                string? IsrSiSalary =
                    data["SALARY_DOC_LINK"]?.ToString();

                data["ISR_SI_SALARY_DOC_ACTUAL_PATH"] =
                    !string.IsNullOrWhiteSpace(IsrSiSalary)
                        ? Path.Combine(salaryDocumentPath!, IsrSiSalary)
                        : null;
            }


            return result;
        }

        public async Task<IEnumerable<dynamic>> GetSuperByAsmId(int soId, string action)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@SO_ID", soId);
            parameters.Add("@ACTION", action);


            var result = await connection.QueryAsync(
                StoredProceduresName.SP_GET_SUPER_TAG_RDS,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetRouteListBySuperIdsAsync(
         string superIdsJson)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@SUPER_IDS", superIdsJson);

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SST2_SP_GET_ROUTE_LIST_BY_SUPER_IDS,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }


        public async Task<IEnumerable<dynamic>> GetRdsSubListSuperAsy(
        long superID)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@SUP_ID", superID);

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SST2_SP_GET_RDS_SUB_LIST,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetIsrSiByAsmAsy(int asmId, string action)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@ACTION", action);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetIsrSiByAsmAsyMast(int asmId, string action)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@ACTION", action);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_BY_ASM_MAST,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetIsrSiDraftListByAsmAsy(int asmId)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_DRAFT_LIST_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }

        public async Task<IEnumerable<dynamic>> GetRouteRequestReportAsync(RouteRequestReportRequest request)
        {
            
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@IS_ISR_SI", request.IS_ISR_SI?.Trim().ToUpper());
                parameters.Add("@ISR_SI_ID", request.ISR_SI_ID);
                parameters.Add("@ASM_ID", request.ASM_ID);
                parameters.Add("@ROUTE_REQUEST_STATUS", request.ROUTE_REQUEST_STATUS);

                  var result = await connection.QueryAsync(
                       StoredProceduresName.SST2_SP_REPORT_ISR_SI_ROUTE_REQUEST,
                       parameters,
                       commandType: CommandType.StoredProcedure
                   );
            return result;

        }


        public async Task<object> SaveRouteMastUnapproveAsync(SaveRouteMastUnapproveRequest request)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                string jsonData = JsonSerializer.Serialize(request.Routes);

                parameters.Add("@JSON_DATA", jsonData);
                parameters.Add("@IS_ISR_SI", request.IS_ISR_SI);

                await connection.OpenAsync();

                var rows = (await connection.QueryAsync<SaveISRSiRow>(
                    StoredProceduresName.SST2_SP_SAVE_ROUTE_MAST_UNAPPROVE_ISR_SI,
                    parameters,
                    commandType: CommandType.StoredProcedure
                )).ToList();

                if (rows.Count == 0)
                {
                    return new SaveISRSiResponse
                    {
                        Result = 0,
                        Message = "No response received from database."
                    };
                }

                var first = rows[0];

                return new SaveISRSiResponse
                {
                    Result = first.Result,
                    Message = first.Message,

                    // Only filled when the minimum-route validation fails
                    Routes = rows
                        .Where(r => r.ISR_SI_ID != null)
                        .Select(r => new ShortRouteDto
                        {
                            ISR_SI_ID = r.ISR_SI_ID,
                            ISR_SI_NAME = r.ISR_SI_NAME,
                            SO_ID = r.SO_ID,
                            SO_NAME = r.SO_NAME,
                            ASM_ID = r.ASM_ID,
                            ASM_NAME = r.ASM_NAME,
                            ROUTE_COUNT = r.ROUTE_COUNT,
                            REQUIRED_COUNT = r.REQUIRED_COUNT,
                            ROUTE_NAME = r.ROUTE_NAME
                        })
                        .ToList()
                };
            }
            catch (SqlException ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Error: {ex.Message}"
                };
            }
        }

        public async Task<SaveISRSiResponse> SendRouteRequestAsync(SendRouteRequestRequest request)
        {
            try
            {
                if (request?.Routes == null || request.Routes.Count == 0)
                {
                    return new SaveISRSiResponse
                    {
                        Result = 0,
                        Message = "No route data to send."
                    };
                }

                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                string jsonData = JsonSerializer.Serialize(request.Routes);

                parameters.Add("@JSON_DATA", jsonData);
                parameters.Add("@IS_ISR_SI", request.IS_ISR_SI);
                parameters.Add("@CREATED_BY", request.CREATED_BY);
                parameters.Add("@REMARKS", request.REMARKS);

                await connection.OpenAsync();

                // SP returns only ASM_MAIL_ID rows on success, throws on error
                var asmMailIds = (await connection.QueryAsync<string>(
                    StoredProceduresName.SST2_SP_SAVE_ISR_SI_ROUTE_REQUEST,
                    parameters,
                    commandType: CommandType.StoredProcedure
                ))
                .Where(m => !string.IsNullOrWhiteSpace(m))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

                int requestCount = request.Routes
                    .Where(r => r.ISR_SI_ID != null)
                    .Select(r => r.ISR_SI_ID)
                    .Distinct()
                    .Count();

                string message = $"{requestCount} route request(s) sent.";

                // ---------------- Mail: all details from the API request ----------------
                string mailResult = await _iEmailService.IsrSiRouteRequestMail(new IsrSiRouteRequestMailModel
                {
                    UserType = request.IS_ISR_SI,
                    AsmId = request.Routes.Select(r => r.ASM_ID).FirstOrDefault(id => id.HasValue && id > 0),
                    AsmMailIds = asmMailIds,
                    Remarks = request.REMARKS,
                    RequestedBy = request.CREATED_BY,
                    Routes = request.Routes
                });

                return new SaveISRSiResponse
                {
                    Result = 1,
                    Message = mailResult == "OK"
                        ? $"{message} Mail sent to ASM."
                        : $"{message} Mail not sent: {mailResult}"
                };
            }
            catch (SqlException ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Error: {ex.Message}"
                };
            }
        }



        public async Task<object> SaveOneRouteMastUnapproveAsync(SaveRouteMastUnapproveRequest request)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                string jsonData = JsonSerializer.Serialize(request.Routes);

                parameters.Add("@JSON_DATA", jsonData);
                parameters.Add("@IS_ISR_SI", request.IS_ISR_SI);



                await connection.OpenAsync();

                var result =
                    await connection.QueryFirstOrDefaultAsync<SaveISRSiResponse>(
                        StoredProceduresName.SST2_SP_SAVE_ONE_ROUTE_MAST_UNAPPROVE_ISR_SI,
                        parameters,
                        commandType: CommandType.StoredProcedure);

                return result ?? new SaveISRSiResponse
                {
                    Result = 0,
                    Message = "No response received from database."
                };
            }
            catch (SqlException ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Error: {ex.Message}"
                };
            }
        }




        public async Task<IEnumerable<dynamic>> GetRouteListByIsrSi(int ISR_SI_ID, string DESIG_CODE)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ISR_SI_ID", ISR_SI_ID);
            parameters.Add("@DESIG_CODE", DESIG_CODE);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ROUTE_LIST_BY_ISR_SI,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }

        public async Task<object> SaveISRSiRouteVisitPlanAsync(
            SaveISRSiRouteVisitPlanRequest request)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                string jsonData = JsonSerializer.Serialize(request.Routes);

                parameters.Add("@RDS_CODE", request.RDS_CODE);
                parameters.Add("@ISR_SI_ID", request.ISR_SI_ID);
                parameters.Add("@DESIG_CODE", request.DESIG_CODE);
                parameters.Add("@JSON_DATA", jsonData);

                await connection.OpenAsync();

                var result =
                    await connection.QueryFirstOrDefaultAsync<SaveISRSiResponse>(
                        StoredProceduresName.SST2_SP_SAVE_ISR_SI_ROUTE_VISIT_PLAN,
                        parameters,
                        commandType: CommandType.StoredProcedure);

                return result ?? new SaveISRSiResponse
                {
                    Result = 0,
                    Message = "No response received from database."
                };
            }
            catch (SqlException ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Database error: {ex.Message}"
                };
            }
            catch (Exception ex)
            {
                return new SaveISRSiResponse
                {
                    Result = 0,
                    Message = $"Error: {ex.Message}"
                };
            }
        }


        public async Task<IEnumerable<dynamic>> GetIsrSiRouteVisitPlan(int ISR_SI_ID, string DESIG_CODE)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ISR_SI_ID", ISR_SI_ID);
            parameters.Add("@DESIG_CODE", DESIG_CODE);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_ROUTE_VISIT_PLAN,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }


        public async Task<IEnumerable<dynamic>> GetIsrSiAllowEditList(int ASM_ID, string DESIG_CODE)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@DESIG_CODE", DESIG_CODE);
            parameters.Add("@ASM_ID", ASM_ID);
            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_ALLOW_EDIT,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<IEnumerable<dynamic>> GetIsrSipermisionsList(string DESIG_CODE, int ASM_ID, int? ISR_SI_ID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@DESIG_CODE", DESIG_CODE);
            parameters.Add("@ASM_ID", ASM_ID);
            parameters.Add("@ISR_SI_ID", ISR_SI_ID);
            var result = await connection.QueryAsync(
                StoredProceduresName.SS2_SP_CHECK_ISR_SI_ALLOW_UPDATE,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }
        public async Task<object> SubmitApprovalAsync(SubmitApprovalRequest request)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();

                parameters.Add("@ASM_ID", request.ASM_ID, DbType.Int32);
                parameters.Add("@ISR_SI_ID", request.ISR_SI_ID, DbType.Int32);
                parameters.Add("@DESIG_CODE", request.DESIG_CODE, DbType.String);

                await connection.OpenAsync();

                var result = await connection.QueryFirstOrDefaultAsync<dynamic>(
                    StoredProceduresName.SST2_SP_ISR_SEND_APPROVAL_SUBMIT,
                    parameters,
                    commandType: CommandType.StoredProcedure
                );

                var rdsNotificationRequest = new RdsNotificationRequest()
                {
                    Configuration = "",
                    User_Group_ID = "ASM",
                    UserID = request.ASM_ID.ToString(),
                    PageType = request.DESIG_CODE=="ISR"? "ISRProfile": "SIProfile",
                    Action = "Create",
                    New_RDS_Mail_ID = ""

                };

                  _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                


                if (result == null)
                {
                    throw new Exception("No response received from database.");
                }

                if (Convert.ToInt32(result.SUCCESS) == 0)
                {
                    throw new Exception(Convert.ToString(result.MESSAGE));
                }

                return result;
            }
            catch
            {
                throw;
            }
        }


        public async Task<IEnumerable<dynamic>> GetIsrSiOnboardListByAsm(int ASM_ID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", ASM_ID);
            
            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_ONBOARD_LIST_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }


        public async Task<IEnumerable<dynamic>> GetIsrSiPreviousApprovalHistory(int ASM_ID,string DESIG_CODE,int ISR_SI_ID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", ASM_ID);
            parameters.Add("@DESIG_CODE", DESIG_CODE);
            parameters.Add("@ISR_SI_ID", ISR_SI_ID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ISR_SI_PREVIOUS_APPROVAL_HISTORY,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }

        public async Task<IEnumerable<dynamic>> GetUspIsrSiApprovalListMis(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_APPROVAL_LIST_MIS",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetUspIsrSiRouteApprovalListMis(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_ROUTE_APPROVAL_LIST",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> GetUspIsrSiRouteVisitApprovalListMis(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_ROUTE_VISIT_APPROVAL_LIST",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<string> IsrSiApproveRejectAsync(byte action, string uspUserId, string profile,string ? remarks, List<ApprovalKey> keys)
        {
            // ---------- 0. Validate ----------
            profile = profile?.Trim().ToUpperInvariant() ?? string.Empty;

            if (profile is not ("ISR" or "SI"))
                throw new ArgumentException("Profile must be ISR or SI.", nameof(profile));

            if (action is not (1 or 2))
                throw new ArgumentException("Action must be 1 (approve) or 2 (reject).", nameof(action));

            if (keys == null || keys.Count == 0)
                throw new ArgumentException("Select at least one row.", nameof(keys));

            IsrSiOnboardingSubmitResult mailData;

            // ---------- 1. Save ----------
            try
            {
                var json = JsonSerializer.Serialize(keys);

                var p = new DynamicParameters();
                p.Add("@Action", action, DbType.Byte);
                p.Add("@UserId", uspUserId, DbType.String, size: 50);
                p.Add("@Keys", json, DbType.String, size: -1);
                p.Add("@profile", profile, DbType.String, size: 50);
                p.Add("@AllRemarks", remarks, DbType.String, size: -1);

                await using var connection = new SqlConnection(_connectionString);
                using var multi = await connection.QueryMultipleAsync(
                    "dbo.SST2_USP_ISR_SI_MIS_APPROVE_REJECT", p, commandType: CommandType.StoredProcedure);
                //IsrSiOnboardingSubmitResult
                mailData = new IsrSiOnboardingSubmitResult
                {
                    IsrRows = (await multi.ReadAsync<IsrSubmitRow>()).ToList(),
                    RouteRows = (await multi.ReadAsync<IsrRouteRow>()).ToList(),
                    VisitRows = (await multi.ReadAsync<IsrVisitRow>()).ToList(),
                    UserType = profile,                  // "ISR" or "SI"
                    Action = action,
                    Remarks = remarks
                };

                if (!multi.IsConsumed)
                    mailData.AllowRows = (await multi.ReadAsync<IsrSiAllowRow>()).ToList();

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
            string message = action == 1
                ? $"{profile} data approved successfully."
                : $"{profile} data rejected successfully.";

            bool hasRows = mailData.IsrRows.Count > 0 || mailData.RouteRows.Count > 0 || mailData.VisitRows.Count > 0;
            if (!hasRows)
                return message + " No records updated, mail not sent.";

            //// ---------- 3. Send mail (data is already committed; a mail failure must not throw) ----------
            string mailStatus;
            try
            {
                mailStatus = await _iEmailService.IsrOnboardingFinalSubmit(mailData);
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

        //For mdm
        public async Task<IEnumerable<dynamic>> GetUspIsrSiApprovalListMdm(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_APPROVAL_LIST_MDM",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetUspIsrSiRouteApprovalListMdm(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_ROUTE_APPROVAL_LIST_MDM",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> GetUspIsrSiRouteVisitApprovalListMdm(int type, int? asm_id, string? PROFILE)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Type", type);
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@PROFILE", PROFILE ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
               "SST2_USP_GET_ISR_SI_ROUTE_VISIT_APPROVAL_LIST_MDM",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<string> IsrSiApproveRejectMDMAsync(byte action, string uspUserId, string profile, string ?remarks, List<ApprovalKey> keys)
        {
            // ---------- 0. Validate ----------
            profile = profile?.Trim().ToUpperInvariant() ?? string.Empty;

            if (profile is not ("ISR" or "SI"))
                throw new ArgumentException("Profile must be ISR or SI.", nameof(profile));

            if (action is not (1 or 2))
                throw new ArgumentException("Action must be 1 (approve) or 2 (reject).", nameof(action));

            if (keys == null || keys.Count == 0)
                throw new ArgumentException("Select at least one row.", nameof(keys));

            IsrSiOnboardingSubmitResult mailData;

            // ---------- 1. Save ----------
            try
            {
                var json = JsonSerializer.Serialize(keys);

                var p = new DynamicParameters();
                p.Add("@Action", action, DbType.Byte);
                p.Add("@UserId", uspUserId, DbType.String, size: 50);
                p.Add("@Keys", json, DbType.String, size: -1);
                p.Add("@profile", profile, DbType.String, size: 50);
                p.Add("@AllRemarks", remarks, DbType.String, size: -1);


                await using var connection = new SqlConnection(_connectionString);
                using var multi = await connection.QueryMultipleAsync(
                    "dbo.SST2_USP_ISR_SI_MDM_APPROVE_REJECT", p, commandType: CommandType.StoredProcedure);
                //IsrSiOnboardingSubmitResult
                mailData = new IsrSiOnboardingSubmitResult
                {
                    IsrRows = (await multi.ReadAsync<IsrSubmitRow>()).ToList(),
                    RouteRows = (await multi.ReadAsync<IsrRouteRow>()).ToList(),
                    VisitRows = (await multi.ReadAsync<IsrVisitRow>()).ToList(),
                    UserType = profile,                  // "ISR" or "SI"
                    Action = action,
                    Remarks=remarks
                };

                if (!multi.IsConsumed)
                    mailData.AllowRows = (await multi.ReadAsync<IsrSiAllowRow>()).ToList();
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
            string message = action == 1
                ? $"{profile} data approved successfully."
                : $"{profile} data rejected successfully.";

            bool hasRows = mailData.IsrRows.Count > 0 || mailData.RouteRows.Count > 0 || mailData.VisitRows.Count > 0;
            if (!hasRows)
                return message + " No records updated, mail not sent.";

            //// ---------- 3. Send mail (data is already committed; a mail failure must not throw) ----------
            string mailStatus;
            try
            {
                mailStatus = await _iEmailService.IsrSiMdmApprovalMail(mailData);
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

        //isr-si-route-request-approve-reject
        public async Task<string> IsrSiRouteRequestApproveReject(
            int ISR_SI_ID,
            string IS_ISR_SI,
            int ROUTE_REQUEST_STATUS,
            int ROUTE_APPROVE_NUMBER_HOS,
            string? REMARKS)
        {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@ISR_SI_ID", ISR_SI_ID);
                parameters.Add("@IS_ISR_SI", IS_ISR_SI?.Trim().ToUpper());
                parameters.Add("@ROUTE_REQUEST_STATUS", ROUTE_REQUEST_STATUS);
                parameters.Add("@ROUTE_APPROVE_NUMBER_HOS",
                    ROUTE_REQUEST_STATUS == 1 ? ROUTE_APPROVE_NUMBER_HOS : (int?)null);   // only used for approve
                parameters.Add("@REMARKS", REMARKS);

                await connection.OpenAsync();

                var row = await connection.QueryFirstOrDefaultAsync<RouteRequestActionResult>(
                    StoredProceduresName.SST2_ISR_SI_ROUTE_REQUEST_ACTION,
                    parameters,
                    commandType: CommandType.StoredProcedure
                );

                if (row == null)
                    return "No response received from database.";

                // Validation / already processed / not found -> no mail
                if (row.STATUS != 1)
                    return row.MESSAGE ?? "Route request action failed.";

                // ---------------- Mail to this ISR / SI's ASM ----------------
                string mailResult = await _iEmailService.IsrSiRouteRequestActionMail(row);

                return mailResult == "OK"
                    ? $"{row.MESSAGE} Mail sent to ASM."
                    : $"{row.MESSAGE} Mail not sent: {mailResult}";
            }
            catch (SqlException ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                return $"Database error: {ex.Message}";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                return $"Error: {ex.Message}";
            }
        }

        public async Task<IEnumerable<dynamic>> GetAsmRouteStatusReportAsync(int? asm_id, string? IS_ISR_SI)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
          
            parameters.Add("@ASM_ID", asm_id > 0 ? asm_id : (int?)null, DbType.Int32);
            parameters.Add("@IS_ISR_SI", IS_ISR_SI ?? (string?)null, DbType.String);



            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_REPORT_ASM_ROUTE_STATUS,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }



    }
}
