using BISKFarm.Domain.Entities;
using BISKFarm.Infrastructure.DataAccess;

using Microsoft.EntityFrameworkCore;

using System;
using System.Net;
using System.Reflection;
using System.Text.Json;

namespace BISKFarmWebAPI.Middleware
{
    internal class UserActivityLogMiddleware : IMiddleware
    {
        private readonly ILogger<UserActivityLogMiddleware> _logger;
        private readonly AppDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UserActivityLogMiddleware(ILogger<UserActivityLogMiddleware> logger, AppDbContext context, IHttpContextAccessor httpContextAccessor)
        {
            _logger = logger;
            _context = context;
            _httpContextAccessor = httpContextAccessor;
        }

        /// <summary>
        /// Middleware entry point.  
        /// Logs user activity information (URL, action, module, token, IP address, etc.) 
        /// from each incoming request that contains a valid Authorization Bearer token.
        /// </summary>
        /// <param name="context">Current HTTP request context</param>
        /// <param name="_next">Next middleware in the pipeline</param>
        public async Task InvokeAsync(HttpContext context, RequestDelegate _next)
        {
            // Check if Authorization header exists
            if (context.Request.Headers.ContainsKey("Authorization"))
            {
                var authHeader = context.Request.Headers["Authorization"].ToString();

                // Validate Bearer token format
                if (authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                {
                    string? jwtToken = string.Empty;
                    string? httpMethod = context.Request.Method;
                    string? path = context.Request.Path;
                    string? clientIp = context.Connection.RemoteIpAddress?.ToString();
                    string? moduleName = string.Empty;
                    string? methodName = string.Empty;

                    // Extract token
                    jwtToken = authHeader.Substring("Bearer ".Length).Trim();

                    if (!string.IsNullOrEmpty(jwtToken))
                    {
                        // Extract route data for controller and action names
                        var routeData = context.GetRouteData();
                        if (routeData != null)
                        {
                            if (routeData.Values.TryGetValue("controller", out var controllerName))
                            {
                                moduleName = (string?)controllerName;
                            }
                            if (routeData.Values.TryGetValue("action", out var actionName))
                            {
                                methodName = (string?)actionName;
                            }
                        }

                        var httpContext = _httpContextAccessor.HttpContext;

                        // Extract User GUID from JWT claims
                        var userGuidClaim = context?.User?.FindFirst("UserGUID")?.Value;

                        Guid? userGuid = null;
                        if (Guid.TryParse(userGuidClaim, out var parsedGuid))
                        {
                            userGuid = parsedGuid;
                        }

                        // Prepare user activity log entity
                        SST2_sysUserActivityLog sysActivityLog = new SST2_sysUserActivityLog();
                        sysActivityLog.ActionURL = path;
                        sysActivityLog.UserGUID = userGuid;
                        sysActivityLog.ActionMethod = methodName;
                        sysActivityLog.Module = moduleName;
                        sysActivityLog.Token = jwtToken;
                        sysActivityLog.HttpMethod = httpMethod;
                        sysActivityLog.IPAddress = clientIp;

                        // Insert log into the database
                        _context.SST2_sysUserActivityLog.Add(sysActivityLog);
                        _context.SaveChanges();
                    }
                }
            }

            // Call next middleware in the pipeline
            await _next(context);
        }
    }
}
