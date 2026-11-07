using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Entities.UserAccessControl;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DataAccess;
using BISKFarm.Infrastructure.Service;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using Dapper;
using Microsoft.Data.SqlClient;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class RoleBasedAccessControlRepository : IRoleBasedAccessControlRepository
    {
        private readonly AppDbContext _context;
        private readonly IStoredProcedureExecutor _spExecutor;

        private readonly string _connectionString;
        public RoleBasedAccessControlRepository(AppDbContext context, IStoredProcedureExecutor spExecutor, IConfiguration configuration)
        {
            _context = context;
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }
        public string GetUserRoleIdsInString(int UserId)
        {
            int[] RoleIds = _context.SST2_sysUserRoleMapping.Where(r => r.UserId == UserId && r.IsDeleted == false && r.IsActive == true).Select(r => r.RoleId).ToArray();
            string tokenClaimValue = RoleIds?.Length > 0 ? string.Join(",", RoleIds) : string.Empty;
            return tokenClaimValue;
        }
        public void UpdateUserDepartment(int userId, List<int> selectedDeptIds, int actionUserId)
        {
            var currentDateTime = DateTime.Now;
            var existingMappings = _context.SST2_sysUserDepartmentMapping
                .Where(urm => urm.UserId == userId)
                .ToList();

            // Step 1: Deactivate roles that are no longer selected
            foreach (var mapping in existingMappings)
            {
                if (!selectedDeptIds.Contains(mapping.DeptId) && mapping.IsActive)
                {
                    mapping.IsActive = false;
                }
            }

            // Step 2: Activate or add selected depts
            foreach (var deptId in selectedDeptIds)
            {
                var mapping = existingMappings.FirstOrDefault(m => m.DeptId == deptId);
                if (mapping == null)
                {
                    // New role mapping
                    _context.SST2_sysUserDepartmentMapping.Add(new SST2_sysUserDepartmentMapping
                    {
                        UserId = userId,
                        DeptId = deptId,
                        IsActive = true,
                        AssignedOn = currentDateTime,
                        AssignedBy = actionUserId,
                        CreatedOn = currentDateTime,
                        CreatedBy = actionUserId
                    });
                }
                else if (!mapping.IsActive)
                {
                    // Re-enable previously deactivated mapping
                    mapping.IsActive = true;
                }
            }
            _context.SaveChanges();
        }
        public void UpdateUserRoles(int userId, List<int> selectedRoleIds, int actionUserId)
        {
            var currentDateTime = DateTime.Now;
            // Get all existing mappings for the user
            var existingMappings = _context.SST2_sysUserRoleMapping
                .Where(urm => urm.UserId == userId)
                .ToList();

            // Step 1: Deactivate roles that are no longer selected
            foreach (var mapping in existingMappings)
            {
                if (!selectedRoleIds.Contains(mapping.RoleId) && mapping.IsActive)
                {
                    mapping.IsActive = false;
                }
            }

            // Step 2: Activate or add selected roles
            foreach (var roleId in selectedRoleIds)
            {
                var mapping = existingMappings.FirstOrDefault(m => m.RoleId == roleId);
                if (mapping == null)
                {
                    // New role mapping
                    _context.SST2_sysUserRoleMapping.Add(new SST2_sysUserRoleMapping
                    {
                        UserId = userId,
                        RoleId = roleId,
                        IsActive = true,
                        AssignedOn = currentDateTime,
                        AssignedBy = actionUserId,
                        CreatedOn = currentDateTime,
                        CreatedBy = actionUserId
                    });
                }
                else if (!mapping.IsActive)
                {
                    // Re-enable previously deactivated mapping
                    mapping.IsActive = true;
                }
            }
            _context.SaveChanges();
        }
        public void UpdateRoleFeatutres(int roleID, List<int> selectedFeatureIds, int actionUserId)
        {
            var currentDateTime = DateTime.Now;
            // Get all existing mappings for the user
            var existingMappings = _context.SST2_sysRoleFeatureMapping
                .Where(RPm => RPm.RoleId == roleID)
                .ToList();

            // Step 1: Deactivate roles that are no longer selected
            foreach (var mapping in existingMappings)
            {
                if (!selectedFeatureIds.Contains(mapping.FeatureId) && mapping.IsActive)
                {
                    mapping.IsActive = false;
                }
            }

            // Step 2: Activate or add selected roles
            foreach (var featureId in selectedFeatureIds)
            {
                var mapping = existingMappings.FirstOrDefault(m => m.FeatureId == featureId);
                if (mapping == null)
                {
                    // New role mapping
                    _context.SST2_sysRoleFeatureMapping.Add(new SST2_sysRoleFeatureMapping
                    {
                        RoleId = roleID,
                        FeatureId = featureId,
                        IsActive = true,
                        GrantedOn = currentDateTime,
                        GrantedBy = actionUserId,
                        CreatedOn = currentDateTime,
                        CreatedBy = actionUserId
                    });
                }
                else if (!mapping.IsActive)
                {
                    // Re-enable previously deactivated mapping
                    mapping.IsActive = true;
                }
            }
            _context.SaveChanges();
        }

        public void UpdateDepartmentRole(int deptId, List<int> selectedRoleIds, int actionUserId)
        {
            var currentDateTime = DateTime.Now;
            // Get all existing mappings for the user
            var existingMappings = _context.SST2_sysDepartmentRoleMapping
                .Where(urm => urm.DeptId == deptId)
                .ToList();

            // Step 1: Deactivate roles that are no longer selected
            foreach (var mapping in existingMappings)
            {
                if (!selectedRoleIds.Contains(mapping.RoleId) && mapping.IsActive)
                {
                    mapping.IsActive = false;
                }
            }

            // Step 2: Activate or add selected roles
            foreach (var roleId in selectedRoleIds)
            {
                var mapping = existingMappings.FirstOrDefault(m => m.RoleId == roleId);
                if (mapping == null)
                {
                    // New role mapping
                    _context.SST2_sysDepartmentRoleMapping.Add(new SST2_sysDepartmentRoleMapping
                    {
                        DeptId = deptId,
                        RoleId = roleId,
                        IsActive = true,
                        AssignedOn = currentDateTime,
                        AssignedBy = actionUserId,
                        CreatedOn = currentDateTime,
                        CreatedBy = actionUserId
                    });
                }
                else if (!mapping.IsActive)
                {
                    // Re-enable previously deactivated mapping
                    mapping.IsActive = true;
                }
            }
            _context.SaveChanges();
        }
        public void UpdateDepartmentFeatutres(int deptID, List<int> selectedFeatureIds, int actionUserId)
        {
            var currentDateTime = DateTime.Now;
            // Get all existing mappings for the user
            var existingMappings = _context.SST2_sysDepartmentFeatureMapping
                .Where(RPm => RPm.DeptId == deptID)
                .ToList();

            // Step 1: Deactivate roles that are no longer selected
            foreach (var mapping in existingMappings)
            {
                if (!selectedFeatureIds.Contains(mapping.FeatureId) && mapping.IsActive)
                {
                    mapping.IsActive = false;
                }
            }

            // Step 2: Activate or add selected roles
            foreach (var featureId in selectedFeatureIds)
            {
                var mapping = existingMappings.FirstOrDefault(m => m.FeatureId == featureId);
                if (mapping == null)
                {
                    // New role mapping
                    _context.SST2_sysDepartmentFeatureMapping.Add(new SST2_sysDepartmentFeatureMapping
                    {
                        DeptId = deptID,
                        FeatureId = featureId,
                        IsActive = true,
                        GrantedOn = currentDateTime,
                        GrantedBy = actionUserId,
                        CreatedOn = currentDateTime,
                        CreatedBy = actionUserId
                    });
                }
                else if (!mapping.IsActive)
                {
                    // Re-enable previously deactivated mapping
                    mapping.IsActive = true;
                }
            }
            _context.SaveChanges();
        }
        public bool DeleteDepartment(int DeptId, int? DeletedBy)
        {
            var deptData = _context.SST2_sysDepartments.Where(u => u.DeptId == DeptId).FirstOrDefault();
            if (deptData != null)
            {
                deptData.IsDeleted = true;
                deptData.DeletedOn = DateTime.Now;
                deptData.DeletedBy = DeletedBy;

                var userDeptMappingRecords = _context.SST2_sysUserDepartmentMapping.Where(r => r.DeptId == DeptId).ToList();
                userDeptMappingRecords.ForEach(p => p.IsDeleted = true);

                /*
                var deptRoleMappingRecords = _context.SST2_sysDepartmentRoleMapping.Where(r => r.DeptId == DeptId).ToList();
                deptRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                var deptFeatureMappingRecords = _context.SST2_sysDepartmentFeatureMapping.Where(r => r.DeptId == DeptId).ToList();
                deptFeatureMappingRecords.ForEach(p => p.IsDeleted = true);
                */

                var userDeptRoleMappingRecords = _context.SST2_sysUserDepartmentRoleMapping.Where(r => r.DeptId == DeptId).ToList();
                userDeptRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                return _context.SaveChanges() > 0;
            }
            return false;
        }
        public bool DeleteUserDepartmentRole(int mappingId, int? DeletedBy)
        {
            var mappingData = _context.SST2_sysUserDepartmentRoleMapping.Where(u => u.MappingId == mappingId).FirstOrDefault();
            if (mappingData != null)
            {
                mappingData.IsDeleted = true;
                mappingData.DeletedOn = DateTime.Now;
                mappingData.DeletedBy = DeletedBy;
                return _context.SaveChanges() > 0;
            }
            return false;
        }
        
        public (bool, int) SaveDepartment(SST2_sysDepartments data)
        {
            var permissionData = _context.SST2_sysDepartments.Where(r => r.DeptId == data.DeptId).AsNoTracking().FirstOrDefault();
            if (permissionData != null)
            {
                data.ModifiedOn = DateTime.Now;
                _context.SST2_sysDepartments.Update(data);
            }
            else
            {
                data.ModifiedOn = DateTime.Now;
                data.CreatedOn = DateTime.Now;
                data.CreatedBy = data.ModifiedBy;
                _context.SST2_sysDepartments.Add(data);
            }
            return (_context.SaveChanges() > 0, data.DeptId);
        }
        public (bool, int) SaveUserDepartmentRole(SST2_sysUserDepartmentRoleMapping data)
        {
            // Check for duplicate mapping (DeptId, RoleId, UserId) before insert
            var duplicateExists = _context.SST2_sysUserDepartmentRoleMapping
                .AsNoTracking()
                .Any(r => r.DeptId == data.DeptId && r.RoleId == data.RoleId && r.UserId == data.UserId && r.MappingId != data.MappingId && !r.IsDeleted);

            if (duplicateExists)
            {
                // Duplicate found, do not insert/update, return false and 0
                return (false, 0);
            }

            var mappingRecord = _context.SST2_sysUserDepartmentRoleMapping
                .Where(r => r.MappingId == data.MappingId)
                .AsNoTracking()
                .FirstOrDefault();

            if (mappingRecord != null)
            {
                data.ModifiedOn = DateTime.Now;
                _context.SST2_sysUserDepartmentRoleMapping.Update(data);
            }
            else
            {
                data.ModifiedOn = DateTime.Now;
                data.CreatedOn = DateTime.Now;
                data.CreatedBy = data.ModifiedBy;
                data.AssignedBy = data.CreatedBy;
                data.AssignedOn = data.CreatedOn;
                _context.SST2_sysUserDepartmentRoleMapping.Add(data);
            }
            return (_context.SaveChanges() > 0, data.MappingId);
        }
        
        public bool DeleteUserRoles(int RoleId, int? DeletedBy)
        {
            var roleData = _context.SST2_sysUserRoles.Where(u => u.RoleId == RoleId).FirstOrDefault();
            if (roleData != null)
            {
                roleData.IsDeleted = true;
                roleData.DeletedOn = DateTime.Now;
                roleData.DeletedBy = DeletedBy;

                /*
                var userRoleMappingRecords = _context.SST2_sysUserRoleMapping.Where(r => r.RoleId == RoleId).ToList();
                userRoleMappingRecords.ForEach(p => p.IsDeleted = true);
                
                var deptRoleMappingRecords = _context.SST2_sysDepartmentRoleMapping.Where(r => r.RoleId == RoleId).ToList();
                deptRoleMappingRecords.ForEach(p => p.IsDeleted = true);
                */

                var permissionRoleMappingRecords = _context.SST2_sysRoleFeatureMapping.Where(r => r.RoleId == RoleId).ToList();
                permissionRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                var userDeptRoleMappingRecords = _context.SST2_sysUserDepartmentRoleMapping.Where(r => r.RoleId == RoleId).ToList();
                userDeptRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                return _context.SaveChanges() > 0;
            }
            return false;
        }
        
        public (bool, int,bool) SaveUserRole(SST2_sysUserRoles Data)
        {
            if (Data == null) { return (false, 0, false); }
            var RoleDataExistRole = _context.SST2_sysUserRoles.Where(u => u.RoleId != Data.RoleId && u.RoleName.Equals(Data.RoleName)).Any();
            if (RoleDataExistRole) {
                return (false, Data.RoleId, true); 
            }
            if (Data.RoleId > 0)
            {
                var RoleData = _context.SST2_sysUserRoles.Where(u => u.RoleId == Data.RoleId).FirstOrDefault();
                if (RoleData != null)
                {
                    RoleData.RoleName = Data.RoleName;
                    RoleData.Title = Data.Title;
                    RoleData.Description = Data.Description;
                    RoleData.IsActive = Data.IsActive;
                    RoleData.ModifiedOn = DateTime.Now;
                    RoleData.ModifiedBy = Data.ModifiedBy;
                    var effectedRawCount = _context.SaveChanges();
                    return (effectedRawCount > 0, RoleData.RoleId,false);
                }
               
               
                
            }
            else
            {
                Data.CreatedOn = DateTime.Now;
                Data.CreatedBy = Data.ModifiedBy;
                _context.SST2_sysUserRoles.Add(Data);
                var effectedRawCount = _context.SaveChanges();
                return (effectedRawCount > 0, Data.RoleId, false);
            }
            return (false, 0, false);
        }
        public List<RoleListResponse> GetUserRoles(SPFilterEntityModelBase data)
        {
            var query = _context.SST2_sysUserRoles
                        .Where(r => !r.IsDeleted)
                        .Select(r => new RoleListResponse
                        {
                            RoleId = r.RoleId,
                            RoleName = r.RoleName,
                            Title = r.Title,
                            Description = r.Description,
                            IsActive = r.IsActive,
                            ModifiedBy = r.ModifiedBy
                        }).AsQueryable();


            if (!string.IsNullOrEmpty(data.SearchTextParam1))
                query = query.Where(u => u.RoleName.Contains(data.SearchTextParam1));

            if (data.SearchBoolParam1.HasValue)
                query = query.Where(r => r.IsActive == data.SearchBoolParam1);
            var List = query.ToList();

            return List;
        }
        public RoleGetResponse GetUserRoleById(int RoleId)
        {
            var data = _context.SST2_sysUserRoles.Select(u => new RoleGetResponse()
            {
                RoleId = u.RoleId,
                Description = u.Description,
                IsActive = u.IsActive,
                IsDeleted = u.IsDeleted,
                ModifiedBy = u.ModifiedBy,
                RoleName = u.RoleName,
                Title = u.Title
            }).Where(r => r.RoleId == RoleId).AsNoTracking().FirstOrDefault();
            if (data != null)
            {
                data.PermissionIds = _context.SST2_sysRoleFeatureMapping.Where(r => r.RoleId == RoleId && r.IsActive == true && r.IsDeleted == false).Select(r => r.FeatureId).ToArray();
            }
            return data ?? new RoleGetResponse();
        }
        public List<PemissionListResponse> GetFeaturePermission(SPFilterEntityModelBase data)
        {
            var query = _context.SST2_sysFeaturePages
                        .Where(r => !r.IsDeleted)
                        .Select(r => new PemissionListResponse
                        {
                            Id = r.Id,
                            DeletedOn = r.DeletedOn,
                            Description = r.Description,
                            IsActive = r.IsActive,
                            DisplayName = r.DisplayName,
                            IsDeleted = r.IsDeleted,
                            ModifiedBy = r.ModifiedBy,
                            Module = r.Module,
                            PageUrl = r.PageUrl,
                            PermissionKey = r.PermissionKey,
                            PermissionParentKey = r.PermissionParentKey,
                            UniqueAccessCode = r.UniqueAccessCode   
                            
                        }).AsQueryable();


            if (!string.IsNullOrEmpty(data.SearchTextParam1))
                query = query.Where(u => u.DisplayName.Contains(data.SearchTextParam1));

            if (data.SearchBoolParam1.HasValue)
                query = query.Where(r => r.IsActive == data.SearchBoolParam1);
            var List = query.ToList();

            return List;
        }
        public (bool, int) SaveFeaturePermission(SST2_sysFeaturePages data)
        {
            var permissionData = _context.SST2_sysFeaturePages.Where(r => r.Id == data.Id).AsNoTracking().FirstOrDefault();
            if (permissionData != null)
            {
                data.ModifiedOn = DateTime.Now;
                if (string.IsNullOrEmpty(data.IconsPath))
                {
                    data.IconsPath = permissionData.IconsPath;
                }
                _context.SST2_sysFeaturePages.Update(data);
                
            }
            else
            {
                data.ModifiedOn = DateTime.Now;
                data.CreatedOn = DateTime.Now;
                data.CreatedBy = data.ModifiedBy;
                _context.SST2_sysFeaturePages.Add(data);
            }
            return (_context.SaveChanges() > 0, data.Id);
        }
        public bool DeleteFeaturePermission(int Id, int? DeletedBy)
        {
            var permissionData = _context.SST2_sysFeaturePages.Where(u => u.Id == Id).FirstOrDefault();
            if (permissionData != null)
            {
                permissionData.IsDeleted = true;
                permissionData.DeletedOn = DateTime.Now;
                permissionData.DeletedBy = DeletedBy;

                var permissionRoleMappingRecords = _context.SST2_sysRoleFeatureMapping.Where(r => r.FeatureId == Id).ToList();
                permissionRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                /*
                var deptRoleMappingRecords = _context.SST2_sysDepartmentFeatureMapping.Where(r => r.FeatureId == Id).ToList();
                deptRoleMappingRecords.ForEach(p => p.IsDeleted = true);
                */
                return _context.SaveChanges() > 0;
            }
            return false;
        }
        
        public List<DepartmentListResponse> GetDepartments(SPFilterEntityModelBase data)
        {
            var query = _context.SST2_sysDepartments
                        .Where(d => !d.IsDeleted)
                        .Select(d => new DepartmentListResponse
                        {
                            DeptId = d.DeptId,
                            DeptName = d.DeptName,
                            Title = d.Title,
                            Description = d.Description,
                            IsActive = d.IsActive,
                            ModifiedBy = d.ModifiedBy,
                            IsDeleted = d.IsDeleted
                        }).AsQueryable();

            if (!string.IsNullOrEmpty(data.SearchTextParam1))
                query = query.Where(u => u.DeptName.Contains(data.SearchTextParam1));

            if (data.SearchBoolParam1.HasValue)
                query = query.Where(d => d.IsActive == data.SearchBoolParam1);
            var List = query.ToList();

            return List;
        }
        public DepartmentGetResponse GetDepartmentById(int DeptId)
        {
            var data = _context.SST2_sysDepartments.Select(d => new DepartmentGetResponse()
            {
                DeptId = d.DeptId,
                DeptName = d.DeptName,
                Title = d.Title,
                Description = d.Description,
                IsActive = d.IsActive,
                IsDeleted = d.IsDeleted,
                ModifiedBy = d.ModifiedBy
            }).Where(d => d.DeptId == DeptId).FirstOrDefault();

            if (data != null)
            {
                data.PermissionIds = _context.SST2_sysDepartmentFeatureMapping.Where(r => r.DeptId == DeptId && r.IsActive == true && r.IsDeleted == false).Select(r => r.FeatureId).ToArray();
            }
            return data ?? new DepartmentGetResponse();
        }

        public ResponseEntityModel GetUserDepartmentRoleList(DataTableFilterRequest filter)
        {
            ResponseEntityModel response = new ResponseEntityModel();
            try
            {
                var query = from mapping in _context.SST2_sysUserDepartmentRoleMapping
                            join user in _context.SST2_sysLoginUsers on mapping.UserId equals user.UserId
                            join dept in _context.SST2_sysDepartments on mapping.DeptId equals dept.DeptId
                            join role in _context.SST2_sysUserRoles on mapping.RoleId equals role.RoleId
                            where !mapping.IsDeleted && !user.IsDeleted && !dept.IsDeleted && !role.IsDeleted
                            select new
                            {
                                mapping.MappingId,
                                user.UserId,
                                UserName = user.UspUserId,
                                user.FirstName,
                                user.MiddleName,
                                user.LastName,
                                dept.DeptId,
                                dept.DeptName,
                                role.RoleId,
                                role.RoleName,
                                mapping.IsActive,
                                mapping.IsDeleted
                            };

                int totalRecords = query.Count();

                if (!string.IsNullOrWhiteSpace(filter.SearchValue))
                {
                    var searchTerms = filter.SearchValue.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);

                    foreach (var term in searchTerms)
                    {
                        var word = term.Trim();
                        query = query.Where(x =>
                            (x.UserName != null && x.UserName.Contains(word)) ||
                            (x.FirstName != null && x.FirstName.Contains(word)) ||
                            (x.MiddleName != null && x.MiddleName.Contains(word)) ||
                            (x.LastName != null && x.LastName.Contains(word)) ||
                            (x.DeptName != null && x.DeptName.Contains(word)) ||
                            (x.RoleName != null && x.RoleName.Contains(word))
                        );
                    }
                }

                if (filter.IsActive.HasValue)
                {
                    query = query.Where(x => x.IsActive == filter.IsActive.Value);
                }

                int filteredRecords = query.Count();

                var data = query.OrderByDescending(x => x.MappingId)
                                .Skip(filter.Start)
                                .Take(filter.Length > 0 ? filter.Length : 10)
                                .Select(x => new UserDepartmentRoleListResponse
                                {
                                    MappingId = x.MappingId,
                                    UserId = x.UserId,
                                    UserName = x.UserName,
                                    FullName = ((x.FirstName ?? "") + " " + (x.MiddleName ?? "") + " " + (x.LastName ?? "")).Trim(),
                                    DeptId = x.DeptId,
                                    DeptName = x.DeptName,
                                    RoleId = x.RoleId,
                                    RoleName = x.RoleName,
                                    IsActive = x.IsActive,
                                    IsDeleted = x.IsDeleted
                                })
                                .ToList();

                response.IsValid = true;
                response.LastCallData = new DataTableResponse<UserDepartmentRoleListResponse>
                {
                    Draw = filter.Draw,
                    RecordsTotal = totalRecords,
                    RecordsFiltered = filteredRecords,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                response.IsValid = false;
                response.ErrorMsg = ex.Message;
            }

            return response;
        }
        public List<UserDepartmentRoleListResponse> GetUserDepartmentRoleById(int MappingId)
        {
            var query = from mapping in _context.SST2_sysUserDepartmentRoleMapping
                        join user in _context.SST2_sysLoginUsers on mapping.UserId equals user.UserId
                        join dept in _context.SST2_sysDepartments on mapping.DeptId equals dept.DeptId
                        join role in _context.SST2_sysUserRoles on mapping.RoleId equals role.RoleId
                        where !mapping.IsDeleted && !user.IsDeleted && !dept.IsDeleted && !role.IsDeleted && mapping.MappingId == MappingId
                        select new UserDepartmentRoleListResponse
                        {
                            MappingId = mapping.MappingId,
                            UserId = user.UserId,
                            UserName = user.UspUserId,
                            FullName = $"{user.FirstName} {user.MiddleName} {user.LastName}".Trim(),
                            DeptId = dept.DeptId,
                            DeptName = dept.DeptName,
                            RoleId = role.RoleId,
                            RoleName = role.RoleName,
                            IsActive = mapping.IsActive,
                            IsDeleted = mapping.IsDeleted
                        };
            return query.ToList();
        }

        public List<DepartmentGetResponse> GetDepartmentByUserId(int userId)
        {
            var data = (from mapping in _context.SST2_sysUserDepartmentMapping
                        join dept in _context.SST2_sysDepartments on mapping.DeptId equals dept.DeptId
                        where mapping.UserId == userId
                              && !mapping.IsDeleted
                              && mapping.IsActive
                              && !dept.IsDeleted
                        select new DepartmentGetResponse
                        {
                            DeptId = dept.DeptId,
                            DeptName = dept.DeptName,
                            Title = dept.Title,
                            Description = dept.Description,
                            IsActive = dept.IsActive,
                            IsDeleted = dept.IsDeleted,
                            ModifiedBy = dept.ModifiedBy
                        }).ToList();

            return data ?? new List<DepartmentGetResponse>();
        }

        public PemissionListResponse GetFeaturePermissionById(int id)
        {
             PemissionListResponse? pemissionListResponse = _context.SST2_sysFeaturePages
                 .Where(r => r.Id == id && !r.IsDeleted)
                 .Select(r => new PemissionListResponse
                 {
                     Id = r.Id,
                     DeletedOn = r.DeletedOn,
                     Description = r.Description,
                     IsActive = r.IsActive,
                     DisplayName = r.DisplayName,
                     IsDeleted = r.IsDeleted,
                     ModifiedBy = r.ModifiedBy,
                     Module = r.Module,
                     PageUrl = r.PageUrl,
                     PermissionKey = r.PermissionKey,
                     PermissionParentKey = r.PermissionParentKey,
                     UniqueAccessCode = r.UniqueAccessCode,
                     IconsPath = r.IconsPath
                 })
                 .FirstOrDefault();
             return pemissionListResponse ?? new PemissionListResponse();
        }
        public List<DepartmentCardListResponse> GetDepartmentByUserIdForCard(int userId)
        {
            var departments = (from mapping in _context.SST2_sysUserDepartmentMapping
                               join dept in _context.SST2_sysDepartments on mapping.DeptId equals dept.DeptId
                               where mapping.UserId == userId
                                     && !mapping.IsDeleted
                                     && mapping.IsActive
                                     && !dept.IsDeleted
                                     && dept.IsActive
                               select new DepartmentCardListResponse
                               {
                                   DeptId = dept.DeptId,
                                   DeptName = dept.DeptName,
                                   Title = dept.Title,
                                   Description = dept.Description,
                                   NoOfUsersByDepartment = _context.SST2_sysUserDepartmentMapping.Count(m => m.DeptId == dept.DeptId && !m.IsDeleted && m.IsActive),
                                   FeaturesByDepartment = (from dfm in _context.SST2_sysDepartmentFeatureMapping
                                                           join fp in _context.SST2_sysFeaturePages on dfm.FeatureId equals fp.Id
                                                           where dfm.DeptId == dept.DeptId && dfm.IsActive && !dfm.IsDeleted && !fp.IsDeleted
                                                           select fp.Module).Distinct().ToArray()
                               }).ToList();

            return departments ?? new List<DepartmentCardListResponse>();
        }
        public List<FeaturePageDto> getAppUserPageAccess(FilterDeptRoleAccessEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<FeaturePageDto, FilterDeptRoleAccessEntityModel>(
            StoredProceduresName.app_GetUserDepartmentFeaturePages, data, false);
            return list;
        }

       
        public List<SST2_sysCompanyAnnouncement> GetCompanyAnnouncements(
    string? search = null,
    bool? isActive = null,
    string? fromPublishedDate = null,
    string? toPublishedDate = null)
        {
            var query = _context.SST2_sysCompanyAnnouncement.Where(x => !x.IsDeleted);

            //  Search filter
            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(x =>
                    x.Title.Contains(search) ||
                    x.Description.Contains(search));
            }

            //  Status filter
            if (isActive.HasValue)
            {
                query = query.Where(x => x.IsActive == isActive.Value);
            }

            //  Date range filter
            if (!string.IsNullOrEmpty(fromPublishedDate) && DateTime.TryParse(fromPublishedDate, out DateTime fromDate))
            {
                query = query.Where(x => x.PublishedDateTime >= fromDate);
            }

            if (!string.IsNullOrEmpty(toPublishedDate) && DateTime.TryParse(toPublishedDate, out DateTime toDate))
            {
                // Include entire day (e.g., 2025-10-09 → 2025-10-09 23:59:59)
                toDate = toDate.Date.AddDays(1).AddTicks(-1);
                query = query.Where(x => x.PublishedDateTime <= toDate);
            }

            return query
                .OrderByDescending(x => x.PublishedDateTime)
                .ToList();
        }

        public SST2_sysCompanyAnnouncement? GetCompanyAnnouncementById(int id)
        {
            return _context.SST2_sysCompanyAnnouncement.FirstOrDefault(x => x.CompanyAnnouncementId == id && !x.IsDeleted);
        }

        public List<SST2_sysCompanyAnnouncementImages> GetAnnouncementImages(int companyAnnouncementId)
        {
            return _context.SST2_sysCompanyAnnouncementImages.Where(x => x.CompanyAnnouncementId == companyAnnouncementId && !x.IsDeleted).ToList();
        }

        public (bool, int) SaveCompanyAnnouncement(SST2_sysCompanyAnnouncement announcement, List<SST2_sysCompanyAnnouncementImages> images)
        {
            if (announcement.CompanyAnnouncementId > 0)
            {
                var existing = _context.SST2_sysCompanyAnnouncement.FirstOrDefault(x => x.CompanyAnnouncementId == announcement.CompanyAnnouncementId);
                if (existing != null)
                {
                    existing.Title = announcement.Title;
                    existing.Description = announcement.Description;
                    existing.PublishedDateTime = announcement.PublishedDateTime;
                    existing.IsActive = announcement.IsActive;
                    existing.ModifiedBy = announcement.ModifiedBy;
                    existing.ModifiedOn = DateTime.Now;
                }
            }
            else
            {
                announcement.CreatedOn = DateTime.Now;
                _context.SST2_sysCompanyAnnouncement.Add(announcement);
            }
            _context.SaveChanges();

            // Images
            foreach (var img in images)
            {
                if (img.AnnouncementImageId > 0)
                {
                    var existingImg = _context.SST2_sysCompanyAnnouncementImages.FirstOrDefault(x => x.AnnouncementImageId == img.AnnouncementImageId);
                    if (existingImg != null)
                    {
                        existingImg.ImageFilePath = img.ImageFilePath;
                        existingImg.IsActive = img.IsActive;
                        existingImg.IsDeleted = img.IsDeleted;
                        existingImg.ModifiedBy = img.ModifiedBy;
                        existingImg.ModifiedOn = DateTime.Now;
                    }
                }
                else
                {
                    img.CompanyAnnouncementId = announcement.CompanyAnnouncementId;
                    img.CreatedOn = DateTime.Now;
                    _context.SST2_sysCompanyAnnouncementImages.Add(img);
                }
            }
            _context.SaveChanges();
            return (true, announcement.CompanyAnnouncementId);
        }

        public bool DeleteCompanyAnnouncement(int id, int? deletedBy)
        {
            var entity = _context.SST2_sysCompanyAnnouncement.FirstOrDefault(x => x.CompanyAnnouncementId == id);
            if (entity != null)
            {
                entity.IsDeleted = true;
                entity.DeletedBy = deletedBy;
                entity.DeletedOn = DateTime.Now;
                var images = _context.SST2_sysCompanyAnnouncementImages.Where(x => x.CompanyAnnouncementId == id).ToList();
                foreach (var img in images)
                {
                    img.IsDeleted = true;
                    img.DeletedBy = deletedBy;
                    img.DeletedOn = DateTime.Now;
                }
                _context.SaveChanges();
                return true;
            }
            return false;
        }
        
        public bool DeleteAnnouncementImage(int AnnouncementId, int AnnouncementImageId, int? deletedBy)
        {
            var entity = _context.SST2_sysCompanyAnnouncementImages.FirstOrDefault(x => x.AnnouncementImageId == AnnouncementImageId && x.CompanyAnnouncementId == AnnouncementId);
            if (entity != null)
            {
                entity.IsDeleted = true;
                entity.DeletedBy = deletedBy;
                entity.DeletedOn = DateTime.Now;
                _context.SaveChanges();
                return true;
            }
            return false;
        }
       
        public List<SST2_sysCompanyAnnouncement> GetCompanyAnnouncementsListForDashboard(out int totalCount, int pageNumber = 1, int pageSize = 10)
        {
            var query = _context.SST2_sysCompanyAnnouncement
                                .Where(x => !x.IsDeleted && x.IsActive)
                                .OrderByDescending(x => x.PublishedDateTime);

             totalCount = query.Count();
            var data = query.Skip((pageNumber - 1) * pageSize)
                            .Take(pageSize)
                            .ToList();

            return data;
          
        }

        public async Task<IEnumerable<dynamic>> GetUserRoleHierarchyIndex(
          int userId,
          int deptId)
        {
            using var connection =
                new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            parameters.Add("@UserId", userId);
            parameters.Add("@DeptId", deptId);

            var result = await connection.QueryAsync<dynamic>(
                StoredProceduresName.SST2_USP_GetUserRoleHierarchyIndex,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public bool UpdateFeaturePagesOrder(List<MenuOrderItemDto> items)
        {
            try
            {
                if (items == null || items.Count == 0) return false;

                using (var conn = _context.Database.GetDbConnection())
                {
                    if (conn.State != System.Data.ConnectionState.Open)
                        conn.Open();

                    using (var trans = conn.BeginTransaction())
                    {
                        using (var cmd = conn.CreateCommand())
                        {
                            cmd.Transaction = trans;
                            var sb = new StringBuilder();
                            int idx = 0;

                            foreach (var item in items)
                            {
                                sb.AppendLine($"UPDATE SST2_sysFeaturePages SET DisplayOrder = @Order_{idx}, ModifiedOn = GETDATE() WHERE Id = @Id_{idx};");

                                var pId = cmd.CreateParameter();
                                pId.ParameterName = $"@Id_{idx}";
                                pId.Value = item.Id;
                                cmd.Parameters.Add(pId);

                                var pOrder = cmd.CreateParameter();
                                pOrder.ParameterName = $"@Order_{idx}";
                                pOrder.Value = item.DisplayOrder;
                                cmd.Parameters.Add(pOrder);

                                idx++;
                            }

                            cmd.CommandText = sb.ToString();
                            cmd.ExecuteNonQuery();
                        }

                        trans.Commit();
                        return true;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine("UpdateFeaturePagesOrder Error: " + ex.Message);
                return false;
            }
        }

    }
}
