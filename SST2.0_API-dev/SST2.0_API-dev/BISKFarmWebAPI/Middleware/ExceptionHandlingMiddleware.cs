using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities;
using BISKFarm.Infrastructure.DataAccess;

using System.Net;
using System.Text.Json;

namespace BISKFarmWebAPI.Middleware
{
    internal class ExceptionHandlingMiddleware : IMiddleware
    {
        private readonly ILogger<ExceptionHandlingMiddleware> _logger;
        private readonly AppDbContext _context;

        public ExceptionHandlingMiddleware(ILogger<ExceptionHandlingMiddleware> logger, AppDbContext context)
        {
            _logger = logger;
            _context = context;
        }

        /// <summary>
        /// Main middleware execution method.  
        /// Wraps the request pipeline inside a try/catch block to handle all unhandled exceptions.
        /// Logs the exception and returns a standard error response to the client.
        /// </summary>
        public async Task InvokeAsync(HttpContext context, RequestDelegate _next)
        {
            try
            {
                await _next(context); // Proceed to next middleware or controller
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unhandled exception occurred.");
                await HandleExceptionAsync(context, ex); // Handle and log the exception
            }
        }

        /// <summary>
        /// Handles the exception by logging details to database and returning a formatted error response.
        /// </summary>
        /// <param name="context">Current HTTP request context</param>
        /// <param name="exception">The unhandled exception</param>
        private Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            string? jwtToken = string.Empty;
            string? httpMethod = context.Request.Method;
            string? path = context.Request.Path;
            string? clientIp = context.Connection.RemoteIpAddress?.ToString();
            string? moduleName = string.Empty;
            string? methodName = string.Empty;

            // Extract JWT token from Authorization header if available
            if (context.Request.Headers.ContainsKey("Authorization"))
            {
                var authHeader = context.Request.Headers["Authorization"].ToString();
                if (authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                {
                    jwtToken = authHeader.Substring("Bearer ".Length).Trim();
                }
            }

            // Extract controller and action names from route data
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

            // Prepare error log entry
            SST2_sysErrorLog sysErrorLog = new SST2_sysErrorLog();
            sysErrorLog.ActionURL = path;
            sysErrorLog.ActionMethod = methodName;
            sysErrorLog.ErrorMessage = exception.Message;
            sysErrorLog.StackTrace = exception.StackTrace;
            sysErrorLog.Module = moduleName;
            sysErrorLog.Token = jwtToken;
            sysErrorLog.HttpMethod = httpMethod;

            // Save error details to the database
            _context.SST2_SysErrorLog.Add(sysErrorLog);
            _context.SaveChanges();

            // Prepare error response
            var statusCode = (int)HttpStatusCode.InternalServerError;
            var result = JsonSerializer.Serialize(new ResultWithoutData()
            {
                StatusCode = statusCode,
                ErrorMsg = "An unexpected error occurred. Please try again later."
            });

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = statusCode;

            // Return the formatted error response to client
            return context.Response.WriteAsync(result);
        }
    }
}
