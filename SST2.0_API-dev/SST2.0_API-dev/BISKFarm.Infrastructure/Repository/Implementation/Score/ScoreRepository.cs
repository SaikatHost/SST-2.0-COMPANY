using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.Score;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Product;
using BISKFarm.Contracts.DTOs.Response.Score;
using BISKFarm.Domain.Entities.Score;
using BISKFarm.Domain.Entities.Target;
using BISKFarm.Domain.Interfaces.Repositories.Score;
using BISKFarm.Infrastructure.DataAccess;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation.Score
{
    public class ScoreRepository : IScoreRepository
    {
        private readonly AppDbContext _context;

        public ScoreRepository(AppDbContext context)
        {
            _context = context;
        }

        public List<ScoreAttributeResponseModel> GetAttributes(long userId)
        {
            var attributeData = _context.BISK_SCORE_ATTRIBUTE_MASTER
                 .Select(prod => new ScoreAttributeResponseModel
                 {
                     ID = prod.ID,
                     USER_ID = prod.USER_ID,
                     SEGMENT = prod.SEGMENT,
                     NAME = prod.NAME,
                     DESCRIPTION = prod.DESCRIPTION,
                     FLAG = prod.FLAG,
                     CREATED_DATE = prod.CREATED_DATE,
                     UPDATED_DATE = prod.UPDATED_DATE
                 })
                .ToList();


            return attributeData;
        }
        public List<ScoreAttributeResponseModel> GetAttributesByFlag(long flag)
        {
            var attributeData = _context.BISK_SCORE_ATTRIBUTE_MASTER.Where(p=>p.FLAG==flag)
                 .Select(prod => new ScoreAttributeResponseModel
                 {
                     ID = prod.ID,
                     USER_ID = prod.USER_ID,
                     SEGMENT = prod.SEGMENT,
                     NAME = prod.NAME,
                     DESCRIPTION = prod.DESCRIPTION,
                     FLAG = prod.FLAG,
                     CREATED_DATE = prod.CREATED_DATE,
                     UPDATED_DATE = prod.UPDATED_DATE
                 })
                .ToList();


            return attributeData;
        }
        public  ScoreAttributeResponseModel GetAttributeById(long id)
        {
            var attributeData=_context.BISK_SCORE_ATTRIBUTE_MASTER.Where(x => x.ID == id).Select(x => new ScoreAttributeResponseModel
            {
                ID = x.ID,
                USER_ID = x.USER_ID,
                SEGMENT = x.SEGMENT,
                NAME = x.NAME,
                DESCRIPTION = x.DESCRIPTION,
                FLAG = x.FLAG,
                CREATED_DATE = x.CREATED_DATE,
                UPDATED_DATE = x.UPDATED_DATE
            }).FirstOrDefault();
            return attributeData ?? new ScoreAttributeResponseModel();
        }

        public List<ScoreMatrixResponseModel> GetScoreMatrixs(long userId)
        {

            var scoreList =
                        (
                            from sm in _context.BISK_SCORE_MATRIX
                            join r in _context.BISK_SCORE_REGION on sm.REGION_ID equals r.REGION_ID into rg
                            from r in rg.DefaultIfEmpty()
                            

                            where sm.USER_ID == userId
                            select new ScoreMatrixResponseModel
                            {
                                ID = sm.ID,
                                USER_ID = sm.USER_ID,
                                REGION_ID = sm.REGION_ID,
                                
                                REGION = r != null ? r.NAME : null,
                                
                                FINANCIAL_YEAR = sm.FINANCIAL_YEAR,
                                POSITION_CODE = sm.POSITION_CODE,
                                TOTAL_WEIGHT = sm.TOTAL_WEIGHT,
                                FLAG = sm.FLAG,
                                CREATED_DATE = sm.CREATED_DATE,
                                UPDATED_DATE = sm.UPDATED_DATE
                            }
                        ).ToList();

            return scoreList;
        }
        public ScoreMatrixResponseModel GetScoreMatrixById(long matrixId)
        {
            var scores = _context.BISK_SCORE_MATRIX
                .Where(x => x.ID == matrixId)
                .Select(x => new ScoreMatrixResponseModel
                {
                    ID = x.ID,
                    REGION_ID = x.REGION_ID,
                    USER_ID = x.USER_ID,
                  
                    FINANCIAL_YEAR = x.FINANCIAL_YEAR,
                    POSITION_CODE = x.POSITION_CODE,
                    TOTAL_WEIGHT = x.TOTAL_WEIGHT,
                    FLAG=x.FLAG,
                    CREATED_DATE = x.CREATED_DATE,
                    UPDATED_DATE = x.UPDATED_DATE
                }).FirstOrDefault();
            scores.MatrixAttributes = (
                                    from sm in _context.BISK_SCORE_MATRIX_ATTRIBUTES
                                    join d in _context.BISK_SCORE_DEPARTMENT
                                        on sm.DEPARTMENT_ID equals d.ID into dg
                                    from d in dg.DefaultIfEmpty()   
                                    where sm.MATRIX_ID == matrixId
                                    select new ScoreMatrixAttributeResponseModel
                                    {
                                        ID = sm.ID,
                                        USER_ID = sm.USER_ID,
                                        MATRIX_ID = sm.MATRIX_ID,
                                        ATTRIBUTE_ID = sm.ATTRIBUTE_ID,
                                        WEIGHT_PERCENT = sm.WEIGHT_PERCENT,
                                        FLOOR_VALUE = sm.FLOOR_VALUE,
                                        TARGET_VALUE = sm.TARGET_VALUE,
                                        REMARK = sm.REMARK,
                                        DEPARTMENT_ID = sm.DEPARTMENT_ID,
                                        DEPARTMENT = d != null ? d.NAME : null

                                    }
                                ).ToList();
           
                
                

            return scores;
        }
        public List<ScoreDepartmentModel> GetScoreDepartments(long userId)
        {
            var departmentList = _context.BISK_SCORE_DEPARTMENT
                            .Select(x => new ScoreDepartmentModel
                            {
                                ID = x.ID,
                                NAME = x.NAME,
                                FLAG = x.FLAG,
                                UPDATED_DATE = x.UPDATED_DATE,
                                CREATED_DATE = x.CREATED_DATE,
                            })
                            .ToList();



            return departmentList;
        }
        public List<ScoreRegionModel> GetScoreRegions(long userId)
        {
            var regionList = _context.BISK_SCORE_REGION
                            .Select(x => new ScoreRegionModel
                            {
                                ID = x.REGION_ID,
                                NAME = x.NAME,
                                FLAG = x.FLAG,
                                UPDATED_DATE = x.UPDATED_DATE,
                                CREATED_DATE = x.CREATED_DATE,
                            })
                            .ToList();
            return regionList;
        }
        public ResponseEntityModel AddAttribute(ScoreAttributeRequest model)
        {

            ResponseEntityModel responseEntity = new ResponseEntityModel();
            var entity = new BISK_SCORE_ATTRIBUTE_MASTER
            {
                USER_ID = model.USER_ID,
                SEGMENT = model.SEGMENT,
                NAME = model.NAME,
                DESCRIPTION = model.DESCRIPTION,
                FLAG = model.FLAG,
            };

            _context.BISK_SCORE_ATTRIBUTE_MASTER.Add(entity);
             _context.SaveChanges();
           
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;
            if (entity.ID>0)
            {
                responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
                responseEntity.IsValid = true;
            }
            else
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
            }
            return responseEntity;
            
        }

        public ResponseEntityModel AddScoreMatrixs(ScoreMatrixRequest model)
        {   
            ResponseEntityModel responseEntity = new ResponseEntityModel();
            var totalWeight = model.ScoreMatrixAttribute.Sum(x => x.WEIGHT_PERCENT);
            var scoreMatrix = new BISK_SCORE_MATRIX
            {
                USER_ID = model.USER_ID,
                REGION_ID = model.REGION_ID,
                FINANCIAL_YEAR = model.FINANCIAL_YEAR,
                POSITION_CODE = model.POSITION_CODE,
                TOTAL_WEIGHT = totalWeight,
                FLAG=model.FLAG,
                //TOTAL_WEIGHT = model.TOTAL_WEIGHT,
                CREATED_DATE = DateTime.UtcNow
            };
            
            _context.BISK_SCORE_MATRIX.Add(scoreMatrix);
            _context.SaveChanges();

            responseEntity.LastCallData = 2;
            responseEntity.SuccessMsg = SysMessage.RequestNotValid;
            responseEntity.IsValid = false;

            if (scoreMatrix.ID>0)
            {
                List<BISK_SCORE_MATRIX_ATTRIBUTES> scoreMatrixAttributes = new List<BISK_SCORE_MATRIX_ATTRIBUTES>();

                foreach (var item in model.ScoreMatrixAttribute)
                {
                    var entity = new BISK_SCORE_MATRIX_ATTRIBUTES
                    {
                        USER_ID = scoreMatrix.USER_ID,
                        MATRIX_ID = scoreMatrix.ID,
                        ATTRIBUTE_ID = item.ATTRIBUTE_ID,
                        DEPARTMENT_ID=item.DEPARTMENT_ID,
                        WEIGHT_PERCENT = item.WEIGHT_PERCENT,
                        FLOOR_VALUE = item.FLOOR_VALUE,
                        TARGET_VALUE = item.TARGET_VALUE,
                        REMARK=item.REMARK,
                        CREATED_DATE = DateTime.UtcNow
                    };
                    scoreMatrixAttributes.Add(entity);
                }
                _context.BISK_SCORE_MATRIX_ATTRIBUTES.AddRange(scoreMatrixAttributes);
                _context.SaveChanges();
                responseEntity.LastCallData = 2;
                responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
                responseEntity.IsValid = true;
            }

            

            return responseEntity;
        }

        



        public ResponseEntityModel UpdateAttribute(ScoreAttributeRequest model)
        {
            var entity =  _context.BISK_SCORE_ATTRIBUTE_MASTER.FirstOrDefault(x => x.ID == model.ID);

            ResponseEntityModel responseEntity = new ResponseEntityModel();
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;
          
            if (entity == null)
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
                return responseEntity;
            }
                

            entity.USER_ID = model.USER_ID;
            entity.SEGMENT = model.SEGMENT;
            entity.NAME = model.NAME;
            entity.DESCRIPTION = model.DESCRIPTION;
            entity.FLAG = model.FLAG;
            entity.UPDATED_DATE = DateTime.UtcNow;
            _context.SaveChanges();
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;
            return responseEntity;
        }

        
        public ResponseEntityModel UpdateScoreMatrixs(ScoreMatrixRequest model)
        {
            

            ResponseEntityModel responseEntity = new ResponseEntityModel();

            var matrix = _context.BISK_SCORE_MATRIX.FirstOrDefault(m => m.ID == model.ID);

                if (matrix == null)
                    throw new Exception("Matrix not found");

                // 🔹 Update master
                matrix.FINANCIAL_YEAR = model.FINANCIAL_YEAR;
                matrix.REGION_ID     = model.REGION_ID;
                matrix.POSITION_CODE = model.POSITION_CODE;
                matrix.FLAG=model.FLAG;
                matrix.UPDATED_DATE = DateTime.UtcNow;


            // 🔹 Validate weight = 100
            var totalWeight = model.ScoreMatrixAttribute.Sum(x => x.WEIGHT_PERCENT);
                if (totalWeight != 100)
                    throw new Exception("Total weight must be 100%");
                matrix.TOTAL_WEIGHT=totalWeight;
                _context.SaveChanges();
                // 🔹 Existing attribute IDs from UI
                var incomingIds = model.ScoreMatrixAttribute
                    .Where(x => x.ID.HasValue).Select(x => x.ID.Value).ToList();

                // 🔹 DELETE removed attributes
                var toDelete = _context.BISK_SCORE_MATRIX_ATTRIBUTES.Where(a => !incomingIds.Contains(a.ID) && a.MATRIX_ID==model.ID ).ToList();

                _context.BISK_SCORE_MATRIX_ATTRIBUTES.RemoveRange(toDelete);
                _context.SaveChanges();
                // 🔹 UPDATE + INSERT
                List<BISK_SCORE_MATRIX_ATTRIBUTES> scoreMatrixAttributes = new List<BISK_SCORE_MATRIX_ATTRIBUTES>();
                foreach (var item in model.ScoreMatrixAttribute)
                {
                    if (item.ID.HasValue && item.ID!=0)
                    {
                        
                        var existing = _context.BISK_SCORE_MATRIX_ATTRIBUTES.Where(a => a.ID == item.ID.Value).FirstOrDefault();
                        existing.ATTRIBUTE_ID = item.ATTRIBUTE_ID;
                        existing.DEPARTMENT_ID = item.DEPARTMENT_ID;
                        existing.WEIGHT_PERCENT = item.WEIGHT_PERCENT;
                        existing.FLOOR_VALUE = item.FLOOR_VALUE;
                        existing.TARGET_VALUE = item.TARGET_VALUE;
                        existing.REMARK = item.REMARK;
                        existing.UPDATED_DATE = DateTime.UtcNow;
                        _context.SaveChanges();
                    }
                    else
                    {
                        var entity = new BISK_SCORE_MATRIX_ATTRIBUTES
                        {
                            USER_ID = item.USER_ID,
                            MATRIX_ID = model.ID,
                            ATTRIBUTE_ID = item.ATTRIBUTE_ID,
                            DEPARTMENT_ID = item.DEPARTMENT_ID,
                            WEIGHT_PERCENT = item.WEIGHT_PERCENT,
                            FLOOR_VALUE = item.FLOOR_VALUE,
                            TARGET_VALUE = item.TARGET_VALUE,
                            REMARK=item.REMARK,
                            CREATED_DATE = DateTime.UtcNow
                        };
                        scoreMatrixAttributes.Add(entity);
                      
                    }
                }
                _context.BISK_SCORE_MATRIX_ATTRIBUTES.AddRange(scoreMatrixAttributes);
                _context.SaveChanges();

            responseEntity.LastCallData = 2;
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;

            return responseEntity;
        }

        public ResponseEntityModel DeleteAttribute(long attributeId)
        {
            ResponseEntityModel responseEntity = new ResponseEntityModel();
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;
            var entity = _context.BISK_SCORE_ATTRIBUTE_MASTER.FirstOrDefault(x => x.ID == attributeId);
            if (entity == null)
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
                return responseEntity;
            }


            _context.BISK_SCORE_ATTRIBUTE_MASTER.Remove(entity);
            _context.SaveChanges();
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;
            return responseEntity;
        }

        public ResponseEntityModel DeleteScoreMatrixs(long scoreId)
        {
                ResponseEntityModel responseEntity = new ResponseEntityModel();
                responseEntity.LastCallData = 2;
                responseEntity.IsValid = false;
                var entity = _context.BISK_SCORE_MATRIX.FirstOrDefault(x => x.ID == scoreId);
                if (entity == null)
                {
                    responseEntity.ErrorMsg = SysMessage.RequestNotValid;
                    return responseEntity;
                }



            _context.BISK_SCORE_MATRIX.Remove(entity);
            _context.SaveChanges();
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;
            return responseEntity;

        }
        public ScoreCardResponseModel GetScoreCardDetails(long userId,long matrixId,long scoreUserId,string? positionCode)
        {
            var scores = new ScoreCardResponseModel();
            if (positionCode=="RSM")
            {
                scores = (from matrix in _context.BISK_SCORE_MATRIX
                              join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                          join rsm in _context.RSM_MAST on reg.NAME equals rsm.RSM_REGION
                              where matrix.USER_ID == userId && matrix.POSITION_CODE==positionCode 
                              && matrix.ID == matrixId && rsm.RSM_ID==scoreUserId
                          select new ScoreCardResponseModel
                              {
                                  ID = matrix.ID,
                                  SCORE_USER_ID=rsm.RSM_ID,
                                  REGION = reg.NAME,
                                  USER_ID = matrix.USER_ID,
                                  FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                  POSITION_CODE = matrix.POSITION_CODE,
                                  NAME=rsm.RSM_NAME,
                                  CREATED_DATE = matrix.CREATED_DATE,
                                  UPDATED_DATE = matrix.UPDATED_DATE
                              }).FirstOrDefault();

               
            }
            if (positionCode=="RBM")
            {
                 scores = (from matrix in _context.BISK_SCORE_MATRIX
                              join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                           join rbm in _context.RBM_MAST on reg.NAME equals rbm.RBM_REGION
                              where matrix.USER_ID == userId && matrix.POSITION_CODE==positionCode
                              && matrix.ID == matrixId && rbm.RBM_ID==scoreUserId
                           select new ScoreCardResponseModel
                              {
                                  ID = matrix.ID,
                                  SCORE_USER_ID=rbm.RBM_ID,
                                  REGION = reg.NAME,
                                  USER_ID = matrix.USER_ID,
                                  FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                  POSITION_CODE = matrix.POSITION_CODE,
                                  NAME=rbm.RBM_NAME,
                                  CREATED_DATE = matrix.CREATED_DATE,
                                  UPDATED_DATE = matrix.UPDATED_DATE
                              }).FirstOrDefault();

            }
            if (positionCode=="BM")
            {
                scores = (
                               from matrix in _context.BISK_SCORE_MATRIX
                               join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                               join bm in _context.BM_ASM_SO_RDS_MAST on reg.NAME equals bm.NEW_ZONE_GRP
                               where matrix.USER_ID == userId && matrix.POSITION_CODE == positionCode
                               && matrix.ID == matrixId && bm.BM_ID==scoreUserId
                               select new ScoreCardResponseModel
                               {
                                   ID = matrix.ID,
                                   SCORE_USER_ID = bm.BM_ID,
                                   REGION = reg.NAME,
                                   USER_ID = matrix.USER_ID,
                                   FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                   POSITION_CODE = matrix.POSITION_CODE,
                                   NAME = bm.BM_NAME,
                                   CREATED_DATE = matrix.CREATED_DATE,
                                   UPDATED_DATE = matrix.UPDATED_DATE
                               }
                           ).FirstOrDefault();

            }
            scores.ScoreCardAttribute=(                                          
                                        from matrix in _context.BISK_SCORE_MATRIX_ATTRIBUTES
                                        join attri in _context.BISK_SCORE_ATTRIBUTE_MASTER on matrix.ATTRIBUTE_ID equals attri.ID
                                        join depart in _context.BISK_SCORE_DEPARTMENT on matrix.DEPARTMENT_ID equals depart.ID
                                        where matrix.MATRIX_ID == matrixId
                                        select new ScoreCardAttributeResponseModel
                                        {
                                            ID = matrix.ID,
                                            USER_ID = matrix.USER_ID,        
                                            MATRIX_ID = matrix.MATRIX_ID,
                                            ATTRIBUTE_ID = matrix.ATTRIBUTE_ID,
                                            DEPARTMENT_ID=depart.ID,
                                            DEPARTMENT=depart.NAME,
                                            SEGMENT=attri.SEGMENT,
                                            ATTRIBUTE=attri.NAME,
                                            DESCRIPTION=attri.DESCRIPTION,
                                            WEIGHT_PERCENT = matrix.WEIGHT_PERCENT,
                                            FLOOR_VALUE = matrix.FLOOR_VALUE,
                                            TARGET_VALUE = matrix.TARGET_VALUE,
                                            REMARK = matrix.REMARK
                                        }

                                    ).ToList();

            return scores ?? new ScoreCardResponseModel();

        }
        public List<ScoreCardResponseModel> GetScoreCards(long userId, string? positionCode)
        {
            int flag = 1;
            if (positionCode=="RSM")
            {
                var scores = (from matrix in _context.BISK_SCORE_MATRIX
                              join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                              join rsm in _context.RSM_MAST on reg.NAME equals rsm.RSM_REGION
                              where matrix.USER_ID == userId && matrix.POSITION_CODE==positionCode && matrix.FLAG==flag
                              select new ScoreCardResponseModel
                              {
                                  ID = matrix.ID,
                                  SCORE_USER_ID=rsm.RSM_ID,
                                  REGION = reg.NAME,
                                  USER_ID = matrix.USER_ID,
                                  FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                  POSITION_CODE = matrix.POSITION_CODE,
                                  NAME=rsm.RSM_NAME,
                                  FLAG=matrix.FLAG,
                                  CREATED_DATE = matrix.CREATED_DATE,
                                  UPDATED_DATE = matrix.UPDATED_DATE
                              }).ToList();

                return scores;
            }
            if (positionCode=="RBM")
            {
                var scores = (from matrix in _context.BISK_SCORE_MATRIX
                              join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                              join rbm in _context.RBM_MAST on reg.NAME equals rbm.RBM_REGION
                              where matrix.USER_ID == userId && matrix.POSITION_CODE==positionCode
                              select new ScoreCardResponseModel
                              {
                                  ID = matrix.ID,
                                  SCORE_USER_ID=rbm.RBM_ID,
                                  REGION = reg.NAME,
                                  USER_ID = matrix.USER_ID,
                                  FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                  POSITION_CODE = matrix.POSITION_CODE,
                                  NAME=rbm.RBM_NAME,
                                  FLAG=matrix.FLAG,
                                  CREATED_DATE = matrix.CREATED_DATE,
                                  UPDATED_DATE = matrix.UPDATED_DATE
                              }).ToList();

                return scores;
            }
            if (positionCode=="BM")
            {
                var scores = (
                                from matrix in _context.BISK_SCORE_MATRIX
                                join reg in _context.BISK_SCORE_REGION on matrix.REGION_ID equals reg.REGION_ID
                                join bm in _context.BM_ASM_SO_RDS_MAST on reg.NAME equals bm.NEW_ZONE_GRP
                                where matrix.USER_ID == userId && matrix.POSITION_CODE == positionCode
                                select new ScoreCardResponseModel
                                {
                                    ID = matrix.ID,
                                    SCORE_USER_ID = bm.BM_ID,
                                    REGION = reg.NAME,
                                    USER_ID = matrix.USER_ID,
                                    FINANCIAL_YEAR = matrix.FINANCIAL_YEAR,
                                    POSITION_CODE = matrix.POSITION_CODE,
                                    NAME = bm.BM_NAME,
                                    FLAG=matrix.FLAG,
                                    CREATED_DATE = matrix.CREATED_DATE,
                                    UPDATED_DATE = matrix.UPDATED_DATE
                                }
                            ).ToList();


                return scores;
            }
            return new List<ScoreCardResponseModel>();
            
        }

        public List<ScoreSegmentResponseModel> GetSegments(long userId)
        {
            var segmentData = _context.BISK_SCORE_SEGMENT_MASTER
                 .Select(prod => new ScoreSegmentResponseModel
                 {
                     SEGMENT_ID = prod.SEGMENT_ID,
                     USER_ID = prod.USER_ID,
                     NAME = prod.NAME,
                     DESCRIPTION = prod.DESCRIPTION,
                     FLAG = prod.FLAG,
                     CREATED_DATE = prod.CREATED_DATE,
                     UPDATED_DATE = prod.UPDATED_DATE
                 })
                .ToList();


            return segmentData;
        }
        public List<ScoreSegmentResponseModel> GetSegmentsByFlag(long flag)
        {
            var segmentData = _context.BISK_SCORE_SEGMENT_MASTER.Where(p=>p.FLAG==flag)
                 .Select(prod => new ScoreSegmentResponseModel
                 {
                     SEGMENT_ID = prod.SEGMENT_ID,
                     USER_ID = prod.USER_ID,
                     NAME = prod.NAME,
                     DESCRIPTION = prod.DESCRIPTION,
                     FLAG = prod.FLAG,
                     CREATED_DATE = prod.CREATED_DATE,
                     UPDATED_DATE = prod.UPDATED_DATE
                 })
                .ToList();


            return segmentData;
        }
        public ScoreSegmentResponseModel GetSegmentById(long id)
        {
            var segmentData = _context.BISK_SCORE_SEGMENT_MASTER.Where(x => x.SEGMENT_ID == id).Select(x => new ScoreSegmentResponseModel
            {
                SEGMENT_ID = x.SEGMENT_ID,
                USER_ID = x.USER_ID,
                NAME = x.NAME,
                DESCRIPTION = x.DESCRIPTION,
                FLAG = x.FLAG,
                CREATED_DATE = x.CREATED_DATE,
                UPDATED_DATE = x.UPDATED_DATE
            }).FirstOrDefault();
            return segmentData ?? new ScoreSegmentResponseModel();
        }

        public ResponseEntityModel AddSegment(ScoreSegmentRequest model)
        {
            ResponseEntityModel responseEntity = new ResponseEntityModel();
            var entity = new BISK_SCORE_SEGMENT_MASTER
            {
                USER_ID = model.USER_ID,
                NAME = model.NAME,
                DESCRIPTION = model.DESCRIPTION,
                FLAG = model.FLAG,
            };

            _context.BISK_SCORE_SEGMENT_MASTER.Add(entity);
             _context.SaveChanges();
           
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;
            if (entity.SEGMENT_ID>0)
            {
                responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
                responseEntity.IsValid = true;
            }
            else
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
            }
            return responseEntity;
        }

        public ResponseEntityModel UpdateSegment(ScoreSegmentRequest model)
        {
            var entity = _context.BISK_SCORE_SEGMENT_MASTER.FirstOrDefault(x => x.SEGMENT_ID == model.ID);

            ResponseEntityModel responseEntity = new ResponseEntityModel();
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;

            if (entity == null)
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
                return responseEntity;
            }


            entity.USER_ID = model.USER_ID;
            entity.NAME = model.NAME;
            entity.DESCRIPTION = model.DESCRIPTION;
            entity.FLAG = model.FLAG;
            entity.UPDATED_DATE = DateTime.UtcNow;
            _context.SaveChanges();
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;
            return responseEntity;
        }

        public ResponseEntityModel DeleteSegment(long segmentId)
        {
            ResponseEntityModel responseEntity = new ResponseEntityModel();
            responseEntity.LastCallData = 2;
            responseEntity.IsValid = false;
            var entity = _context.BISK_SCORE_SEGMENT_MASTER.FirstOrDefault(x => x.SEGMENT_ID == segmentId);
            if (entity == null)
            {
                responseEntity.ErrorMsg = SysMessage.RequestNotValid;
                return responseEntity;
            }

            _context.BISK_SCORE_SEGMENT_MASTER.Remove(entity);
            _context.SaveChanges();
            responseEntity.SuccessMsg = SysMessage.RecordSavedMessage;
            responseEntity.IsValid = true;
            return responseEntity;
        }

        
    }
}
