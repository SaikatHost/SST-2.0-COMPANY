using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.RdsOrderSave
{
    public class RdsOrderSubmitItem
    {
        public int SEQ_NO { get; set; }
        public string ITEM_CODE { get; set; } = string.Empty;
        public string? ITEM_DESC { get; set; }
        public string? PACK { get; set; }
        public decimal MRP { get; set; }
        public decimal RATE { get; set; }
        public decimal VOLUME { get; set; }
        public decimal LM_SALE { get; set; }
        public decimal CM_SALE { get; set; }
        public decimal NORMS { get; set; }
        public decimal CLOSING_STOCK { get; set; }
        public decimal REQUIREMENT { get; set; }
        public decimal ACT_ORDER { get; set; }
        public string? REMARKS { get; set; }
        public decimal BM_PLAN { get; set; }
        public decimal BALANCE_CM { get; set; }
        public decimal BALANCE_LM { get; set; }
        public bool ADJUSTED { get; set; }
        public string? ITEM_SUB_CAT { get; set; }   // SEMI SWEET, CRACKER ... (from request)
    }
    public class RdsOrderSubmitResult
    {
        public int? ORDER_NO { get; set; }
        public string RDS_ORDER_NO { get; set; } = string.Empty;
        public decimal TOTAL_VOLUME { get; set; }
        public string? VEHICLE_CODE { get; set; }
        public string? VEHICLE_TYPE { get; set; }
        public string? TO_EMAIL { get; set; }   // Depot mail id
        public string? CC_EMAIL { get; set; }   // "asm@x.com;so@x.com"
        public string? ASM_ID { get; set; }
        public string? SO_ID { get; set; }
        public string? YEAR_MONTH { get; set; } // "2026-11"

        /// <summary>SP result set 2 - all items in screen order with category (for the Excel).
        /// Not sent back in the API response.</summary>
        [System.Text.Json.Serialization.JsonIgnore]
        public List<RdsOrderSubmitItem> Items { get; set; } = new();
    }
    public class RdsOrderSaveRequest
    {
        [Required] public string RdsId { get; set; } = string.Empty;
        public string? RdsName { get; set; }

        [Required] public string BmId { get; set; } = string.Empty;
        public string? BmName { get; set; }
        public string? AsmName { get; set; }
        public string? SoName { get; set; }

        public string? NormDays { get; set; }

        /// <summary>true = create new order, false = update existing (send RdsOrderNo)</summary>
        public bool IsNewOrder { get; set; }

        /// <summary>Required only when IsNewOrder = false</summary>
        public string? RdsOrderNo { get; set; }

        public decimal RemittanceAmt { get; set; }
        public string? UpiNo { get; set; }
        public DateTime? UpiDate { get; set; }          // null = keep existing
        public decimal? CreditNoteAmt { get; set; }     // null = keep existing
        public string? HeaderRemarks { get; set; }

        [Required, MinLength(1, ErrorMessage = "At least one order item is required.")]
        public List<RdsOrderItem> Items { get; set; } = new();
    }

    /// <summary>
    /// Property names must match the OPENJSON paths in usp_Save_RDS_Order ($.ItemCode, $.Mrp ...).
    /// System.Text.Json keeps PascalCase by default, so don't pass a camelCase naming policy when serializing.
    /// </summary>
    public class RdsOrderItem
    {
        [Required] public string ItemCode { get; set; } = string.Empty;
        public string ItemSubCat { get; set; } = string.Empty;
        public string? ItemDesc { get; set; }
        public string? Pack { get; set; }
        public decimal Mrp { get; set; }
        public decimal Rate { get; set; }
        public decimal Volume { get; set; }
        public decimal LmSale { get; set; }
        public decimal CmSale { get; set; }
        public decimal Norms { get; set; }
        public decimal ClosingStock { get; set; }
        public decimal Requirement { get; set; }
        public decimal ActOrder { get; set; }
        public string? Remarks { get; set; }
        public decimal BmPlan { get; set; }
        public decimal BalanceCm { get; set; }
        public decimal BalanceLm { get; set; }
        public bool Adjusted { get; set; }
    }

    public class RdsOrderSaveResult
    {
        public int ORDER_NO { get; set; }
        public string RDS_ORDER_NO { get; set; } = string.Empty;
        public decimal TOTAL_VOLUME { get; set; }
        public string? VEHICLE_CODE { get; set; }
        public string? VEHICLE_TYPE { get; set; }
    }


    // ---------------- Resend mail ----------------

    public class RdsOrderResendRequest
    {
        [Required] public string RdsId { get; set; } = string.Empty;
        [Required] public string RdsOrderNo { get; set; } = string.Empty;
    }

    /// <summary>Result set 1 of SST2_USP_Get_RDS_Order_For_Mail.</summary>
    public class RdsOrderResendHeader : RdsOrderSubmitResult
    {
        public string? RDS_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? BM_ID { get; set; }
        public string? BM_NAME { get; set; }
        public string? ASM_NAME { get; set; }
        public string? SO_NAME { get; set; }
        public string? NORM_DAYS { get; set; }
        public decimal REMITTANCE_AMT { get; set; }
        public string? UPI_NO { get; set; }
        public DateTime? UPI_DATE { get; set; }
        public decimal? CREDIT_NOTE_AMT { get; set; }
        public string? HEADER_REMARKS { get; set; }
    }

}
