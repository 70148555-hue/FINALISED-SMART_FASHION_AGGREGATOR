using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StyleHub.API.Migrations
{
    /// <inheritdoc />
    public partial class AddScrapedOfferFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Availability",
                table: "ProductPrices",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LastCheckedAt",
                table: "ProductPrices",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "OriginalPrice",
                table: "ProductPrices",
                type: "decimal(18,2)",
                precision: 18,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SourceUrl",
                table: "ProductPrices",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Availability",
                table: "ProductPrices");

            migrationBuilder.DropColumn(
                name: "LastCheckedAt",
                table: "ProductPrices");

            migrationBuilder.DropColumn(
                name: "OriginalPrice",
                table: "ProductPrices");

            migrationBuilder.DropColumn(
                name: "SourceUrl",
                table: "ProductPrices");
        }
    }
}
