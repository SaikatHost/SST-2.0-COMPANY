using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Infrastructure.Extensions;

using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.DataAccess
{
    public class StoredProcedureExecutor : IStoredProcedureExecutor
    {
        private readonly string? _connectionString;
        private readonly int timeout;

        public StoredProcedureExecutor(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            this.timeout = int.TryParse(configuration["SQLCommandTimeout:TimeoutInSec"], out var t) ? t : 30;
        }

        public (List<T>, TOut) ExecuteStoredProcedure<T, TOut>(string? storedProcedureName, object parameters, bool isOutputParams = true) where T : new() where TOut : new()
        {
            var results = new List<T>();
            var outputObject = new TOut();

            using (var conn = new SqlConnection(_connectionString))
            using (var cmd = new SqlCommand(storedProcedureName, conn))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.CommandTimeout = timeout;//defalut timeout is 30 sec 
                if (parameters != null)
                {
                    foreach (var prop in parameters.GetType().GetProperties())
                    {
                        var value = prop.GetValue(parameters) ?? DBNull.Value;
                        cmd.Parameters.AddWithValue("@" + prop.Name, value);
                    }
                }
                if (isOutputParams)
                {
                    foreach (var prop in typeof(TOut).GetProperties())
                    {
                        var param = new SqlParameter
                        {
                            ParameterName = "@" + prop.Name,
                            Direction = ParameterDirection.Output,
                            SqlDbType = GetSqlDbType(prop.PropertyType),
                            Size = 4000 // you can make this smarter if needed
                        };
                        cmd.Parameters.Add(param);
                    }   
                }


                    
                conn.Open();
                using (var reader = cmd.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        var item = new T();

                        foreach (var prop in typeof(T).GetProperties())
                        {
                            //if (reader.HasColumn(prop.Name) && reader[prop.Name] != DBNull.Value)
                            //{
                            //    prop.SetValue(item, Convert.ChangeType(reader[prop.Name], prop.PropertyType));
                            //}

                            if (reader.HasColumn(prop.Name) && reader[prop.Name] != DBNull.Value)
                            {
                                var targetType = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
                                var value = reader[prop.Name];

                                // Handle int properties
                                if (targetType == typeof(int) && value is string str && !int.TryParse(str, out _))
                                    continue; // skip or log error

                                // Handle DateTime properties
                                if (targetType == typeof(DateTime) && value is not DateTime)
                                    continue; // skip or log error

                                prop.SetValue(item, Convert.ChangeType(value, targetType));
                            }
                        }

                        results.Add(item);
                    }
                }
                if (isOutputParams)
                {
                    // Read output params into TOut
                    foreach (var prop in typeof(TOut).GetProperties())
                    {
                        var paramName = "@" + prop.Name;
                        if (cmd.Parameters.Contains(paramName))
                        {
                            var value = cmd.Parameters[paramName].Value;
                            if (value != DBNull.Value && value != null)
                            {
                                var targetType = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
                                prop.SetValue(outputObject, Convert.ChangeType(value, targetType));
                            }
                        }
                    }
                }
            }

            return (results, outputObject);
        }
        private SqlDbType GetSqlDbType(Type type)
        {
            type = Nullable.GetUnderlyingType(type) ?? type;

            if (type == typeof(int)) return SqlDbType.Int;
            if (type == typeof(string)) return SqlDbType.NVarChar;
            if (type == typeof(DateTime)) return SqlDbType.DateTime;
            if (type == typeof(Guid)) return SqlDbType.UniqueIdentifier;
            if (type == typeof(bool)) return SqlDbType.Bit;
            if (type == typeof(decimal)) return SqlDbType.Decimal;
            if (type == typeof(float)) return SqlDbType.Float;
            // Add more as needed...

            throw new Exception($"Unsupported .NET type: {type.FullName}");
        }
    }
}
