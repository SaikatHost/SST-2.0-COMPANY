using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SuperSubDetailsDto
    {
        public int rdS_IDSUB { get; set; }
        public string? rdS_NAMESUB { get; set; }
        public string? NAMEOFPROP1 { get; set; }
        public string? CONTACTNO1 { get; set; }
        public string? RDS_ADDR1 { get; set; }


        public int SO_ID { get; set; }
        public int RDS_ID { get; set; }
        public string? NAMEOFPROP2 { get; set; }
        public string? ADDRESS { get; set; }
        public string? CONTACTNO2 { get; set; }
        public DateTime CREATION_DATE { get; set; }
        public decimal DISTANCEFROMSUPER { get; set; }
        public string? OFFICEADDRESS { get; set; }
        public string? PIN_CODE { get; set; }
        public string? DISTRICT { get; set; }
        public string? TOWN { get; set; }
        public string? STATE { get; set; }
        public string? TOWNCODE { get; set; }
    }


    public class SubRouteDetailsDto
    {
        public int rds_id { get; set; }
        public int rds_idsub { get; set; }
        public long route_id { get; set; }
        public string? route_name { get; set; }
        public int freq_of_visit { get; set; }
        public int distance_from_rds { get; set; }
        public decimal expected_business { get; set; }
        public int no_of_outlets { get; set; }
    }

    public class GetSuperSubRouteRequest
    {
        public int rds_id { get; set; }
        public int sub_id { get; set; }
        public string? soId { get; set; }

    }



}
