using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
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

        public DSOnboardingRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration=configuration;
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

        public async Task<string> FinalDSOnboardingSubmit(int rdsId, int dsId)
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

            return result?.Message ?? "No response received from database.";
        }

        public async Task<IEnumerable<dynamic>> GetDSPermissionsList(int RDS_ID, int? DS_ID)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@RDS_ID", RDS_ID, DbType.Int32);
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


    }
}
