using BISKFarm.Application.Service.Interfaces.Score;
using BISKFarm.Contracts.DTOs.Request.Score;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Score;
using BISKFarm.Domain.Interfaces.Repositories.Score;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Implementation.Score
{
    public class ScoreService : IScoreService
    {
        private readonly IScoreRepository _iScoreRepository;

        public ScoreService(IScoreRepository iScoreRepository)
        {

            _iScoreRepository = iScoreRepository;
        }
        public ResponseEntityModel AddAttribute(ScoreAttributeRequest attributeData)
        {
            return _iScoreRepository.AddAttribute(attributeData);
        }

        public ResponseEntityModel AddScoreMatrixs(ScoreMatrixRequest scoreCardData)
        {
            return _iScoreRepository.AddScoreMatrixs(scoreCardData);
        }

        public ResponseEntityModel DeleteAttribute(long attributeId)
        {
            return _iScoreRepository.DeleteAttribute(attributeId);
        }

        public ResponseEntityModel DeleteScoreMatrixs(long batchId)
        {
            return _iScoreRepository.DeleteScoreMatrixs(batchId);
        }

        public ScoreAttributeResponseModel GetAttributeById(long id)
        {
            return _iScoreRepository.GetAttributeById(id);
        }

        public List<ScoreAttributeResponseModel> GetAttributes(long userId)
        {
            return _iScoreRepository.GetAttributes(userId);
        }
        public List<ScoreAttributeResponseModel> GetAttributesByFlag(long flag)
        {
            return _iScoreRepository.GetAttributesByFlag(flag);
        }
        public ScoreCardResponseModel GetScoreCardDetails(long userId, long matrixId, long scoreUserId, string? positionCode)
        {
            return _iScoreRepository.GetScoreCardDetails(userId, matrixId, scoreUserId, positionCode);
        }

        public List<ScoreCardResponseModel> GetScoreCards(long userId, string? positionCode)
        {
            return _iScoreRepository.GetScoreCards(userId,positionCode);
        }

        public List<ScoreDepartmentModel> GetScoreDepartments(long userId)
        {
            return _iScoreRepository.GetScoreDepartments(userId);
        }

        public List<ScoreMatrixResponseModel> GetScoreMatrixs(long userId)
        {
            return _iScoreRepository.GetScoreMatrixs(userId);
        }

        public ScoreMatrixResponseModel GetScoreMatrixById(long matrixId)
        {
            return _iScoreRepository.GetScoreMatrixById(matrixId);
        }

        public List<ScoreRegionModel> GetScoreRegions(long userId)
        {
            return _iScoreRepository.GetScoreRegions(userId);
        }

        public ResponseEntityModel UpdateAttribute(ScoreAttributeRequest attributeData)
        {
            return _iScoreRepository.UpdateAttribute(attributeData);
        }

        public ResponseEntityModel UpdateScoreMatrixs(ScoreMatrixRequest scoreCardData)
        {
            return _iScoreRepository.UpdateScoreMatrixs(scoreCardData);
        }

        public List<ScoreSegmentResponseModel> GetSegments(long userId)
        {
            return _iScoreRepository.GetSegments(userId);
        }
        public ScoreSegmentResponseModel GetSegmentById(long id)
        {
            return _iScoreRepository.GetSegmentById(id);
        }
        public ResponseEntityModel AddSegment(ScoreSegmentRequest segmentData)
        {
            return _iScoreRepository.AddSegment(segmentData);
        }
        public ResponseEntityModel UpdateSegment(ScoreSegmentRequest segmentData)
        {
            return _iScoreRepository.UpdateSegment(segmentData);
        }
        public ResponseEntityModel DeleteSegment(long segmentId)
        {
            return _iScoreRepository.DeleteSegment(segmentId);
        }

        public List<ScoreSegmentResponseModel> GetSegmentsByFlag(long flag)
        {
           return _iScoreRepository.GetSegmentsByFlag(flag);
        }

       
    }
}
