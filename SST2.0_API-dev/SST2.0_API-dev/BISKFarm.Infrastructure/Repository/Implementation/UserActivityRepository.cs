using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities.UserAccessControl;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DataAccess;
using BISKFarm.Infrastructure.Service;

using Microsoft.EntityFrameworkCore;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    /// <summary>
    /// Repository implementation for handling user activity related operations such as login, 
    /// updating password, user management, and filtering user data.
    /// </summary>
    public class UserActivityRepository : IUserActivityRepository
    {
        private readonly AppDbContext _context;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IRoleBasedAccessControlRepository _iRoleBasedAccessControlRepository;

        /// <summary>
        /// Initializes a new instance of the <see cref="UserActivityRepository"/> class.
        /// </summary>
        /// <param name="context">Application database context.</param>
        /// <param name="spExecutor">Stored procedure executor instance.</param>
        /// <param name="iRoleBasedAccessControlRepository">Role-based access control repository.</param>
        public UserActivityRepository(AppDbContext context, IStoredProcedureExecutor spExecutor, IRoleBasedAccessControlRepository iRoleBasedAccessControlRepository)
        {
            _context = context;
            _spExecutor = spExecutor;
            _iRoleBasedAccessControlRepository = iRoleBasedAccessControlRepository;
        }

        /// <summary>
        /// Retrieves login user details based on provided credentials.
        /// </summary>
        /// <param name="data">Login request containing username and password.</param>
        /// <returns>Returns user login response model if matched; otherwise null.</returns>


        public LoginResponseModel? getLoginUserDetails(LoginRequest data)
        {
            string? encryptedPassword = EncryptionService.Encrypt(data.Password ?? string.Empty);

            IQueryable<SST2_sysLoginUsers> query = _context.SST2_sysLoginUsers
                .Where(u => u.LoginPassword == encryptedPassword && u.IsActive);

            //if (IsEmail(data.Username))
            //{
            //    query = query.Where(u => u.EmailAddress == data.Username);
            //}
            //else
            //{
            //    query = query.Where(u => u.UspUserId == data.Username);
            //}
            query = query.Where(u => u.UspUserId == data.Username);
            var userData = query
                .Select(u => new LoginResponseModel
                {
                    UserId = u.UserId,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    EmailAddress = u.EmailAddress,
                    IsActive = u.IsActive,
                    IsAdmin = u.IsAdmin,
                    PasswordExpiryOn = u.PasswordExpiryOn,
                    UspUserId = u.UspUserId,
                    USP_GROUP_CODE=u.USP_GROUP_CODE,
                    UspUserIdN=u.UspUserIdN,
                    IS_CRA=u.IS_CRA
                })
                .FirstOrDefault();

            if (userData != null)
            {
                try
                {
                    string? uspUserId = userData.UspUserId ?? "";

                    string? userType = "SO";
                    var matchAlpha = System.Text.RegularExpressions.Regex.Match(uspUserId, @"^([A-Za-z]+)");
                    if (matchAlpha.Success)
                    {
                        userType = matchAlpha.Groups[1].Value.ToUpper();
                    }

                    string? userIdNumeric = uspUserId;
                    var matchNum = System.Text.RegularExpressions.Regex.Match(uspUserId, @"(\d+)$");
                    if (matchNum.Success)
                    {
                        userIdNumeric = matchNum.Groups[1].Value;
                    }

                    string? connectionString = _context.Database.GetConnectionString();

                    using var connection = new Microsoft.Data.SqlClient.SqlConnection(connectionString);
                    connection.Open();

                    string? hierarchyQuery = "SELECT SL_NO FROM VW_HIERARCHY(NOLOCK) WHERE ID = @UserType";
                    using var cmdHierarchy = new Microsoft.Data.SqlClient.SqlCommand(hierarchyQuery, connection);
                    cmdHierarchy.Parameters.AddWithValue("@UserType", userType);
                    var hierarchyResult = cmdHierarchy.ExecuteScalar();

                    if (hierarchyResult != null && hierarchyResult != DBNull.Value)
                    {
                        userData.APPROVER_LEVEL = Convert.ToInt32(hierarchyResult);
                    }
                    else
                    {
                        userData.APPROVER_LEVEL = 1;
                    }

                    string? zoneQuery = @"SELECT DISTINCT TOP 1 ZONE_STATE, NEW_ZONE_GRP 
                                 FROM BM_ASM_SO_RDS_MAST(NOLOCK) 
                                 WHERE SO_ID = @UserIdNumeric 
                                    OR ASM_ID = @UserIdNumeric 
                                    OR BM_ID = @UserIdNumeric 
                                    OR RSM_ID = @UserIdNumeric 
                                    OR RDS_ID = @UserIdNumeric";

                    using var cmdZone = new Microsoft.Data.SqlClient.SqlCommand(zoneQuery, connection);
                    cmdZone.Parameters.AddWithValue("@UserIdNumeric", userIdNumeric);

                    using var reader = cmdZone.ExecuteReader();
                    if (reader.Read())
                    {
                        userData.ZoneState = reader["ZONE_STATE"]?.ToString();
                        userData.Region = reader["NEW_ZONE_GRP"]?.ToString();
                    }
                    connection.Close();
                    connection.Open();

                    // USER ROLES
                    //string userRoles = @"
                    //    SELECT TOP 1 
                    //        RoleHierarchyIndex
                    //    FROM SST2_sysUserRoles AS MAP
                    //    INNER JOIN SST2_sysUserDepartmentRoleMapping AS DEPT 
                    //        ON MAP.RoleId = DEPT.RoleId
                    //    WHERE DEPT.UserId = @UserIdNumeric";

                    //using (var cmdUserRoles = new Microsoft.Data.SqlClient.SqlCommand(userRoles, connection))
                    //{
                    //    cmdUserRoles.Parameters.AddWithValue("@UserIdNumeric", Convert.ToInt32( userIdNumeric));

                    //    using (var readerRoles = cmdUserRoles.ExecuteReader())
                    //    {
                    //        if (readerRoles.Read())
                    //        {
                    //            userData.RoleHierarchyIndex =
                    //                readerRoles["RoleHierarchyIndex"] != DBNull.Value
                    //                    ? Convert.ToInt32(readerRoles["RoleHierarchyIndex"])
                    //                    : 0;
                    //        }
                    //        else
                    //        {
                    //            userData.RoleHierarchyIndex = 0;
                    //        }
                    //    }
                    //}


                }
                catch (Exception ex)
                {
                    userData.APPROVER_LEVEL = 1;
                }
            }

            return userData;
        }



        /// <summary>
        /// Determines whether the provided username is an email address.
        /// </summary>
        /// <param name="username">Input username string.</param>
        /// <returns>True if valid email; otherwise false.</returns>
        public bool IsEmail(string? username)
        {
            if (string.IsNullOrWhiteSpace(username))
                return false;

            string? pattern = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
            return Regex.IsMatch(username, pattern, RegexOptions.IgnoreCase);
        }

        /// <summary>
        /// Checks if a user exists with the given email.
        /// </summary>
        /// <param name="email">Email address.</param>
        /// <returns>True if exists; otherwise false.</returns>
        public bool IsUserExistByEmail(string? email)
        {
            return _context.SST2_sysLoginUsers.Any(u => u.EmailAddress == email && u.IsActive && !u.IsDeleted);
        }

        /// <summary>
        /// Retrieves user details based on email address.
        /// </summary>
        /// <param name="email">Email address.</param>
        /// <returns>User entity if found; otherwise null.</returns>
        public SST2_sysLoginUsers? getUserDetailsByEmailAddress(string? email)
        {
            return _context.SST2_sysLoginUsers.FirstOrDefault(u => u.EmailAddress == email && u.IsActive && !u.IsDeleted);
        }

        /// <summary>
        /// Updates the user password and resets password expiry if a change request exists.
        /// </summary>
        /// <param name="UserId">User identifier.</param>
        /// <param name="Password">New password.</param>
        /// <returns>True if updated; otherwise false.</returns>
        public bool UpdateUserPassword(int UserId, string? Password)
        {
            var userData = _context.SST2_sysLoginUsers.FirstOrDefault(u => u.UserId == UserId);
            string? EncryptedPassword = EncryptionService.Encrypt(Password);
            if (userData != null)
            {
                if (userData.IsChangePasswordRequest == true)
                {
                    userData.PasswordExpiryOn = DateTime.Now.AddDays(90);
                    userData.LoginPassword = EncryptedPassword;
                    userData.IsChangePasswordRequest = false;
                    _context.SST2_sysLoginUsers.Update(userData);
                    return _context.SaveChanges() > 0;
                }
            }
            return false;
        }

        /// <summary>
        /// Updates the change password request tracker for the user.
        /// </summary>
        /// <param name="UserId">User identifier.</param>
        /// <returns>True if updated or already set; otherwise false.</returns>
        public bool UpdateUserChangePasswordRequestTracker(int UserId)
        {
            var userData = _context.SST2_sysLoginUsers.FirstOrDefault(u => u.UserId == UserId);
            if (userData != null)
            {
                if (userData.IsChangePasswordRequest == false)
                {
                    userData.IsChangePasswordRequest = true;
                    _context.SST2_sysLoginUsers.Update(userData);
                    return _context.SaveChanges() > 0;
                }
            }
            return true;
        }

        /// <summary>
        /// Filters login user records using stored procedure and filter parameters.
        /// </summary>
        /// <param name="data">Extended filter model.</param>
        /// <returns>List of filtered user records.</returns>
        public ResponseEntityModel FilterLoginUserData(DataTableFilterRequest filter)
        {
            ResponseEntityModel response = new ResponseEntityModel();
            try
            {
                var query = _context.SST2_sysLoginUsers.Where(u => !u.IsDeleted);

                int totalRecords = query.Count();

                if (!string.IsNullOrWhiteSpace(filter.SearchValue))
                {
                    var searchTerms = filter.SearchValue.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
                    foreach (var term in searchTerms)
                    {
                        var word = term.Trim();
                        query = query.Where(x =>
                            (x.FirstName != null && x.FirstName.Contains(word)) ||
                            (x.MiddleName != null && x.MiddleName.Contains(word)) ||
                            (x.LastName != null && x.LastName.Contains(word)) ||
                            (x.EmailAddress != null && x.EmailAddress.Contains(word)) ||
                            (x.PhoneNumber != null && x.PhoneNumber.Contains(word)) ||
                            (x.UspUserId != null && x.UspUserId.Contains(word))
                        );
                    }
                }

                if (filter.IsActive.HasValue)
                {
                    query = query.Where(x => x.IsActive == filter.IsActive.Value);
                }

                int filteredRecords = query.Count();

                var data = query.OrderByDescending(x => x.UserId)
                                .Skip(filter.Start)
                                .Take(filter.Length > 0 ? filter.Length : 10)
                                .Select(x => new UserListResponse
                                {
                                    UserId = x.UserId,
                                    FirstName = x.FirstName,
                                    MiddleName = x.MiddleName,
                                    LastName = x.LastName,
                                    EmailAddress = x.EmailAddress,
                                    PhoneNumber = x.PhoneNumber,
                                    UspUserId = x.UspUserId,
                                    IsAdmin = x.IsAdmin,
                                    IsActive = x.IsActive,
                                    IsDeleted = x.IsDeleted
                                })
                                .ToList();

                response.IsValid = true;
                response.LastCallData = new DataTableResponse<UserListResponse>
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

        /// <summary>
        /// Retrieves complete user data based on user identifier.
        /// </summary>
        /// <param name="UserId">User identifier.</param>
        /// <returns>User details response model.</returns>
        public UserGetResponse GetUserData(int UserId)
        {
            var data = _context.SST2_sysLoginUsers.Select(u => new UserGetResponse()
            {
                UserId = u.UserId,
                EmailAddress = u.EmailAddress,
                FirstName = u.FirstName,
                LastName = u.LastName,
                IsActive = u.IsActive,
                IsAdmin = u.IsAdmin,
                IsDeleted = u.IsDeleted,
                LastLoginDateTime = u.LastLoginDateTime,
                MiddleName = u.MiddleName,
                PhoneNumber = u.PhoneNumber,
                UspUserId = u.UspUserId
            }).Where(r => r.UserId == UserId).FirstOrDefault();
            if (data != null)
            {
                data.DeptIds = _context.SST2_sysUserDepartmentMapping.Where(r => r.UserId == UserId && r.IsActive == true && r.IsDeleted == false).Select(r => r.DeptId).ToArray();
            }
            return data ?? new UserGetResponse();
        }

        /// <summary>
        /// Soft deletes a user and marks related mappings as deleted.
        /// </summary>
        /// <param name="UserId">User identifier.</param>
        /// <param name="DeletedBy">User who performed deletion.</param>
        /// <returns>True if deleted; otherwise false.</returns>
        public bool DeleteLoginUser(int UserId, int? DeletedBy)
        {
            var userData = _context.SST2_sysLoginUsers.Where(u => u.UserId == UserId).FirstOrDefault();
            if (userData != null)
            {
                userData.IsDeleted = true;
                userData.DeletedOn = DateTime.Now;
                userData.DeletedBy = DeletedBy;

                var userDeptMappingRecords = _context.SST2_sysUserDepartmentMapping.Where(r => r.UserId == UserId).ToList();
                userDeptMappingRecords.ForEach(p => p.IsDeleted = true);

                var userDeptRoleMappingRecords = _context.SST2_sysUserDepartmentRoleMapping.Where(r => r.UserId == UserId).ToList();
                userDeptRoleMappingRecords.ForEach(p => p.IsDeleted = true);

                return _context.SaveChanges() > 0;
            }
            return false;
        }

        /// <summary>
        /// Saves or updates login user information.
        /// </summary>
        /// <param name="Data">User entity to save or update.</param>
        /// <returns>A tuple indicating success and user ID.</returns>
        public (bool, int) SaveLoginUser(SST2_sysLoginUsers Data)
        {
            if (Data == null) { return (false, 0); }

            // 1. Employee ID (UspUserId) Duplicate Check
            if (!string.IsNullOrEmpty(Data.UspUserId))
            {
                var duplicateExists = _context.SST2_sysLoginUsers
                    .AsNoTracking()
                    .Any(u => u.UspUserId == Data.UspUserId && u.UserId != Data.UserId);

                if (duplicateExists)
                {
                    return (false, -1); // -1 = Duplicate Employee ID
                }
            }

            // 2. Email Address / UserName Duplicate Check (Added)
            if (!string.IsNullOrEmpty(Data.EmailAddress))
            {
                var duplicateEmailExists = _context.SST2_sysLoginUsers
                    .AsNoTracking()
                    .Any(u => (u.EmailAddress == Data.EmailAddress || u.UserName == Data.EmailAddress) && u.UserId != Data.UserId);

                if (duplicateEmailExists)
                {
                    return (false, -2); // -2 = Duplicate Email
                }
            }

            if (Data.UserId > 0)
            {
                var UserData = _context.SST2_sysLoginUsers.Where(u => u.UserId == Data.UserId).FirstOrDefault();
                if (UserData != null)
                {
                    UserData.UspUserId = Data.UspUserId; // Employee ID update
                    UserData.FirstName = Data.FirstName;
                    UserData.LastName = Data.LastName;
                    UserData.EmailAddress = Data.EmailAddress;
                    UserData.UserName = Data.EmailAddress;
                    UserData.IsAdmin = Data.IsAdmin;
                    UserData.IsActive = Data.IsActive;
                    UserData.PhoneNumber = Data.PhoneNumber;
                    UserData.MiddleName = Data.MiddleName;
                    UserData.ModifiedOn = DateTime.Now;
                    UserData.ModifiedBy = Data.ModifiedBy;
                    if (!string.IsNullOrEmpty(Data.LoginPassword))
                    {
                        UserData.LoginPassword = EncryptionService.Encrypt(Data.LoginPassword);
                        UserData.PasswordExpiryOn = DateTime.Now.AddDays(90);
                    }

                    var effectedRawCount = _context.SaveChanges();
                    return (effectedRawCount > 0, UserData.UserId);
                }
            }
            else
            {
                Data.LoginPassword = EncryptionService.Encrypt(Data.LoginPassword);
                Data.PasswordExpiryOn = DateTime.Now.AddDays(90);
                Data.CreatedOn = DateTime.Now;
                Data.CreatedBy = Data.ModifiedBy;
                _context.SST2_sysLoginUsers.Add(Data);
                var effectedRawCount = _context.SaveChanges();
                return (effectedRawCount > 0, Data.UserId);
            }
            return (false, 0);
        }
        public bool UpdateUserContactDetails(UpdateContactDetailsRequest request)
        {
            try
            {
                int rowsAffected = _context.Database.ExecuteSqlInterpolated(
                    $@"UPDATE SST2_sysLoginUsers 
               SET PhoneNumber = {request.PhoneNumber},
                   WhatsAppNumber = {request.WhatsAppNumber},
                   EmailAddress = {request.EmailAddress},
                   ModifiedOn = GETDATE()
               WHERE UspUserId = {request.UspUserId}");

                return rowsAffected > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                return false;
            }
        }

        public bool IsContactDetailsPending(int userId)
        {
            try
            {
                using (var command = _context.Database.GetDbConnection().CreateCommand())
                {
                    command.CommandText = @"
                SELECT COUNT(1) 
                FROM SST2_sysLoginUsers 
                WHERE UserId = @UserId 
                  AND (PhoneNumber IS NULL OR LTRIM(RTRIM(PhoneNumber)) = '' 
                       OR WhatsAppNumber IS NULL OR LTRIM(RTRIM(WhatsAppNumber)) = '' 
                       OR EmailAddress IS NULL OR LTRIM(RTRIM(EmailAddress)) = '')";

                    var param = command.CreateParameter();
                    param.ParameterName = "@UserId";
                    param.Value = userId;
                    command.Parameters.Add(param);

                    if (command.Connection.State != System.Data.ConnectionState.Open)
                        command.Connection.Open();

                    int count = Convert.ToInt32(command.ExecuteScalar());
                    return count > 0;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                return false;
            }
        }
    }
}
