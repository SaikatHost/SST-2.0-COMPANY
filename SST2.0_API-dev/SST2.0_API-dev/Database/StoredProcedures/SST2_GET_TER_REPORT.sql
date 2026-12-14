/* =====================================================================
   dbo.SST2_GET_TER_REPORT
   ---------------------------------------------------------------------
   Monthly Travel Expense Report (TER) for one employee.
   Called by FJPEntryRepository.GetTerReportAsync  (GET FJPEntry/get-ter-report)

   Port of SST 1.0  Reports/TER.aspx.cs -> GenSO(), which fed the Crystal
   reports  Rpt_TER_new_BM.rpt / Rpt_TER_new_BM_pass.rpt   (RSM / BM)
            Rpt_TER_new_12.rpt / Rpt_TER_new_passed.rpt    (ASM / SO)
   The legacy page built that SQL by string concatenation; this version is
   parameterised.

   Level priority (same as the legacy page): SO > ASM > BM > RSM.

   Result sets (read in this order by the repository):
     1. Header  -> TerReportHeader   (one row)
     2. Days    -> TerReportDay      (one row per FJP day, ordered by date)
     3. Misc    -> TerReportMisc     (one row; claimed + passed amounts)
   ===================================================================== */
CREATE OR ALTER PROCEDURE dbo.SST2_GET_TER_REPORT
    @RSM_ID   INT = NULL,
    @BM_ID    INT = NULL,
    @ASM_ID   INT = NULL,
    @SO_ID    INT = NULL,
    @Month    INT,
    @Year     INT,
    @IsPassed BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    /* ---------- which employee ---------- */
    DECLARE @EmpType VARCHAR(5), @EmpId INT;

    IF ISNULL(@SO_ID, 0) > 0        SELECT @EmpType = 'SO',  @EmpId = @SO_ID;
    ELSE IF ISNULL(@ASM_ID, 0) > 0  SELECT @EmpType = 'ASM', @EmpId = @ASM_ID;
    ELSE IF ISNULL(@BM_ID, 0) > 0   SELECT @EmpType = 'BM',  @EmpId = @BM_ID;
    ELSE IF ISNULL(@RSM_ID, 0) > 0  SELECT @EmpType = 'RSM', @EmpId = @RSM_ID;
    ELSE
    BEGIN
        RAISERROR('Pass one of @RSM_ID, @BM_ID, @ASM_ID or @SO_ID.', 16, 1);
        RETURN;
    END

    /* ---------- month windows used by the sales columns ---------- */
    DECLARE @CurStart DATE = DATEFROMPARTS(@Year, @Month, 1);
    DECLARE @Prev1    DATE = DATEADD(MONTH, -1, @CurStart);   -- last month
    DECLARE @Prev2    DATE = DATEADD(MONTH, -2, @CurStart);   -- month before last

    /* ---------- employee master ---------- */
    DECLARE @EmpName VARCHAR(200), @Desig VARCHAR(50), @HeadQtr VARCHAR(200),
            @HomeTown VARCHAR(200), @MiscDesig VARCHAR(50);

    IF @EmpType = 'RSM'
        SELECT @EmpName = r.RSM_NAME, @Desig = 'RSM', @MiscDesig = 'RSM'
        FROM RSM_MAST r WHERE r.RSM_ID = @EmpId;
    ELSE IF @EmpType = 'BM'
        SELECT @EmpName = b.BM_NAME, @Desig = b.Desig_Code, @HeadQtr = b.Head_Qtr,
               @HomeTown = b.HOME_TOWN_NAME, @MiscDesig = b.Desig_Code
        FROM BM_MAST b WHERE b.BM_ID = @EmpId;
    ELSE IF @EmpType = 'ASM'
        SELECT @EmpName = a.ASM_NAME, @Desig = a.Desig_Code, @HeadQtr = a.Head_Qtr,
               @HomeTown = a.HOME_TOWN_NAME, @MiscDesig = a.alt_Desig_Code   -- legacy: ASM monthly misc uses alt_Desig_Code
        FROM ASM_MAST a WHERE a.ASM_ID = @EmpId;
    ELSE
        SELECT @EmpName = s.SO_NAME, @Desig = s.Desig_Code, @HeadQtr = s.Head_Qtr,
               @HomeTown = s.HomeTown_Name, @MiscDesig = s.Desig_Code
        FROM SO_MAST s WHERE s.SO_ID = @EmpId;

    -- Telephone / misc allowance per month (DA_MA_TAB, monthly frequency)
    DECLARE @MonthlyMisc DECIMAL(18, 2) =
        ISNULL((SELECT SUM(t.MA_Amt) FROM DA_MA_TAB t
                WHERE t.Desig_Code = @MiscDesig AND t.DA_Freq = 'M'), 0);

    DECLARE @BikeRate DECIMAL(18, 2) = CASE WHEN @EmpType = 'RSM' THEN 0
        ELSE ISNULL((SELECT TOP (1) per_km_fare FROM fare_chart_bike WHERE active = 1), 0) END;

    /* ---------- FJP rows for the month ----------
       RSM / BM : that level's FJP rows (emp_code filter, no submit filter) - as legacy
       ASM / SO : submitted FJP rows only (is_submit = 1)                    - as legacy */
    SELECT f.*
    INTO #F
    FROM FJP f
    WHERE f.emp_id = @EmpId
      AND f.month_no = @Month
      AND f.year_no = @Year
      AND (   (@EmpType IN ('RSM', 'BM') AND f.emp_code = @EmpType)
           OR (@EmpType IN ('ASM', 'SO') AND f.is_submit = 1));

    -- Lowest non-zero DA of the month: paid on outstation days whose day-end
    -- punch is not in the night-halt town (legacy os_da rule, ASM / SO only)
    DECLARE @MinDa DECIMAL(18, 2) =
        ISNULL((SELECT MIN(da_amt) FROM #F WHERE da_amt > 0), 0);

    /* ---------- result set 1 : header ---------- */
    SELECT
        @EmpType                                               AS EmpType,
        @EmpId                                                 AS EmpId,
        @EmpName                                               AS EmployeeName,
        (SELECT TOP (1) CONVERT(VARCHAR(50), PAYROLL_ID) FROM #F
          WHERE ISNULL(PAYROLL_ID, '') <> '' ORDER BY [date])  AS PayrollId,
        COALESCE((SELECT TOP (1) desig_code FROM #F ORDER BY [date]), @Desig) AS Designation,
        COALESCE((SELECT TOP (1) hq_town    FROM #F ORDER BY [date]), @HeadQtr) AS HeadQuarter,
        @HomeTown                                              AS HomeTown,
        @Month                                                 AS MonthNo,
        @Year                                                  AS YearNo,
        DATENAME(MONTH, @CurStart) + '-' + CONVERT(VARCHAR(4), @Year) AS MonthName,
        @MonthlyMisc                                           AS MonthlyMiscAllowance,
        @BikeRate                                              AS BikeRatePerKm,
        @IsPassed                                              AS IsPassed,
        (SELECT COUNT(*) FROM #F)                              AS DayCount;

    /* ---------- result set 2 : day rows ---------- */
    ;WITH D AS
    (
        SELECT
            f.*,
            -- bike approved on the fare chart -> no fare for trips up to 70 km (legacy rule)
            CASE WHEN @EmpType = 'RSM' THEN CONVERT(BIT, 0)
                 ELSE (SELECT TOP (1) CONVERT(BIT, fc.bike_approve) FROM fare_chart_mast fc
                        WHERE fc.emp_id = f.emp_id AND fc.desig_code = f.desig_code AND fc.Head_Qtr = f.hq_town)
            END AS x_bike_approve,

            (SELECT TOP (1) r.rds_town FROM RDS_MAST r WHERE r.rds_id = f.rds_id AND f.rds_id > 0) AS x_rds_town,

            -- day-end punch location (ASM / SO)
            CASE WHEN @EmpType IN ('ASM', 'SO') THEN
                (SELECT TOP (1) m.D_Location FROM mobileapps_attendence m
                  WHERE m.emp_code = f.emp_code + CONVERT(NVARCHAR(10), f.emp_id) AND m.trns_date = f.[date])
            END AS x_dend_loc,

            -- attendance (legacy reads ASM attendance with emp_code 'SO')
            ea.remarks     AS x_att_remarks,
            ea.leave_type  AS x_leave_type,
            ea.is_approved AS x_is_approved
        FROM #F f
        OUTER APPLY (SELECT TOP (1) e.remarks, e.leave_type, e.is_approved
                     FROM employee_attendence e
                     WHERE e.emp_code = CASE WHEN @EmpType IN ('ASM', 'SO') THEN 'SO' ELSE @EmpType END
                       AND e.emp_id = f.emp_id AND e.[date] = f.[date]) ea
    ),
    S AS
    (
        SELECT
            d.*,
            CASE WHEN d.x_bike_approve = 1 AND ISNULL(d.dist, 0) <= 70 THEN 1 ELSE 0 END AS x_no_fare,

            /* market as per DSS (route visited in daily secondary sales) */
            CASE @EmpType
                WHEN 'ASM' THEN (SELECT TOP (1) rm.ROUTE_NAME
                                   FROM DAILY_SEC_SALE_MKT k
                                   JOIN ROUTE_MAST rm ON rm.ROUTE_CODE = k.ROUTE_CODE AND rm.RDS_CODE = k.RDS_ID
                                  WHERE k.RDS_ID IN (SELECT r.rds_id FROM RDS_MAST r JOIN SO_MAST s ON s.SO_ID = r.SO_ID WHERE s.ASM_ID = @EmpId)
                                    AND k.o_date = d.[date] AND k.ASM_VISIT = 1)
                WHEN 'SO'  THEN (SELECT TOP (1) rm.ROUTE_NAME
                                   FROM DAILY_SEC_SALE_MKT k
                                   JOIN ROUTE_MAST rm ON rm.ROUTE_CODE = k.ROUTE_CODE AND rm.RDS_CODE = k.RDS_ID
                                  WHERE k.RDS_ID IN (SELECT r.rds_id FROM RDS_MAST r WHERE r.SO_ID = @EmpId)
                                    AND k.o_date = d.[date] AND k.SO_VISIT = 1)
            END AS x_dss_market,

            /* market as per punch (legacy VISIT column) */
            CASE @EmpType
                WHEN 'ASM' THEN (SELECT TOP (1) rt.ROUTE_NAME
                                   FROM DAILY_SEC_SALE_MKT k
                                   JOIN BM_ASM_SO_RDS_ROUTE_MAST rt ON k.RDS_ID = rt.RDS_CODE AND k.ROUTE_CODE = rt.ROUTE_CODE
                                  WHERE k.ASM_VISIT = 1 AND k.O_DATE = d.[date] AND rt.ASM_ID = @EmpId)
                WHEN 'SO'  THEN (SELECT TOP (1) rt.ROUTE_NAME
                                   FROM DAILY_SEC_SALE_MKT k
                                   JOIN BM_ASM_SO_RDS_ROUTE_MAST rt ON k.RDS_ID = rt.RDS_CODE AND k.ROUTE_CODE = rt.ROUTE_CODE
                                  WHERE k.SO_VISIT = 1 AND k.O_DATE = d.[date] AND rt.SO_ID = @EmpId)
                WHEN 'BM'  THEN (SELECT ISNULL(
                                    (SELECT TOP (1) r.RDS_TOWN FROM RDS_MAST r WHERE r.RDS_PINNO = p.pin),
                                    (SELECT TOP (1) tp.District FROM TOWN_PIN tp WHERE tp.Pincode = p.pin))
                                 FROM (SELECT TOP (1)
                                              CASE WHEN ISNUMERIC(dbo.Get_PINCODE(a.A_Location)) = 1
                                                   THEN dbo.Get_PINCODE(a.A_Location) ELSE '0' END AS pin
                                         FROM mobileapps_attendence a
                                        WHERE a.Payroll_ID = d.Payroll_ID
                                          AND a.emp_code = d.emp_code + CONVERT(NVARCHAR(10), d.emp_id)
                                          AND a.trns_date = d.[date]) p)
            END AS x_punch_market,

            /* productive calls + order value (lakh) from the mobile orders */
            CASE @EmpType
                WHEN 'ASM' THEN (SELECT COUNT(DISTINCT od.ORDER_NO)
                                   FROM mobileapps_order_header oh
                                   JOIN mobileapps_order_details od ON od.ORDER_NO = oh.ORDER_NO
                                  WHERE oh.EMP_CODE = CONCAT('SO', CONVERT(NVARCHAR(10), d.SO_ID))
                                    AND oh.ORDER_DATE = d.[date] AND oh.retail_name <> 'null')
                WHEN 'SO'  THEN (SELECT COUNT(DISTINCT od.ORDER_NO)
                                   FROM mobileapps_order_header oh
                                   JOIN mobileapps_order_details od ON od.ORDER_NO = oh.ORDER_NO
                                  WHERE oh.EMP_CODE = CONCAT('SO', CONVERT(NVARCHAR(10), @EmpId))
                                    AND oh.ORDER_DATE = d.[date] AND oh.retail_name <> 'null')
                ELSE 0
            END AS x_no_bill,
            CASE @EmpType
                WHEN 'ASM' THEN (SELECT SUM(od.ORDER_VALUE) / 100000
                                   FROM mobileapps_order_header oh
                                   JOIN mobileapps_order_details od ON od.ORDER_NO = oh.ORDER_NO
                                  WHERE oh.EMP_CODE = CONCAT('SO', CONVERT(NVARCHAR(10), d.SO_ID))
                                    AND oh.ORDER_DATE = d.[date] AND oh.retail_name <> 'null')
                WHEN 'SO'  THEN (SELECT SUM(od.ORDER_VALUE) / 100000
                                   FROM mobileapps_order_header oh
                                   JOIN mobileapps_order_details od ON od.ORDER_NO = oh.ORDER_NO
                                  WHERE oh.EMP_CODE = CONCAT('SO', CONVERT(NVARCHAR(10), @EmpId))
                                    AND oh.ORDER_DATE = d.[date] AND oh.retail_name <> 'null')
                ELSE 0
            END AS x_order_val,

            /* secondary sale, last month: average daily sale of the route
               (29th of month-2 .. 28th of month-1) */
            (SELECT AVG(k.DAYS_SALE) FROM DAILY_SEC_SALE_MKT k
              WHERE k.RDS_ID = d.RDS_ID AND k.ROUTE_CODE = d.ROUTE_CODE
                AND (   (DAY(k.S_DATE) >= 29 AND MONTH(k.S_DATE) = MONTH(@Prev2) AND YEAR(k.S_DATE) = YEAR(@Prev2))
                     OR (DAY(k.S_DATE) <= 28 AND MONTH(k.S_DATE) = MONTH(@Prev1) AND YEAR(k.S_DATE) = YEAR(@Prev1)))) AS x_pm_sale,

            /* secondary sale, current month
               RSM / BM : average daily sale of the route (29th of month-1 .. 28th of month)
               ASM / SO : IIMS cash memos for the route within 2 days of the visit (lakh) */
            CASE WHEN @EmpType IN ('RSM', 'BM') THEN
                (SELECT AVG(k.DAYS_SALE) FROM DAILY_SEC_SALE_MKT k
                  WHERE k.RDS_ID = d.RDS_ID AND k.ROUTE_CODE = d.ROUTE_CODE
                    AND (   (DAY(k.S_DATE) >= 29 AND MONTH(k.S_DATE) = MONTH(@Prev1) AND YEAR(k.S_DATE) = YEAR(@Prev1))
                         OR (DAY(k.S_DATE) <= 28 AND MONTH(k.S_DATE) = @Month AND YEAR(k.S_DATE) = @Year)))
            ELSE
                (SELECT ROUND(SUM(ci.CI_PUR_RATE * ci.CI_UNIT) / 100000, 2)
                   FROM IIMS_CMFile cf WITH (NOLOCK)
                   JOIN IIMS_CMItem ci WITH (NOLOCK) ON cf.CM_CMNO = ci.CI_CMNO AND cf.Cm_Cmdate = ci.CI_Cmdate
                  WHERE cf.Cm_SSt_RDS_Code = d.RDS_ID AND cf.Cm_SSt_ROUTE_Code = d.ROUTE_CODE
                    AND cf.Cm_Cmdate BETWEEN d.[date] AND DATEADD(DAY, 2, d.[date]))
            END AS x_cm_sale,

            /* outstation DA actually payable (ASM / SO): full DA when the day-end punch is in
               the night-halt town (or one of its GPS towns), else the month's lowest DA */
            CASE WHEN @EmpType IN ('ASM', 'SO') AND UPPER(d.os) = 'Y' THEN
                CASE WHEN d.x_dend_loc LIKE '%' + d.night_hlt_town + '%'
                       OR EXISTS (SELECT 1 FROM FJP_TOWN ft
                                   WHERE ft.RDS_TOWN = d.night_hlt_town
                                     AND d.x_dend_loc LIKE '%' + ft.GPS_TOWN + '%')
                     THEN ISNULL(d.da_amt, 0)
                     ELSE @MinDa
                END
            ELSE 0 END AS x_os_da
        FROM D d
    )
    SELECT
        s.[date]                                                        AS ReportDate,
        -- "Town Covered" on the legacy report is FJP.particular (Market Work / MRM / Leave-W/O ...)
        COALESCE(NULLIF(LTRIM(RTRIM(s.particular)), ''),
                 NULLIF(LTRIM(RTRIM(s.to_town)), ''), s.x_rds_town)     AS TownCovered,
        s.route_name                                                    AS MarketAsPerFjp,
        s.x_punch_market                                                AS MarketAsPerPunch,
        ISNULL(s.x_dss_market, '0')                                     AS DssMarketName,   -- legacy shows 0 when no DWR market
        ISNULL(s.x_no_bill, 0)                                          AS ProductiveCalls,
        CONVERT(DECIMAL(18, 2), ISNULL(s.x_pm_sale, 0))                 AS LastMonthSale,
        CONVERT(DECIMAL(18, 2), ISNULL(s.x_cm_sale, 0))                 AS CurrentMonthSale,
        CONVERT(DECIMAL(18, 2), ISNULL(s.x_order_val, 0))               AS OrderValue,

        s.from_town                                                     AS TravelFrom,
        s.to_town                                                       AS TravelTo,
        s.night_hlt_town                                                AS NightHaltTown,
        s.x_rds_town                                                    AS RdsTown,         -- Crystal {DataTable1.rds_town} (Total Fare formula)
        UPPER(s.os)                                                     AS IsOutstation,

        CONVERT(DECIMAL(18, 2), ISNULL(s.dist, 0))                      AS OneWayDistance,
        -- market day ('N') = return trip, so the one-way distance is doubled
        CONVERT(DECIMAL(18, 2), CASE WHEN UPPER(s.os) = 'N' THEN ISNULL(s.dist, 0) * 2
                                     ELSE ISNULL(s.dist, 0) END)        AS TotalDistance,

        s.x_bike_approve                                                AS BikeApprove,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.auto_fare, 0)  END) AS FareAuto,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.bus_fare, 0)   END) AS FareBus,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.taxi_fare, 0)  END) AS FareTaxi,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.train_fare, 0) END) AS FareTrain,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.air_fare, 0)   END) AS FareAir,
        CONVERT(DECIMAL(18, 2), CASE WHEN s.x_no_fare = 1 THEN 0 ELSE ISNULL(s.other_fare, 0) END) AS FareOther,
        CONVERT(DECIMAL(18, 2), ISNULL(s.tot_fare, 0))                  AS TotalFare,
        CONVERT(DECIMAL(18, 2), ISNULL(s.da_amt, 0))                    AS DaAmount,
        CONVERT(DECIMAL(18, 2), s.x_os_da)                              AS OsDa,

        CONVERT(DECIMAL(18, 2), ISNULL(s.act_fare, 0))                  AS ActualFare,
        CONVERT(DECIMAL(18, 2), ISNULL(s.act_da, 0))                    AS ActualDa,
        CONVERT(DECIMAL(18, 2), ISNULL(s.act_tel, 0) + ISNULL(s.act_data, 0)) AS ActualTelephone,

        -- passed version shows the checker's remark (FJP.rem), else the attendance remark
        CASE WHEN @IsPassed = 1 THEN s.rem
             ELSE ISNULL(s.x_att_remarks, 'Incomplete Attendance') END  AS Remarks,
        s.x_leave_type                                                  AS LeaveType,
        CONVERT(BIT, s.x_is_approved)                                   AS IsApproved,
        s.x_dend_loc                                                    AS DayEndLocation,

        CONVERT(DECIMAL(18, 2), s.MMT_Wallet_Use)                       AS MmtWalletUse,
        CONVERT(DECIMAL(18, 2), s.Net_Amt_Passed)                       AS NetAmtPassed
    FROM S s
    ORDER BY s.[date];

    /* ---------- result set 3 : misc. expenses (claimed = Allow_Amt, passed = act_Amt) ----------
       RSM / BM rows are filtered by EMP_TYPE as in the legacy page; ASM / SO by EMP_ID only. */
    ;WITH M AS
    (
        SELECT me.Acct_Type, me.Allow_Amt, me.act_Amt
        FROM Misc_Expense me
        WHERE me.EMP_ID = @EmpId
          AND me.Month_No = @Month
          AND me.Year_No = @Year
          AND (@EmpType IN ('ASM', 'SO') OR me.EMP_TYPE = @EmpType)
    )
    SELECT
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'HQ Bike Allowance'                      THEN Allow_Amt END), 0)) AS HqBikeAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Relocation Allowance'                   THEN Allow_Amt END), 0)) AS RelocationAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Printing Stationary & Courior Allowance' THEN Allow_Amt END), 0)) AS PrintingAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Conveyance Allowance'                   THEN Allow_Amt END), 0)) AS ConveyanceAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Incentive Allowance'                    THEN Allow_Amt END), 0)) AS IncentiveAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Meeting Charges'                        THEN Allow_Amt END), 0)) AS MeetingCharges,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Sampling Charges'                       THEN Allow_Amt END), 0)) AS SamplingCharges,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Special Allowance'                      THEN Allow_Amt END), 0)) AS SpecialAllowance,

        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'HQ Bike Allowance'                      THEN act_Amt END), 0)) AS ActHqBikeAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Relocation Allowance'                   THEN act_Amt END), 0)) AS ActRelocationAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Printing Stationary & Courior Allowance' THEN act_Amt END), 0)) AS ActPrintingAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Conveyance Allowance'                   THEN act_Amt END), 0)) AS ActConveyanceAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Incentive Allowance'                    THEN act_Amt END), 0)) AS ActIncentiveAllowance,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Meeting Charges'                        THEN act_Amt END), 0)) AS ActMeetingCharges,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Sampling Charges'                       THEN act_Amt END), 0)) AS ActSamplingCharges,
        CONVERT(DECIMAL(18, 2), ISNULL(MAX(CASE WHEN Acct_Type = 'Special Allowance'                      THEN act_Amt END), 0)) AS ActSpecialAllowance
    FROM M;

    DROP TABLE #F;
END
GO
