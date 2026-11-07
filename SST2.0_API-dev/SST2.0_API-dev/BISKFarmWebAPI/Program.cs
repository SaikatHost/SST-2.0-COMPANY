using BISKFarm.Application.DIContainer;
using BISKFarm.Application.Service.Implementation;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DIContainer;
using BISKFarm.Infrastructure.Repository.Implementation;
using BISKFarmWebAPI.Middleware;

using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using BISKFarm.Infrastructure.Service;

using System.Text;
var builder = WebApplication.CreateBuilder(args);

// Map SP columns like ZONE_STATE / bm_name to PascalCase properties (ZoneState / BmName)
Dapper.DefaultTypeMap.MatchNamesWithUnderscores = true;


// Get connection string
string? connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("SmtpSettings"));
#region Add services to the container.
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ExceptionHandlingMiddleware>();
builder.Services.AddScoped<UserActivityLogMiddleware>();
// Register layer di container
builder.Services.AddService();
int timeout = int.TryParse(builder.Configuration["SQLCommandTimeout:TimeoutInSec"], out var t) ? t : 30;
if (!string.IsNullOrEmpty(connectionString))
{
    builder.Services.AddInfrastructureServices(connectionString, timeout);
}
//var MyAllowSpecificOrigins = "_myAllowSpecificOrigins";

// Add CORS services to the container
//builder.Services.AddCors(options =>
//{
//    options.AddPolicy(MyAllowSpecificOrigins,
//        policy =>
//        {
//            policy.AllowAnyOrigin()
//                  .AllowAnyHeader()
//                  .AllowAnyMethod();
//        });
//});
builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// Bind JWT settings
var jwtSettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>();
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings?.Issuer,
        ValidAudience = jwtSettings?.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Key))
    };
});

builder.Services.AddAuthorization();
//Saikat Mondal start
builder.Services.AddScoped<IMasterService, MasterService>();
builder.Services.AddScoped<IMasterRepositories, MasterRepositories>();
builder.Services.AddScoped<IDSOnboardingRepository, DSOnboardingRepository>();
builder.Services.AddScoped<IISRSIOnboardingRepository, ISRSIOnboardingRepository>();
builder.Services.AddScoped<IFileStorageService, FileStorageService>();
//Saikat Mondal end

#endregion 

//Saikat Mondal start
builder.Services.AddScoped<IMasterService, MasterService>();
builder.Services.AddScoped<IMasterRepositories, MasterRepositories>();
builder.Services.AddScoped<IDSOnboardingRepository, DSOnboardingRepository>();
//builder.Services.AddScoped<IISRSIOnboardingRepository, ISRSIOnboardingRepository>();
builder.Services.AddScoped<IFileStorageService, FileStorageService>();
//Saikat Mondal end

var app = builder.Build();

// Enable Swagger only in development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enforce HTTPS
app.UseHttpsRedirection();

// Exception handler should be early to catch errors from later middleware
//app.UseMiddleware<ExceptionHandlingMiddleware>();

// Enable CORS before routing, auth, and controllers
//app.UseCors(options =>
//{
//    options
//         .WithOrigins("http://103.253.125.133:9001")
//        .AllowAnyOrigin()
//        .AllowAnyMethod()
//        .AllowAnyHeader();
//});

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "UploadedFiles")),
    RequestPath = "/UploadedFiles"
});
// Log user activity after exception handling and before authentication
//app.UseMiddleware<UserActivityLogMiddleware>();

// Enable routing
app.UseRouting();
app.UseCors(options =>
{
    options
        .AllowAnyOrigin()
        .AllowAnyMethod()
        .AllowAnyHeader();
});
// JWT authentication and authorization must be between UseRouting and UseEndpoints (or MapControllers)
app.UseAuthentication();
app.UseAuthorization();

// Map controller endpoints
app.MapControllers();

app.Run();
