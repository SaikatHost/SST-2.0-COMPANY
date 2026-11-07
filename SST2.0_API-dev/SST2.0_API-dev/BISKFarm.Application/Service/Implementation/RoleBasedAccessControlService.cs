using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.Services;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Entities.UserAccessControl;
using BISKFarm.Domain.Interfaces.Repositories;

using System;
using System.Collections.Generic;
using System.Data;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Implementation
{
    public class RoleBasedAccessControlService : IRoleBasedAccessControlService
    {
        private readonly IRoleBasedAccessControlRepository _iRoleBasedAccessControlRepository;

        public RoleBasedAccessControlService(IRoleBasedAccessControlRepository roleBasedAccessControlRepository)
        {
            _iRoleBasedAccessControlRepository = roleBasedAccessControlRepository;
        }

        public string GetUserRoleIdsInString(int UserId)
        {
            return _iRoleBasedAccessControlRepository.GetUserRoleIdsInString(UserId);
        }
        public ResponseEntityModel DeleteUserRoles(int RoleId, int? DeletedBy)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iRoleBasedAccessControlRepository.DeleteUserRoles(RoleId, DeletedBy);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.UserDeletedMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }
        public ResponseEntityModel SaveUserRole(SaveRoleRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            SST2_sysUserRoles sysRole = new SST2_sysUserRoles()
            {
                RoleId = Data.roleRequest.RoleId,
                RoleName = Data.roleRequest.RoleName,
                Title = Data.roleRequest.Title,
                Description = Data.roleRequest.Description,
                IsActive = Data.roleRequest.IsActive,
                ModifiedBy = Data.roleRequest.ModifiedBy
            };
            var (IsSaved, RoleId,duplicate) = _iRoleBasedAccessControlRepository.SaveUserRole(sysRole);
            if (IsSaved)
            {
                _iRoleBasedAccessControlRepository.UpdateRoleFeatutres(RoleId, Data.FeatureIds, sysRole.ModifiedBy ?? 0);
                responseData.SuccessMsg = SysMessage.RoleSavedMessage;
            }
            responseData.IsValid = IsSaved;
            responseData.LastCallSecondData = duplicate;
            return responseData;
        }
        public ResponseEntityModel DeleteDepartment(int DeptId, int? DeletedBy)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iRoleBasedAccessControlRepository.DeleteDepartment(DeptId, DeletedBy);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.recordDeletionMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }
        public ResponseEntityModel DeleteUserDepartmentRole(int mappingId, int? DeletedBy)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iRoleBasedAccessControlRepository.DeleteUserDepartmentRole(mappingId, DeletedBy);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.recordDeletionMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }

        public ResponseEntityModel SaveDepartment(SaveDepartmentRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            SST2_sysDepartments deptData = new SST2_sysDepartments();
            deptData = ObjectMapper.MapProperties(Data.deptRequest, deptData);


            var (IsSaved, DeptId) = _iRoleBasedAccessControlRepository.SaveDepartment(deptData);
            if (IsSaved)
            {

                //if (Data.IsRolesModified)
                //{
                //    _iRoleBasedAccessControlRepository.UpdateDepartmentRole(DeptId, Data.RoleIds, deptData.ModifiedBy ?? 0);
                //}
                if (Data.IsFeatureModified)
                {
                    _iRoleBasedAccessControlRepository.UpdateDepartmentFeatutres(DeptId, Data.FeatureIds, deptData.ModifiedBy ?? 0);
                }

                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
            }
            responseData.IsValid = IsSaved;
            return responseData;
        }
        public ResponseEntityModel SaveUserDepartmentRole(SaveUserDepartmentRoleRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            SST2_sysUserDepartmentRoleMapping deptData = new SST2_sysUserDepartmentRoleMapping();
            deptData = ObjectMapper.MapProperties(Data, deptData);


            var (IsSaved, mappingId) = _iRoleBasedAccessControlRepository.SaveUserDepartmentRole(deptData);
            if (IsSaved)
            {
                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
            }
            responseData.IsValid = IsSaved;
            responseData.LastCallSecondData = mappingId;
            return responseData;
        }
        public ResponseEntityModel GetUserRoles(SPFilterEntityModelBase data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var RoleList = _iRoleBasedAccessControlRepository.GetUserRoles(data);
            if (RoleList != null && RoleList.Count > 0)
            {
                responseData.LastCallData = RoleList;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }
        public ResponseEntityModel GetUserRoleById(int RoleId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var RoleData = _iRoleBasedAccessControlRepository.GetUserRoleById(RoleId);
            if (RoleData != null)
            {
                responseData.LastCallData = RoleData;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }

        public ResponseEntityModel DeleteFeaturePermission(int permissionID, int? DeletedBy)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iRoleBasedAccessControlRepository.DeleteFeaturePermission(permissionID, DeletedBy);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.UserDeletedMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }

        public ResponseEntityModel SaveFeaturePermission(SaveFeaturePermissionRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            // Handle icon upload if IconsPath contains base64
            if (!string.IsNullOrEmpty(Data.IconsPath))
            {
                // Extract base64 string
                var base64Data = Data.IconsPath.Substring(Data.IconsPath.IndexOf(",") + 1);
                var bytes = Convert.FromBase64String(base64Data);
                var iconsFolder = Path.Combine(Directory.GetCurrentDirectory(), "UploadedFiles", "Icons");
                if (!Directory.Exists(iconsFolder))
                    Directory.CreateDirectory(iconsFolder);
                var fileName = $"icon_{Guid.NewGuid()}.png";
                var filePath = Path.Combine(iconsFolder, fileName);
                File.WriteAllBytes(filePath, bytes);
                // Save relative path to DB
                Data.IconsPath = $"Icons/{fileName}";
            }
            SST2_sysFeaturePages permissionData = new SST2_sysFeaturePages();
            permissionData = ObjectMapper.MapProperties(Data, permissionData);
            var (IsSaved, permissionId) = _iRoleBasedAccessControlRepository.SaveFeaturePermission(permissionData);
            if (IsSaved)
            {
                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
            }
            responseData.IsValid = IsSaved;
            return responseData;
        }

        public ResponseEntityModel GetFeaturePermission(SPFilterEntityModelBase data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var DataList = _iRoleBasedAccessControlRepository.GetFeaturePermission(data);
            if (DataList != null && DataList.Count > 0)
            {
                responseData.LastCallData = DataList;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }

        public ResponseEntityModel GetDepartments(SPFilterEntityModelBase data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var DeptList = _iRoleBasedAccessControlRepository.GetDepartments(data);
            if (DeptList != null && DeptList.Count > 0)
            {
                responseData.LastCallData = DeptList;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }
        public ResponseEntityModel GetDepartmentById(int DeptId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var DeptData = _iRoleBasedAccessControlRepository.GetDepartmentById(DeptId);
            if (DeptData != null)
            {
                responseData.LastCallData = DeptData;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }
        public ResponseEntityModel GetUserDepartmentRoleList(DataTableFilterRequest filter)
        {
            return _iRoleBasedAccessControlRepository.GetUserDepartmentRoleList(filter);
        }
        public ResponseEntityModel GetUserDepartmentRoleById(int MappingId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var list = _iRoleBasedAccessControlRepository.GetUserDepartmentRoleById(MappingId);
            if (list != null && list.Count > 0)
            {
                responseData.LastCallData = list;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }
        public ResponseEntityModel GetDepartmentByUserId(int userId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var DeptData = _iRoleBasedAccessControlRepository.GetDepartmentByUserId(userId);
            if (DeptData != null)
            {
                responseData.LastCallData = DeptData;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }

        public ResponseEntityModel GetFeaturePermissionById(int id)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var permission = _iRoleBasedAccessControlRepository.GetFeaturePermissionById(id);
            if (permission != null)
            {
                responseData.LastCallData = permission;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }
        public ResponseEntityModel GetDepartmentByUserIdForCard(int userId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var deptMatrixs = _iRoleBasedAccessControlRepository.GetDepartmentByUserIdForCard(userId);
            if (deptMatrixs != null && deptMatrixs.Count > 0)
            {
                responseData.LastCallData = deptMatrixs;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }




        public List<FeaturePageDto> getAppUserPageAccess(FilterDeptRoleAccessEntityModel data)
        {
            return _iRoleBasedAccessControlRepository.getAppUserPageAccess(data);
        }

        public ResponseEntityModel GetCompanyAnnouncements(SPFilterEntityModelBase filter)
        {
            var response = new ResponseEntityModel();
            var announcements = _iRoleBasedAccessControlRepository.GetCompanyAnnouncements(filter.SearchTextParam1, filter.SearchBoolParam1,filter.SearchTextParam2,filter.SearchTextParam3);
            if (announcements != null && announcements.Count > 0)
            {
                var result = announcements.Select(a => new CompanyAnnouncementResponse
                {
                    CompanyAnnouncementId = a.CompanyAnnouncementId,
                    Title = a.Title,
                    Description = a.Description,
                    PublishedDateTime = a.PublishedDateTime,
                    IsActive = a.IsActive,
                    Images = _iRoleBasedAccessControlRepository.GetAnnouncementImages(a.CompanyAnnouncementId)
                        .Where(img => !img.IsDeleted)
                        .Select(img => new CompanyAnnouncementImageResponse
                        {
                            AnnouncementImageId = img.AnnouncementImageId,
                            ImageFilePath = img.ImageFilePath,
                            IsActive = img.IsActive
                        }).ToList()
                }).ToList();
                response.LastCallData = result;
                response.IsValid = true;
            }
            else
            {
                response.IsValid = false;
                response.ErrorMsg = SysMessage.NoRecordFound;
            }
            return response;
        }

        public ResponseEntityModel GetCompanyAnnouncementById(int id)
        {
            var response = new ResponseEntityModel();
            var a = _iRoleBasedAccessControlRepository.GetCompanyAnnouncementById(id);
            if (a != null)
            {
                var result = new CompanyAnnouncementResponse
                {
                    CompanyAnnouncementId = a.CompanyAnnouncementId,
                    Title = a.Title,
                    Description = a.Description,
                    PublishedDateTime = a.PublishedDateTime,
                    IsActive = a.IsActive,
                    Images = _iRoleBasedAccessControlRepository.GetAnnouncementImages(a.CompanyAnnouncementId)
                        .Where(img => !img.IsDeleted)
                        .Select(img => new CompanyAnnouncementImageResponse
                        {
                            AnnouncementImageId = img.AnnouncementImageId,
                            ImageFilePath = img.ImageFilePath,
                            IsActive = img.IsActive
                        }).ToList()
                };
                response.LastCallData = result;
                response.IsValid = true;
            }
            else
            {
                response.IsValid = false;
                response.ErrorMsg = SysMessage.NoRecordFound;
            }
            return response;
        }

        public ResponseEntityModel SaveCompanyAnnouncement(SaveCompanyAnnouncementRequest data)
        {
            var response = new ResponseEntityModel();
            try
            {
                // Step 1: Prepare announcement entity
                var entity = new Domain.Entities.SST2_sysCompanyAnnouncement
                {
                    CompanyAnnouncementId = data.CompanyAnnouncementId ?? 0,
                    Title = data.Title,
                    Description = data.Description,
                    PublishedDateTime = data.PublishedDateTime,
                    IsActive = data.IsActive,
                    ModifiedBy = data.ModifiedBy,
                    ModifiedOn = DateTime.Now,
                    IsDeleted = false
                };

                if (entity.CompanyAnnouncementId == 0)
                {
                    entity.CreatedBy = data.ModifiedBy;
                    entity.CreatedOn = DateTime.Now;
                }

                // Step 2: Prepare image entities
                var images = new List<Domain.Entities.SST2_sysCompanyAnnouncementImages>();

                if (data.Images != null && data.Images.Any())
                {
                    // Base folder
                    var baseFolder = Path.Combine(Directory.GetCurrentDirectory(), "UploadedFiles", "CompanyAnnouncementImages");

                    // Create a month-wise folder (e.g., "2025-10")
                    var monthFolderName = DateTime.Now.ToString("yyyy-MM"); // Year-Month format
                    var uploadFolder = Path.Combine(baseFolder, monthFolderName);

                    // Ensure directory exists
                    if (!Directory.Exists(uploadFolder))
                        Directory.CreateDirectory(uploadFolder);

                    foreach (var file in data.Images)
                    {
                        // Generate unique file name
                        var fileExtension = Path.GetExtension(file.FileName);
                        var fileName = $"announcement_{Guid.NewGuid()}{fileExtension}";
                        var filePath = Path.Combine(uploadFolder, fileName);

                        // Save the file to disk
                        using (var stream = new FileStream(filePath, FileMode.Create))
                        {
                            file.CopyTo(stream);
                        }

                        // Create relative path (for DB or web use)
                        var relativePath = Path.Combine("CompanyAnnouncementImages", monthFolderName, fileName)
                                                .Replace("\\", "/"); // normalize slashes

                        // Create image entity
                        var imageEntity = new Domain.Entities.SST2_sysCompanyAnnouncementImages
                        {
                            CompanyAnnouncementId = entity.CompanyAnnouncementId,
                            ImageFilePath = relativePath, // e.g., "CompanyAnnouncementImages/2025-10/announcement_abc.png"
                            IsActive = true,
                            IsDeleted = false,
                            CreatedBy = data.ModifiedBy,
                            CreatedOn = DateTime.Now,
                            ModifiedBy = data.ModifiedBy,
                            ModifiedOn = DateTime.Now
                        };

                        images.Add(imageEntity);
                    }
                }


                // Step 3: Save both announcement and image details
                var (isSaved, id) = _iRoleBasedAccessControlRepository.SaveCompanyAnnouncement(entity, images);

                response.IsValid = isSaved;
                response.SuccessMsg = isSaved ? SysMessage.RecordSavedMessage : SysMessage.NoRecordFound;
            }
            catch (Exception ex)
            {
                response.IsValid = false;
                response.ErrorMsg = $"Error while saving announcement: {ex.Message}";
                Console.WriteLine(ex);
            }

            return response;
        }



        public ResponseEntityModel DeleteCompanyAnnouncement(int id, int? deletedBy)
        {
            var response = new ResponseEntityModel();
            var isDeleted = _iRoleBasedAccessControlRepository.DeleteCompanyAnnouncement(id, deletedBy);
            response.IsValid = isDeleted;
            if (isDeleted)
                response.SuccessMsg = SysMessage.recordDeletionMessage;
            return response;
        }
        public ResponseEntityModel DeleteCompanyAnnouncementImage(int AnnouncementId, int AnnouncementImageId, int? deletedBy)
        {
            var response = new ResponseEntityModel();
            var isDeleted = _iRoleBasedAccessControlRepository.DeleteAnnouncementImage(AnnouncementId, AnnouncementImageId, deletedBy);
            response.IsValid = isDeleted;
            if (isDeleted)
                response.SuccessMsg = SysMessage.recordDeletionMessage;
            return response;
        }
        public ResponseEntityModel GetCompanyAnnouncementsListForDashboard(int pageNumber = 1, int pageSize = 10)
        {
            int totalCount = 0;
            var response = new ResponseEntityModel();
            var announcements = _iRoleBasedAccessControlRepository.GetCompanyAnnouncementsListForDashboard(out totalCount,pageNumber, pageSize);

            if (announcements != null && announcements.Count > 0)
            {
                var result = announcements.Select(a => new CompanyAnnouncementResponse
                {
                    CompanyAnnouncementId = a.CompanyAnnouncementId,
                    Title = a.Title,
                    Description = a.Description,
                    PublishedDateTime = a.PublishedDateTime,
                    IsActive = a.IsActive,
                    Images = _iRoleBasedAccessControlRepository.GetAnnouncementImages(a.CompanyAnnouncementId)
                        .Where(img => !img.IsDeleted)
                        .Select(img => new CompanyAnnouncementImageResponse
                        {
                            AnnouncementImageId = img.AnnouncementImageId,
                            ImageFilePath = img.ImageFilePath,
                            IsActive = img.IsActive
                        }).ToList()
                }).ToList();
                response.LastCallData = result;
                response.LastCallSecondData = totalCount;
                response.IsValid = true;
            }
            else
            {
                response.IsValid = false;
                response.ErrorMsg = SysMessage.NoRecordFound;
            }
            return response;
        }


        public async Task<IEnumerable<dynamic>> GetUserRoleHierarchyIndex(
         int userId,
         int deptId)
        {

            return await _iRoleBasedAccessControlRepository.GetUserRoleHierarchyIndex(userId, deptId);

        }


        public ResponseEntityModel UpdateFeaturePagesOrder(UpdateMenuOrderRequest request)
        {
            var response = new ResponseEntityModel();
            try
            {
                // STRICT SECURITY GUARD: Sirf BISKFARM ko access hai
                if (request == null || string.IsNullOrWhiteSpace(request.UspUserId) ||
                    !string.Equals(request.UspUserId.Trim(), "BISKFARM", StringComparison.OrdinalIgnoreCase))
                {
                    response.IsValid = false;
                    response.ErrorMsg = "Unauthorized: Only BISKFARM user can change menu order.";
                    return response;
                }

                if (request.MenuItems == null || !request.MenuItems.Any())
                {
                    response.IsValid = false;
                    response.ErrorMsg = "No menu items provided.";
                    return response;
                }

                bool isSuccess = _iRoleBasedAccessControlRepository.UpdateFeaturePagesOrder(request.MenuItems);

                if (isSuccess)
                {
                    response.IsValid = true;
                    response.SuccessMsg = "Menu order updated successfully.";
                }
                else
                {
                    response.IsValid = false;
                    response.ErrorMsg = "Failed to update menu order in database.";
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                response.IsValid = false;
                response.ErrorMsg = "Error: " + ex.Message;
            }

            return response;
        }
    }
}
