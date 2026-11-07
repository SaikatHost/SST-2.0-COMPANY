using BISKFarm.Contracts.DTOs.Common;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.DataAccess
{
    public interface IStoredProcedureExecutor
    {
        (List<T>, TOut) ExecuteStoredProcedure<T, TOut>(string? storedProcedureName, object parameters, bool isOutputParams = true) where T : new() where TOut : new();
    }
}
