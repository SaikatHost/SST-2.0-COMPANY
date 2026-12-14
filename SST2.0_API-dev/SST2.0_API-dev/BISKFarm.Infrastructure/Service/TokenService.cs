using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Response;

using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Service
{
    public class TokenService : ITokenService
    {
        private readonly JwtSettings _settings;

        public TokenService(IOptions<JwtSettings> options)
        {
            _settings = options.Value;
        }

        public string? GenerateToken(UserTokenBuilderModel data)
        {
            var claims = new[]
            {
                new Claim("UserId", data.UserId.ToString()),
                new Claim("UserName", value: data.UserName),
                new Claim("RoleIds", data.RoleIds),
                new Claim("IsAdmin", data.IsAdmin.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim("USP_GROUP_CODE", data.USP_GROUP_CODE ?? string.Empty),
                new Claim("UspUserId", data.UspUserId ?? string.Empty),

            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Key ?? string.Empty));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _settings.Issuer,
                audience: _settings.Audience,
                claims: claims,
                expires: DateTime.Now.AddMinutes(data.TokenExpiryInMin ??  _settings.ExpireMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
