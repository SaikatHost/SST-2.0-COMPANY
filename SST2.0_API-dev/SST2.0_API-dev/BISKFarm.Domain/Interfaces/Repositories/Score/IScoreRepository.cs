using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.Score;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Score;
using BISKFarm.Domain.Entities.UserAccessControl;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories.Score
{
    public interface IScoreRepository
    {
        List<ScoreDepartmentModel> GetScoreDepartments(long userId);
        List<ScoreRegionModel> GetScoreRegions(long userId);

        /*Attribute Master*/
        List<ScoreAttributeResponseModel> GetAttributes(long userId);
        List<ScoreAttributeResponseModel> GetAttributesByFlag(long flag);
        ScoreAttributeResponseModel GetAttributeById(long id);
        ResponseEntityModel AddAttribute(ScoreAttributeRequest attributeData);
        ResponseEntityModel UpdateAttribute(ScoreAttributeRequest attributeData);
        ResponseEntityModel DeleteAttribute(long attributeId);

        /*Segment Master*/

        List<ScoreSegmentResponseModel> GetSegments(long flag);
        List<ScoreSegmentResponseModel> GetSegmentsByFlag(long flag);

        ScoreSegmentResponseModel GetSegmentById(long id);
        ResponseEntityModel AddSegment(ScoreSegmentRequest segmentData);
        ResponseEntityModel UpdateSegment(ScoreSegmentRequest segmentData);
        ResponseEntityModel DeleteSegment(long segmentId);

        /*Score Matrix*/
        List<ScoreMatrixResponseModel> GetScoreMatrixs(long userId);
        ScoreMatrixResponseModel GetScoreMatrixById(long matrixId);
        ResponseEntityModel AddScoreMatrixs(ScoreMatrixRequest scoreCardData);
        ResponseEntityModel UpdateScoreMatrixs(ScoreMatrixRequest scoreCardData);
        ResponseEntityModel DeleteScoreMatrixs(long batchId);

        /*Score Card*/
        List<ScoreCardResponseModel> GetScoreCards(long userId,string? positionCode);
        ScoreCardResponseModel GetScoreCardDetails(long userId, long matrixId, long scoreUserId, string? positionCode);
    }
}
