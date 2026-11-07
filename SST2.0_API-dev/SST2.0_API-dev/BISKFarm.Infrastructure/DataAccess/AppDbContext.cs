using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.Product;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Entities.Score;
using BISKFarm.Domain.Entities.Target;
using BISKFarm.Domain.Entities.UserAccessControl;
using Microsoft.EntityFrameworkCore;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Xml;

namespace BISKFarm.Infrastructure.DataAccess
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
            
        }

        public DbSet<SST2_sysUserActivityLog> SST2_sysUserActivityLog { get; set; }
        public DbSet<SST2_sysErrorLog> SST2_SysErrorLog { get; set; }
        public DbSet<SST2_sysLog> SST2_SysLog { get; set; }
        public DbSet<SST2_sysEmailTemplates> SST2_SysEmailTemplates { get; set; }

        public DbSet<SUB_SuperProfile> SUB_SuperProfile { get; set; }
        public DbSet<SST2_sysLoginUsers> SST2_sysLoginUsers { get; set; }
        public DbSet<SST2_sysUserRoles> SST2_sysUserRoles { get; set; }
        public DbSet<SST2_sysFeaturePages> SST2_sysFeaturePages { get; set; }
        public DbSet<SST2_sysUserRoleMapping> SST2_sysUserRoleMapping { get; set; }
        public DbSet<SST2_sysRoleFeatureMapping> SST2_sysRoleFeatureMapping { get; set; }
        public DbSet<SST2_sysDepartments> SST2_sysDepartments { get; set; }
        public DbSet<SST2_sysDepartmentRoleMapping> SST2_sysDepartmentRoleMapping { get; set; }
        public DbSet<SST2_sysDepartmentFeatureMapping> SST2_sysDepartmentFeatureMapping { get; set; }
        public DbSet<SST2_sysUserDepartmentMapping> SST2_sysUserDepartmentMapping { get; set; }
        public DbSet<SST2_sysUserDepartmentRoleMapping> SST2_sysUserDepartmentRoleMapping { get; set; }

        public DbSet<SST2_sysCompanyAnnouncement> SST2_sysCompanyAnnouncement { get; set; }
        public DbSet<SST2_sysCompanyAnnouncementImages> SST2_sysCompanyAnnouncementImages { get; set; }

        #region RDS onboarding table configuration

        public DbSet<RDS_SuperProfile> RDS_SuperProfile { get; set; }
        public DbSet<RDS_SuperProfile_CurrentBusinessDetails> RDS_SuperProfile_CurrentBusinessDetails { get; set; }
        public DbSet<RDS_SuperProfile_RouteSubStockist> RDS_SuperProfile_RouteSubStockist { get; set; }
        public DbSet<SUB_SuperProfile_RouteSubStockist> SUB_SuperProfile_RouteSubStockist { get; set; }
        public DbSet<RDS_SuperProfile_RouteSubStockistSUB> RDS_SuperProfile_RouteSubStockistSUB { get; set; }
        public DbSet<RDS_Super_ExitForm> RDS_Super_ExitForm { get; set; }

        public DbSet<SUB_SuperProfile_CurrentBusinessDetails> SUB_SuperProfile_CurrentBusinessDetails { get; set; }
        public DbSet<RDS_SUPER_PROFILE_DOC> RDS_SUPER_PROFILE_DOC { get; set; }
        public DbSet<SUB_SUPER_PROFILE_DOC> SUB_SUPER_PROFILE_DOC { get; set; }
        public DbSet<RDS_BUSINESS_PROPOSAL> RDS_BUSINESS_PROPOSAL { get; set; }
        public DbSet<SO_MAST> SO_MAST { get; set; }
        public DbSet<TOWN_MAST_NEW> TOWN_MAST_NEW { get; set; }
        public DbSet<CensusTown> CENSUS_TOWN { get; set; }
        #endregion

        #region RDS BUSINESS SUBSIDY
        //public DbSet<RDS_BUSINESS_SUBSIDY_MANAGEMENT> RDS_BUSINESS_SUBSIDY_MANAGEMENT { get; set; }
        #endregion

        #region
        public DbSet<ITEM_MAST> ITEM_MAST { get; set; }
        #endregion

        #region Bisk Target

        public DbSet<BISK_SCORE_ATTRIBUTE_MASTER> BISK_SCORE_ATTRIBUTE_MASTER { get; set; }
        public DbSet<BISK_SCORE_SEGMENT_MASTER> BISK_SCORE_SEGMENT_MASTER { get; set; }
        public DbSet<BISK_SCORE_DEPARTMENT> BISK_SCORE_DEPARTMENT { get; set; }
        
        public DbSet<BISK_SCORE_MATRIX> BISK_SCORE_MATRIX { get; set; }
        public DbSet<BISK_SCORE_MATRIX_ATTRIBUTES> BISK_SCORE_MATRIX_ATTRIBUTES { get; set; }
        public DbSet<BISK_SCORE_REGION> BISK_SCORE_REGION { get; set; }
        public DbSet<RSM_MAST> RSM_MAST { get; set; }
        public DbSet<RBM_MAST> RBM_MAST { get; set; }
        public DbSet<BISK_TARGET> BISK_TARGET { get; set; }
        public DbSet<BM_ASM_SO_RDS_MAST> BM_ASM_SO_RDS_MAST { get; set; }
        #endregion

        // Optional: Fluent API config
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Other configurations
            modelBuilder.Entity<RDS_SUPER_PROFILE_DOC>().HasNoKey();
            modelBuilder.Entity<TOWN_MAST_NEW>().HasNoKey();
            modelBuilder.Entity<CensusTown>().HasNoKey();
            modelBuilder.Entity<SUB_SUPER_PROFILE_DOC>().HasKey(x => new { x.subProfileId, x.IMAGETYPE });

            ////DUMMY ENTRY IN DUMMY TABLES
            //modelBuilder.Entity<RDS_SuperProfile_RouteSubStockist>().ToTable("RDS_SuperProfile_RouteSubStockist_UAT");
            //modelBuilder.Entity<RDS_SUPER_PROFILE_DOC>().ToTable("RDS_SUPER_PROFILE_DOC_UAT");
            //modelBuilder.Entity<RDS_SuperProfile_CurrentBusinessDetails>().ToTable("RDS_SuperProfile_CurrentBusinessDetails_UAT");
            //modelBuilder.Entity<RDS_SuperProfile>().ToTable("RDS_SuperProfile_UAT");
            //modelBuilder.Entity<RDS_BUSINESS_PROPOSAL>().ToTable("RDS_BUSINESS_PROPOSAL_UAT");
            //modelBuilder.Entity<RDS_Super_ExitForm>().ToTable("RDS_Super_ExitForm_UAT");
            modelBuilder.Entity<RDS_SuperProfile>(entity =>
            {
                entity.Property(e => e.FST_USER_ENTRY_DATETIME)
                      .HasDefaultValue(DateTime.Now);

                entity.Property(e => e.SEC_USER_ENTRY_DATETIME).
                      HasDefaultValue(DateTime.Now);

                entity.Property(e => e.THRD_USER_ENTRY_DATETIME).
                      HasDefaultValue(DateTime.Now);
            });

        }
    }
}
