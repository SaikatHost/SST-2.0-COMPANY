using Azure.Core;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
using BISKFarm.Contracts.Services;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DataAccess;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Collections.Generic;
using System.Data;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.Json;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class RDSOnboardingRepository : IRDSOnboardingRepository
    {
        private readonly string _connectionString;
        private readonly AppDbContext _context;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IEmailService _iEmailService;
        public RDSOnboardingRepository(AppDbContext context, IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService)
        {
            _context = context;
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _iEmailService = iEmailService;
        }
        public bool DeleteExitFormData(int rdsSuperProfileId)
        {
            var exitFormData = _context.RDS_Super_ExitForm.Where(r => r.rdsSuperProfileId == rdsSuperProfileId).FirstOrDefault();
            if (exitFormData != null)
            {
                _context.RDS_Super_ExitForm.Remove(exitFormData);
                return _context.SaveChanges() > 0;
            }
            return false;
        }
        public bool SaveExitFormData(RDS_Super_ExitForm data)
        {
            var exitFormData = _context.RDS_Super_ExitForm.Where(r => r.rdsSuperProfileId == data.rdsSuperProfileId).FirstOrDefault();
            if (exitFormData != null)
            {
                //_context.RDS_Super_ExitForm.Update(data);
                _context.Entry(exitFormData).CurrentValues.SetValues(data);
                _context.SaveChanges();
                return true;
            }
            else
            {
                _context.RDS_Super_ExitForm.Add(data);
                return _context.SaveChanges() > 0;
            }
          
        }
        public SST2RdsExitFormResponseModel getRDSSuperExitFormByRdsId(int rdsID)
        {
            SST2RdsExitFormResponseModel? sST2RdsExitFormResponseModel = new SST2RdsExitFormResponseModel();
            FilterSST2RdsExitFormEntityModel data = new FilterSST2RdsExitFormEntityModel
            {
                RDS_ID = rdsID
            };
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2RdsExitFormResponseModel, SPOutputParamsEntity>(
         StoredProceduresName.SST2_RDS_EXIT_FORM, data, false);

            if(list !=null && list.Count>0)
            {
                sST2RdsExitFormResponseModel = list.FirstOrDefault();
            }
            return sST2RdsExitFormResponseModel?? new SST2RdsExitFormResponseModel();

           
        }
        public SST2RdsExitFormResponseModel getRDSSuperExitFormByrdsSuperProfileId(int rdsSuperProfileId)
        {
            var ObjRDS_Super_ExitForm = _context.RDS_Super_ExitForm
        .Where(r => r.rdsSuperProfileId == rdsSuperProfileId)
        .Select(item => new SST2RdsExitFormResponseModel
        {
        rdsSuperProfileId = item.rdsSuperProfileId,
        RDS_ID = item.rds_ID ?? 0,
        RDS_NAME = item.rdsname ?? string.Empty,
        RDS_CONT_PERSON = item.contactPersonName ?? string.Empty,
        RDS_CONT_NO = item.contactNo ?? string.Empty,
        CITY_NAME = item.town ?? string.Empty,
        MONTH_YEAR = item.monthYearWithBiskfarm ?? string.Empty,
        APPOINTMENT_DATE = item.rdsAppointmentDate,
        LAST_INV_DATE = item.rdsLastInvoiceDate,
        YTDBUSINESSLY = item.YTDBusinessLY ?? 0,
        YTDBUSNIESSCY = item.YTDBusniessCY ?? 0,
        GOLY = item.growthOverLY ?? 0,
        NO_OF_ROUTE = item.noOfRoutes ?? 0,
        NO_OF_DS = item.noOfDS ?? 0,
        NO_OF_OUTLET = item.totalOutletsCoverage ?? 0,
        totalAvgMonthlyBusinessYTD = item.totalAvgMonthlyBusinessYTD ?? 0,
        rdsInventoryAsOnDate = item.rdsInventoryAsOnDate ?? 0,
        rdsDamageValue = item.rdsDamageValue ?? 0,
        avgBusinessOfTown = item.avgBusinessOfTown ?? 0,
        natureOfReplacement = item.natureOfReplacement.ToString(),
        reasonOfReplacement = item.reasonOfReplacement ?? string.Empty,
        NOCReceived = item.NOCReceived.ToString(),
        currentSubsidy = item.currentSubsidy ?? 0
    })
    .FirstOrDefault();

            return ObjRDS_Super_ExitForm?? new SST2RdsExitFormResponseModel();
        }
        public int SaveRDSSuperProfileFormData(RDS_SuperProfile data)
        {

            var exitFormData = _context.RDS_SuperProfile.First(r => r.rdsSuperProfileId == data.rdsSuperProfileId);
            if (exitFormData != null)
            {
                RDSSuperProfileForm_UpdateAndMarkModified(_context, exitFormData, data);
                //_context.SaveChanges();
                //_context.Entry(data).State = EntityState.Modified;
                //_context.RDS_SuperProfile.Add(data);
            }
            else
            {
                data.rdsSuperProfileId = 0;
                _context.RDS_SuperProfile.Add(data);
            }
            _context.SaveChanges();
            return data.rdsSuperProfileId;
        }
       
        public bool SaveRDSSuperProfileRouteSubStockistFormData(List<RDS_SuperProfile_RouteSubStockist> data)
        {
            if (data == null || data.Count == 0)
                return false;

            int profileId = data.First().rdsSuperProfileId??0;

            var existingData = _context.RDS_SuperProfile_RouteSubStockist
                                       .Where(r => r.rdsSuperProfileId == profileId)
                                       .ToList();

            if (existingData.Any())
            {
                _context.RDS_SuperProfile_RouteSubStockist.RemoveRange(existingData);
                _context.SaveChanges();
            }

            _context.RDS_SuperProfile_RouteSubStockist.AddRange(data);

            return _context.SaveChanges() > 0;
        }
        public bool SaveRDSSuperProfileCurrentBusinessDetailsFormData(List<RDS_SuperProfile_CurrentBusinessDetails> data)
        {
            if (data == null || data.Count == 0)
                return false;

            int profileId = data.First().rdsSuperProfileId;

            var existingData = _context.RDS_SuperProfile_CurrentBusinessDetails
                                       .Where(r => r.rdsSuperProfileId == profileId)
                                       .ToList();

            if (existingData.Any())
            {
                _context.RDS_SuperProfile_CurrentBusinessDetails.RemoveRange(existingData);
            }

            _context.RDS_SuperProfile_CurrentBusinessDetails.AddRange(data);

            return _context.SaveChanges() > 0;
        }
        public bool SaveRDSSUPERPROFILEDOCFormData(RDS_SUPER_PROFILE_DOC data)
        {
            // Check if record exists
            //var exists =  _context.Database.ExecuteSqlRaw(
            //    "SELECT 1 FROM RDS_SUPER_PROFILE_DOC_UAT WHERE RDSSUPERPROFILEID = {0} AND IMAGETYPE ={1}",
            //    data.RDSSUPERPROFILEID, data.IMAGETYPE) > 0;
            var exitFormData =  _context.RDS_SUPER_PROFILE_DOC
    .AsNoTracking()
    .Where(r => r.RDSSUPERPROFILEID == data.RDSSUPERPROFILEID
                && r.IMAGETYPE == data.IMAGETYPE).FirstOrDefault();
            if (exitFormData != null)
            {
                   
                    _context.Database.ExecuteSqlInterpolated(
                $@"UPDATE RDS_SUPER_PROFILE_DOC 
                SET IMAGEPATH = {data.IMAGEPATH}
                WHERE RDSSUPERPROFILEID = {data.RDSSUPERPROFILEID} 
                AND IMAGETYPE = {data.IMAGETYPE}");
            }
            else
            {
                     _context.Database.ExecuteSqlRaw(
                        @"INSERT INTO RDS_SUPER_PROFILE_DOC 
                  (RDSSUPERPROFILEID, IMAGETYPE, IMAGEPATH) 
                  VALUES ({0}, {1}, {2})",
                        data.RDSSUPERPROFILEID, data.IMAGETYPE, data.IMAGEPATH);
            }

            return true;
        }
        public static void RDSSuperProfileForm_UpdateAndMarkModified<TEntity, TDto>(
    DbContext context, TEntity entity, TDto dto)
    where TEntity : class, new()
    where TDto : class
        {
            if (context == null) throw new ArgumentNullException(nameof(context));
            if (entity == null) throw new ArgumentNullException(nameof(entity));
            if (dto == null) throw new ArgumentNullException(nameof(dto));

            var entityType = typeof(TEntity);
            var dtoType = typeof(TDto);

            var defaultEntity = new TEntity();
            var defaultValues = entityType.GetProperties(BindingFlags.Public | BindingFlags.Instance)
                                          .Where(p => p.CanWrite)
                                          .ToDictionary(p => p.Name, p => p.GetValue(defaultEntity), StringComparer.OrdinalIgnoreCase);

            var dtoProperties = dtoType.GetProperties(BindingFlags.Public | BindingFlags.Instance);
            var entityProperties = entityType.GetProperties(BindingFlags.Public | BindingFlags.Instance)
                                             .Where(p => p.CanWrite)
                                             .ToDictionary(p => p.Name, p => p, StringComparer.OrdinalIgnoreCase);

            var entry = context.Entry(entity);

            foreach (var dtoProp in dtoProperties)
            {
                if (!entityProperties.TryGetValue(dtoProp.Name, out var entityProp))
                    continue;
                //if (entry.Metadata.FindNavigation(entityProp.Name) != null)
                //    continue;

                var value = dtoProp.GetValue(dto);

                //if (value == null)
                //    continue;

                //if (defaultValues.TryGetValue(dtoProp.Name, out var defaultVal) && Equals(value, defaultVal))
                    //continue;

                if (!entityProp.PropertyType.IsAssignableFrom(dtoProp.PropertyType))
                    continue;

                var currentValue = entityProp.GetValue(entity);
                if (!Equals(currentValue, value))
                {
                    entityProp.SetValue(entity, value);
                    entry.Property(entityProp.Name).IsModified = true;
                }
            }
         }

        //SAIKAT MONDAL START
        public static void RDSSuperBusinessProfileForm_UpdateAndMarkModified<TEntity, TDto>(
 DbContext context, TEntity entity, TDto dto)
 where TEntity : class, new()
 where TDto : class
        {
            if (context == null) throw new ArgumentNullException(nameof(context));
            if (entity == null) throw new ArgumentNullException(nameof(entity));
            if (dto == null) throw new ArgumentNullException(nameof(dto));

            var entityType = typeof(TEntity);
            var dtoType = typeof(TDto);

            var defaultEntity = new TEntity();
            var defaultValues = entityType.GetProperties(BindingFlags.Public | BindingFlags.Instance)
                                          .Where(p => p.CanWrite)
                                          .ToDictionary(p => p.Name, p => p.GetValue(defaultEntity), StringComparer.OrdinalIgnoreCase);

            var dtoProperties = dtoType.GetProperties(BindingFlags.Public | BindingFlags.Instance);
            var entityProperties = entityType.GetProperties(BindingFlags.Public | BindingFlags.Instance)
                                             .Where(p => p.CanWrite)
                                             .ToDictionary(p => p.Name, p => p, StringComparer.OrdinalIgnoreCase);

            var entry = context.Entry(entity);

            foreach (var dtoProp in dtoProperties)
            {
                if (!entityProperties.TryGetValue(dtoProp.Name, out var entityProp))
                    continue;

                if (entry.Metadata.FindNavigation(entityProp.Name) != null)
                    continue;

                var value = dtoProp.GetValue(dto);

                if (value == null)
                    continue;

                if (defaultValues.TryGetValue(dtoProp.Name, out var defaultVal) && Equals(value, defaultVal))
                    continue;

                if (!entityProp.PropertyType.IsAssignableFrom(dtoProp.PropertyType))
                    continue;

                var currentValue = entityProp.GetValue(entity);
                if (!Equals(currentValue, value))
                {
                    entityProp.SetValue(entity, value);
                    entry.Property(entityProp.Name).IsModified = true;
                }
            }
        }

        //SAIKAT MONDAL END



        //    public static void RDSSuperProfileForm_UpdateAndMarkModified<TEntity, TDto>(DbContext context, TEntity entity, TDto dto)
        //where TEntity : class
        //where TDto : class
        //    {
        //        if (context == null) throw new ArgumentNullException(nameof(context));
        //        if (entity == null) throw new ArgumentNullException(nameof(entity));
        //        if (dto == null) throw new ArgumentNullException(nameof(dto));

        //        var entityType = typeof(TEntity);
        //        var dtoType = typeof(TDto);

        //        var dtoProperties = dtoType.GetProperties(BindingFlags.Public | BindingFlags.Instance);
        //        var entityProperties = entityType.GetProperties(BindingFlags.Public | BindingFlags.Instance)
        //                                         .Where(p => p.CanWrite)
        //                                         .ToDictionary(p => p.Name, p => p, StringComparer.OrdinalIgnoreCase);

        //        var entry = context.Entry(entity);

        //        foreach (var dtoProp in dtoProperties)
        //        {
        //            if (!entityProperties.TryGetValue(dtoProp.Name, out var entityProp))
        //                continue;

        //            // Skip navigation properties
        //            if (entry.Metadata.FindNavigation(entityProp.Name) != null)
        //                continue;

        //            var value = dtoProp.GetValue(dto);

        //            // Skip null values
        //            if (value == null)
        //                continue;

        //            // Skip default value types (e.g., DateTime.MinValue)
        //            var valueType = value.GetType();
        //            if (valueType.IsValueType && Activator.CreateInstance(valueType).Equals(value))
        //                continue;

        //            // Ensure type compatibility
        //            if (!entityProp.PropertyType.IsAssignableFrom(dtoProp.PropertyType))
        //                continue;

        //            var currentValue = entityProp.GetValue(entity);
        //            if (!Equals(currentValue, value))
        //            {
        //                entityProp.SetValue(entity, value);
        //                entry.Property(entityProp.Name).IsModified = true;
        //            }
        //        }
        //    }
        public List<SST2GetDataViewRdsSuperProfileListResponseModel> getAllRDSSuperProfileList(FilterSST2GetDataViewRdsSuperProfileEntityModel data)
        {
         
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2GetDataViewRdsSuperProfileListResponseModel, SPOutputParamsEntity>(
            StoredProceduresName.SST2_GET_DATA_VIEW_RDS_SUPER_PROFILE, data, false);
            
            return list;

        }
        public RDS_SuperProfile getRDSSuperProfileByrdsSuperProfileId(int rdsSuperProfileId)
        {
            var exitFormData = _context.RDS_SuperProfile.Where(m=>m.rdsSuperProfileId== rdsSuperProfileId).FirstOrDefault();
            return exitFormData ?? new RDS_SuperProfile();

        }
        public List<RDS_SuperProfile_CurrentBusinessDetails> getRDSSuperProfileCurrentBusinessDetailsListByrdsSuperProfileId(int rdsSuperProfileId)
        {
            var exitFormData = _context.RDS_SuperProfile_CurrentBusinessDetails.Where(m => m.rdsSuperProfileId == rdsSuperProfileId).ToList();

            return exitFormData;

        }
        public List<RDSRouteSubStockistInfoResponseEntity> getRDSRouteSubStockistListBySO_IDAndRDS_ID(FilterRDSRouteSubStockistInfoEntityModel data)
        {

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<RDSRouteSubStockistInfoResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.SST2_GET_ROUTEDETAILS, data, false);
            return list;
        }
        public List<RDS_SuperProfile_RouteSubStockist> getRDSRouteSubStockistList(int id)
        {

            var routeSubStockistList = _context.RDS_SuperProfile_RouteSubStockist.Where(m => m.rdsSuperProfileId == id).ToList();
            return routeSubStockistList;
        }
        public List<DropDownReturnBase> GetAllCensusTown(string ?state)
        {
            var query = _context.TOWN_MAST_NEW.AsQueryable();

            if (!string.IsNullOrEmpty(state))
            {
                query = query.Where(t => t.Zone_state == state);
            }

            var CensusTownListResponse = query
                .Select(t => t.Town_Name)
                .Distinct()
                .OrderBy(x => x)
                .Take(1000)
                .Select(x => new DropDownReturnBase
                {
                    DDReturnText = x,
                    DDReturnValue = 0
                })
                .ToList();

            return CensusTownListResponse;
        }
        public List<DropDownReturnBase> GetSOHeadQuarterListBySO_ID(int SO_ID)
        {
            var SOHeadQuarterListResponse = _context.SO_MAST.Where(m=>m.SO_ID==SO_ID)
                                         .Select(t => t.Head_Qtr)
                                         .Distinct()
                                         .Select(head_Qtr => new DropDownReturnBase
                                         {
                                             DDReturnText = head_Qtr,DDReturnValue= SO_ID
                                         })
                                         .ToList();

            return SOHeadQuarterListResponse;
        }
        public List<SST2ReplacedRDSListResponseEntity> getRDSListBySO_ID(FilterSST2ReplacedRDSEntityModel data)
        {

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2ReplacedRDSListResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.SST2_REPLACED_RDS, data, false);
            return list;
        }
        public List<SST2GetRTMDataResponseModel> getTownClassificationBySO_IDAndSalesmanType(FilterSST2GetRTMDataEntityModel data)
        {

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2GetRTMDataResponseModel, SPOutputParamsEntity>(
            StoredProceduresName.SST2_GET_RTM_DATA, data, false);
            return list;
        }
        public bool SaveBusinessProposalData(RDS_BUSINESS_PROPOSAL data)
        {
            var proposal = _context.RDS_BUSINESS_PROPOSAL.FirstOrDefault(r => r.rdsBusinessProposalId == data.rdsBusinessProposalId);
            if (proposal != null)
            {
                RDSSuperBusinessProfileForm_UpdateAndMarkModified(_context, proposal, data);
                _context.SaveChanges();
                return true;
            }
            else
            {
                _context.RDS_BUSINESS_PROPOSAL.Add(data);
                return _context.SaveChanges() > 0;
            }
        }

        public List<RDS_SUPER_PROFILE_DOC> getBusinessProposalDOCById(int rdsSuperProfileId)
        {
            return _context.RDS_SUPER_PROFILE_DOC.Where(r => r.RDSSUPERPROFILEID == rdsSuperProfileId).ToList();
        }
        public RDS_BUSINESS_PROPOSAL GetBusinessProposalById(int id)
        {
            return _context.RDS_BUSINESS_PROPOSAL.FirstOrDefault(r => r.rdsBusinessProposalId == id);
        }
        public string? UpdateApproveRejectRdsSuperProfile(FilterSST2ApproveRejectRdsSuperProfile data)
        {

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2GetRTMDataResponseModel, SST2ApproveRejectRdsSuperProfileOutputParamsEntity>(
            StoredProceduresName.SST2_APPROVE_REJECT_RDS_SUPER_PROFILE, data, true);
            return outputParams.ERROR;
        }

        public NotificationDataResponse sendSuperProfileApprovalNotification(FilterSST2ApproveRejectRdsSuperProfile data)
        {
            NotificationDataResponse? CommdataModel = new NotificationDataResponse();
            var (commData, outPut) = _spExecutor.ExecuteStoredProcedure<NotificationDataResponse, SST2ApproveRejectRdsSuperProfileOutputParamsEntity>(StoredProceduresName.SST2_GET_APPROVAL_REJECT_NOTIFICATION_DATA, data, false);
            if(commData != null && commData.Count > 0)
            {
                CommdataModel = commData?.FirstOrDefault();
            }
            return CommdataModel?? new NotificationDataResponse();
        }


        public string? UpdateApproveRejectRdsBusinessProposal(FilterSST2ApproveRejectRdsBusinessProposal data)
        {

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SST2GetRTMDataResponseModel, SST2ApproveRejectRdsSuperProfileOutputParamsEntity>(
            StoredProceduresName.SST2_APPROVE_REJECT_RDS_BUSINESS_PROPOSAL, data, true);
            return outputParams.ERROR;
        }

        public NotificationDataResponse sendBusinessProposalApprovalNotification(FilterSST2ApproveRejectRdsBusinessProposal data)
        {
            NotificationDataResponse? CommdataModel = new NotificationDataResponse();
            var (commData, outPut) = _spExecutor.ExecuteStoredProcedure<NotificationDataResponse, SST2ApproveRejectRdsSuperProfileOutputParamsEntity>(StoredProceduresName.SST2_GET_ROI_APPROVAL_REJECT_NOTIFICATION_DATA, data, false);
            if (commData != null && commData.Count > 0)
            {
                CommdataModel = commData.FirstOrDefault();
            }
            return CommdataModel ?? new NotificationDataResponse();
        }


        public List<SubStockistListResponseModel> GetSubStockistList(string? userType, string? userCode)
        {
            var filterData = new
            {
                USERTYPE = userType,
                USER_CODE = userCode
            };

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SubStockistListResponseModel, SPOutputParamsEntity>(
                "SST2_GET_DATA_VIEW_SUB_SUPER_PROFILE", filterData, false);

            return list ?? new List<SubStockistListResponseModel>();
        }


        public List<DraftListResponseModel> GetDraftList(string? userId)
        {
            return _context.RDS_SuperProfile
                .Where(x => x.FormStatus == 0 && x.CurrentStep > 0)
                .Select(x => new DraftListResponseModel
                {
                    rdsSuperProfileId = x.rdsSuperProfileId,
                    principalCo = x.principalCo,
                    rdsSuperName = x.rdsSuperName,
                    dateOfEntry = x.dateOfEntry,
                    currentStep = x.CurrentStep
                })
                .OrderByDescending(x => x.dateOfEntry)
                .ToList();
        }

        public bool DeleteDraft(int rdsSuperProfileId)
        {
            var draft = _context.RDS_SuperProfile.FirstOrDefault(x => x.rdsSuperProfileId == rdsSuperProfileId && x.FormStatus == 0);

            if (draft != null)
            {
                var businessDetails = _context.RDS_SuperProfile_CurrentBusinessDetails.Where(x => x.rdsSuperProfileId == rdsSuperProfileId);
                _context.RDS_SuperProfile_CurrentBusinessDetails.RemoveRange(businessDetails);

                var routes = _context.RDS_SuperProfile_RouteSubStockist.Where(x => x.rdsSuperProfileId == rdsSuperProfileId);
                _context.RDS_SuperProfile_RouteSubStockist.RemoveRange(routes);

                var docs = _context.RDS_SUPER_PROFILE_DOC.Where(x => x.RDSSUPERPROFILEID == rdsSuperProfileId);
                _context.RDS_SUPER_PROFILE_DOC.RemoveRange(docs);

                _context.RDS_SuperProfile.Remove(draft);
                return _context.SaveChanges() > 0;
            }
            return false;
        }

        public CreateFormDataResponse GetCreateFormData(string? soId, string? zoneState)
        {
            var response = new CreateFormDataResponse
            {
                StockistSys_Masters = new List<SubStockistSysMasterDto>(),
                Census_Towns = new List<CensusTownDto>(),
                RSDVMs = new List<RsdVmDto>()
            };

            var filterData1 = new { VIEW_TYPE = "CREATE", RDS_ID = 0, SO_ID = soId };
            var (masters, _) = _spExecutor.ExecuteStoredProcedure<SubStockistSysMasterDto, SPOutputParamsEntity>(
                "SST2_GET_SUB_DETAILS", filterData1, false);
            response.StockistSys_Masters = masters ?? new List<SubStockistSysMasterDto>();

            string? connStr = _context.Database.GetConnectionString();

            using (SqlConnection con = new SqlConnection(connStr))
            {
                con.Open();
                //string? query = "SELECT DISTINCT TOWN_NAME FROM TOWN_MAST_NEW(NOLOCK) WHERE ZONE_STATE = @ZONE_STATE";
                string? query = @"SELECT DISTINCT TOP 1000 TOWN_NAME 
                         FROM TOWN_MAST_NEW(NOLOCK) 
                         WHERE LTRIM(RTRIM(ZONE_STATE)) = LTRIM(RTRIM(@ZONE_STATE))
                         ORDER BY TOWN_NAME";
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ZONE_STATE", zoneState ?? "");
                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            response.Census_Towns.Add(new CensusTownDto { town_name = reader["TOWN_NAME"].ToString() });
                        }
                    }
                }
            }

            if (!string.IsNullOrEmpty(soId) && soId != "0")
            {
                var filterData3 = new { SO_ID = soId };
                var (rsds, _) = _spExecutor.ExecuteStoredProcedure<RsdVmDto, SPOutputParamsEntity>(
                    "SST2_REPLACED_RDS", filterData3, false);
                response.RSDVMs = rsds ?? new List<RsdVmDto>();
            }

            return response;
        }


        public List<SubStockistSysMasterDto> GetSuperDetails(int rds_id, string? soId)
        {
            var filterData = new
            {
                VIEW_TYPE = "CREATE",
                RDS_ID = rds_id,
                SO_ID = rds_id == 0 ? 0 : (string.IsNullOrEmpty(soId) ? 0 : Convert.ToInt32(soId))
            };

            var (masters, _) = _spExecutor.ExecuteStoredProcedure<SubStockistSysMasterDto, SPOutputParamsEntity>(
                "SST2_GET_SUB_DETAILS", filterData, false);

            return masters ?? new List<SubStockistSysMasterDto>();
        }


        public List<SuperSubDetailsDto> GetSuperSubAllData(string? soId, string? rdsId, string? chType)
        {
            var filterData = new
            {
                SO_ID = soId,
                RDS_ID = rdsId,
                CH_TYPE = chType,
                SUB_ID = "",
                VIEW_TYPE = "SUB"
            };

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SuperSubDetailsDto, SPOutputParamsEntity>(
                "SST2_GET_SUB_DETAILS_ALL",
                filterData,
                false
            );

            return list ?? new List<SuperSubDetailsDto>();
        }

        public string? SaveSubSuperProfile(SaveSubSuperProfileRequest request, string? loggedInUserId, string? userGroupCode, string? panFile, string? fssaiFile, string? bankFile, string? gstFile, string? ChangeMode = "Save")
        {
            try
            {
                int RDSProfileID = 0;
                string? finalSoId = loggedInUserId;

                int? ParseInt(string? val)
                {
                    if (string.IsNullOrWhiteSpace(val) || val.Equals("undefined", StringComparison.OrdinalIgnoreCase))
                        return null;
                    return int.TryParse(val, out int result) ? result : (int?)null;
                }

                decimal? ParseDecimal(string? val) => string.IsNullOrWhiteSpace(val) ? (decimal?)null : (decimal.TryParse(val, out decimal result) ? result : (decimal?)null);

                int.TryParse(request.rdsSuperName, out int superId);
                var newProfile = new SUB_SuperProfile
                {
                    rdsSuperProfileId = superId,
                    rdsSuperName = request.rdsSuperName,
                    principalCo = request.principalCo,
                    nameOfProp1 = request.nameOfProp1,
                    nameOfProp2 = request.nameOfProp2,
                    residenceAddress1 = request.residenceAddress1,
                    residenceAddress2 = request.residenceAddress2,
                    contactNo1 = request.contactNo1,
                    contactNo2 = request.contactNo2,
                    emailAddress = request.emailAddress,
                    closingDayId = ParseInt(request.closingDayId),
                    officeAddress = request.officeAddress,
                    pinCode = request.pinCode,
                    town = request.town,
                    district = request.district,
                    state = request.state,
                    townCode = request.townCode,
                    soName = request.soName,
                    populationOfTown = request.populationOfTown,
                    expectedMonthlyBusiness = ParseDecimal(request.expectedMonthlyBusiness),
                    nofMarketsLocalTown = ParseInt(request.nofMarketsLocalTown),
                    nofExTown = ParseInt(request.nofExTown),
                    nofRoutesLocalTown = ParseInt(request.nofRoutesLocalTown),
                    nofRoutesExTown = ParseInt(request.nofRoutesExTown),
                    totNofRoutes = request.totNofRoutes,
                    totNofMarkets = request.totNofMarkets,
                    godownAddress = request.godownAddress,
                    nofDeliveryUnit = ParseInt(request.nofDeliveryUnit),
                    secondaryOrderBillingSytem = ParseInt(request.secondaryOrderBillingSytem),
                    areaOfGodown = request.areaOfGodown,
                    dms = ParseInt(request.dms) ?? 0,
                    nonDms = ParseInt(request.nonDms) ?? 0,
                    unitDetailsMechanical = ParseInt(request.unitDetailsMechanical) ?? 0,
                    unitDetailsManual = ParseInt(request.unitDetailsManual) ?? 0,
                    scheduleDayOfPrimaryInvoicing = ParseInt(request.scheduleDayOfPrimaryInvoicing),
                    expectedNofInvoices = ParseInt(request.expectedNofInvoices),
                    valuePerOrder = ParseDecimal(request.valuePerOrder),
                    cbbPerOrder = ParseDecimal(request.cbbPerOrder),
                    areaOfOp = request.areaOfOp,
                    inventoryNormPlan = ParseInt(request.inventoryNormPlan),
                    marketCreditPlan = ParseInt(request.marketCreditPlan),
                    rdIvst = request.rdIvst,
                    nofDSIRSPlanned = ParseInt(request.nofDSIRSPlanned),
                    nofMandays = ParseInt(request.nofMandays),
                    asmComment = request.asmComment,
                    bmFeedback = request.bmFeedback,
                    yearOfEstablishment = ParseInt(request.yearOfEstablishment),
                    gst = request.gst,
                    woGST = request.woGST,
                    panCard = request.panCard,
                    fssai = request.fssai,
                    bankName = request.bankName,
                    branchName = request.branchName,
                    accNo = request.accNo,
                    ifsc = request.ifsc,
                    typeOfAC = ParseInt(request.typeOfAC),
                    paymentMode = ParseInt(request.paymentMode),
                    transitDay = ParseInt(request.transitDay),
                    typeOfOwnership = ParseInt(request.typeOfOwnership),
                    personIncharge = request.personIncharge,
                    mobileNofPersonIncharge = request.mobileNofPersonIncharge,
                    sourceOfFund = request.sourceOfFund,
                    branchAddress = request.branchAddress,
                    recommendedBy = ParseInt(request.recommendedBy) ?? 0,
                    approvedBy = ParseInt(request.approvedBy) ?? 0,
                    acceptedBy = ParseInt(request.acceptedBy) ?? 0,
                    unitDetails = ParseInt(request.unitDetails),
                    depot_id = request.depot_id,
                    start_date = request.start_date,
                    region = request.region,
                    price_list_id = request.price_list_id,
                    tax_category_list = request.tax_category_list,
                    so_head_qtr = request.so_head_qtr,
                    distanceFromSuper = ParseDecimal(request.distanceFromSuper),
                    replacementType = request.replacementType,
                    replacementRDS = request.replacementRDS ?? 0,
                    SUBCHANNELTYPE = ParseInt(request.SUBCHANNELTYPE),
                    sub_id = (request.sub_id),
                    soId = finalSoId,
                    UserCode = userGroupCode,
                    channel_Type = request.channel_Type,
                    dateOfEntry = request.dateOfEntry,
                    rdApproved = request.rdApproved,
                    townClass = request.townClass,
                    FST_USER_ENTRY_DATETIME = DateTime.Now,
                    SEC_USER_ENTRY_DATETIME = DateTime.Now,
                    THRD_USER_ENTRY_DATETIME = DateTime.Now
                };

                _context.SUB_SuperProfile.Add(newProfile);
                _context.SaveChanges();
                RDSProfileID = newProfile.subProfileId;

                if (request.distributorsList != null)
                {
                    foreach (var dst in request.distributorsList)
                    {
                        _context.SUB_SuperProfile_CurrentBusinessDetails.Add(new SUB_SuperProfile_CurrentBusinessDetails
                        {
                            subProfileId = RDSProfileID,
                            distributorForCompany = dst.distributorForCompany,
                            dateOfAppointment = dst.dateOfAppointment,
                            currentAvgMonthlyBusiness = ParseDecimal(dst.currentAvgMonthlyBusiness),
                            paymentTerm = dst.paymentTerm,
                            nofRoutes = dst.nofRoutes,
                            nofOutlets = dst.nofOutlets
                        });
                    }
                }

                if (request.SubStockist != null)
                {
                    foreach (var sub in request.SubStockist)
                    {
                        _context.SUB_SuperProfile_RouteSubStockist.Add(new SUB_SuperProfile_RouteSubStockist
                        {
                            subProfileId = RDSProfileID,
                            RDS_ID = sub.RDS_ID ?? 0,
                            SUB_ID = sub.SUB_ID ?? 0,
                            ROUTE_ID = (int?)(sub.ROUTE_ID ?? 0),
                            nameOfRouteSubStockist = sub.nameOfRouteSubStockist,
                            freqOfVisit = sub.freqOfVisit ?? 0,
                            distanceFromRDS = sub.distanceFromRDS,
                            expectedBusiness = sub.expectedBusiness,
                            outlets = sub.outlets,
                            routeType = string.IsNullOrEmpty(sub.routeType) ? "New" : sub.routeType
                        });
                    }
                }

                _context.SUB_SUPER_PROFILE_DOC.AddRange(
                    new SUB_SUPER_PROFILE_DOC { subProfileId = RDSProfileID, IMAGETYPE = "PAN", IMAGEPATH = panFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = RDSProfileID, IMAGETYPE = "FSSAI", IMAGEPATH = fssaiFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = RDSProfileID, IMAGETYPE = "BANK", IMAGEPATH = bankFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = RDSProfileID, IMAGETYPE = "GST", IMAGEPATH = gstFile ?? string.Empty }
                );

                _context.SaveChanges();

                //Saikat Mondal start
                var rdsNotificationRequest = new RdsNotificationRequest()
                {
                    Configuration = "",
                    User_Group_ID = userGroupCode,
                    UserID = loggedInUserId,
                    PageType = "SUBSuperProfile",
                    Action = newProfile.subProfileId > 0 ? "Edit" : "Create",
                    RDS_Super_ID = superId.ToString(),
                    New_RDS_Mail_ID = "",
                    RDS_Name = request.rdsSuperName


                };
                _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);

                return RDSProfileID.ToString();
            }
            catch (Exception ex)
            {
                return ex.InnerException != null ? $"Error: {ex.Message} | Inner: {ex.InnerException.Message}" : $"Error: {ex.Message}";
            }
        }
       public string? UpdateSubSuperProfile(SaveSubSuperProfileRequest request, string? loggedInUserId, string? userGroupCode, string? panFile, string? fssaiFile, string? bankFile, string? gstFile)
        {
            try
            {
                int targetId = request.subProfileId;

                if (targetId <= 0)
                {
                    return "Error: Invalid subProfileId for update.";
                }

                var existingProfile = _context.SUB_SuperProfile.Find(targetId);
                if (existingProfile == null)
                {
                    return $"Error: Record with ID {targetId} not found in database to update.";
                }

                string? finalSoId = loggedInUserId;

               
            

                _context.SUB_SuperProfile_CurrentBusinessDetails.RemoveRange(_context.SUB_SuperProfile_CurrentBusinessDetails.Where(x => x.subProfileId == targetId));
                _context.SUB_SuperProfile_RouteSubStockist.RemoveRange(_context.SUB_SuperProfile_RouteSubStockist.Where(x => x.subProfileId == targetId));

                string? oldPan = _context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == targetId && x.IMAGETYPE == "PAN").Select(x => x.IMAGEPATH).FirstOrDefault() ?? "";
                string? oldGst = _context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == targetId && x.IMAGETYPE == "GST").Select(x => x.IMAGEPATH).FirstOrDefault() ?? "";
                string? oldBank = _context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == targetId && x.IMAGETYPE == "BANK").Select(x => x.IMAGEPATH).FirstOrDefault() ?? "";
                string? oldFssai = _context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == targetId && x.IMAGETYPE == "FSSAI").Select(x => x.IMAGEPATH).FirstOrDefault() ?? "";

                _context.SUB_SUPER_PROFILE_DOC.RemoveRange(_context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == targetId));
                _context.SaveChanges();

                int? ParseInt(string? val)
                {
                    if (string.IsNullOrWhiteSpace(val) || val.Equals("undefined", StringComparison.OrdinalIgnoreCase))
                        return null;
                    return int.TryParse(val, out int result) ? result : (int?)null;
                }

                decimal? ParseDecimal(string? val) => string.IsNullOrWhiteSpace(val) ? (decimal?)null : (decimal.TryParse(val, out decimal result) ? result : (decimal?)null);

                int.TryParse(request.rdsSuperName, out int superId);

                existingProfile.rdsSuperProfileId = superId;
                existingProfile.rdsSuperName = request.rdsSuperName;
                existingProfile.principalCo = request.principalCo;
                existingProfile.nameOfProp1 = request.nameOfProp1;
                existingProfile.nameOfProp2 = request.nameOfProp2;
                existingProfile.residenceAddress1 = request.residenceAddress1;
                existingProfile.residenceAddress2 = request.residenceAddress2;
                existingProfile.contactNo1 = request.contactNo1;
                existingProfile.contactNo2 = request.contactNo2;
                existingProfile.emailAddress = request.emailAddress;
                existingProfile.closingDayId = ParseInt(request.closingDayId);
                existingProfile.officeAddress = request.officeAddress;
                existingProfile.pinCode = request.pinCode;
                existingProfile.town = request.town;
                existingProfile.district = request.district;
                existingProfile.state = request.state;
                existingProfile.townCode = request.townCode;
                existingProfile.soName = request.soName;
                existingProfile.populationOfTown = request.populationOfTown;
                existingProfile.expectedMonthlyBusiness = ParseDecimal(request.expectedMonthlyBusiness);
                existingProfile.nofMarketsLocalTown = ParseInt(request.nofMarketsLocalTown);
                existingProfile.nofExTown = ParseInt(request.nofExTown);
                existingProfile.nofRoutesLocalTown = ParseInt(request.nofRoutesLocalTown);
                existingProfile.nofRoutesExTown = ParseInt(request.nofRoutesExTown);
                existingProfile.totNofRoutes = request.totNofRoutes;
                existingProfile.totNofMarkets = request.totNofMarkets;
                existingProfile.godownAddress = request.godownAddress;
                existingProfile.nofDeliveryUnit = ParseInt(request.nofDeliveryUnit);
                existingProfile.secondaryOrderBillingSytem = ParseInt(request.secondaryOrderBillingSytem);
                existingProfile.areaOfGodown = request.areaOfGodown;
                existingProfile.dms = ParseInt(request.dms) ?? 0;
                existingProfile.nonDms = ParseInt(request.nonDms) ?? 0;
                existingProfile.unitDetailsMechanical = ParseInt(request.unitDetailsMechanical) ?? 0;
                existingProfile.unitDetailsManual = ParseInt(request.unitDetailsManual)??0;
                existingProfile.scheduleDayOfPrimaryInvoicing = ParseInt(request.scheduleDayOfPrimaryInvoicing);
                existingProfile.expectedNofInvoices = ParseInt(request.expectedNofInvoices);
                existingProfile.valuePerOrder = ParseDecimal(request.valuePerOrder);
                existingProfile.cbbPerOrder = ParseDecimal(request.cbbPerOrder);
                existingProfile.areaOfOp = request.areaOfOp;
                existingProfile.inventoryNormPlan = ParseInt(request.inventoryNormPlan);
                existingProfile.marketCreditPlan = ParseInt(request.marketCreditPlan);
                existingProfile.rdIvst = request.rdIvst;
                existingProfile.nofDSIRSPlanned = ParseInt(request.nofDSIRSPlanned);
                existingProfile.nofMandays = ParseInt(request.nofMandays);
                existingProfile.asmComment = request.asmComment;
                existingProfile.bmFeedback = request.bmFeedback;
                existingProfile.yearOfEstablishment = ParseInt(request.yearOfEstablishment);
                existingProfile.gst = request.gst;
                existingProfile.woGST = request.woGST;
                existingProfile.panCard = request.panCard;
                existingProfile.fssai = request.fssai;
                existingProfile.bankName = request.bankName;
                existingProfile.branchName = request.branchName;
                existingProfile.accNo = request.accNo;
                existingProfile.ifsc = request.ifsc;
                existingProfile.typeOfAC = ParseInt(request.typeOfAC);
                existingProfile.paymentMode = ParseInt(request.paymentMode);
                existingProfile.transitDay = ParseInt(request.transitDay);
                existingProfile.typeOfOwnership = ParseInt(request.typeOfOwnership);
                existingProfile.personIncharge = request.personIncharge;
                existingProfile.mobileNofPersonIncharge = request.mobileNofPersonIncharge;
                existingProfile.sourceOfFund = request.sourceOfFund;
                existingProfile.branchAddress = request.branchAddress;
                existingProfile.recommendedBy = ParseInt(request.recommendedBy)??0;
                existingProfile.approvedBy = ParseInt(request.approvedBy)??0;
                existingProfile.acceptedBy = ParseInt(request.acceptedBy)??0;
                existingProfile.unitDetails = ParseInt(request.unitDetails);
                existingProfile.depot_id = request.depot_id;
                existingProfile.start_date = request.start_date;
                existingProfile.region = request.region;
                existingProfile.price_list_id = request.price_list_id;
                existingProfile.tax_category_list = request.tax_category_list;
                existingProfile.so_head_qtr = request.so_head_qtr;
                existingProfile.distanceFromSuper = ParseDecimal(request.distanceFromSuper);
                existingProfile.replacementType = (request.replacementType);
                existingProfile.SUBCHANNELTYPE = ParseInt(request.SUBCHANNELTYPE);
                existingProfile.sub_id = (request.sub_id);

                existingProfile.soId = finalSoId;

                existingProfile.UserCode = userGroupCode;
                existingProfile.channel_Type = request.channel_Type;
                existingProfile.dateOfEntry = request.dateOfEntry;
                existingProfile.rdApproved = request.rdApproved;
                existingProfile.townClass = request.townClass;
                existingProfile.FST_USER_ENTRY_DATETIME = DateTime.Now;

                existingProfile.SEC_USER_GROUP_CODE = null;
                existingProfile.SEC_USER_CODE = null;
                existingProfile.SEC_USER_ENTRY_STATUS = null;
                existingProfile.SEC_USER_REMARKS = null;
                existingProfile.SEC_USER_ENTRY_DATETIME = DateTime.Now;

                existingProfile.THRD_USER_GROUP_CODE = null;
                existingProfile.THRD_USER_CODE = null;
                existingProfile.THRD_USER_ENTRY_STATUS = null;
                existingProfile.THRD_USER_REMARKS = null;
                existingProfile.THRD_USER_ENTRY_DATETIME = DateTime.Now;

                _context.SaveChanges();

                int length = 0;
                if (request.distributorsList != null)
                {
                    foreach (var dst in request.distributorsList)
                    {
                        length++;
                        _context.SUB_SuperProfile_CurrentBusinessDetails.Add(new SUB_SuperProfile_CurrentBusinessDetails
                        {
                            subProfileId = targetId,
                            distributorForCompany = dst.distributorForCompany,
                            dateOfAppointment = dst.dateOfAppointment,
                            currentAvgMonthlyBusiness = ParseDecimal(dst.currentAvgMonthlyBusiness),
                            paymentTerm = dst.paymentTerm,
                            nofRoutes = dst.nofRoutes,
                            nofOutlets = dst.nofOutlets
                        });
                    }
                }

            

                if (request.SubStockist != null)
                {
                    foreach (var sub in request.SubStockist)
                    {
                     
                        _context.SUB_SuperProfile_RouteSubStockist.Add(new SUB_SuperProfile_RouteSubStockist
                        {
                            subProfileId = targetId,
                            RDS_ID = sub.RDS_ID ?? 0,
                            SUB_ID = sub.SUB_ID ?? 0,
                            ROUTE_ID = (int?)(sub.ROUTE_ID ?? 0),
                            nameOfRouteSubStockist = sub.nameOfRouteSubStockist,
                            freqOfVisit = sub.freqOfVisit ?? 0,
                            distanceFromRDS = sub.distanceFromRDS,
                            expectedBusiness = sub.expectedBusiness,
                            outlets = sub.outlets,
                            routeType = string.IsNullOrEmpty(sub.routeType) ? "New" : sub.routeType
                        });
                    }
                }

                _context.SUB_SUPER_PROFILE_DOC.AddRange(
                    new SUB_SUPER_PROFILE_DOC { subProfileId = targetId, IMAGETYPE = "PAN", IMAGEPATH = string.IsNullOrEmpty(panFile) ? oldPan : panFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = targetId, IMAGETYPE = "FSSAI", IMAGEPATH = string.IsNullOrEmpty(fssaiFile) ? oldFssai : fssaiFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = targetId, IMAGETYPE = "BANK", IMAGEPATH = string.IsNullOrEmpty(bankFile) ? oldBank : bankFile },
                    new SUB_SUPER_PROFILE_DOC { subProfileId = targetId, IMAGETYPE = "GST", IMAGEPATH = string.IsNullOrEmpty(gstFile) ? oldGst : gstFile ?? string.Empty }
                );

                _context.SaveChanges();
                

                //Saikat Mondal start 
                var rdsNotificationRequest = new RdsNotificationRequest()
                {
                    Configuration = "",
                    User_Group_ID = userGroupCode,
                    UserID = loggedInUserId,
                    PageType = "SUBSuperProfile",
                    Action =  "Edit",
                    RDS_Super_ID = superId.ToString(),
                    New_RDS_Mail_ID = "",
                    RDS_Name = request.principalCo

                };
                _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                return targetId.ToString();

            }
            catch (Exception ex)
            {
                return ex.InnerException != null ? $"Error: {ex.Message} | Inner: {ex.InnerException.Message}" : $"Error: {ex.Message}";
            }
        }

        //APPROVE_REJECT_SUB_SUPER_PROFILE
        public async Task<IEnumerable<dynamic>> ApproveRejectSubSuperProfile(
         ApproveRejectDataRequest request)
        {
                        try
                        {
                            using var connection = new SqlConnection(_connectionString);
                            await connection.OpenAsync();

                            var approverLevel = await connection.QueryFirstOrDefaultAsync<int?>(
                                "SELECT TOP 1 SL_NO FROM [dbo].[VW_HIERARCHY] WHERE ID = @HierarchyId",
                                new { HierarchyId = request.USP_GROUP_CODE });

                            var parameters = new DynamicParameters();
                            parameters.Add("@USP_USER_ID", request.USP_USER_ID);
                            parameters.Add("@USP_USER_IDN", request.USP_USER_IDN);
                            parameters.Add("@APPROVED", request._approved, DbType.Boolean);
                            parameters.Add("@REMARKS", request._remarks);
                            parameters.Add("@ID", request._id);
                            parameters.Add("@APPROVER_LEVEL", approverLevel);
                            parameters.Add("@ERROR", dbType: DbType.String,
                                           direction: ParameterDirection.Output, size: -1);

                            await connection.ExecuteAsync(
                                StoredProceduresName.SST2_APPROVE_REJECT_SUB_SUPER_PROFILE,
                                parameters,
                                commandType: CommandType.StoredProcedure);

                            var error = parameters.Get<string>("@ERROR");
                            var isSuccess = string.Equals(error, "Success", StringComparison.OrdinalIgnoreCase);

                            // Send mail only after successful save
                            if (isSuccess)
                            {
                                try
                                {
                                    var rdsNotificationRequest = new RdsNotificationRequest()
                                    {
                                        Configuration = "",
                                        User_Group_ID = request.USP_GROUP_CODE,
                                        UserID = request.USP_USER_ID.ToString(),
                                        PageType = "SUBSuperProfile",
                                        Action = request._approved == 0 ? "Reject" : "Approve",
                                        RDS_Super_ID = request.USP_USER_IDN.ToString(),
                                        New_RDS_Mail_ID = ""
                                    };
                                    await _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                                }
                                catch (Exception mailEx)
                                {
                                    // Approval is already committed; don't fail the request because of mail
                                    return new List<dynamic>
                            {
                                new { Success = true, Message = "Saved, but mail failed: " + mailEx.Message }
                            };
                                }
                            }

                            return new List<dynamic>
                    {
                        new { Success = isSuccess, Message = error }
                    };
                        }
                        catch (Exception ex)
                        {
                            return new List<dynamic>
                    {
                        new { Success = false, Message = ex.Message }
                    };
            }
        }



        public SUB_SuperProfileVM GetProfileById(int id, string? soId, string? userName, string? zoneState)
        {
            var profile = _context.SUB_SuperProfile.FirstOrDefault(x => x.subProfileId == id);
            if (profile == null) return new SUB_SuperProfileVM();

            var vm = new SUB_SuperProfileVM
            {
                subProfileId = profile.subProfileId,
                rdsSuperProfileId = profile.rdsSuperProfileId,
                soId = profile.soId,
                start_date = profile.start_date,
                region = profile.region,
                depot_id = profile.depot_id,
                price_list_id = profile.price_list_id,
                tax_category_list = profile.tax_category_list,
                so_head_qtr = profile.so_head_qtr,
                principalCo = profile.principalCo,
                rdsSuperName = profile.rdsSuperName,
                nameOfProp1 = profile.nameOfProp1,
                nameOfProp2 = profile.nameOfProp2,
                residenceAddress1 = profile.residenceAddress1,
                residenceAddress2 = profile.residenceAddress2,
                contactNo1 = profile.contactNo1,
                contactNo2 = profile.contactNo2,
                emailAddress = profile.emailAddress,
                closingDayId = profile.closingDayId?.ToString(),
                officeAddress = profile.officeAddress,
                pinCode = profile.pinCode,
                town = profile.town,
                district = profile.district,
                state = profile.state,
                townCode = profile.townCode,
                soName = profile.soName,
                populationOfTown = profile.populationOfTown,
                expectedMonthlyBusiness = profile.expectedMonthlyBusiness?.ToString(),
                nofMarketsLocalTown = profile.nofMarketsLocalTown?.ToString(),
                nofExTown = profile.nofExTown?.ToString(),
                nofRoutesLocalTown = profile.nofRoutesLocalTown?.ToString(),
                nofRoutesExTown = profile.nofRoutesExTown?.ToString(),
                totNofRoutes = profile.totNofRoutes?.ToString(),
                totNofMarkets = profile.totNofMarkets?.ToString(),
                godownAddress = profile.godownAddress,
                nofDeliveryUnit = profile.nofDeliveryUnit?.ToString(),
                secondaryOrderBillingSytem = profile.secondaryOrderBillingSytem?.ToString(),
                areaOfGodown = profile.areaOfGodown,
                dms = profile.dms?.ToString(),
                nonDms = profile.nonDms?.ToString(),
                scheduleDayOfPrimaryInvoicing = profile.scheduleDayOfPrimaryInvoicing?.ToString(),
                expectedNofInvoices = profile.expectedNofInvoices?.ToString(),
                valuePerOrder = profile.valuePerOrder?.ToString(),
                cbbPerOrder = profile.cbbPerOrder?.ToString(),
                areaOfOp = profile.areaOfOp,
                inventoryNormPlan = profile.inventoryNormPlan?.ToString(),
                marketCreditPlan = profile.marketCreditPlan?.ToString(),
                rdIvst = profile.rdIvst ?? false,
                nofDSIRSPlanned = profile.nofDSIRSPlanned?.ToString(),
                nofMandays = profile.nofMandays?.ToString(),
                asmComment = profile.asmComment,
                bmFeedback = profile.bmFeedback,
                yearOfEstablishment = profile.yearOfEstablishment?.ToString(),
                gst = profile.gst,
                woGST = profile.woGST ?? 0,
                panCard = profile.panCard,
                fssai = profile.fssai,
                bankName = profile.bankName,
                branchName = profile.branchName,
                accNo = profile.accNo,
                ifsc = profile.ifsc,
                typeOfAC = profile.typeOfAC?.ToString(),
                paymentMode = profile.paymentMode?.ToString(),
                transitDay = profile.transitDay?.ToString(),
                typeOfOwnership = profile.typeOfOwnership?.ToString(),
                personIncharge = profile.personIncharge,
                mobileNofPersonIncharge = profile.mobileNofPersonIncharge,
                sourceOfFund = profile.sourceOfFund,
                branchAddress = profile.branchAddress,
                unitDetails = profile.unitDetails?.ToString(),
                townClass = profile.townClass,
                distanceFromSuper = profile.distanceFromSuper?.ToString(),
                replacementType = profile.replacementType ?? 0,
                replacementRDS = profile.replacementRDS ?? 0,
                sub_id = profile.sub_id ?? 0,
                dateOfEntry = profile.dateOfEntry ?? DateTime.Now,
                rdApproved = profile.rdApproved ?? false,
                channel_Type = profile.channel_Type ?? 0,
                SUBCHANNELTYPE = profile.SUBCHANNELTYPE?.ToString(),

                SEC_USER_CODE = profile.SEC_USER_CODE,
                SEC_USER_GROUP_CODE = profile.SEC_USER_GROUP_CODE,
                SEC_USER_ENTRY_STATUS = profile.SEC_USER_ENTRY_STATUS,
                SEC_USER_ENTRY_DATETIME = profile.SEC_USER_ENTRY_DATETIME,
                SEC_USER_REMARKS = profile.SEC_USER_REMARKS,
                THRD_USER_CODE = profile.THRD_USER_CODE,
                THRD_USER_GROUP_CODE = profile.THRD_USER_GROUP_CODE,
                THRD_USER_ENTRY_STATUS = profile.THRD_USER_ENTRY_STATUS,
                THRD_USER_ENTRY_DATETIME = profile.THRD_USER_ENTRY_DATETIME,
                THRD_USER_REMARKS = profile.THRD_USER_REMARKS,
                UserCode= profile.UserCode
            };

            vm.distributorsList = _context.SUB_SuperProfile_CurrentBusinessDetails
                .Where(x => x.subProfileId == id)
                .Select(x => new DistributorViewDto
                {
                    distributorForCompany = x.distributorForCompany,
                    dateOfAppointment = x.dateOfAppointment,
                    currentAvgMonthlyBusiness = x.currentAvgMonthlyBusiness,
                    paymentTerm = x.paymentTerm,
                    nofRoutes = x.nofRoutes,
                    nofOutlets = x.nofOutlets
                }).ToList();

            vm.SubStockist = _context.SUB_SuperProfile_RouteSubStockist
                .Where(x => x.subProfileId == id)
                .Select(x => new SubStockistViewDto
                {
                    RDS_ID = x.RDS_ID,
                    SUB_ID = x.SUB_ID,
                    ROUTE_ID = x.ROUTE_ID,
                    nameOfRouteSubStockist = x.nameOfRouteSubStockist,
                    freqOfVisit = x.freqOfVisit,
                    distanceFromRDS = x.distanceFromRDS,
                    expectedBusiness = x.expectedBusiness,
                    outlets = x.outlets,
                    routeType = x.routeType
                }).ToList();

            var docs = _context.SUB_SUPER_PROFILE_DOC.Where(x => x.subProfileId == id).ToList();
            vm.img_PAN = docs.FirstOrDefault(d => d.IMAGETYPE == "PAN")?.IMAGEPATH;
            vm.img_FSSAI = docs.FirstOrDefault(d => d.IMAGETYPE == "FSSAI")?.IMAGEPATH;
            vm.img_BANK = docs.FirstOrDefault(d => d.IMAGETYPE == "BANK")?.IMAGEPATH;
            vm.img_GST = docs.FirstOrDefault(d => d.IMAGETYPE == "GST")?.IMAGEPATH;

            string? townQuery = userName?.ToUpper() == "BISKFARM"
                ? "SELECT DISTINCT TOWN_NAME FROM TOWN_MAST_NEW WHERE TOWN_NAME = @TownName"
                : "SELECT DISTINCT TOWN_NAME FROM TOWN_MAST_NEW WHERE ZONE_STATE = (SELECT DISTINCT ZONE_STATE FROM BM_ASM_SO_MAST WHERE SO_ID = @SoId)";

            vm.census_Towns = _context.TOWN_MAST_NEW
                .FromSqlRaw(townQuery,
                    new Microsoft.Data.SqlClient.SqlParameter("@TownName", profile.town ?? ""),
                    new Microsoft.Data.SqlClient.SqlParameter("@SoId", profile.soId ?? "0"))
                .Select(x => new CensusTownViewDto { town_name = x.Town_Name })
                .ToList();

            using var connection = _context.Database.GetDbConnection();
            if (connection.State != System.Data.ConnectionState.Open) connection.Open();

            using var cmd1 = new Microsoft.Data.SqlClient.SqlCommand("SST2_GET_SUB_DETAILS", (Microsoft.Data.SqlClient.SqlConnection)connection);
            cmd1.CommandType = System.Data.CommandType.StoredProcedure;
            cmd1.Parameters.AddWithValue("@VIEW_TYPE", "VIEW");
            cmd1.Parameters.AddWithValue("@RDS_ID", profile.rdsSuperProfileId);
            cmd1.Parameters.AddWithValue("@SO_ID", (object?)profile.soId ?? "0");

            using var reader1 = cmd1.ExecuteReader();
            var stockistMasters = new List<SubStockistSysMasterViewDto>();
            while (reader1.Read())
            {
                stockistMasters.Add(new SubStockistSysMasterViewDto
                {
                    rds_id = Convert.ToInt32(reader1["RDS_ID"]),
                    rds_name = reader1["RDS_NAME"].ToString(),
                    start_date = Convert.ToDateTime(reader1["START_DATE"]),
                    region = reader1["REGION"].ToString(),
                    depot_id = Convert.ToInt32(reader1["depot_id"]),
                    price_list_id = reader1["price_list_id"] != DBNull.Value ? Convert.ToInt32(reader1["price_list_id"]) : 0,
                    tax_category_list = reader1["tax_category_list"].ToString(),
                    so_head_qtr = reader1["so_head_qtr"].ToString()
                });
            }
            vm.StockistSys_Masters = stockistMasters;
            reader1.Close();

            using var cmd2 = new Microsoft.Data.SqlClient.SqlCommand("SST2_REPLACED_RDS", (Microsoft.Data.SqlClient.SqlConnection)connection);
            cmd2.CommandType = System.Data.CommandType.StoredProcedure;
            cmd2.Parameters.AddWithValue("@SO_ID", (object?)profile.soId ?? "0");

            using var reader2 = cmd2.ExecuteReader();
            var rsdVMs = new List<RsdVmViewDto>();
            while (reader2.Read())
            {
                rsdVMs.Add(new RsdVmViewDto
                {
                    RSD_ID = Convert.ToInt32(reader2["RDS_ID"]),
                    RSD_NAME = reader2["RDS_NAME"].ToString(),
                    SUPER_TAG = reader2["SUPER_TAG"].ToString()
                });
            }
            vm.RSDVMs = rsdVMs;
            reader2.Close();

            using var cmd3 = new Microsoft.Data.SqlClient.SqlCommand("SST2_GET_SUB_DETAILS_ALL", (Microsoft.Data.SqlClient.SqlConnection)connection);
            cmd3.CommandType = System.Data.CommandType.StoredProcedure;
            cmd3.Parameters.AddWithValue("@SO_ID", (object?)profile.soId ?? "0");
            cmd3.Parameters.AddWithValue("@RDS_ID", profile.rdsSuperProfileId);
            cmd3.Parameters.AddWithValue("@CH_TYPE", (object?)profile.SUBCHANNELTYPE ?? "0");
            cmd3.Parameters.AddWithValue("@SUB_ID", DBNull.Value);
            cmd3.Parameters.AddWithValue("@VIEW_TYPE", "SUB");

            using var reader3 = cmd3.ExecuteReader();
            var superSubDetails = new List<SuperSubDetailsViewDto>();
            while (reader3.Read())
            {
                superSubDetails.Add(new SuperSubDetailsViewDto
                {
                    SO_ID = Convert.ToInt32(reader3["SO_ID"]),
                    RDS_ID = Convert.ToInt32(reader3["RDS_ID"]),
                    RDS_IDSUB = Convert.ToInt32(reader3["RDS_IDSUB"]),
                    RDS_NAMESUB = reader3["RDS_NAMESUB"].ToString(),
                    NAMEOFPROP1 = reader3["NAMEOFPROP1"].ToString(),
                    NAMEOFPROP2 = reader3["NAMEOFPROP2"].ToString(),
                    RDS_ADDR1 = reader3["RDS_ADDR1"].ToString(),
                    ADDRESS = reader3["ADDRESS"] != DBNull.Value ? reader3["ADDRESS"].ToString() : "",
                    CONTACTNO1 = reader3["CONTACTNO1"].ToString(),
                    CONTACTNO2 = reader3["CONTACTNO2"].ToString(),
                    CREATION_DATE = Convert.ToDateTime(reader3["CREATION_DATE"]),
                    DISTANCEFROMSUPER = Convert.ToDecimal(reader3["SUPER_DIST"]),
                    OFFICEADDRESS = reader3["OFFICEADDRESS"].ToString(),
                    PIN_CODE = reader3["PIN_CODE"].ToString(),
                    DISTRICT = reader3["DISTRICT"].ToString(),
                    TOWN = reader3["TOWN"].ToString(),
                    STATE = reader3["STATE"].ToString(),
                    TOWNCODE = reader3["TOWNCODE"].ToString()
                });
            }
            vm.superSubDetails = superSubDetails;
            reader3.Close();

            return vm;
        }
        public List<SubRouteDetailsDto> GetSuperSubAllDataRoute(int rdsId, int subId, string? soId)
        {
            var filterData = new
            {
                SO_ID = soId,
                RDS_ID = rdsId,
                SUB_ID = subId,
                VIEW_TYPE = "SUB1"
            };

            var (routes, _) = _spExecutor.ExecuteStoredProcedure<SubRouteDetailsDto, SPOutputParamsEntity>(
                "SST2_GET_SUB_DETAILS_ALL", filterData, false);

            return routes ?? new List<SubRouteDetailsDto>();
        }

        public string? CheckDuplicatePinCode(string? pinCode)
        {
            string? ret = "0";
            try
            {
                string? connStr = _context.Database.GetConnectionString();
                using (SqlConnection con = new SqlConnection(connStr))
                {
                    con.Open();
                    using (SqlCommand cmd = new SqlCommand("SST2_CHECK_FOR_DUPLICATE_PINCODE", con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@PIN_CODE", pinCode);

                        var result = cmd.ExecuteScalar();
                        ret = result != null ? result.ToString() : "0";
                    }
                }
            }
            catch (Exception ex)
            {
                ret = ex.Message;
            }
            return ret;
        }

        public string ApproveRejectSubStockist(
            int subProfileId,
            int approved,
            string remarks,
            string userType,
            string USP_USER_ID,
            string USP_USER_IDN)
                {
            using var connection = new SqlConnection(_connectionString);
            connection.Open();

            // Get Approver Level
            var approverLevel = connection.QueryFirstOrDefault<int?>(
                @"SELECT TOP 1 SL_NO
          FROM [dbo].[VW_HIERARCHY]
          WHERE ID = @HierarchyId",
                new
                {
                    HierarchyId = userType
                });

            // If Approver Level is not found
            if (!approverLevel.HasValue)
            {
                return $"Approver level not found for user type: {userType}";
            }

            var parameters = new DynamicParameters();

            parameters.Add("@USP_USER_ID", USP_USER_ID);

            parameters.Add(
                "@USP_USER_IDN",
                string.IsNullOrWhiteSpace(USP_USER_IDN) ? "1999999999" : USP_USER_IDN);

            parameters.Add(
                "@APPROVED",
                approved,
                DbType.Int32);

            parameters.Add(
                "@REMARKS",
                remarks ?? string.Empty);

            parameters.Add(
                "@ID",
                subProfileId,
                DbType.Int32);

            parameters.Add(
                "@APPROVER_LEVEL",
                approverLevel.Value,
                DbType.Int32);

            parameters.Add(
                "@ERROR",
                dbType: DbType.String,
                direction: ParameterDirection.Output,
                size: -1);

            connection.Execute(
                StoredProceduresName.SST2_APPROVE_REJECT_SUB_SUPER_PROFILE,
                parameters,
                commandType: CommandType.StoredProcedure);

            var error = parameters.Get<string>("@ERROR");

            var rdsNotificationRequest = new RdsNotificationRequest
            {
                Configuration = "",
                User_Group_ID = userType,
                UserID = USP_USER_ID,
                PageType = "SUBSuperProfile",
                Action = approved == 1 ? "Approve" : "Reject",
                RDS_Super_ID = subProfileId.ToString(),
                New_RDS_Mail_ID = ""
            };

             _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);

            return string.IsNullOrEmpty(error) ? "Success" : error;
        }

        //Saikat Mondal start
        public async Task<IEnumerable<dynamic>> GetRdsListBySoId(
              int soID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@SO_ID", soID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GetRdsListBySoId,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public string SaveInfraRoiData(DataTable dt, string userGroupCode, string userId)
        {
            string resultStr = "";

            var conn = (SqlConnection)_context.Database.GetDbConnection();

            if (conn.State != ConnectionState.Open)
                conn.Open();

            using (SqlCommand cmd = new SqlCommand("SST2_INSERT_UPDATE_INFRA_ROI_TEST", conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@DT", dt);
                cmd.Parameters.AddWithValue("@USER_GROUP_CODE", userGroupCode);
                cmd.Parameters.AddWithValue("@USER_ID", userId);

                var outParam = new SqlParameter("@ERROR", SqlDbType.VarChar, 8000)
                {
                    Direction = ParameterDirection.Output
                };

                cmd.Parameters.Add(outParam);

                cmd.ExecuteNonQuery();

                resultStr = Convert.ToString(outParam.Value);
            }

            return resultStr;
        }


        public async Task<string> SaveInfraRoiDataAsync(DataTable dt, string userGroupCode, string userId, CancellationToken ct = default)
        {
            var conn = (SqlConnection)_context.Database.GetDbConnection();
            bool openedHere = conn.State != ConnectionState.Open;

            if (openedHere)
                await conn.OpenAsync(ct);

            try
            {
                await using var cmd = new SqlCommand("llllSST2_INSERT_UPDATE_INFRA_ROI", conn)
                {
                    CommandType = CommandType.StoredProcedure,
                    CommandTimeout = 300   // background job: allow a long-running SP (default is 30s)
                };

                cmd.Parameters.Add(new SqlParameter("@DT", SqlDbType.Structured) { Value = dt });
                // If SQL complains about the table type, add: TypeName = "dbo.YourTableType"

                cmd.Parameters.AddWithValue("@USER_GROUP_CODE", userGroupCode);
                cmd.Parameters.AddWithValue("@USER_ID", userId);

                var outParam = new SqlParameter("@ERROR", SqlDbType.VarChar, 8000)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(outParam);

                await cmd.ExecuteNonQueryAsync(ct);

                return Convert.ToString(outParam.Value) ?? string.Empty;
            }
            finally
            {
                if (openedHere)
                    await conn.CloseAsync();
            }
        }


        public async Task<SaveDSResponse> taggedRDSTrasnferReplacement(
            int profile_rds_id, int tagged_RDS_ID)
            {
            try
            {
                using var connection = new SqlConnection(_connectionString);

                var parameters = new DynamicParameters();
                parameters.Add("@RDS_ONB_ID", profile_rds_id, DbType.Int32);
                parameters.Add("@ACT_RDS_ID", tagged_RDS_ID, DbType.Int32);
                parameters.Add("@ERROR", dbType: DbType.String, size: -1,   // VARCHAR(MAX)
                               direction: ParameterDirection.Output);

                await connection.OpenAsync();

                // The SP returns no result set, only the @ERROR OUT param,
                // so use ExecuteAsync instead of QueryFirstOrDefaultAsync
                await connection.ExecuteAsync(
                    StoredProceduresName.SST2_TRASNFER_REPLACEMENT_RDS,
                    parameters,
                    commandType: CommandType.StoredProcedure);

                var message = parameters.Get<string>("@ERROR");

                if (string.IsNullOrWhiteSpace(message))
                {
                    return new SaveDSResponse
                    {
                        Success = false,
                        Message = "No response received from database."
                    };
                }

                return new SaveDSResponse
                {
                    Success = message.Equals("success", StringComparison.OrdinalIgnoreCase),
                    Message = message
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
        //Saikat Mondal end

        public DataTable GetInfraRoiData(string monthNo, string yearNo, string userGroupCode, string userId)
        {
            DataTable dt = new DataTable();
            var connection = _context.Database.GetDbConnection();
            bool needsClose = connection.State != ConnectionState.Open;

            if (needsClose) connection.Open();

            using (var cmd = connection.CreateCommand())
            {
                cmd.CommandText = "SST2_GEN_INFRA_ROI_SHEET";
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.CommandTimeout = 0;

                void AddParam(string name, object value)
                {
                    var p = cmd.CreateParameter();
                    p.ParameterName = name;
                    p.Value = value ?? DBNull.Value;
                    cmd.Parameters.Add(p);
                }

                AddParam("@ACTION", "VIEW");
                AddParam("@MON_NO", monthNo);
                AddParam("@YEAR_NO", yearNo);
                AddParam("@PARAM_UPTO", userGroupCode);
                AddParam("@ID", userId);

                using (var reader = cmd.ExecuteReader())
                {
                    dt.Load(reader);
                }
            }

            if (needsClose) connection.Close();
            return dt;
        }

        //Saikat start
        public async Task<IEnumerable<dynamic>> GetProcPageConfigInfraSubsidy(string PAGE_CODE)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@PAGE_CODE", PAGE_CODE);
            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GET_PROC_PAGE_PERIOD_CONFIG,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        //Saikat end
    }
}
