using Azure.Core;

using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.WebApi.Controllers.Base;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using System;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RDSOnboardingController : BaseController
    {
        private readonly IConfiguration _configuration;
        private readonly IRDSOnboardingService _iRDSOnboardingService;

        /// <summary>
        /// Initializes a new instance of the <see cref="RDSOnboardingController"/> class.
        /// </summary>
        public RDSOnboardingController(IConfiguration configuration, IRDSOnboardingService iRDSOnboardingService)
        {
            _configuration = configuration;
            _iRDSOnboardingService = iRDSOnboardingService;
        }

        /// <summary>
        /// Deletes exit form data for a given RDS Super Profile ID.
        /// </summary>
        [HttpDelete]
        [Authorize]
        [Route("DeleteExitFormData")]
        public IActionResult DeleteExitFormData([FromQuery] int rdsSuperProfileId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.DeleteExitFormData(rdsSuperProfileId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves exit form data for an RDS Super Profile.
        /// </summary>
        [HttpPost]
        [Route("SaveExitFormData")]
        [Authorize]
        public IActionResult SaveExitFormData([FromBody] RDSSuperExitFormRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.SaveExitFormData(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves RDS Super Profile form data with uploaded documents.
        /// </summary>
        [HttpPost]
        [Route("SaveRDSSuperProfileFormData")]
        [Authorize]
        public IActionResult SaveRDSSuperProfileFormData([FromForm] RDSSuperProfileFormRequests Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var options = new JsonSerializerOptions
                {
                    NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.AllowReadingFromString,
                    PropertyNameCaseInsensitive = true
                };

                options.Converters.Add(new EmptyStringToNullConverter<int>());
                options.Converters.Add(new EmptyStringToNullConverter<long>());
                options.Converters.Add(new EmptyStringToNullConverter<decimal>());
                options.Converters.Add(new EmptyStringToNullConverter<double>());

                var RDSSuperProfileFormRequest = JsonSerializer.Deserialize<RDSSuperProfileFormRequest>(Data.rDSSuperProfileFormRequest, options);

                List<RDSSUPER_PROFILE_DOC> rDSSUPER_PROFILE_DOCList = new List<RDSSUPER_PROFILE_DOC>();

                if (Data.PAN != null)
                {
                    string PANFileName = this.UploadFileRDSSuperProfile(Data.PAN);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCPAN = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "PAN",
                        IMAGEPATH = PANFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCPAN);
                }

                if (Data.FSSAI != null && Data.GST != null && Data.BANK != null && Data.DOC != null)
                {
                    string FSSAIFileName = this.UploadFileRDSSuperProfile(Data.FSSAI);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCFSSAI = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "FSSAI",
                        IMAGEPATH = FSSAIFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCFSSAI);

                    string GSTFileName = this.UploadFileRDSSuperProfile(Data.GST);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCGST = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "GST",
                        IMAGEPATH = GSTFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCGST);
                }

                if (Data.GST != null)
                {
                    string GSTFileName = this.UploadFileRDSSuperProfile(Data.GST);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCGST = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "GST",
                        IMAGEPATH = GSTFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCGST);
                }

                if (Data.BANK != null)
                {
                    string BANKFileName = this.UploadFileRDSSuperProfile(Data.BANK);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCBANK = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "BANK",
                        IMAGEPATH = BANKFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCBANK);
                }

                if (Data.DOC != null)
                {
                    string DOCFileName = this.UploadFileRDSSuperProfile(Data.DOC);
                    RDSSUPER_PROFILE_DOC rDSSUPER_PROFILE_DOCBANKName = new RDSSUPER_PROFILE_DOC()
                    {
                        IMAGETYPE = "DOC",
                        IMAGEPATH = DOCFileName
                    };
                    rDSSUPER_PROFILE_DOCList.Add(rDSSUPER_PROFILE_DOCBANKName);
                }

                result = _iRDSOnboardingService.SaveRDSSuperProfileFormRequestData(RDSSuperProfileFormRequest, rDSSUPER_PROFILE_DOCList);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Uploads a file for RDS Super Profile and stores it in the server.
        /// </summary>
        private string UploadFileRDSSuperProfile(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return null;

            string rootUploadPath = Path.Combine(Directory.GetCurrentDirectory(), "UploadedFiles");
            string monthlyFolder = DateTime.Now.ToString("yyyy-MM");
            string uploadPath = Path.Combine(rootUploadPath, monthlyFolder);

            if (!Directory.Exists(uploadPath))
                Directory.CreateDirectory(uploadPath);

            string fileExtension = Path.GetExtension(file.FileName);
            string uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
            string fullPath = Path.Combine(uploadPath, uniqueFileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                file.CopyTo(stream);
            }

            string relativePath = Path.Combine(monthlyFolder, uniqueFileName).Replace("\\", "/");
            return relativePath;
        }

        /// <summary>
        /// Retrieves all RDS Super Profiles based on filter data.
        /// </summary>
        [HttpPost]
        [Route("getAllRDSSuperProfileList")]
        [Authorize]
        public IActionResult getAllRDSSuperProfileList(FilterSST2GetDataViewRdsSuperProfileEntityModel filterdata)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<SST2GetDataViewRdsSuperProfileListResponseModel> dataList = _iRDSOnboardingService.getAllRDSSuperProfileList(filterdata);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

       
        [HttpGet]
        [Route("getRDSSuperProfileByrdsSuperProfileId")]
        [Authorize]
        public IActionResult getRDSSuperProfileByrdsSuperProfileId([FromQuery] int rdsSuperProfileId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                RDSSuperProfileFormRequest rDSSuperProfileFormRequest = _iRDSOnboardingService.getRDSSuperProfileByrdsSuperProfileId(rdsSuperProfileId);
                result.LastCallData = rDSSuperProfileFormRequest;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves Route Sub-Stockist list based on SO_ID and RDS_ID.
        /// </summary>
        [HttpPost]
        [Route("getRDSRouteSubStockistListBySO_IDAndRDS_ID")]
        [Authorize]
        public IActionResult getRDSRouteSubStockistListBySO_IDAndRDS_ID([FromBody] FilterRDSRouteSubStockistInfoEntityModel filterRDSRouteSubStockistInfoEntityModel)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<RDSSuperProfile_RouteSubStockist> rDS_SuperProfile_RouteSubStockist = _iRDSOnboardingService.getRDSRouteSubStockistListBySO_IDAndRDS_ID(filterRDSRouteSubStockistInfoEntityModel);
                result.LastCallData = rDS_SuperProfile_RouteSubStockist;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves all census towns.
        /// </summary>
        [HttpGet]
        [Route("getAllCensusTown")]
        [Authorize]
        public IActionResult getAllCensusTown()
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var AllCensusTownList = _iRDSOnboardingService.GetAllCensusTown();
                result.LastCallData = AllCensusTownList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves SO headquarter list by SO ID.
        /// </summary>
        [HttpPost]
        [Route("getSOHeadQuarterListBySO_ID")]
        [Authorize]
        public IActionResult getSOHeadQuarterListBySO_ID([FromQuery] int SO_ID)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var SOHeadQuarterList = _iRDSOnboardingService.GetSOHeadQuarterListBySO_ID(SO_ID);
                result.LastCallData = SOHeadQuarterList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves RDS list by SO ID.
        /// </summary>
        [HttpPost]
        [Route("getRDSListBySO_ID")]
        [Authorize]
        public IActionResult getRDSListBySO_ID([FromBody] FilterSST2ReplacedRDSEntityModel FilterReplacedRDSEntityModel)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<SST2ReplacedRDSListResponseEntity> sST2ReplacedRDSListResponseEntity = _iRDSOnboardingService.getRDSListBySO_ID(FilterReplacedRDSEntityModel);
                result.LastCallData = sST2ReplacedRDSListResponseEntity;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves town classification based on SO ID and salesman type.
        /// </summary>
        [HttpPost]
        [Route("getTownClassificationBySO_IDAndSalesmanType")]
        [Authorize]
        public IActionResult getTownClassificationBySO_IDAndSalesmanType([FromBody] FilterSST2GetRTMDataEntityModel filterSST2GetRTMDataEntityModel)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<SST2GetRTMDataResponseModel> sST2GetRTMDataResponseModel = _iRDSOnboardingService.getTownClassificationBySO_IDAndSalesmanType(filterSST2GetRTMDataEntityModel);
                result.LastCallData = sST2GetRTMDataResponseModel.FirstOrDefault();
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("GetProfileById/{id}")]
        [Authorize]
        public IActionResult GetProfileById(int id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string soId = "0";
                string userName = "";
                string zoneState = "";

                Console.WriteLine($"🔍 [DEBUG] GetProfileById called with ID: {id}");

                var profileData = _iRDSOnboardingService.GetProfileById(id, soId, userName, zoneState);

                if (profileData != null)
                {

                    result.IsValid = true;
                    result.LastCallData = profileData;
                    result.SuccessMsg = "Data fetched successfully";
                }
                else
                {
                    Console.WriteLine($"⚠️ [DEBUG] No profile found for ID: {id}");
                    result.IsValid = false;
                    result.ErrorMsg = "Record not found for the given ID.";
                }
            }
            catch (Exception ex)
            {
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner Stack Trace: {ex.InnerException.StackTrace}");
                }

                result.IsValid = false;
                result.ErrorMsg = $"Error: {ex.Message} | Inner: {ex.InnerException?.Message}";

                result.StackTrace = ex.StackTrace;
            }

            return Ok(result);
        }

        [HttpGet]
        [Route("getRDSSuperExitFormByRdsId")]
        [Authorize]
        public IActionResult getRDSSuperExitFormByRdsId([FromQuery] int rdsID)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                SST2RdsExitFormResponseModel rDSSuperExitFormRequest = _iRDSOnboardingService.getRDSSuperExitFormByRdsId(rdsID);
                result.LastCallData = rDSSuperExitFormRequest;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves RDS Super Exit Form by Super Profile ID.
        /// </summary>
        [HttpGet]
        [Route("getRDSSuperExitFormByrdsSuperProfileId")]
        [Authorize]
        public IActionResult getRDSSuperExitFormByrdsSuperProfileId([FromQuery] int rdsSuperProfileId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                SST2RdsExitFormResponseModel rDSSuperExitFormRequest = _iRDSOnboardingService.getRDSSuperExitFormByrdsSuperProfileId(rdsSuperProfileId);
                result.LastCallData = rDSSuperExitFormRequest;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves RDS Business Proposal data.
        /// </summary>
        [HttpPost]
        [Route("SaveBusinessProposalData")]
        [Authorize]
        public IActionResult SaveBusinessProposalData([FromBody] RdsBussinessProposalForm data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.SaveBusinessProposalData(data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves Business Proposal record by ID.
        /// </summary>
        [HttpGet]
        [Route("GetBusinessProposalById")]
        [Authorize]
        public IActionResult GetBusinessProposalById([FromQuery] int id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var RecordBusinessProposal = _iRDSOnboardingService.GetBusinessProposalById(id);
                result.LastCallData = RecordBusinessProposal;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Approves or rejects an RDS Business Proposal.
        /// </summary>
        [HttpPost]
        [Route("UpdateApproveRejectRdsBusinessProposal")]
        [Authorize]
        public IActionResult UpdateApproveRejectRdsBusinessProposal([FromBody] FilterSST2ApproveRejectRdsBusinessProposal data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.UpdateApproveRejectRdsBusinessProposal(data);
                if (result.LastCallData?.ToString() == "Success")
                {
                    result.IsValid = true;
                }
                else
                {
                    result.IsValid = false;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Approves or rejects an RDS Super Profile.
        /// </summary>
        [HttpPost]
        [Route("UpdateApproveRejectRdsSuperProfile")]
        [Authorize]
        public IActionResult UpdateApproveRejectRdsSuperProfile([FromBody] FilterSST2ApproveRejectRdsSuperProfile data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.UpdateApproveRejectRdsSuperProfile(data);
                if (result.LastCallData?.ToString() == "Success")
                {
                    result.IsValid = true;
                }
                else
                {
                    result.IsValid = false;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }


        [HttpGet]
        [Route("GetDraftList")]
        [Authorize]
        public IActionResult GetDraftList()
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var draftList = _iRDSOnboardingService.GetDraftList("");

                result.LastCallData = draftList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }

        [HttpDelete]
        [Route("DeleteDraft")]
        [Authorize]
        public IActionResult DeleteDraft([FromQuery] int rdsSuperProfileId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.DeleteDraft(rdsSuperProfileId);
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpGet]
        [Route("GetSubStockistList")]
        [Authorize]
        public IActionResult GetSubStockistList([FromQuery] string userType, [FromQuery] string userCode)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var list = _iRDSOnboardingService.GetSubStockistList(userType, userCode);

                result.LastCallData = list;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpGet]
        [Route("GetSuperSubAllData")]
        [Authorize]
        public IActionResult GetSuperSubAllData([FromQuery] string soId, [FromQuery] string rds_id, [FromQuery] string ch_Type)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string finalSoId = soId ?? "0";

                var data = _iRDSOnboardingService.GetSuperSubAllData(finalSoId, rds_id ?? "0", ch_Type ?? "");

                result.LastCallData = data;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }



        [HttpPost]
        [Route("SaveData")]
        [Authorize]
        public IActionResult SaveData([FromForm] SaveSubSuperProfileRequest request, string ChangeMode = "Save")

        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string soId = request.soId ?? "0";
                string userGroupCode = request.userGroupCode ?? "SO";
                string panFile = this.UploadFileRDSSuperProfile(request.upldPAN);
                string fssaiFile = this.UploadFileRDSSuperProfile(request.upldFSSAI);
                string bankFile = this.UploadFileRDSSuperProfile(request.upldBANK);
                string gstFile = this.UploadFileRDSSuperProfile(request.upldGST);

                string savedId = _iRDSOnboardingService.SaveSubSuperProfile(
                    request, soId, userGroupCode, panFile, fssaiFile, bankFile, gstFile, ChangeMode);

                if (!string.IsNullOrEmpty(savedId) && !savedId.StartsWith("Error:"))
                {
                    result.LastCallData = savedId;
                    result.IsValid = true;
                    result.SuccessMsg = "Data Saved Successfully";
                }
                else
                {
                    result.IsValid = false;
                    result.ErrorMsg = savedId ?? "Unknown error occurred";
                }
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.InnerException != null
                    ? $"{ex.Message} | Inner: {ex.InnerException.Message}"
                    : ex.Message;
            }

            return Ok(result);
        }

        [HttpPost]
        [Route("GetSuperSubAllDataRoute")]
        [Authorize]
        public IActionResult GetSuperSubAllDataRoute([FromForm] GetSuperSubRouteRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string finalSoId = request?.soId ?? "0";
                int rdsId = request?.rds_id ?? 0;
                int subId = request?.sub_id ?? 0;

                var routes = _iRDSOnboardingService.GetSuperSubAllDataRoute(rdsId, subId, finalSoId);

                result.LastCallData = routes;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("GetCreateFormData")]
        [Authorize]
        public IActionResult GetCreateFormData([FromQuery] string soId, [FromQuery] string zoneState)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var formData = _iRDSOnboardingService.GetCreateFormData(soId ?? "0", zoneState ?? "");

                result.LastCallData = formData;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpGet]
        [Route("GetSuperDetails")]
        [Authorize]
        public IActionResult GetSuperDetails([FromQuery] int rds_id, [FromQuery] string soId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var data = _iRDSOnboardingService.GetSuperDetails(rds_id, soId ?? "0");

                result.LastCallData = data;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("CheckDuplicatePinCode")]
        public IActionResult CheckDuplicatePinCode([FromQuery] string pinCode)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string isDuplicate = _iRDSOnboardingService.CheckDuplicatePinCode(pinCode);

                result.LastCallData = isDuplicate;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("ApproveRejectSubStockist")]
        [Authorize]
        public IActionResult ApproveRejectSubStockist([FromBody] ApproveRejectSubStockistRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRDSOnboardingService.ApproveRejectSubStockist(request);
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        public class EmptyStringToNullConverter<T> : JsonConverter<T?> where T : struct
        {
            public override T? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
            {
                if (reader.TokenType == JsonTokenType.String)
                {
                    string? stringValue = reader.GetString();

                    if (string.IsNullOrWhiteSpace(stringValue))
                    {
                        return null;
                    }

                    if (typeof(T) == typeof(int) && int.TryParse(stringValue, out int intValue)) return (T)(object)intValue;
                    if (typeof(T) == typeof(long) && long.TryParse(stringValue, out long longValue)) return (T)(object)longValue;
                    if (typeof(T) == typeof(decimal) && decimal.TryParse(stringValue, out decimal decimalValue)) return (T)(object)decimalValue;
                    if (typeof(T) == typeof(double) && double.TryParse(stringValue, out double doubleValue)) return (T)(object)doubleValue;

                    return null;
                }

                if (reader.TokenType == JsonTokenType.Null)
                {
                    return null;
                }

                if (reader.TokenType == JsonTokenType.Number)
                {
                    if (typeof(T) == typeof(int)) return (T)(object)reader.GetInt32();
                    if (typeof(T) == typeof(long)) return (T)(object)reader.GetInt64();
                    if (typeof(T) == typeof(decimal)) return (T)(object)reader.GetDecimal();
                    if (typeof(T) == typeof(double)) return (T)(object)reader.GetDouble();
                }

                return null;
            }




            public override void Write(Utf8JsonWriter writer, T? value, JsonSerializerOptions options)
            {
                if (value.HasValue)
                {
                    JsonSerializer.Serialize(writer, value.Value, options);
                }
                else
                {
                    writer.WriteNullValue();
                }
            }


          


        }
    }
}
