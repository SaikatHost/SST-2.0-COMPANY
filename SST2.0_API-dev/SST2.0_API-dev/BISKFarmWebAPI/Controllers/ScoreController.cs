using BISKFarm.Application.Service.Interfaces.Score;
using BISKFarm.Contracts.DTOs.Request.Score;
using BISKFarm.Contracts.DTOs.Request.Target;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Score;
using BISKFarm.WebApi.Controllers.Base;
using CsvHelper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ScoreController : BaseController
    {
        private readonly IConfiguration _configuration;
        private readonly IScoreService _iScoreService;

        public ScoreController(IConfiguration configuration, IScoreService iScoreService)
        {
            _configuration = configuration;
            _iScoreService = iScoreService;
        }
        [HttpGet]
        [Route("getScoreRegions")]
        [Authorize]
        public IActionResult getScoreRegions([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreRegionModel> dataList = _iScoreService.GetScoreRegions(userId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getScoreDepartments")]
        [Authorize]
        public IActionResult getScoreDepartments([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreDepartmentModel> dataList = _iScoreService.GetScoreDepartments(userId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        /*Attribute Master*/
        #region

        [HttpGet]
        [Route("getAttributes")]
        [Authorize]
        public IActionResult getAttributes([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreAttributeResponseModel> dataList = _iScoreService.GetAttributes(userId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getAttributesByFlag")]
        [Authorize]
        public IActionResult getAttributesByFlag([FromQuery] long userId, long flag)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreAttributeResponseModel> dataList = _iScoreService.GetAttributesByFlag(flag);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getAttributeById")]
        [Authorize]
        public IActionResult getAttributeById([FromQuery] long Id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                ScoreAttributeResponseModel dataList = _iScoreService.GetAttributeById(Id);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("saveAttribute")]
        [Authorize]
        public IActionResult saveAttribute([FromBody] ScoreAttributeRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.AddAttribute(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpPost]
        [Route("updateAttribute")]
        [Authorize]
        public IActionResult updateAttribute([FromBody] ScoreAttributeRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.UpdateAttribute(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        #endregion
        /*Segment Master*/
        #region

        [HttpGet]
        [Route("getSegments")]
        [Authorize]
        public IActionResult getSegments([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreSegmentResponseModel> dataList = _iScoreService.GetSegments(userId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getSegmentsByFlag")]
        [Authorize]
        public IActionResult getSegmentsByFlag([FromQuery] long userId, long flag)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreSegmentResponseModel> dataList = _iScoreService.GetSegmentsByFlag(flag);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getSegmentById")]
        [Authorize]
        public IActionResult getSegmentById([FromQuery] long Id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                ScoreSegmentResponseModel dataList = _iScoreService.GetSegmentById(Id);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpPost]
        [Route("saveSegment")]
        [Authorize]
        public IActionResult saveSegment([FromBody] ScoreSegmentRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.AddSegment(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpPost]
        [Route("updateSegment")]
        [Authorize]
        public IActionResult updateSegment([FromBody] ScoreSegmentRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.UpdateSegment(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        #endregion
        /*Score Matrix*/
        #region
        [HttpGet]
        [Route("getScoreMatrixs")]
        [Authorize]
        public IActionResult getScoreMatrixs([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreMatrixResponseModel> dataList = _iScoreService.GetScoreMatrixs(userId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getScoreMatrixById")]
        [Authorize]
        public IActionResult getScoreMatrixById([FromQuery] long userId, long matrixId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                ScoreMatrixResponseModel dataList = _iScoreService.GetScoreMatrixById(matrixId);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("saveScoreMatrix")]
        [Authorize]
        public IActionResult saveScoreMatrix([FromBody] ScoreMatrixRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.AddScoreMatrixs(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpPost]
        [Route("updateScoreMatrix")]
        [Authorize]
        public IActionResult updateScoreMatrix([FromBody] ScoreMatrixRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iScoreService.UpdateScoreMatrixs(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        #endregion

        /*Score Card*/
        #region

        [HttpGet]
        [Route("getScoreCards")]
        [Authorize]
        public IActionResult getScoreCards([FromQuery] long userId, string? positionCode)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ScoreCardResponseModel> dataList = _iScoreService.GetScoreCards(userId, positionCode);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        [HttpGet]
        [Route("getScoreCardDetails")]
        [Authorize]
        public IActionResult getScoreCardDetails([FromQuery] long userId, long matrixId, long scoreUserId, string? positionCode)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                ScoreCardResponseModel dataList = _iScoreService.GetScoreCardDetails(userId, matrixId, scoreUserId, positionCode);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
        #endregion

        /*Target*/
        [HttpPost]
        [Route("uploadTarget")]
        [Authorize]
        public IActionResult uploadTarget([FromForm] TargetRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                if (Data.EXCEL_FILE == null || Data.EXCEL_FILE.Length == 0)
                    return BadRequest("CSV file is required.");

                using var reader = new StreamReader(Data.EXCEL_FILE.OpenReadStream());
                using var csv = new CsvReader(reader, CultureInfo.InvariantCulture);
                TargetFormRequest targetFormRequest = new TargetFormRequest();
                targetFormRequest.SOURCE_ID=Data.SOURCE_ID;
                targetFormRequest.csvData=csv.GetRecords<TargetCsvModel>().ToList();



                //result = _iScoreService.UploadTarget(targetFormRequest);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
    }
}
