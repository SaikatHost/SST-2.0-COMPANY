using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Domain.Interfaces.Repositories.Product;
using BISKFarm.Domain.Interfaces.Repositories.Score;
using BISKFarm.Domain.Interfaces.Repositories.Subsidey;
using BISKFarm.Domain.Interfaces.Repositories.Target;
using BISKFarm.Infrastructure.DataAccess;
using BISKFarm.Infrastructure.Repository.Implementation;
using BISKFarm.Infrastructure.Repository.Implementation.Product;
using BISKFarm.Infrastructure.Repository.Implementation.Score;
using BISKFarm.Infrastructure.Repository.Implementation.Subsidy;
using BISKFarm.Infrastructure.Repository.Implementation.Target;
using BISKFarm.Infrastructure.Service;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.DIContainer
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, string? connectionString,int timeout)
        {
            services.AddScoped<IStoredProcedureExecutor, StoredProcedureExecutor>();
            
            //services.AddDbContext<AppDbContext>(options =>
            //options.UseSqlServer(connectionString));
            services.AddDbContext<AppDbContext>(options =>
                    options.UseSqlServer(connectionString, sqlOptions =>
                    {
                        sqlOptions.CommandTimeout(timeout); // timeout in seconds (default = 30)
                    }));
            services.AddScoped<ITokenService, TokenService>();

            services.AddScoped<IReportGenerationRepository, ReportGenerationRepository>();
            services.AddTransient<IEmailService, SmtpEmailService>();
            services.AddScoped <IEmailTeplateRepository, EmailTeplateRepository>();
            services.AddScoped<ICommonRepository, CommonRepository>();
            services.AddScoped<IUserActivityRepository, UserActivityRepository>();
            services.AddScoped<IRoleBasedAccessControlRepository, RoleBasedAccessControlRepository>();
            services.AddScoped<IRDSOnboardingRepository, RDSOnboardingRepository>();
            services.AddScoped<ITargetRepository, TargetRepository>();
            services.AddScoped<IProductRepository, ProductRepository>();
            services.AddScoped<IScoreRepository, ScoreRepository>();
            services.AddScoped<ISubsidyRepository, SubsidyRepository>();
            //Saikat Mondal start
            services.AddScoped<IMasterRepositories, MasterRepositories>();
            services.AddScoped<IDSOnboardingRepository, DSOnboardingRepository>();
            services.AddScoped<IISRSIOnboardingRepository, ISRSIOnboardingRepository>();
            services.AddScoped<IFileStorageService, FileStorageService>();
            services.AddScoped<IRDSOrderEntryRepository, RDSOrderEntryRepository>();
            services.AddScoped<IFareChartMasterRepository, FareChartMasterRepository>();
            services.AddScoped<IFJPEntryRepository, FJPEntryRepository>();
            //Saikat Mondal end
            return services;
        }
    }
}
